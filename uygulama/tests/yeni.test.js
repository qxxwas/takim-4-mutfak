// Paralel pişirme planlayıcı ve Zaman Makinesi testleri.
const assert = require('assert');
const { planla, planDogrula, firinGerekliMi, sureYaz } = require('../.test-out/src/lib/paralelPlan.js');
const { zamanKesitleri, oncelikliTuketim, zamanDurumu } = require('../.test-out/src/lib/zamanMakinesi.js');

// --- Planlayıcı ---
const y = (id, h, p, firin = false) => ({ id, ad: id, hazirlikDk: h, pisirmeDk: p, firin });
const menu = [y('corba', 10, 25), y('ana', 20, 60, true), y('pilav', 5, 20), y('tatli', 15, 40, true)];
let plan = planla(menu);
assert.deepStrictEqual(planDogrula(plan), [], 'varsayılan kapasitede plan geçerli olmalı');
assert.ok(plan.toplamDk < 10 + 25 + 20 + 60 + 5 + 20 + 15 + 40, 'paralel plan sıralı toplamdan kısa olmalı');
// Tek fırın: iki fırın yemeği çakışmamalı
const firinlar = plan.gorevler.filter((g) => g.kaynak === 'firin' && g.evre === 'pisirme').sort((a, b) => a.baslangic - b.baslangic);
assert.strictEqual(firinlar.length, 2);
assert.ok(firinlar[0].bitis <= firinlar[1].baslangic, 'tek fırında çakışma var');
// Tek aşçı: hazırlıklar çakışmamalı
const haz = plan.gorevler.filter((g) => g.evre === 'hazirlik').sort((a, b) => a.baslangic - b.baslangic);
for (let i = 1; i < haz.length; i++) assert.ok(haz[i - 1].bitis <= haz[i].baslangic, 'aşçı çift görevde');
// Pişirme hazırlıktan önce başlamaz (planDogrula kontrol eder), ortak servis farkı sıralı plandan küçük
assert.ok(plan.servisFarki <= 60, `servis farkı fazla: ${plan.servisFarki}`);
// Ocak sayısı azaldıkça süre artmaz-azalmaz tutarlılığı: 1 ocak, çok ocaktan kısa olamaz
const dar = planla([y('a', 0, 30), y('b', 0, 30), y('c', 0, 30)], { ocak: 1 });
const genis = planla([y('a', 0, 30), y('b', 0, 30), y('c', 0, 30)], { ocak: 3 });
assert.strictEqual(genis.toplamDk, 30);
assert.strictEqual(dar.toplamDk, 90);
assert.deepStrictEqual(planDogrula(dar, { ocak: 1 }), []);
// Daha fazla aşçı hazırlığı kısaltır
const tekAsci = planla([y('a', 20, 10), y('b', 20, 10)], { asci: 1 });
const ikiAsci = planla([y('a', 20, 10), y('b', 20, 10)], { asci: 2 });
assert.ok(ikiAsci.toplamDk < tekAsci.toplamDk);
// Fırın yoksa uyarı verir, çökmez
const firinsiz = planla([y('x', 5, 30, true)], { firin: 0 });
assert.ok(firinsiz.uyarilar.length === 1);
// Boş menü
assert.strictEqual(planla([]).toplamDk, 0);
// Rastgele menüler: her zaman geçerli plan
let tohum = 7;
const rnd = () => ((tohum = (tohum * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
for (let n = 0; n < 300; n++) {
  const adet = 1 + Math.floor(rnd() * 6);
  const m = Array.from({ length: adet }, (_, i) => y('y' + i, Math.floor(rnd() * 30), Math.floor(rnd() * 90), rnd() < 0.4));
  const kap = { asci: 1 + Math.floor(rnd() * 2), ocak: 1 + Math.floor(rnd() * 4), firin: 1 + Math.floor(rnd() * 2) };
  const p = planla(m, kap);
  assert.deepStrictEqual(planDogrula(p, kap), [], 'rastgele plan geçersiz ' + JSON.stringify({ m, kap }));
}
assert.ok(firinGerekliMi(['Fırını 180 dereceye ısıtın.']));
assert.ok(!firinGerekliMi(['Tavada kavurun.'], 'Omlet'));
assert.strictEqual(sureYaz(75), '1 sa 15 dk');
assert.strictEqual(sureYaz(45), '45 dk');

// --- Zaman Makinesi ---
const bugun = new Date(2026, 11, 18); // 18 Aralık 2026
const st = (id, ad, kg, skt) => ({ malzemeId: id, malzeme: ad, miktar_kg: kg, son_kullanma: skt, kategori: 'x', alerjenler: [] });
const stok = [st('a', 'süt', 1, '2026-12-19'), st('b', 'yoğurt', 0.5, '2026-12-25'), st('c', 'un', 2, ''), st('d', 'peynir', 0.3, '2026-12-17'), st('e', 'boş', 0, '2026-12-19')];
const k = zamanKesitleri(bugun ? stok : [], bugun);
assert.strictEqual(k.length, 4);
assert.deepStrictEqual(k[0].gecmis.map((r) => r.malzeme), ['peynir']);
assert.deepStrictEqual(k[0].yakin.map((r) => r.malzeme), ['süt']); // yarın bitiyor: 1 gün kaldı
assert.deepStrictEqual(k[1].sonGun.map((r) => r.malzeme), ['süt']); // yarın son gün
assert.ok(k[2].gecmis.some((r) => r.malzeme === 'süt')); // 3 gün sonra geçmiş
assert.ok(k[3].sonGun.some((r) => r.malzeme === 'yoğurt')); // 1 hafta sonra son gün
assert.ok(k.every((x) => x.tarihsiz.some((r) => r.malzeme === 'un')));
assert.ok(k.every((x) => ![...x.iyi, ...x.yakin, ...x.sonGun, ...x.gecmis, ...x.tarihsiz].some((r) => r.malzeme === 'boş')), 'miktarı 0 olan görünmemeli');
assert.deepStrictEqual(oncelikliTuketim(stok, bugun).map((r) => r.malzeme), ['süt', 'yoğurt']);
assert.strictEqual(zamanDurumu(null, 3), 'tarihsiz');
console.log('YENİ ÖZELLİK TESTLERİ GEÇTİ (planlayıcı + zaman makinesi, 300 rastgele menü)');
