// Worker depo/yenileme mantığı — SİMÜLASYON TESTİ (bellek içi KV + taklit ağ). Sahte fiyat ÜRETMEZ:
// test sayfaları yalnızca sınama düzeneğidir ve hiçbir zaman uygulamaya girmez. Gerçek ağ testi: scripts/gercek-api-testi.js.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const depo = require('../.test-out/worker/src/depo.js');
const ortam = require('../.test-out/worker/src/ortam.js');
const sonuc = [];
const dene = async (ad, f) => { try { await f(); sonuc.push([ad, true, '']); console.log('✓', ad); } catch (e) { sonuc.push([ad, false, e.message]); console.log('✗', ad, '—', e.message); } };

const uyu = (ms) => new Promise((r) => setTimeout(r, ms));
const tur = async () => { await depo.yenile({ tumu: true, azamiUrun: 10, eszamanli: 3 }); await uyu(3); };
const kvOlustur = () => { const m = new Map(); let yazma = 0; return { m, yazmaSayisi: () => yazma, async get(k) { return m.has(k) ? JSON.parse(m.get(k)) : null; }, async put(k, v) { yazma++; m.set(k, v); } }; };
const eslesme = require('../src/data/migros-eslesme.json').urunler;
const sayfa = (fiyat) => `<html><head><script type="application/ld+json">{"name":"Test Ürün 1 Kg - Migros","mainEntity":{"offers":{"itemOffered":[{"name":"Test Ürün 1 Kg","offers":{"price":"${fiyat}","priceCurrency":"TRY"}}]}}}</script></head><body><h1>Test Ürün 1 Kg</h1><div>${String(fiyat).replace('.', ',')} TL</div><div>Net Miktar (g/ml) 1000</div></body></html>`;
const gercekFetch = global.fetch;
let istekler = [];
let sayfaYaniti = () => new Response(sayfa(50), { status: 200, headers: { 'content-type': 'text/html' } });
global.fetch = async (u) => {
  const url = String(u); istekler.push(url);
  if (url.endsWith('/robots.txt')) return new Response('User-agent: *\nDisallow: /arama\n', { status: 200 });
  return sayfaYaniti(url);
};

(async () => {
  ortam.ortamKur({ FIYAT_TTL_DAKIKA: '120' });
  await dene('eşleşmeler okunuyor (>= 78)', () => assert.ok(eslesme.length >= 78));
  await dene('Parti sınırı: tur başına en fazla azamiUrun ürün + 1 robots isteği (≤ 50 alt istek)', async () => {
    const kv = kvOlustur(); depo.kvTestIcinKur(kv); istekler = [];
    const s = await depo.yenile({ tumu: true, azamiUrun: 10, eszamanli: 3, butceMs: 20000 });
    assert.strictEqual(s.basarili + s.basarisiz, 10); assert.ok(istekler.length <= 11, `istek=${istekler.length}`); assert.ok(istekler.length < 50);
    assert.strictEqual(s.kalan, eslesme.length - 10);
  });
  await dene('Tur başına en fazla 3 KV yazması (ücretsiz plan günlük yazma kotası)', async () => {
    const kv = kvOlustur(); depo.kvTestIcinKur(kv);
    await tur();
    assert.ok(kv.yazmaSayisi() <= 3, `yazma=${kv.yazmaSayisi()}`);
  });
  await dene('Turlar dönüşümlü: tur sonunda tüm ürünlerin hepsi denenmiş olur', async () => {
    const kv = kvOlustur(); depo.kvTestIcinKur(kv);
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    const d = await depo.durumOku();
    const kayit = Object.values(d.fiyatlar).reduce((n, l) => n + l.length, 0);
    assert.strictEqual(kayit, eslesme.length); assert.ok(d.sonGuncelleme); assert.strictEqual(d.bekleyen, 0);
  });
  await dene('Başarısız okumada son doğrulanmış fiyat korunur ve "eski" işaretlenir; sahte değer yazılmaz', async () => {
    const kv = kvOlustur(); depo.kvTestIcinKur(kv);
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    sayfaYaniti = () => new Response('hata', { status: 503 });
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    sayfaYaniti = () => new Response(sayfa(50), { status: 200 });
    const d = await depo.durumOku();
    const tum = Object.values(d.fiyatlar).flat();
    assert.strictEqual(tum.length, eslesme.length); assert.ok(tum.every((k) => k.durum === 'eski' && k.paketFiyat === 50), 'eski işareti/değer');
    assert.ok(Object.keys(d.hataOzeti).length > 0);
  });
  await dene('Hiç okunamayan üründe kayıt OLUŞMAZ (fiyat uydurulmaz)', async () => {
    const kv = kvOlustur(); depo.kvTestIcinKur(kv); sayfaYaniti = () => new Response('hata', { status: 503 });
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    sayfaYaniti = () => new Response(sayfa(50), { status: 200 });
    const d = await depo.durumOku(); assert.strictEqual(Object.keys(d.fiyatlar).length, 0); assert.strictEqual(d.sonGuncelleme, null);
  });
  await dene('Fiyat geçmişi: yalnızca fiyat değişince nokta eklenir', async () => {
    const kv = kvOlustur(); depo.kvTestIcinKur(kv);
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    sayfaYaniti = () => new Response(sayfa(55), { status: 200 });
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    for (let i = 0; i < Math.ceil(eslesme.length / 10) + 1; i++) await tur();
    sayfaYaniti = () => new Response(sayfa(50), { status: 200 });
    const id = eslesme[0].malzemeId; const g = await depo.gecmisOku(id);
    assert.deepStrictEqual(g.map((x) => x.fiyat), [50, 55]);
  });
  await dene('KV bağlantısı yoksa anlaşılır hata verir (sessizce sahte veri üretmez)', async () => {
    depo.kvTestIcinKur(null); ortam.ortamKur({});
    await assert.rejects(() => depo.durumOku(), /FIYAT_KV/);
  });
  await dene('Sır yalnızca env üzerinden okunur; kaynak dosyalarda anahtar yok', async () => {
    ortam.ortamKur({ GEMINI_API_KEY: 'X' }); assert.strictEqual(ortam.ortamOku('GEMINI_API_KEY'), 'X');
    const dosyalar = fs.readdirSync(path.join(__dirname, '../worker/src')).map((f) => fs.readFileSync(path.join(__dirname, '../worker/src', f), 'utf8')).join('\n') + fs.readFileSync(path.join(__dirname, '../worker/wrangler.toml'), 'utf8');
    assert.ok(!/AIza[0-9A-Za-z_-]{20,}|AQ\.Ab[0-9A-Za-z_-]{10,}/.test(dosyalar), 'anahtar benzeri metin');
    assert.ok(!/GEMINI_API_KEY\s*=\s*"/.test(dosyalar), 'wrangler.toml içinde anahtar');
  });
  global.fetch = gercekFetch;
  const gecen = sonuc.filter((s) => s[1]).length;
  fs.writeFileSync(path.join(__dirname, 'raporlar/worker-depo-testi.md'), `# Worker depo/yenileme — SİMÜLASYON testi\n\nBellek içi KV ve taklit ağ kullanır; gerçek Migros/KV değildir.\n\nSonuç: **${gecen}/${sonuc.length}**\n\n${sonuc.map((s) => `- ${s[1] ? '✓' : '✗'} ${s[0]}${s[1] ? '' : ' — ' + s[2]}`).join('\n')}\n`);
  console.log(`${gecen}/${sonuc.length} başarılı`);
  process.exit(gecen === sonuc.length ? 0 : 1);
})();
