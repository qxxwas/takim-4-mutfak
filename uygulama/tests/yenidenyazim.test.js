// Doğrulamadan geçemeyen model cevabı için tek seferlik yeniden yazdırma: denetim GEVŞETİLMEZ, yalnızca ikinci şans verilir.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const T = '../.test-out/src/';
const v = require(T + 'lib/tarifVeri.js');
const a = require(T + 'ai/asistan.js');
const KATALOG = v.KATALOG;
const AD = Object.fromEntries(KATALOG.map((m) => [m.ad, m.id]));
const BUGUN = new Date(2026, 11, 14, 12);
// TEST DÜZENEĞİ fiyatları (yalnızca bu testte)
const F = {};
KATALOG.forEach((m, i) => {
  const tur = m.birim === 'ml' ? 'hacim' : m.birim === 'adet' ? 'adet' : 'kütle';
  F[m.id] = [{ malzemeId: m.id, url: `https://www.migros.com.tr/test-${m.id}-p-0`, urunAdi: `TEST ${m.ad}`, paketFiyat: 20 + (i % 17) * 3, kampanyaFiyat: null, uyelikFiyati: null, paketDeger: tur === 'adet' ? 6 : tur === 'hacim' ? 1000 : 500, paketTur: tur, ...(m.yogunluk ? { yogunluk: m.yogunluk } : {}), ...(m.adetGram ? { adetGram: m.adetGram } : {}), guncellendi: '2026-01-01T00:00:00.000Z', durum: 'guncel' }];
});
const girdi = () => ({ soru: 'Elimde domates ve soğan var, ne yapabilirim?', fiyatlar: F, stok: a.varsayilanStok(BUGUN), bugun: BUGUN, secilenMalzemeler: [AD['domates'], AD['soğan']] });
const adaylar = a.adaylariSirala(girdi(), 24);
const ilk = adaylar[0].ozet;
const sure = ilk.hazirlamaSuresi;
const iyi = JSON.stringify({ cevap: `${ilk.ad} domates ve soğanınızı kullanır; hazırlık ${sure} dk sürer.`, ids: [ilk.id] });
const kotu = JSON.stringify({ cevap: `${ilk.ad} tam 97 dakikada hazır olur.`, ids: [ilk.id] });
const sonuc = [];
(async () => {
  // 1) İlk cevap geçerli: tek çağrı, deneme 1
  let n = 0;
  let r = await a.asistanYanitla(girdi(), async () => (n++, iyi));
  assert.strictEqual(r.kaynak, 'model'); assert.strictEqual(n, 1); assert.strictEqual(r.deneme, 1);
  sonuc.push('ilk cevap geçerliyse model bir kez çağrılır');

  // 2) İlk cevap uydurma süre, ikinci cevap geçerli: model, deneme 2, red kodu yalnızca kod
  const istekler = [];
  r = await a.asistanYanitla(girdi(), async (s, k) => (istekler.push(k), istekler.length === 1 ? kotu : iyi));
  assert.strictEqual(r.kaynak, 'model'); assert.strictEqual(r.deneme, 2); assert.deepStrictEqual(r.reddNedenleri, ['sure']);
  assert.ok(/doğrulamasından geçmedi/.test(istekler[1]) && /sure|süre/i.test(istekler[1]), 'düzeltme isteği nedeni söylemeli');
  assert.ok(/Kartlar \(/.test(istekler[1]), 'düzeltme isteği aynı kartları taşımalı');
  sonuc.push('reddedilen cevap sonrası nedenle yeniden yazdırılır ve geçerliyse kabul edilir');

  // 3) İki cevap da uydurma: kod-yedek, uydurma süre görünmez; denetim gevşemedi
  n = 0;
  r = await a.asistanYanitla(girdi(), async () => (n++, kotu));
  assert.strictEqual(r.kaynak, 'kod-yedek'); assert.strictEqual(n, 2); assert.ok(!/97/.test(r.cevap)); assert.deepStrictEqual(r.reddNedenleri, ['sure', 'sure']);
  sonuc.push('iki cevap da uydurmaysa kod-yedek; en fazla 2 model çağrısı; uydurma süre gösterilmez');

  // 4) İkinci cevap farklı bir uydurma (kalori): yine reddedilir
  const kalori = JSON.stringify({ cevap: `${ilk.ad} yaklaşık 420 kcal içerir.`, ids: [ilk.id] });
  n = 0;
  r = await a.asistanYanitla(girdi(), async () => (n++, n === 1 ? kotu : kalori));
  assert.strictEqual(r.kaynak, 'kod-yedek'); assert.ok(!/kcal/.test(r.cevap));
  sonuc.push('ikinci cevap da aynı katı denetimden geçer (kalori reddedilir)');

  // 5) Geçersiz JSON: bir kez yeniden denenir; ikincisi geçerliyse kabul
  n = 0;
  r = await a.asistanYanitla(girdi(), async () => (n++, n === 1 ? '{"cevap": "yarım' : iyi));
  assert.strictEqual(r.kaynak, 'model'); assert.strictEqual(r.deneme, 2); assert.deepStrictEqual(r.reddNedenleri, ['json']);
  sonuc.push('bozuk/yarım JSON bir kez yeniden denenir');

  // 6) Her iki cevap da JSON değil: kapsam dışı mesajı (eski davranış)
  r = await a.asistanYanitla(girdi(), async () => 'merhaba');
  assert.strictEqual(r.kaynak, 'kod-yedek'); assert.ok(/yardımcı olamam/.test(r.cevap));
  sonuc.push('iki kez JSON dışı cevap → kapsam dışı mesajı');

  // 7) Kartlarda olmayan kimlik ve model hatası: sarmalayıcı hata yolu etkilenmedi
  r = await a.asistanYanitla(girdi(), async () => JSON.stringify({ cevap: 'Deneyin.', ids: ['t99999'] }));
  assert.ok(!r.tarifIdleri.includes('t99999'));
  console.log('YENİDEN YAZDIRMA TESTLERİ GEÇTİ'); sonuc.forEach((x) => console.log(' · ' + x));
  fs.writeFileSync(path.join(__dirname, 'raporlar', 'yenidenyazim-test-raporu.md'), '# Yeniden yazdırma testleri\n\n' + sonuc.map((x) => '- ' + x).join('\n') + '\n');
})().catch((e) => { console.error('BAŞARISIZ:', e && e.message); process.exit(1); });
