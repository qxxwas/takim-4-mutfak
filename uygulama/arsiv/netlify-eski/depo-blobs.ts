// Fiyat önbelleği ve geçmişi: Netlify Blobs (kalıcı). Tüm fonksiyonlar bu modülü kullanır.
import { getStore } from '@netlify/blobs';
import eslesme from '../../../src/data/migros-eslesme.json';
import type { FiyatKaydi } from '../../../src/lib/fiyatMotoru';
import { urunOku } from './migros';

export const TTL_DAKIKA = Number(process.env.FIYAT_TTL_DAKIKA ?? 60);

export interface Eslesme {
  malzemeId: string;
  url: string;
  yogunluk?: number;
  adetGram?: number;
}
export interface GecmisNokta {
  t: string; // ISO
  fiyat: number;
}
export interface DepoDurumu {
  fiyatlar: Record<string, FiyatKaydi[]>;
  sonGuncelleme: string | null;
  sonDeneme: string | null;
  eslesmeSayisi: number;
  /** Şu an okunmayı bekleyen (hiç denenmemiş veya zamanlanmış yenileme kaçmış) eşleşme sayısı. */
  bekleyen: number;
  /** Son denemesi başarısız olan ürünlerin hata türüne göre sayısı (ör. { engellendi: 3 }). */
  hataOzeti: Record<string, number>;
  /** Son başarısız denemelerden biri için ayrıntı (ör. "HTTP 403"). */
  hataOrnegi: string | null;
}
interface Deneme {
  t: string; // ISO
  ok: boolean;
  hata?: string;
}
interface Meta {
  sonGuncelleme?: string;
  sonDeneme?: string;
  denemeler?: Record<string, Deneme>; // anahtar: malzemeId|url
}

// Başarısız bir ürün, kullanıcı istekleriyle en erken bu süre sonra yeniden denenir (Migros'a yük bindirmemek için).
const HATA_BEKLEME_DK = 15;

const eslesmeler = (): Eslesme[] => (eslesme.urunler as Eslesme[]) ?? [];
const depo = () => getStore({ name: 'fiyat', consistency: 'strong' });
const anahtarOf = (e: Eslesme) => `${e.malzemeId}|${e.url}`;

/**
 * Bir ürünün bu turda okunması gerekir mi?
 *  - hiç denenmemişse: evet
 *  - son deneme başarılıysa: yalnızca zamanlanmış yenileme kaçmışsa (2 x TTL geçmişse; ör. taslak dağıtımlarda zamanlanmış fonksiyon çalışmaz)
 *  - son deneme başarısızsa: HATA_BEKLEME_DK sonra
 */
function beklemede(e: Eslesme, meta: Meta, simdi: number): boolean {
  const d = meta.denemeler?.[anahtarOf(e)];
  if (!d) return true;
  const yas = simdi - new Date(d.t).getTime();
  // Fiyat herkese açık sayfada yoksa (fiyat_gizli) sayfayı sık sık çekmenin anlamı yok: 6 saatte bir yeniden denenir.
  const bekleme = d.hata?.startsWith('fiyat_gizli') ? 6 * 60 : HATA_BEKLEME_DK;
  return d.ok ? yas > 2 * TTL_DAKIKA * 60_000 : yas > bekleme * 60_000;
}

export async function durumOku(): Promise<DepoDurumu> {
  const s = depo();
  const fiyatlar = ((await s.get('fiyatlar', { type: 'json' })) as Record<string, FiyatKaydi[]> | null) ?? {};
  const meta = ((await s.get('meta', { type: 'json' })) as Meta | null) ?? {};
  const simdi = Date.now();
  const hataOzeti: Record<string, number> = {};
  let hataOrnegi: string | null = null;
  for (const e of eslesmeler()) {
    const d = meta.denemeler?.[anahtarOf(e)];
    if (d && !d.ok) {
      const kod = (d.hata ?? 'bilinmeyen').split(':')[0];
      hataOzeti[kod] = (hataOzeti[kod] ?? 0) + 1;
      hataOrnegi ??= d.hata ?? null;
    }
  }
  return {
    fiyatlar,
    sonGuncelleme: meta.sonGuncelleme ?? null,
    sonDeneme: meta.sonDeneme ?? null,
    eslesmeSayisi: eslesmeler().length,
    bekleyen: eslesmeler().filter((e) => beklemede(e, meta, simdi)).length,
    hataOzeti,
    hataOrnegi,
  };
}

export async function gecmisOku(malzemeId: string): Promise<GecmisNokta[]> {
  return ((await depo().get(`gecmis:${malzemeId}`, { type: 'json' })) as GecmisNokta[] | null) ?? [];
}

export function bayatMi(d: DepoDurumu): boolean {
  if (!d.eslesmeSayisi) return false;
  if (!d.sonDeneme) return true;
  return Date.now() - new Date(d.sonDeneme).getTime() > TTL_DAKIKA * 60_000;
}

export interface YenileSecenek {
  /** true: tüm eşleşmeler okunur (zamanlanmış çalışma). false: yalnızca bekleyenler (kullanıcı isteği sırasında). */
  tumu?: boolean;
  /** Toplam süre bütçesi (ms). Fonksiyonun zaman sınırının altında kalmalıdır. */
  butceMs?: number;
  /** Tek ürün isteği için zaman aşımı (ms). */
  urunZamanAsimiMs?: number;
  eszamanli?: number;
}

/**
 * Eşleşmeleri okur; başarısız olanda SON DOĞRULANMIŞ fiyatı korur ve "eski" işaretler.
 * Süre bütçesi dolduğunda yeni ürün başlatılmaz; ilerleme kaydedilir, kalanlar sonraki turda okunur.
 */
export async function yenile(
  secenek: YenileSecenek = {}
): Promise<{ basarili: number; basarisiz: number; kalan: number }> {
  const { tumu = true, butceMs = 24_000, urunZamanAsimiMs = 8000, eszamanli = 4 } = secenek;
  const baslangic = Date.now();
  const baslatmaSiniri = Math.max(0, butceMs - urunZamanAsimiMs - 1500);

  const s = depo();
  const onceki = ((await s.get('fiyatlar', { type: 'json' })) as Record<string, FiyatKaydi[]> | null) ?? {};
  const meta = ((await s.get('meta', { type: 'json' })) as Meta | null) ?? {};
  const denemeler: Record<string, Deneme> = { ...(meta.denemeler ?? {}) };
  const simdi = new Date().toISOString();

  // Yalnızca hâlâ eşleştirilmiş ürünlerin kayıtlarını koru.
  const gecerliUrl = new Set(eslesmeler().map((e) => `${e.malzemeId}|${e.url}`));
  const yeni: Record<string, FiyatKaydi[]> = {};
  for (const [id, liste] of Object.entries(onceki)) {
    const kalan = liste.filter((k) => gecerliUrl.has(`${id}|${k.url}`));
    if (kalan.length) yeni[id] = kalan;
  }

  // Sıra: hiç denenmemişler önce, sonra en eski denenenler.
  const ceksirasi = (e: Eslesme) => (denemeler[anahtarOf(e)] ? new Date(denemeler[anahtarOf(e)].t).getTime() : 0);
  const kuyruk = eslesmeler()
    .filter((e) => tumu || beklemede(e, meta, Date.now()))
    .sort((a, b) => ceksirasi(a) - ceksirasi(b));
  const toplam = kuyruk.length;

  let basarili = 0;
  let basarisiz = 0;
  const isle = async (e: Eslesme) => {
    const liste = (yeni[e.malzemeId] ??= []);
    const idx = liste.findIndex((k) => k.url === e.url);
    const eski = idx >= 0 ? liste[idx] : undefined;
    const r = await urunOku(e.url, urunZamanAsimiMs);
    if (r.ok && r.urun.paket) {
      const u = r.urun;
      const kayit: FiyatKaydi = {
        malzemeId: e.malzemeId,
        url: e.url,
        urunAdi: u.urunAdi,
        paketFiyat: u.paketFiyat,
        kampanyaFiyat: u.kampanyaFiyat,
        uyelikFiyati: u.uyelikFiyati,
        paketDeger: u.paket!.deger,
        paketTur: u.paket!.tur,
        yogunluk: e.yogunluk,
        adetGram: e.adetGram,
        guncellendi: simdi,
        durum: 'guncel',
      };
      if (idx >= 0) liste[idx] = kayit;
      else liste.push(kayit);
      denemeler[anahtarOf(e)] = { t: simdi, ok: true };
      basarili++;
      // geçmiş: yalnızca gerçekten okunmuş fiyatlar, fiyat değişince nokta eklenir
      try {
        const g = await gecmisOku(e.malzemeId);
        if (!g.length || g[g.length - 1].fiyat !== u.paketFiyat) {
          g.push({ t: simdi, fiyat: u.paketFiyat });
          await s.setJSON(`gecmis:${e.malzemeId}`, g.slice(-180));
        }
      } catch (err) {
        console.error('geçmiş yazılamadı', e.malzemeId, err instanceof Error ? err.message : err);
      }
    } else {
      basarisiz++;
      const hata = r.ok ? 'miktar_ayristirilamadi' : r.hata;
      const ayrinti = r.ok ? '' : r.ayrinti ? `: ${r.ayrinti}` : '';
      // Daha önce doğrulanmış fiyat varsa korunur ve "eski" işaretlenir; yoksa kayıt oluşturulmaz
      // -> arayüz "Fiyat bilgisi alınamadı" der (sahte fiyat yazılmaz).
      if (eski) liste[idx] = { ...eski, durum: 'eski', hata };
      denemeler[anahtarOf(e)] = { t: simdi, ok: false, hata: `${hata}${ayrinti}` };
    }
  };
  let denenen = 0;
  const isci = async () => {
    while (Date.now() - baslangic < baslatmaSiniri || denenen === 0) {
      const e = kuyruk.shift();
      if (!e) return;
      denenen++;
      await isle(e);
    }
  };
  await Promise.all(Array.from({ length: eszamanli }, isci));

  for (const id of Object.keys(yeni)) if (!yeni[id].length) delete yeni[id];
  await s.setJSON('fiyatlar', yeni);
  await s.setJSON('meta', {
    sonDeneme: denenen > 0 ? simdi : meta.sonDeneme,
    sonGuncelleme: basarili > 0 ? simdi : meta.sonGuncelleme,
    denemeler,
  } satisfies Meta);
  const sonuc = { basarili, basarisiz, kalan: Math.max(0, toplam - denenen) };
  console.log('Migros fiyat yenileme:', JSON.stringify({ ...sonuc, sureMs: Date.now() - baslangic }));
  return sonuc;
}
