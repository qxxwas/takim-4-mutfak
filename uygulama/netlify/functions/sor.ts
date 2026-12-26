// POST /api/sor  { soru: string, stok?: [{malzemeId, malzeme, miktar_kg, son_kullanma?}], filtre?: {porsiyon?, azamiSure?, kategori?} }
// GET  /api/sor  → yapılandırma durumu (anahtar tanımlı mı, hangi model). Anahtarın kendisi asla döndürülmez.
// Yapay zekâ: Gemini (sunucuda). Gemini çalışmazsa yanıt "kaynak: algoritma" ile yerel sıralamaya düşer.
// Fiyatlar önbellekteki doğrulanmış Migros verisinden gelir.
import type { Config } from '@netlify/functions';
import { asistanYanitlaYedekli, secilenDogrula, filtreDogrula, hataMesaji, manuelDogrula, satisDogrula, stokDogrula } from '../../src/ai/asistan';
import { KATALOG_DONUSUM } from '../../src/lib/tarifVeri';
import { manuelBirlestir } from '../../src/lib/fiyatMotoru';
import { durumOku } from './_shared/depo';
import { anahtarOku, etkinModel, geminiSaglayici, kesiciDurumu, YEDEK_MODEL } from './_shared/gemini';
import { sinirlayici } from './_shared/sinir';

const json = (veri: unknown, status = 200) =>
  new Response(JSON.stringify(veri), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

// Aynı IP'den dakikada en fazla 12 istek (Gemini kotasını korur).
const sinirAsildi = sinirlayici(12, 60_000);

export default async (req: Request) => {
  if (req.method === 'GET') {
    // Sağlık kontrolü: yalnızca anahtarın TANIMLI olup olmadığı ve model adı döner (anahtarın kendisi değil).
    return json({ durum: 'hazir', anahtarTanimli: !!anahtarOku(), model: etkinModel(), yedekModel: YEDEK_MODEL, yzKesici: kesiciDurumu() });
  }
  if (req.method !== 'POST') return json({ hata: 'Yalnızca GET ve POST desteklenir.' }, 405);
  const ip = req.headers.get('x-nf-client-connection-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'yerel';
  if (sinirAsildi(ip)) return json({ hata: 'Çok kısa sürede çok fazla istek gönderildi. Bir dakika bekleyip tekrar deneyin.', kod: 'SINIR' }, 429);

  let body: { soru?: unknown; stok?: unknown; manuel?: unknown; satis?: unknown; filtre?: unknown; secilen?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ hata: 'Geçersiz istek gövdesi gönderildi.' }, 400);
  }
  const soru = typeof body.soru === 'string' ? body.soru.trim() : '';
  if (!soru) return json({ hata: 'Lütfen boş olmayan bir soru yazın.' }, 400);
  if (soru.length > 2000) return json({ hata: 'Sorunuz 2.000 karakter sınırını aşıyor. Lütfen kısaltıp tekrar deneyin.' }, 400);

  let stok;
  if (body.stok !== undefined) {
    stok = stokDogrula(body.stok);
    if (!stok) return json({ hata: 'Stok verisi geçersiz biçimde gönderildi.' }, 400);
  }

  try {
    let fiyatlar = {};
    try {
      fiyatlar = (await durumOku()).fiyatlar;
    } catch (e) {
      // Fiyat deposu okunamazsa asistan fiyat uydurmaz; maliyet soruları "fiyat bilgisi alınamadı" döner.
      console.error('fiyat deposu okunamadı', e instanceof Error ? e.message : e);
    }
    // Kullanıcının elle girdiği fiyatlar yalnızca Migros kaydı olmayan malzemeler için kullanılır ve "Manuel giriş" olarak işaretlenir.
    const birlesik = manuelBirlestir(fiyatlar, manuelDogrula(body.manuel), KATALOG_DONUSUM);
    const sonuc = await asistanYanitlaYedekli({ soru, fiyatlar: birlesik, stok, satisFiyatlari: satisDogrula(body.satis), filtre: filtreDogrula(body.filtre), secilenMalzemeler: secilenDogrula(body.secilen) }, geminiSaglayici);
    return json({ cevap: sonuc.cevap, tarifIdleri: sonuc.tarifIdleri ?? [], kaynak: sonuc.kaynak, gerekceler: sonuc.gerekceler ?? {}, yzHatasi: sonuc.yzHatasi ?? null, uygunYok: sonuc.uygunYok ?? false, kapsamDisi: sonuc.kapsamDisi ?? false });
  } catch (e) {
    const { mesaj, status } = hataMesaji(e);
    if (status >= 500) console.error('sor hatası', e instanceof Error ? e.message : e);
    return json({ hata: mesaj }, status);
  }
};

export const config: Config = { path: '/api/sor' };
