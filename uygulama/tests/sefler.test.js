// AI şefleri: her şefin gerçekten farklı davrandığını, kısıtların (alerjen/diyet) asla gevşemediğini ve tekrar cezasını doğrular.
const assert = require('assert');
const { SEFLER, SEF_BY_ID, sefOner, BOS_BAGLAM, kisitaUyuyor } = require('../.test-out/src/lib/sefler.js');
const { eslestir } = require('../.test-out/src/lib/eslestirme.js');
const tv = require('../.test-out/src/lib/tarifVeri.js');

const tarifler = tv.TARIF_LISTESI;
const kategoriById = Object.fromEntries(tv.KATALOG.map((m) => [m.id, m.kategori]));
// Her malzemeden bol stok: tüm tarifler yapılabilir olsun (sıralamayı şefler belirlesin)
const stok = tv.KATALOG.map((m) => ({ malzemeId: m.id, malzeme: m.ad, miktar_kg: 5, son_kullanma: '', kategori: m.kategori, alerjenler: [] }));
const sonuclar = eslestir(tarifler, stok, {}, { kategoriById });
assert.strictEqual(sonuclar.length, tarifler.length);
const b = { ...BOS_BAGLAM, kategoriById, israfIds: new Set(), gecmis: {}, favoriler: [], alerjenler: [], sonMutfaklar: [] };

assert.strictEqual(SEFLER.length, 11);
const ilkler = {};
for (const s of SEFLER) {
  const c = sefOner(s, sonuclar, b, 6);
  assert.ok(c.oneriler.length > 0, s.id + ' öneri üretmedi');
  assert.ok(c.oneriler.every((o) => o.neden.length > 10), s.id + ' gerekçesiz');
  ilkler[s.id] = c.oneriler.map((o) => o.sonuc.tarif.id).join(',');
}
// Şefler birbirinden gerçekten farklı sonuç vermeli (11 şeften en az 9 farklı liste)
assert.ok(new Set(Object.values(ilkler)).size >= 9, 'şefler çok benziyor: ' + new Set(Object.values(ilkler)).size);
// Filtreler
const hizli = sefOner(SEF_BY_ID.speed, sonuclar, b, 20);
assert.ok(hizli.oneriler.every((o) => o.sonuc.tarif.hazirlamaSuresi <= 30));
const tatli = sefOner(SEF_BY_ID.pastry, sonuclar, b, 20);
assert.ok(tatli.oneriler.every((o) => ['Tatlı', 'Hamur İşi'].includes(o.sonuc.tarif.kategori)));
const vegan = sefOner(SEF_BY_ID.vegan, sonuclar, b, 20);
assert.ok(vegan.oneriler.every((o) => o.sonuc.tarif.etiketler.includes('vegan')));
const fit = sefOner(SEF_BY_ID.fitness, sonuclar, b, 20);
assert.ok(fit.oneriler.every((o) => !['Tatlı', 'Hamur İşi'].includes(o.sonuc.tarif.kategori)));
const ogr = sefOner(SEF_BY_ID.student, sonuclar, b, 20);
assert.ok(ogr.oneriler.every((o) => o.sonuc.tarif.hazirlamaSuresi <= 40 && o.sonuc.tarif.zorluk !== 'Zor'));
// Alerjen ve diyet kısıtı hiçbir şefte gevşemez
const glutenli = tarifler.find((t) => t.alerjenler.includes('gluten'));
assert.ok(glutenli);
const bAl = { ...b, alerjenler: ['gluten'] };
for (const s of SEFLER) {
  const c = sefOner(s, sonuclar, bAl, 50);
  assert.ok(c.oneriler.every((o) => !o.sonuc.tarif.alerjenler.some((a) => a.includes('gluten'))), s.id + ' alerjeni gevşetti');
}
const bVg = { ...b, diyet: 'vegan' };
for (const s of SEFLER) assert.ok(sefOner(s, sonuclar, bVg, 50).oneriler.every((o) => o.sonuc.tarif.etiketler.includes('vegan')), s.id + ' diyeti gevşetti');
assert.ok(!kisitaUyuyor(glutenli, bAl));
// Tekrar cezası: ilk öneri 3 kez önerilmişse sıralamadan düşer
const ex = SEF_BY_ID.executive;
const ilk = sefOner(ex, sonuclar, b, 6).oneriler[0].sonuc.tarif.id;
const bg = { ...b, gecmis: { [ilk]: 4 } };
const sonra = sefOner(ex, sonuclar, bg, 6).oneriler.map((o) => o.sonuc.tarif.id);
assert.notStrictEqual(sonra[0], ilk, 'tekrar cezası işlemedi');
// Zero waste: tarihi yaklaşan malzemeyi kullanan tarif öne çıkar
const hedef = tarifler[10].malzemeler[0].malzemeId;
const zw = sefOner(SEF_BY_ID.zerowaste, sonuclar, { ...b, israfIds: new Set([hedef]) }, 6);
assert.ok(zw.oneriler.every((o) => o.sonuc.tarif.malzemeler.some((m) => m.malzemeId === hedef)), 'zerowaste riskli malzemeyi kullanmayan tarif önerdi');
// Çeşitlilik: tek kategoriden en fazla 2 (yeterli aday varken)
const kat = {};
for (const o of sefOner(ex, sonuclar, b, 6).oneriler) kat[o.sonuc.tarif.kategori] = (kat[o.sonuc.tarif.kategori] ?? 0) + 1;
assert.ok(Object.values(kat).every((n) => n <= 2));
console.log(`ŞEF TESTLERİ GEÇTİ (11 şef, ${new Set(Object.values(ilkler)).size} farklı liste, alerjen/diyet kısıtı, tekrar cezası)`);
