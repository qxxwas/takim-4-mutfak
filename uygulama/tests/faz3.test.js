// Faz 3 — Gemini bağlantısı, hata kodları, anahtar güvenliği, örnek stok tarihleri ve "Bugün ne pişirsen?" çeşitliliği.
// Bu testler GERÇEK Gemini'ye bağlanmaz: ağ (fetch) sahte bir işlevle değiştirilir ve Google'ın her durum kodunda
// uygulamanın ne yaptığı denetlenir. Gerçek API testi için: npm run gemini:test (anahtar gerekir).
// Gecikme önlemi testi kısa sürsün diye (gerçekte 3500 ms)
process.env.GEMINI_YEDEK_GECIKME_MS = '60';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const KOK = path.join(__dirname, '..');
const oku = (p) => fs.readFileSync(path.join(KOK, p), 'utf8');

const g = require('../.test-out/netlify/functions/_shared/gemini.js');
const { sinirlayici } = require('../.test-out/netlify/functions/_shared/sinir.js');
const api = require('../.test-out/src/lib/apiIstemci.js');
const os = require('../.test-out/src/lib/ornekStok.js');
const a = require('../.test-out/src/ai/asistan.js');
const es = require('../.test-out/src/lib/eslestirme.js');
const si = require('../.test-out/src/lib/stokIslem.js');
const v = require('../.test-out/src/lib/tarifVeri.js');

const SAHTE_ANAHTAR = 'TEST-ANAHTARI-asla-gorunmemeli-123';
const sonuclar = [];
const kontrol = (ad, ok) => {
  sonuclar.push({ ad, ok: !!ok });
};

// ── Sahte ağ ──
const gercekFetch = global.fetch;
let cagrilar = [];
function sahteAg(cevaplar) {
  cagrilar = [];
  let i = 0;
  global.fetch = async (url, secenek) => {
    cagrilar.push({ url: String(url), secenek });
    const c = cevaplar[Math.min(i++, cevaplar.length - 1)];
    if (c instanceof Error) throw c;
    if (c.gecikme) await new Promise((r) => setTimeout(r, c.gecikme));
    return new Response(JSON.stringify(c.govde ?? {}), { status: c.status, headers: { 'Content-Type': 'application/json' } });
  };
}
const basari = (metin) => ({ status: 200, govde: { candidates: [{ content: { parts: [{ text: metin }] } }] } });
const hata = (status, reason, message = '', details) => ({ status, govde: { error: { code: status, status: reason, message, details: details ?? (reason ? [{ reason }] : []) } } });

async function hataAl(f) {
  try {
    await f();
    return null;
  } catch (e) {
    return e;
  }
}

(async () => {
  const konsol = [];
  const eskiHata = console.error;
  console.error = (...x) => konsol.push(x.map(String).join(' '));
  try {
    // ── 1. Anahtar yoksa ──
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
    g.onbellekTemizle();
    let e = await hataAl(() => g.geminiSaglayici('s', 'k'));
    kontrol('Anahtar yokken ANAHTAR hatası ve nasıl tanımlanacağı yazıyor', e && e.kod === 'ANAHTAR' && /GEMINI_API_KEY/.test(e.message));

    process.env.GEMINI_API_KEY = 'buraya_kendi_anahtarinizi_yazin';
    kontrol('.env.example yer tutucusu anahtar sayılmaz', g.anahtarOku() === null);
    process.env.GEMINI_API_KEY = `"${SAHTE_ANAHTAR}"`; // tırnaklı girilmiş anahtar da temizlenmeli

    // ── 2. Başarılı istek: varsayılan model, anahtar başlıkta, URL'de değil ──
    g.onbellekTemizle();
    sahteAg([basari('{"cevap":"ok","ids":[]}')]);
    const m1 = await g.geminiSaglayici('sis', 'kul-1');
    kontrol('200 yanıtında metin döner', m1 === '{"cevap":"ok","ids":[]}');
    kontrol('Varsayılan model gemini-3.5-flash-lite', cagrilar[0].url.includes('/gemini-3.5-flash-lite:generateContent'));
    kontrol('Uç nokta resmi v1beta generateContent', cagrilar[0].url.startsWith('https://generativelanguage.googleapis.com/v1beta/models/'));
    kontrol('Anahtar URL\'de değil', !cagrilar[0].url.includes(SAHTE_ANAHTAR));
    kontrol('Anahtar x-goog-api-key başlığında ve tırnaksız', cagrilar[0].secenek.headers['x-goog-api-key'] === SAHTE_ANAHTAR);

    // ── 3. Önbellek: aynı istek ikinci kez Gemini'ye gitmez ──
    sahteAg([basari('ikinci')]);
    const m2 = await g.geminiSaglayici('sis', 'kul-1');
    kontrol('Aynı istek 10 dk içinde önbellekten (Gemini çağrılmaz)', m2 === m1 && cagrilar.length === 0);

    // ── 4. 404: yedek modele geçilir ──
    g.onbellekTemizle();
    sahteAg([hata(404, 'NOT_FOUND', 'models/gemini-3.5-flash-lite is not found'), basari('yedek ok')]);
    const m3 = await g.geminiSaglayici('sis', 'kul-404');
    kontrol('404 → gemini-3.1-flash-lite ile bir kez daha denenir', m3 === 'yedek ok' && cagrilar.length === 2 && cagrilar[1].url.includes('/gemini-3.1-flash-lite:'));
    sahteAg([hata(404, 'NOT_FOUND'), hata(404, 'NOT_FOUND')]);
    e = await hataAl(() => g.geminiSaglayici('sis', 'kul-404b'));
    kontrol('İki model de yoksa MODEL hatası (404)', e && e.kod === 'MODEL' && /404/.test(e.message));

    // ── 5. Durum kodları tek tek ──
    const durumlar = [
      [hata(400, 'INVALID_ARGUMENT', 'API key not valid. Please pass a valid API key.', [{ reason: 'API_KEY_INVALID' }]), 'ANAHTAR', '400 + API_KEY_INVALID → geçersiz anahtar'],
      [hata(400, 'INVALID_ARGUMENT', 'Invalid JSON payload'), 'ISTEK', '400 → geçersiz istek'],
      [hata(401, 'UNAUTHENTICATED'), 'ANAHTAR', '401 → geçersiz anahtar'],
      [hata(403, 'PERMISSION_DENIED'), 'YETKI', '403 → erişim izni yok'],
      [hata(429, 'RESOURCE_EXHAUSTED', 'Quota exceeded', [{ violations: [{ quotaId: 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier' }] }]), 'KOTA', '429 dakikalık → kota'],
      [hata(429, 'RESOURCE_EXHAUSTED', 'Quota exceeded', [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }]), 'KOTA', '429 günlük → kota'],
      [hata(500, 'INTERNAL'), 'SUNUCU', '500 → Google sunucu hatası'],
      [hata(503, 'UNAVAILABLE'), 'SUNUCU', '503 → Google servisi yoğun'],
    ];
    const mesajlar = {};
    for (const [c, kod, ad] of durumlar) {
      g.onbellekTemizle();
      sahteAg([c, c]);
      e = await hataAl(() => g.geminiSaglayici('sis', 'kul-' + ad));
      mesajlar[ad] = e && e.message;
      kontrol(ad, e && e.kod === kod);
    }
    kontrol('429 günlük ve dakikalık için farklı mesaj', /günlük/.test(mesajlar['429 günlük → kota']) && /dakika/.test(mesajlar['429 dakikalık → kota']));
    g.onbellekTemizle();
    sahteAg([hata(503, 'UNAVAILABLE'), basari('ikinci deneme ok')]);
    kontrol('500/503 sonrası bir kez yeniden denenir', (await g.geminiSaglayici('sis', 'kul-503b')) === 'ikinci deneme ok' && cagrilar.length === 2);

    // ── 5b. Gecikme önlemi: ana model yavaşsa yedek model paralel denenir, önce gelen kullanılır ──
    g.onbellekTemizle();
    sahteAg([{ ...basari('yavas ana'), gecikme: 400 }, basari('hizli yedek')]);
    const m5 = await g.geminiSaglayici('sis', 'kul-yavas');
    kontrol('Ana model yavaşsa yedek modelle paralel istek, hızlı olan kullanılır', m5 === 'hizli yedek' && cagrilar.length === 2 && cagrilar[1].url.includes('/gemini-3.1-flash-lite:'));
    g.onbellekTemizle();
    sahteAg([basari('hizli ana')]);
    const m6 = await g.geminiSaglayici('sis', 'kul-hizli');
    kontrol('Ana model hızlıysa ek istek gönderilmez', m6 === 'hizli ana' && cagrilar.length === 1);

    // ── 6. Zaman aşımı ve bağlantı ──
    g.onbellekTemizle();
    const zaman = new Error('zaman');
    zaman.name = 'TimeoutError';
    sahteAg([zaman]);
    e = await hataAl(() => g.geminiSaglayici('sis', 'kul-zaman'));
    kontrol('Zaman aşımı → ZAMAN_ASIMI', e && e.kod === 'ZAMAN_ASIMI');
    sahteAg([new TypeError('fetch failed')]);
    e = await hataAl(() => g.geminiSaglayici('sis', 'kul-ag'));
    kontrol('Ağ hatası → BAGLANTI', e && e.kod === 'BAGLANTI');

    // ── 7. Boş / engellenmiş yanıt ──
    g.onbellekTemizle();
    sahteAg([{ status: 200, govde: { candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }] } }]);
    e = await hataAl(() => g.geminiSaglayici('sis', 'kul-bos'));
    kontrol('Güvenlik filtresi → anlaşılır mesaj', e && /güvenlik filtresi/.test(e.message));

    // ── 8. Model hatasında yerel öneriye düşülür, yanıt açıkça "algoritma" olarak işaretlenir ──
    g.onbellekTemizle();
    sahteAg([hata(429, 'RESOURCE_EXHAUSTED', 'Quota exceeded'), hata(429, 'RESOURCE_EXHAUSTED')]);
    const yedek = await a.asistanYanitlaYedekli(
      { soru: 'Elimde şu malzemeler var: domates, soğan. Bu malzemelerle hangi tarifleri yapabilirim?', fiyatlar: {}, secilenMalzemeler: ['M001', 'M002'] },
      g.geminiSaglayici
    );
    kontrol('Gemini 429 → kaynak "algoritma", yorum yok, hata nedeni taşınır', yedek.kaynak === 'algoritma' && yedek.cevap === '' && /429/.test(yedek.yzHatasi) && yedek.tarifIdleri.length > 0);
    g.onbellekTemizle();
    sahteAg([basari('{"cevap":"t01 seçtiğin domates ve soğanı kullanır.","ids":["t01"]}')]);
    const gercek = await a.asistanYanitlaYedekli(
      { soru: 'Elimde şu malzemeler var: domates, soğan. Bu malzemelerle hangi tarifleri yapabilirim?', fiyatlar: {}, secilenMalzemeler: ['M001', 'M002'] },
      g.geminiSaglayici
    );
    kontrol('Gemini yanıtı → kaynak "model" (yerel sonuçtan ayrı işaretlenir)', gercek.kaynak === 'model' && !gercek.yzHatasi);
    kontrol('Cevaptaki tarif kimliği ("t01") tarif adına çevrilir', !/\bt01\b/.test(gercek.cevap) && gercek.cevap.includes('Domates Çorbası'));

    // ── 9. Anahtar hiçbir mesaja ve günlüğe sızmaz ──
    kontrol('Hata mesajlarında anahtar yok', Object.values(mesajlar).every((m) => !String(m).includes(SAHTE_ANAHTAR)));
    kontrol('Sunucu günlüklerinde anahtar yok', konsol.every((x) => !x.includes(SAHTE_ANAHTAR)));
  } finally {
    console.error = eskiHata;
    global.fetch = gercekFetch;
    delete process.env.GEMINI_API_KEY;
  }

  // ── 10. İstek sınırı ──
  const sinir = sinirlayici(12, 60_000);
  let asan = 0;
  for (let i = 0; i < 13; i++) if (sinir('1.2.3.4', 1000 + i)) asan++;
  kontrol('Aynı IP dakikada 12 istekten sonra sınırlanır', asan === 1 && !sinir('5.6.7.8', 1000) && !sinir('1.2.3.4', 1000 + 61_000));

  // ── 11. İstemci hata mesajları ──
  kontrol('404 mesajı nedeni ve çözümü söylüyor (Functions / netlify dev)', /Netlify Functions/.test(api.sunucuHataMesaji(404)) && /netlify dev/.test(api.sunucuHataMesaji(404)));
  kontrol('Sunucunun kendi mesajı varsa o gösterilir', api.sunucuHataMesaji(429, 'Kota doldu.') === 'Kota doldu.');
  kontrol('504 → zaman aşımı mesajı', /zamanında/.test(api.sunucuHataMesaji(504)));
  kontrol('HTML/bozuk yanıt geçersiz sayılır', !api.sorYanitiGecerli(null) && !api.sorYanitiGecerli({}) && api.sorYanitiGecerli({ kaynak: 'model' }));

  // ── 12. Anahtar güvenliği (kaynak kod) ──
  const taranan = [];
  const gez = (d) => {
    for (const f of fs.readdirSync(path.join(KOK, d), { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) gez(p);
      else if (/\.(ts|tsx|js|json|md|toml|html)$/.test(f.name)) taranan.push(p);
    }
  };
  ['src', 'netlify', 'public'].forEach(gez);
  taranan.push('netlify.toml', 'app.json', '.env.example');
  const sizinti = taranan.filter((p) => /AIza[0-9A-Za-z_\-]{20,}/.test(oku(p)));
  kontrol(`Kaynak kodda Google API anahtarı yok (${taranan.length} dosya tarandı)`, sizinti.length === 0);
  kontrol('Anahtar istemci değişkenine (EXPO_PUBLIC_) konmamış', taranan.every((p) => !/EXPO_PUBLIC_GEMINI|EXPO_PUBLIC_[A-Z_]*KEY/.test(oku(p))));
  kontrol('.env dosyası .gitignore\'da', /^\.env$/m.test(oku('.gitignore')));
  kontrol('Gemini isteğinde ?key= kullanılmıyor', !/[?&]key=/.test(oku('netlify/functions/_shared/gemini.ts')));
  kontrol('Sağlık kontrolü anahtarı değil yalnızca tanımlı olup olmadığını döndürür', /anahtarTanimli: !!anahtarOku\(\)/.test(oku('netlify/functions/sor.ts')));

  // ── 13. Örnek stok tarihleri ──
  const ham = require('../src/data/veri.json').stok;
  const bugun = new Date(2026, 11, 14, 12);
  const yeni = os.ornekStok(bugun);
  const fark = (x, y) => Math.round((Date.parse(x) - Date.parse(y)) / 86400000);
  const ilk = ham.find((s) => s.son_kullanma);
  kontrol('Örnek stok tarihleri bugüne taşınır (gün farkı korunur)', yeni.every((s, i) => !s.son_kullanma || fark(s.son_kullanma, ham[i].son_kullanma) === fark('2026-12-14', os.ORNEK_STOK_REFERANS)));
  kontrol('Taşınan örnek stokta bugün itibarıyla tarihi geçen kalem yok', yeni.every((s) => !s.son_kullanma || s.son_kullanma >= '2026-12-14'));
  kontrol('Veri dosyası değiştirilmez (kopya döner)', ham.find((s) => s.malzemeId === ilk.malzemeId).son_kullanma === ilk.son_kullanma);
  kontrol('Referans gününden önce kaydırma yapılmaz', os.tarihiTasi('2026-12-02', new Date(2026, 10, 20)) === '2026-12-02');
  const uyg = oku('src/lib/uygulama.tsx');
  kontrol('Kayıtlı kullanıcı stoğu değiştirilmez (örnek stok yalnızca kayıt yokken)', /if \(hamStok === null\) \{[\s\S]{0,200}ornekStok\(\)/.test(uyg) && !/ornekStok\([^)]*\)[\s\S]{0,40}hamStok\)/.test(uyg));

  // ── 14. "Bugün ne pişirsen?" ──
  const stok = si.kullanilabilirStok(yeni.map((s) => ({ ...s })), bugun);
  const tumu = es.eslestir(v.TARIF_LISTESI, stok, {}, {});
  const risk = si.israfRiski(yeni, v.TARIF_LISTESI, {}, bugun, 5);
  const gunler = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(2026, 11, 14 + i, 12);
    gunler.push(es.gunlukOneriler(tumu, risk, 3, es.gunTohumu(d)));
  }
  const ilkler = new Set(gunler.map((o) => o[0]?.sonuc.tarif.id));
  const tumOnerilen = new Set(gunler.flatMap((o) => o.map((x) => x.sonuc.tarif.id)));
  kontrol(`7 günde ilk öneri değişiyor (${ilkler.size} farklı ilk öneri, ${tumOnerilen.size} farklı tarif)`, ilkler.size >= 3 && tumOnerilen.size >= 7);
  kontrol('Aynı gün aynı öneriler (sayfa yenilenince zıplamaz)', JSON.stringify(es.gunlukOneriler(tumu, risk, 3, '2026-12-14').map((x) => x.sonuc.tarif.id)) === JSON.stringify(gunler[0].map((x) => x.sonuc.tarif.id)));
  const enIyi = Math.max(...tumu.filter((x) => x.uyum > 0).map((x) => x.uyum + 0));
  kontrol('Öneriler stokla yapılabilir (uyum > 0)', gunler.every((o) => o.every((x) => x.sonuc.uyum > 0)));
  kontrol('Üç öneri farklı yemek türlerinden', gunler.every((o) => new Set(o.map((x) => x.sonuc.tarif.kategori)).size === o.length));
  const sktVar = gunler.map((o) => o.some((x) => x.kurtarilan.length));
  const sktIlk = gunler.every((o) => {
    const k = o.findIndex((x) => !x.kurtarilan.length);
    return k === -1 || o.slice(k).every((x) => !x.kurtarilan.length);
  });
  kontrol('SKT\'si yaklaşanı kurtaran tarifler önce gelir (israf mantığı korunur)', sktIlk && sktVar.every(Boolean));
  void enIyi;

  // ── 15. Soru anlama (yerel sistem): alerji, yazım hatası, tür dışlama, kapsam dışı ──
  const tc = (q) => a.tercihCikar(q);
  kontrol('"Süt ürünleri alerjim var" → süt ürünleri dışlanır', tc('Süt ürünleri alerjim var, ne yiyebilirim?').kacinilanAlerjen.includes('süt ürünleri'));
  kontrol('"Süt ürünleri alerjim var" cümlesindeki süt istenen malzeme sayılmaz ve öneri gelir', !tc('Süt ürünleri alerjim var, akşam yemeği için ne önerirsin?').istenen.includes('M044') && a.algoritmikYanit({ soru: 'Süt ürünleri alerjim var, akşam yemeği için ne önerirsin?', fiyatlar: {} }).tarifIdleri.length > 0);
  kontrol('"Fıstık alerjim var" → yer fıstığı dışlanır', tc('Fıstık alerjim var, hangi tatlıyı önerirsin?').kacinilanAlerjen.includes('yer fıstığı'));
  kontrol('"balık veya susam alerjeni var" (tarif özelliği) alerji sayılmaz', tc('Hangi tariflerde balık veya susam alerjeni var?').kacinilanAlerjen.length === 0);
  const yazim = tc('dmoates ve pyenirle n yapbilrim çorba omasın');
  kontrol('Yazım hatası: "dmoates", "pyenirle" → domates, peynir', yazim.istenen.includes('M001') && yazim.istenen.includes('M012'));
  kontrol('"çorba omasın" → çorba dışlanır', yazim.kacinilanKategoriler.includes('Çorba') && !yazim.kategoriler.includes('Çorba'));
  kontrol('Yazım toleransı yanlış eşleşme üretmez ("kalabalığız", "maliyetlendirip")', tc('Bugün mutfakta çok kalabalığız, hepsini maliyetlendirip yaz').istenen.length === 0);
  const kd = a.algoritmikYanit({ soru: "Alanya'da yarın hava nasıl olacak ve dolar kaç TL?", fiyatlar: {} });
  kontrol('Kapsam dışı soruda yerel sistem alakasız tarif göstermez', kd.tarifIdleri.length === 0 && kd.kapsamDisi === true);
  kontrol('"Bugün ne pişirsem?" kapsam dışı sayılmaz', a.algoritmikYanit({ soru: 'Bugün ne pişirsem?', fiyatlar: {} }).tarifIdleri.length > 0);

  // ── Rapor ──
  const gecen = sonuclar.filter((x) => x.ok).length;
  const ornekGunler = gunler
    .slice(0, 3)
    .map((o, i) => `- ${es.gunTohumu(new Date(2026, 11, 14 + i, 12))}: ${o.map((x) => `${x.sonuc.tarif.ad} (${x.sonuc.tarif.kategori}${x.kurtarilan.length ? `; SKT: ${x.kurtarilan.join(', ')}` : ''})`).join(' · ')}`)
    .join('\n');
  const rapor = `# Faz 3 — Otomatik test sonuçları

Otomatik üretildi: \`npm test\` (tests/faz3.test.js). Gerçek Gemini'ye bağlanılmadı; ağ sahte işlevle değiştirildi.
Gerçek API testi ayrı yapılır: \`npm run gemini:test\` (bkz. TEST-DAGITIMI.md).

## Sonuç: ${gecen}/${sonuclar.length} kontrol geçti

| # | Kontrol | Durum |
|---|---|---|
${sonuclar.map((x, i) => `| ${i + 1} | ${x.ad} | ${x.ok ? 'GEÇTİ' : 'KALDI'} |`).join('\n')}

## "Bugün ne pişirsen?" örnek (varsayılan stok, ilk 3 gün)
${ornekGunler}
`;
  fs.mkdirSync(path.join(__dirname, 'raporlar'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'raporlar', 'faz3-testleri.md'), rapor);
  const kalan = sonuclar.filter((x) => !x.ok);
  assert.deepStrictEqual(kalan, [], 'Kalan kontroller: ' + kalan.map((x) => x.ad).join('; '));
  console.log(`FAZ 3 TESTLERİ GEÇTİ (${gecen}/${sonuclar.length}) → tests/raporlar/faz3-testleri.md`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
