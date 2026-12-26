// Uygulamanın kendi sunucu işlevlerine (/api/sor, /api/fiyat) bağlanırken kullanılan ortak yardımcılar.
// Altyapı: arayüz GitHub Pages'te, sunucu işlevleri Cloudflare Worker'dadır (ayrı adres).
// EXPO_PUBLIC_API_URL derleme sırasında Worker adresine ayarlanır (ör. https://mutfakta-ne-var-api.<hesap>.workers.dev).
// Boşsa istek aynı siteye (/api/...) gider: yerelde "npm run web" ile açılan sunucuda api+route çalışır.
// Bu değişken GİZLİ DEĞİLDİR (pakete girer); bu yüzden buraya asla API anahtarı yazılmaz.
// Gemini anahtarı yalnızca Worker'ın sırrı olan GEMINI_API_KEY'dedir.

export const API_TABANI = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

/** Sunucunun HTTP durum koduna göre kullanıcıya gösterilecek, nedenini açıklayan Türkçe mesaj. */
export function sunucuHataMesaji(status: number, govdeHatasi?: string | null): string {
  if (status === 404 || status === 405)
    return `Yapay zekâ sunucusuna ulaşılamadı (${status}): /api/sor işlevi bu adreste çalışmıyor. Cloudflare Worker adresi (EXPO_PUBLIC_API_URL) yanlış olabilir ya da Worker henüz yayınlanmamıştır; yerelde "npm run worker:dev" ile Worker açılabilir.`;
  if (govdeHatasi) return govdeHatasi;
  if (status === 400) return 'İstek geçersiz bulundu (400). Soruyu kısaltıp tekrar deneyin.';
  if (status === 429) return 'Çok fazla istek gönderildi (429). Bir dakika sonra tekrar deneyin.';
  if (status === 502 || status === 504) return `Sunucu zamanında yanıt vermedi (${status}). Lütfen tekrar deneyin.`;
  if (status >= 500) return `Sunucu hatası (${status}). Biraz sonra tekrar deneyin.`;
  return `Sunucudan geçerli yanıt alınamadı (HTTP ${status}).`;
}

/** /api/sor yanıtı beklenen biçimde mi? (Yerel geliştirme sunucusu bilinmeyen adrese HTML döndürebilir.) */
export function sorYanitiGecerli(veri: unknown): boolean {
  return !!veri && typeof veri === 'object' && ('kaynak' in veri || 'hata' in veri);
}

export const BICIMSIZ_YANIT =
  'Sunucudan beklenen biçimde yanıt gelmedi: /api/sor işlevi çalışmıyor. Cloudflare Worker adresini (EXPO_PUBLIC_API_URL) ve Worker\'ın yayında olduğunu kontrol edin.';

// ── İstek önbelleği ve tekilleştirme ──────────────────────────────────────────
// Aynı soru + aynı stok/fiyat bağlamı kısa sürede yeniden sorulursa sunucuya (ve Gemini kotasına) gidilmez; aynı anda
// gönderilen özdeş istekler tek bir istekte birleştirilir. Yalnızca BAŞARILI ve model/kod kaynaklı yanıtlar saklanır:
// hata ve "algoritma" (yapay zekâya ulaşılamadı) yanıtları saklanmaz, böylece anahtar yenilenir yenilmez canlı yanıt gelir.
export const SOR_ONBELLEK_MS = 5 * 60_000;
const SOR_ONBELLEK_AZAMI = 40;
const sorOnbellek = new Map<string, { veri: unknown; zaman: number }>();
const sorUcusta = new Map<string, Promise<SorSonuc>>();

export interface SorSonuc {
  ok: boolean;
  status: number;
  veri: Record<string, unknown>;
  onbellekten?: boolean;
}

export function sorOnbellekTemizle() {
  sorOnbellek.clear();
  sorUcusta.clear();
}
export const sorOnbellekBoyutu = () => sorOnbellek.size;

export function onbellegeAlinabilir(veri: Record<string, unknown>): boolean {
  return !veri.hata && (veri.kaynak === 'model' || veri.kaynak === 'kod' || veri.kaynak === 'kod-yedek');
}

/** /api/sor çağrısı: önbellek + tekilleştirme + zaman aşımı. `govde` JSON'a çevrilebilir bir nesnedir. */
export async function sorGonder(govde: object, zamanAsimiMs = 20_000, fetchFn: typeof fetch = fetch, simdi: () => number = Date.now): Promise<SorSonuc> {
  const anahtar = JSON.stringify(govde);
  const onb = sorOnbellek.get(anahtar);
  if (onb && simdi() - onb.zaman < SOR_ONBELLEK_MS) return { ok: true, status: 200, veri: onb.veri as Record<string, unknown>, onbellekten: true };
  const ucusta = sorUcusta.get(anahtar);
  if (ucusta) return ucusta;
  const is = (async (): Promise<SorSonuc> => {
    await null; // eşzamanlı bir hata, kaydın (sorUcusta) yapılmasından önce temizlemeye çalışmasın
    const ctrl = new AbortController();
    const zaman = setTimeout(() => ctrl.abort(), zamanAsimiMs);
    try {
      const res = await fetchFn(`${API_TABANI}/api/sor`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: anahtar, signal: ctrl.signal });
      let veri: Record<string, unknown> = {};
      try {
        veri = await res.json();
      } catch {
        /* JSON değil: çağıran durum koduna göre mesaj üretir */
      }
      if (res.ok && onbellegeAlinabilir(veri)) {
        if (sorOnbellek.size >= SOR_ONBELLEK_AZAMI) sorOnbellek.delete(sorOnbellek.keys().next().value as string);
        sorOnbellek.set(anahtar, { veri, zaman: simdi() });
      }
      return { ok: res.ok, status: res.status, veri };
    } finally {
      clearTimeout(zaman);
      sorUcusta.delete(anahtar);
    }
  })();
  sorUcusta.set(anahtar, is);
  return is;
}
