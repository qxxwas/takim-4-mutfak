// Sinematik deneyim testleri: performans kademesi, sıcak yemek (buhar) sınıflaması, çarpışma itmesi, adım tekniği ve
// adımdaki malzeme eşleşmesi (1000 gerçek tarifin gerçek adımlarıyla), gerçek aşama ölçüm listesi.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { seviyeHesapla, baslangicSeviyesi, efektButcesi } = require('../.test-out/src/lib/performansHesap.js');
const { sicakMi, darbeItme, adimTeknigi, adimMalzemeleri, sureYazisi, asamaListesi } = require('../.test-out/src/lib/sinema.js');
const tv = require('../.test-out/src/lib/tarifVeri.js');
const { DUNYALAR, dunyaOzeti } = require('../.test-out/src/lib/dunyalar.js');
const rapor = [];

// ── Performans kademesi ──
const kare = (ms, n = 120) => Array.from({ length: n }, () => ms);
assert.strictEqual(seviyeHesapla(kare(16.7)), 'tam', '60 FPS tam kalmalı');
assert.strictEqual(seviyeHesapla(kare(24)), 'orta', '~40 FPS orta olmalı');
assert.strictEqual(seviyeHesapla(kare(40)), 'dusuk', '25 FPS düşük olmalı');
assert.strictEqual(seviyeHesapla(kare(40, 10)), 'tam', 'az örnekle karar verilmez');
assert.strictEqual(seviyeHesapla(kare(16.7), 'orta'), 'orta', 'kademe oturum boyunca yükselmez');
assert.strictEqual(seviyeHesapla([...kare(16.7, 100), 900, 1200, 3000]), 'tam', 'arka plan sekmesindeki uzun kareler atılır');
assert.strictEqual(seviyeHesapla([...kare(16.7, 100), ...kare(70, 20)]), 'dusuk', 'sık takılma (p90) düşük kademe yapar');
assert.strictEqual(baslangicSeviyesi({ cekirdek: 2 }), 'dusuk');
assert.strictEqual(baslangicSeviyesi({ cekirdek: 4, bellekGb: 8 }), 'orta');
assert.strictEqual(baslangicSeviyesi({ cekirdek: 8, bellekGb: 8 }), 'tam');
assert.strictEqual(baslangicSeviyesi({ cekirdek: 8, veriTasarrufu: true }), 'orta');
assert.strictEqual(baslangicSeviyesi({}), 'tam');
const b = ['tam', 'orta', 'dusuk'].map(efektButcesi);
assert.ok(b[0].buhar > b[1].buhar && b[1].buhar > b[2].buhar && b[0].suzenMalzeme > b[2].suzenMalzeme && b[2].egim === false && b[2].golge === false, 'efekt bütçesi kademeyle azalmalı');
rapor.push('performans kademesi: 60/40/25 FPS, az örnek, yükselmeme, arka plan karesi, p90, donanım ipuçları');

// ── Buhar: yalnızca sıcak servis kategorileri; her dünyanın vitrini gerçek kategoriden belirlenir ──
for (const k of ['Çorba', 'Ana Yemek', 'Pilav', 'Makarna', 'Hamur İşi']) assert.ok(sicakMi(k), k);
for (const k of ['Salata', 'Meze', 'Tatlı', 'Kahvaltı', 'Atıştırmalık', '']) assert.ok(!sicakMi(k), k);
const sicakDunya = [];
for (const d of DUNYALAR) {
  const o = dunyaOzeti(d);
  if (sicakMi(o.vitrin.kategori)) sicakDunya.push(d.ad);
  if (d.id === 'tatli' || o.vitrin.kategori === 'Tatlı') assert.ok(!sicakMi(o.vitrin.kategori), 'tatlıya buhar çizilmez');
}
assert.ok(sicakDunya.length >= 3, 'en az 3 dünyada sıcak vitrin yemeği olmalı: ' + sicakDunya.join(','));
rapor.push(`buhar: ${sicakDunya.length}/6 dünyanın vitrin yemeği sıcak (${sicakDunya.join(', ')}); tatlıda yok`);

// ── Çarpışma itmesi ──
assert.deepStrictEqual(darbeItme(10, 0, 0, 10, 50), { x: 0, y: 0 });
assert.deepStrictEqual(darbeItme(10, 0, 1, 10, 50), { x: 0, y: 0 });
assert.deepStrictEqual(darbeItme(80, 0, 0.3, 10, 50), { x: 0, y: 0 }, 'yarıçap dışı etkilenmez');
const sag = darbeItme(20, 0, 0.3, 10, 50);
const sol = darbeItme(-20, 0, 0.3, 10, 50);
assert.ok(sag.x > 0 && sol.x < 0 && Math.abs(sag.x + sol.x) < 1e-9, 'itme darbeden uzaklaşma yönünde ve simetrik');
assert.ok(darbeItme(10, 0, 0.3, 10, 50).x > darbeItme(40, 0, 0.3, 10, 50).x, 'yakın parça daha çok itilir');
const zarf = [0.1, 0.25, 0.5, 0.75, 0.95].map((t) => Math.abs(darbeItme(10, 0, t, 10, 50).x));
assert.ok(Math.max(...zarf) === zarf[1] || Math.max(...zarf) === zarf[2], 'itme hızlı çıkar, yavaş söner');
assert.ok(zarf[4] < zarf[1], 'itme sonunda sönmeli');
rapor.push('çarpışma itmesi: yön, simetri, yarıçap, mesafe zayıflaması, zarf');

// ── Adım tekniği ve adımdaki malzemeler: 1000 gerçek tarifin gerçek adımları ──
assert.strictEqual(adimTeknigi('Fırını 180 dereceye ısıtın.'), 'firin');
assert.strictEqual(adimTeknigi('Soğanı ince ince doğrayın.'), 'dograma');
assert.strictEqual(adimTeknigi('Tavada yağı kızdırıp soğanı kavurun.'), 'kizartma');
assert.strictEqual(adimTeknigi('Suyu ekleyip kaynatın.'), 'kaynatma');
assert.strictEqual(adimTeknigi('Hamuru yoğurun.'), 'karistirma');
assert.strictEqual(adimTeknigi('Buzdolabında 30 dakika dinlendirin.'), 'dinlendirme');
assert.strictEqual(adimTeknigi('Tabaklara alıp servis yapın.'), 'servis');
assert.strictEqual(adimTeknigi('Kıymayı ekleyip suyunu çekene kadar pişirin.'), 'kaynatma', 'kıyma doğrama değildir');
assert.strictEqual(adimTeknigi('Soğanı kıyın.'), 'dograma');
assert.strictEqual(adimTeknigi('Güzelce hazırlayın.'), 'genel');
const kok = path.join(__dirname, '..');
const sozluk = {};
for (const f of fs.readdirSync(path.join(kok, 'public/tarif-detay'))) Object.assign(sozluk, JSON.parse(fs.readFileSync(path.join(kok, 'public/tarif-detay', f), 'utf8')));
const sayac = {};
let adimToplam = 0, malzemeli = 0, uydurma = 0;
for (const t of tv.TARIF_LISTESI) {
  const adimlar = (sozluk[t.id] && sozluk[t.id].adimlar) || [];
  for (const a of adimlar) {
    adimToplam++;
    const tek = adimTeknigi(a);
    sayac[tek] = (sayac[tek] || 0) + 1;
    const ml = adimMalzemeleri(a, t.malzemeler);
    assert.ok(ml.length <= 4);
    if (ml.length) malzemeli++;
    // Asla tarif dışı malzeme gösterilmez
    for (const id of ml) if (!t.malzemeler.some((m) => m.malzemeId === id)) uydurma++;
  }
}
assert.ok(adimToplam > 3000, 'adım sayısı: ' + adimToplam);
assert.strictEqual(uydurma, 0, 'adım sahnesi tarif dışı malzeme göstermemeli');
for (const k of ['dograma', 'kaynatma', 'kizartma', 'firin', 'karistirma', 'dinlendirme', 'servis']) assert.ok((sayac[k] || 0) > 50, `${k} tekniği gerçek adımlarda bulunmalı (${sayac[k] || 0})`);
const teknikli = adimToplam - (sayac.genel || 0);
assert.ok(teknikli / adimToplam > 0.6, 'adımların çoğunda teknik tespit edilmeli: ' + Math.round((teknikli / adimToplam) * 100));
assert.ok(malzemeli / adimToplam > 0.35, 'adımların bir kısmında malzeme eşleşmeli: ' + Math.round((malzemeli / adimToplam) * 100));
rapor.push(`adım sahnesi: ${adimToplam} gerçek adım; teknik tespit %${Math.round((teknikli / adimToplam) * 100)}; malzeme gösterilen adım %${Math.round((malzemeli / adimToplam) * 100)}; tarif dışı malzeme ${uydurma}; dağılım ${JSON.stringify(sayac)}`);

// ── Gerçek aşama listesi ──
assert.strictEqual(sureYazisi(12.4), '12 ms');
assert.strictEqual(sureYazisi(1840), '1,8 sn');
const baslangic = asamaListesi({ aday: 212, taranan: 1000, arsivMs: 3 }, false);
assert.deepStrictEqual(baslangic.map((x) => x.durum), ['bitti', 'suruyor', 'bekliyor']);
assert.match(baslangic[0].ayrinti, /212 aday/);
assert.strictEqual(baslangic[1].ayrinti, null, 'süren aşamada süre uydurulmaz');
const sonra = asamaListesi({ aday: 212, taranan: 1000, arsivMs: 3, istekMs: 1840, onbellekten: false }, false);
assert.deepStrictEqual(sonra.map((x) => x.durum), ['bitti', 'bitti', 'suruyor']);
assert.match(sonra[1].ayrinti, /1,8 sn/);
const tamam = asamaListesi({ aday: 212, taranan: 1000, arsivMs: 3, istekMs: 4, onbellekten: true, dogrulamaMs: 1 }, true);
assert.ok(tamam.every((x) => x.durum === 'bitti'));
assert.match(tamam[1].ayrinti, /önbellekten/);
rapor.push('aşama listesi: bekliyor/süren/biten geçişleri; süre yalnızca ölçüldüyse yazılır');

console.log('SİNEMA TESTLERİ GEÇTİ');
rapor.forEach((r) => console.log(' · ' + r));
fs.mkdirSync(path.join(__dirname, 'raporlar'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'raporlar', 'sinema-test-raporu.md'), '# Sinematik deneyim test raporu\n\n' + rapor.map((r) => '- ' + r).join('\n') + '\n');
