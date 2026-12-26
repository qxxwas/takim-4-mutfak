// Migros ürün sayfasından fiyat okuma (yalnızca sunucu tarafı).
//
// İlkeler:
//  - Resmî bir halka açık Migros API'si yoktur; yalnızca kullanıcı/işletme tarafından eşleştirilen
//    tek tek ürün sayfaları okunur. Arama (/arama) sayfaları robots.txt tarafından yasak olduğundan
//    ASLA çağrılmaz.
//  - Bot koruması, captcha, 403/429 gibi engellerle karşılaşılırsa aşılmaya çalışılmaz; "alinamadi" döner.
//  - Kendini açıkça tanıtan bir User-Agent kullanılır.
import { birimFiyatHesapla, miktarAyristir, type Miktar } from '../../src/lib/birim';

export const MIGROS_HOSTLAR = ['www.migros.com.tr', 'migros.com.tr'];
const USER_AGENT = 'MutfaktaNeVar/1.0 (+universite-projesi; fiyat-karsilastirma; iletisim: proje sahibi)';
const ZAMAN_ASIMI_MS = 8000;

export type OkumaHatasi =
  | 'gecersiz_url'
  | 'robots_yasak'
  | 'engellendi'
  | 'bulunamadi'
  | 'zaman_asimi'
  | 'ag_hatasi'
  | 'fiyat_bulunamadi'
  /** Ürün sayfası açık ama fiyat herkese açık HTML'de yok (Migros fiyatı teslimat yöntemi/bölge seçiminden sonra gösteriyor). */
  | 'fiyat_gizli';

export interface UrunOkuma {
  urunAdi: string;
  paketFiyat: number;
  /** Kampanya/indirimli fiyat (varsa). Money kart vb. üyelik fiyatları "uyelikFiyati" olarak ayrı tutulur. */
  kampanyaFiyat: number | null;
  uyelikFiyati: number | null;
  paket: Miktar | null;
  birimFiyat: number | null; // TL/kg, TL/L veya TL/adet
  kaynakUrl: string;
}

export type OkumaSonuc = { ok: true; urun: UrunOkuma } | { ok: false; hata: OkumaHatasi; ayrinti?: string };

export function migrosUrlGecerliMi(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return false;
    if (!MIGROS_HOSTLAR.includes(u.hostname)) return false;
    // Ürün sayfaları "...-p-<kod>" ile biter; arama sayfaları kabul edilmez.
    if (/^\/arama/.test(u.pathname)) return false;
    return /-p-[a-z0-9]+\/?$/i.test(u.pathname);
  } catch {
    return false;
  }
}

// ── robots.txt (basit, "*" kullanıcı grubu için Disallow kuralları) ──────────
let robotsOnbellek: { kurallar: string[]; zaman: number } | null = null;

// Eşzamanlı ürün okumaları tek robots.txt isteğini paylaşır (Cloudflare ücretsiz planda alt istek sayısı sınırlıdır).
let robotsUcusta: Promise<string[]> | null = null;
function robotsKurallari(zamanAsimiMs = ZAMAN_ASIMI_MS): Promise<string[]> {
  if (robotsOnbellek && Date.now() - robotsOnbellek.zaman < 6 * 3600_000) return Promise.resolve(robotsOnbellek.kurallar);
  robotsUcusta ??= robotsKurallariOku(zamanAsimiMs).finally(() => (robotsUcusta = null));
  return robotsUcusta;
}

async function robotsKurallariOku(zamanAsimiMs = ZAMAN_ASIMI_MS): Promise<string[]> {
  if (robotsOnbellek && Date.now() - robotsOnbellek.zaman < 6 * 3600_000) return robotsOnbellek.kurallar;
  try {
    const r = await fetch('https://www.migros.com.tr/robots.txt', {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(zamanAsimiMs),
    });
    if (!r.ok) return robotsOnbellek?.kurallar ?? [];
    const metin = await r.text();
    const kurallar: string[] = [];
    let genel = false;
    for (const ham of metin.split(/\r?\n/)) {
      const satir = ham.split('#')[0].trim();
      if (!satir) continue;
      const [anahtar, ...geri] = satir.split(':');
      const deger = geri.join(':').trim();
      if (/^user-agent$/i.test(anahtar)) genel = deger === '*';
      else if (genel && /^disallow$/i.test(anahtar) && deger) kurallar.push(deger);
    }
    robotsOnbellek = { kurallar, zaman: Date.now() };
    return kurallar;
  } catch {
    return robotsOnbellek?.kurallar ?? [];
  }
}

function robotsIzinli(yol: string, kurallar: string[]): boolean {
  return !kurallar.some((k) => {
    const re = new RegExp('^' + k.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*'));
    return re.test(yol);
  });
}

// ── Sayfa ayrıştırma ─────────────────────────────────────────────────────────
function trSayi(s: string): number {
  // "1.234,56" -> 1234.56 ; "26.95" -> 26.95
  const t = s.trim();
  if (t.includes(',')) return parseFloat(t.replace(/\./g, '').replace(',', '.'));
  return parseFloat(t);
}

function jsonLdBloklari(html: string): unknown[] {
  const sonuc: unknown[] = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try {
      sonuc.push(JSON.parse(m[1]));
    } catch {
      /* geçersiz blok: yok say */
    }
  }
  return sonuc;
}

function teklifBul(node: unknown): { ad?: string; fiyat?: number } | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const r = teklifBul(n);
      if (r) return r;
    }
    return null;
  }
  const o = node as Record<string, unknown>;
  const teklif = o.offers as Record<string, unknown> | Record<string, unknown>[] | undefined;
  const ilkTeklif = Array.isArray(teklif) ? teklif[0] : teklif;
  if (ilkTeklif && typeof ilkTeklif === 'object') {
    const fiyatHam = (ilkTeklif as Record<string, unknown>).price;
    const fiyat = typeof fiyatHam === 'string' || typeof fiyatHam === 'number' ? trSayi(String(fiyatHam)) : NaN;
    if (!isNaN(fiyat) && fiyat > 0) return { ad: typeof o.name === 'string' ? o.name : undefined, fiyat };
  }
  for (const v of Object.values(o)) {
    if (v && typeof v === 'object') {
      const r = teklifBul(v);
      if (r) return r;
    }
  }
  return null;
}

/** Saf ayrıştırıcı: HTML metninden ürün bilgisi çıkarır (test edilebilir, ağa erişmez). */
export function sayfayiAyristir(html: string, kaynakUrl: string): UrunOkuma | null {
  let ad: string | undefined;
  let fiyat: number | undefined;
  for (const blok of jsonLdBloklari(html)) {
    const t = teklifBul(blok);
    if (t?.fiyat) {
      ad = t.ad;
      fiyat = t.fiyat;
      break;
    }
  }
  // JSON-LD yoksa herkese açık ürün meta etiketleri (og/product:price) denenir.
  if (!fiyat) {
    const meta = html.match(/<meta[^>]+(?:property|name)=["'](?:product:price:amount|og:price:amount|twitter:data1)["'][^>]*content=["']([\d.,]+)["']/i);
    const deger = meta ? trSayi(meta[1]) : NaN;
    if (!isNaN(deger) && deger > 0) fiyat = deger;
  }
  if (!fiyat) return null;

  if (!ad) {
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    ad = h1 ? h1[1].replace(/<[^>]+>/g, '').trim() : 'Migros ürünü';
  }
  ad = ad.replace(/\s*-\s*Migros\s*$/i, '').trim();

  // Sayfa metni (etiketler temizlenmiş) üzerinde kampanya / üyelik fiyatı ara
  const metin = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const uyelik = metin.match(/Money ile\s*([\d.]+,\d{2})\s*TL/i);
  const indirimli = metin.match(/(?:İndirimli fiyat|Kampanyalı fiyat)\s*:?\s*([\d.]+,\d{2})\s*TL/i);

  // Miktar: önce ürün adından, bulunamazsa "Net Miktar (g/ml)" alanından (tür ad olmadan bilinemez)
  let paket = miktarAyristir(ad);
  if (!paket) {
    const net = metin.match(/Net Miktar \(g\/ml\)\s*([\d.,]+)/i);
    if (net) paket = { deger: trSayi(net[1]), tur: 'kütle' };
  }

  const uyelikFiyati = uyelik ? trSayi(uyelik[1]) : null;
  const kampanyaFiyat = indirimli ? trSayi(indirimli[1]) : null;
  return {
    urunAdi: ad,
    paketFiyat: fiyat,
    kampanyaFiyat: kampanyaFiyat && kampanyaFiyat < fiyat ? kampanyaFiyat : null,
    uyelikFiyati: uyelikFiyati && uyelikFiyati < fiyat ? uyelikFiyati : null,
    paket,
    birimFiyat: paket ? birimFiyatHesapla(fiyat, paket) : null,
    kaynakUrl,
  };
}

/** HTML bir Migros ürün sayfası mı (ürün adı/net miktar var) — fiyatın neden okunamadığını ayırt etmek için. */
export function urunSayfasiMi(html: string): boolean {
  return /<h1[^>]*>[\s\S]{3,}?<\/h1>/i.test(html) && /(Net Miktar|og:title|product)/i.test(html);
}

export async function urunOku(url: string, zamanAsimiMs = ZAMAN_ASIMI_MS): Promise<OkumaSonuc> {
  if (!migrosUrlGecerliMi(url)) return { ok: false, hata: 'gecersiz_url' };
  const yol = new URL(url).pathname;
  const kurallar = await robotsKurallari(zamanAsimiMs);
  if (!robotsIzinli(yol, kurallar)) return { ok: false, hata: 'robots_yasak' };

  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'tr-TR,tr;q=0.9', Accept: 'text/html' },
      redirect: 'follow',
      signal: AbortSignal.timeout(zamanAsimiMs),
    });
    if (r.status === 404) return { ok: false, hata: 'bulunamadi' };
    if (r.status === 401 || r.status === 403 || r.status === 429 || r.status === 503)
      return { ok: false, hata: 'engellendi', ayrinti: `HTTP ${r.status}` };
    if (!r.ok) return { ok: false, hata: 'ag_hatasi', ayrinti: `HTTP ${r.status}` };
    const html = await r.text();
    // Captcha / doğrulama sayfası: aşılmaya çalışılmaz.
    if (/captcha|cf-challenge|Just a moment|Access Denied/i.test(html.slice(0, 4000)) && !/application\/ld\+json/.test(html))
      return { ok: false, hata: 'engellendi', ayrinti: 'Doğrulama sayfası döndü' };
    const urun = sayfayiAyristir(html, url);
    if (urun) return { ok: true, urun };
    // Sayfa bir ürün sayfası ama fiyat içermiyor: Migros fiyatı teslimat yöntemi/bölge seçimine bağlı ve istemci tarafında yüklüyor.
    // Bu engel aşılmaya çalışılmaz (çerez/oturum taklidi, gizli API kullanımı yapılmaz).
    if (urunSayfasiMi(html))
      return { ok: false, hata: 'fiyat_gizli', ayrinti: 'Fiyat herkese açık sayfada yok; Migros fiyatı teslimat yöntemi/bölge seçiminden sonra gösteriyor' };
    return { ok: false, hata: 'fiyat_bulunamadi' };
  } catch (e) {
    const ad = e instanceof Error ? e.name : '';
    return { ok: false, hata: ad === 'TimeoutError' || ad === 'AbortError' ? 'zaman_asimi' : 'ag_hatasi' };
  }
}
