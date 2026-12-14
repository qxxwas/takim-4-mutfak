// GET /api/fiyat            -> önbellekteki fiyatlar (Migros'a istek atmaz)
// GET /api/fiyat?gecmis=ID  -> kaydedilmiş fiyat geçmişi (grafikler için)
// Normalde kullanıcı isteği Migros'a gitmez; yenileme saatlik zamanlanmış fonksiyonla yapılır.
// İstisna: hiç denenmemiş ürünler (ilk kullanım) ve zamanlanmış yenilemenin çalışmadığı ortamlar
// (ör. taslak dağıtımlar; zamanlanmış fonksiyonlar yalnızca yayındaki dağıtımda çalışır).
// Bu durumda kısa, süre sınırlı ve kilitli bir yenileme yapılır; başarısız ürünler 15 dk boyunca yeniden denenmez.
import type { Config } from '@netlify/functions';
import { bayatMi, durumOku, gecmisOku, TTL_DAKIKA, yenile } from './_shared/depo';

const json = (veri: unknown, status = 200, ekstra: Record<string, string> = {}) =>
  new Response(JSON.stringify(veri), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', ...ekstra },
  });

let yenileniyor: Promise<unknown> | null = null;

export default async (req: Request) => {
  if (req.method !== 'GET') return json({ hata: 'Yalnızca GET desteklenir.' }, 405);
  try {
    const url = new URL(req.url);
    const gecmisId = url.searchParams.get('gecmis');
    if (gecmisId) {
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(gecmisId)) return json({ hata: 'Geçersiz malzeme kimliği.' }, 400);
      return json({ malzemeId: gecmisId, noktalar: await gecmisOku(gecmisId) });
    }

    let d = await durumOku();
    if (d.eslesmeSayisi > 0 && d.bekleyen > 0) {
      // Süre bütçesi Netlify'ın 10 sn'lik senkron fonksiyon sınırının altında tutulur; kalanlar sonraki istekte okunur.
      yenileniyor ??= yenile({ tumu: false, butceMs: 8000, urunZamanAsimiMs: 3000, eszamanli: 5 })
        .catch((e) => console.error('anlık yenileme hatası', e instanceof Error ? e.message : e))
        .finally(() => (yenileniyor = null));
      await yenileniyor;
      d = await durumOku();
    }

    const okunan = Object.values(d.fiyatlar).reduce((n, l) => n + l.length, 0);
    let mesaj: string | null = null;
    if (d.eslesmeSayisi === 0) mesaj = 'Henüz hiçbir malzeme bir Migros ürün sayfasıyla eşleştirilmedi. Fiyat bilgisi alınamadı.';
    else if (okunan === 0 && d.hataOzeti.fiyat_gizli) {
      mesaj = `Migros ürün sayfaları açılıyor ancak fiyatı herkese açık sayfada göstermiyor (${d.hataOzeti.fiyat_gizli} ürün): fiyat, teslimat yöntemi/bölge seçiminden sonra tarayıcıda yükleniyor. Bu yüzden otomatik okunamadı. Gördüğün fiyatı "Fiyatlar" sayfasından bölgesiyle elle girebilirsin.`;
    } else if (okunan === 0 && Object.keys(d.hataOzeti).length) {
      const ozet = Object.entries(d.hataOzeti).map(([k, n]) => `${k}: ${n}`).join(', ');
      mesaj = `Migros ürün sayfaları sunucudan okunamadı (${ozet}${d.hataOrnegi ? `; ${d.hataOrnegi}` : ''}). Fiyat bilgisi alınamadı.`;
    } else if (d.bekleyen > 0) mesaj = `Fiyatlar yükleniyor: ${okunan} kayıt okundu, kalanlar için yenileyin.`;

    return json(
      {
        fiyatlar: d.fiyatlar,
        sonGuncelleme: d.sonGuncelleme,
        sonDeneme: d.sonDeneme,
        eslesmeSayisi: d.eslesmeSayisi,
        ttlDakika: TTL_DAKIKA,
        bayat: bayatMi(d),
        hataOzeti: d.hataOzeti,
        kaynak: 'Migros ürün sayfaları (resmî API yok; yalnızca eşleştirilmiş ürün sayfaları okunur)',
        mesaj,
      },
      200,
      d.bekleyen > 0 || okunan === 0 ? { 'Cache-Control': 'no-store' } : {}
    );
  } catch (e) {
    console.error('fiyat hatası', e instanceof Error ? e.message : e);
    return json({ hata: 'Fiyat verisi şu an okunamadı. Fiyat bilgisi alınamadı.' }, 503, { 'Cache-Control': 'no-store' });
  }
};

export const config: Config = { path: '/api/fiyat' };
