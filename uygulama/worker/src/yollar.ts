// API uç noktalarının iş mantığı (eski sunucu işlevlerinden taşındı; davranış aynıdır).
import { asistanYanitlaYedekli, secilenDogrula, filtreDogrula, hataMesaji, manuelDogrula, satisDogrula, stokDogrula } from '../../src/ai/asistan';
import { KATALOG_DONUSUM } from '../../src/lib/tarifVeri';
import { manuelBirlestir } from '../../src/lib/fiyatMotoru';
import { bayatMi, durumOku, gecmisOku, tetikOku, tetikYaz, ttlDakika, yenile } from './depo';
import { anahtarOku, etkinModel, geminiSaglayici, kesiciDurumu, YEDEK_MODEL } from './gemini';
import { ortamOku } from './ortam';

export const GOVDE_AZAMI_BAYT = 64 * 1024;

export const json = (veri: unknown, status = 200, ekstra: Record<string, string> = {}) =>
  new Response(JSON.stringify(veri), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...ekstra },
  });

/** Her turda okunacak en fazla ürün: Cloudflare ücretsiz planda çağrı başına 50 alt istek ve 10 ms CPU sınırı vardır. */
export const yenilemePartisi = () => Math.max(1, Math.min(40, Number(ortamOku('YENILEME_PARTI') ?? 10)));

export async function sorSaglik() {
  // Yalnızca anahtarın TANIMLI olup olmadığı ve model adı döner (anahtarın kendisi değil).
  return json({ durum: 'hazir', altyapi: 'cloudflare-workers', anahtarTanimli: !!anahtarOku(), model: etkinModel(), yedekModel: YEDEK_MODEL, yzKesici: kesiciDurumu() });
}

export async function govdeOku(req: Request): Promise<{ ok: true; veri: Record<string, unknown> } | { ok: false; yanit: Response }> {
  const bildirilen = Number(req.headers.get('content-length') ?? 0);
  if (bildirilen > GOVDE_AZAMI_BAYT) return { ok: false, yanit: json({ hata: 'İstek gövdesi çok büyük.' }, 413) };
  let metin: string;
  try {
    metin = await req.text();
  } catch {
    return { ok: false, yanit: json({ hata: 'Geçersiz istek gövdesi gönderildi.' }, 400) };
  }
  if (metin.length > GOVDE_AZAMI_BAYT) return { ok: false, yanit: json({ hata: 'İstek gövdesi çok büyük.' }, 413) };
  try {
    const v = JSON.parse(metin);
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('nesne değil');
    return { ok: true, veri: v as Record<string, unknown> };
  } catch {
    return { ok: false, yanit: json({ hata: 'Geçersiz istek gövdesi gönderildi.' }, 400) };
  }
}

export async function sorPost(body: Record<string, unknown>): Promise<Response> {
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
    const birlesik = manuelBirlestir(fiyatlar, manuelDogrula(body.manuel), KATALOG_DONUSUM);
    const sonuc = await asistanYanitlaYedekli(
      { soru, fiyatlar: birlesik, stok, satisFiyatlari: satisDogrula(body.satis), filtre: filtreDogrula(body.filtre), secilenMalzemeler: secilenDogrula(body.secilen) },
      geminiSaglayici
    );
    return json({ cevap: sonuc.cevap, tarifIdleri: sonuc.tarifIdleri ?? [], kaynak: sonuc.kaynak, gerekceler: sonuc.gerekceler ?? {}, yzHatasi: sonuc.yzHatasi ?? null, uygunYok: sonuc.uygunYok ?? false, kapsamDisi: sonuc.kapsamDisi ?? false, deneme: sonuc.deneme ?? 1, reddNedenleri: sonuc.reddNedenleri ?? [] });
  } catch (e) {
    const { mesaj, status } = hataMesaji(e);
    if (status >= 500) console.error('sor hatası', e instanceof Error ? e.message : e);
    return json({ hata: mesaj }, status);
  }
}

/** GET /api/fiyat — önbellekteki fiyatlar. Kullanıcı isteği Migros'a GİTMEZ; yenileme zamanlanmış çalışmayla yapılır. */
export async function fiyatGet(url: URL): Promise<Response> {
  try {
    const gecmisId = url.searchParams.get('gecmis');
    if (gecmisId) {
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(gecmisId)) return json({ hata: 'Geçersiz malzeme kimliği.' }, 400);
      return json({ malzemeId: gecmisId, noktalar: await gecmisOku(gecmisId) }, 200, { 'Cache-Control': 'public, max-age=300' });
    }
    const d = await durumOku();
    const tetik = await tetikOku().catch(() => null);
    const okunan = Object.values(d.fiyatlar).reduce((n, l) => n + l.length, 0);
    let mesaj: string | null = null;
    if (d.eslesmeSayisi === 0) mesaj = 'Henüz hiçbir malzeme bir Migros ürün sayfasıyla eşleştirilmedi. Fiyat bilgisi alınamadı.';
    else if (okunan === 0 && !d.sonDeneme) mesaj = 'Fiyatlar henüz hiç okunmadı: otomatik güncelleme ilk çalışmasını bekliyor. Fiyat bilgisi alınamadı.';
    else if (okunan === 0 && d.hataOzeti.fiyat_gizli) {
      mesaj = `Migros ürün sayfaları açılıyor ancak fiyatı herkese açık sayfada göstermiyor (${d.hataOzeti.fiyat_gizli} ürün): fiyat, teslimat yöntemi/bölge seçiminden sonra tarayıcıda yükleniyor. Bu yüzden otomatik okunamadı. Gördüğün fiyatı "Fiyatlar" sayfasından bölgesiyle elle girebilirsin.`;
    } else if (okunan === 0 && Object.keys(d.hataOzeti).length) {
      const ozet = Object.entries(d.hataOzeti).map(([k, n]) => `${k}: ${n}`).join(', ');
      mesaj = `Migros ürün sayfaları sunucudan okunamadı (${ozet}${d.hataOrnegi ? `; ${d.hataOrnegi}` : ''}). Fiyat bilgisi alınamadı.`;
    } else if (d.bekleyen > 0) mesaj = `Fiyatlar kısım kısım güncelleniyor: ${okunan} kayıt okundu, ${d.bekleyen} ürün sırada.`;
    return json(
      {
        fiyatlar: d.fiyatlar,
        sonGuncelleme: d.sonGuncelleme,
        sonDeneme: d.sonDeneme,
        eslesmeSayisi: d.eslesmeSayisi,
        ttlDakika: ttlDakika(),
        sonTetik: tetik,
        bayat: bayatMi(d),
        hataOzeti: d.hataOzeti,
        kaynak: 'Migros ürün sayfaları (resmî API yok; yalnızca eşleştirilmiş ürün sayfaları okunur)',
        mesaj,
      },
      200,
      okunan === 0 ? {} : { 'Cache-Control': 'public, max-age=60' }
    );
  } catch (e) {
    console.error('fiyat hatası', e instanceof Error ? e.message : e);
    return json({ hata: 'Fiyat verisi şu an okunamadı. Fiyat bilgisi alınamadı.' }, 503);
  }
}

/** Zamanlanmış çalışma: her turda en fazla `yenilemePartisi()` ürün (en eski denenenden başlayarak). */
export async function zamanlanmisYenile() {
  const t = new Date().toISOString();
  await tetikYaz({ t }).catch(() => undefined); // cron tetiklendi (bitmeden kesilirse "bitti" alanı eksik kalır: CPU/zaman sınırı ipucu)
  try {
    const s = await yenile({ tumu: true, butceMs: 20_000, urunZamanAsimiMs: 6000, eszamanli: 3, azamiUrun: yenilemePartisi() });
    await tetikYaz({ t, bitti: new Date().toISOString(), sonuc: `basarili=${s.basarili} basarisiz=${s.basarisiz} kalan=${s.kalan}` }).catch(() => undefined);
    return s;
  } catch (e) {
    await tetikYaz({ t, bitti: new Date().toISOString(), sonuc: 'hata: ' + (e instanceof Error ? e.message : String(e)).slice(0, 200) }).catch(() => undefined);
    throw e;
  }
}
