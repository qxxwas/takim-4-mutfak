// V2 vitrin: her dünyanın gerçek arşivden beslendiğini, vitrin tabağının gerçek bir tarif olduğunu ve
// bağlantıların geçerli tariflere gittiğini doğrular. Sayılar elle değil arşivden hesaplanır.
const assert = require('assert');
const tv = require('../.test-out/src/lib/tarifVeri.js');
const { DUNYALAR, DUNYA_BY_ID, dunyaOzeti, dunyaUygun, dunyaKimligiMi } = require('../.test-out/src/lib/dunyalar.js');

assert.strictEqual(DUNYALAR.length, 6);
const ids = new Set(tv.TARIF_LISTESI.map((t) => t.id));
const rapor = [];
for (const d of DUNYALAR) {
  const o = dunyaOzeti(d);
  assert.ok(o.tarifSayisi >= 30, d.id + ' çok az tarif: ' + o.tarifSayisi);
  assert.ok(ids.has(o.vitrin.id), d.id + ' vitrin tarifi arşivde yok');
  assert.ok(d.filtre(o.vitrin), d.id + ' vitrin tarifi kendi dünyasına ait değil');
  assert.strictEqual(o.vitrin.ad, d.vitrinAdlari.find((a) => tv.TARIF_LISTESI.some((t) => t.ad === a && d.filtre(t))), d.id + ' tercih edilen vitrin seçilmedi');
  assert.ok(o.malzemeler.length >= 3, d.id + ' süzülen malzeme az');
  assert.ok(o.malzemeler.every((m) => o.vitrin.malzemeler.some((x) => x.malzemeId === m)), d.id + ' süzülen malzeme tarifte yok');
  assert.ok(o.digerleri.length === 3 && o.digerleri.every((t) => d.filtre(t) && t.id !== o.vitrin.id), d.id + ' diğer tarifler hatalı');
  const elle = tv.TARIF_LISTESI.filter(d.filtre);
  assert.strictEqual(o.tarifSayisi, elle.length);
  assert.strictEqual(o.ortalamaSure, Math.round(elle.reduce((s, t) => s + t.hazirlamaSuresi, 0) / elle.length));
  for (const p of [d.koyu, d.acik]) for (const k of ['zemin', 'zemin2', 'isik', 'vurgu', 'metin', 'soluk', 'dugmeZemin', 'dugmeMetin']) assert.match(p[k], /^#[0-9A-F]{6}$/i, d.id + ' ' + k);
  rapor.push(`${d.ad}: ${o.tarifSayisi} tarif, ort. ${o.ortalamaSure} dk, vitrin "${o.vitrin.ad}"`);
}
// Tatlılar dünyası dışındaki dünyalar tatlı içermez; tatlı dünyası yalnızca tatlıdır.
for (const t of tv.TARIF_LISTESI) {
  if (t.kategori === 'Tatlı') assert.ok(!DUNYALAR.filter((d) => d.id !== 'tatli').some((d) => d.filtre(t)));
}
assert.ok(dunyaUygun(tv.TARIF_LISTESI[0], null));
assert.ok(dunyaKimligiMi('asya') && !dunyaKimligiMi('yok') && !dunyaKimligiMi(undefined));
// Kontrast: metin ile zemin arasında WCAG AA (4.5:1) kontrol
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const oran = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const d of DUNYALAR) for (const p of [d.koyu, d.acik]) {
  assert.ok(oran(p.metin, p.zemin) >= 7, d.id + ' metin kontrastı düşük ' + oran(p.metin, p.zemin).toFixed(2));
  assert.ok(oran(p.soluk, p.zemin) >= 4.5, d.id + ' soluk metin kontrastı düşük ' + oran(p.soluk, p.zemin).toFixed(2));
  assert.ok(oran(p.dugmeMetin, p.dugmeZemin) >= 4.5, d.id + ' düğme kontrastı düşük');
}
console.log(rapor.join('\n'));
console.log('V2 VİTRİN TESTLERİ GEÇTİ (6 dünya, gerçek arşiv, AA kontrast)');

// ── Fotoğraf varlıkları (src/gorsel/kayit-v2.ts): kimlikler, dosyalar ve gerçek tarif malzemeleri ──
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const kayit = fs.readFileSync(path.join(kok, 'src/gorsel/kayit-v2.ts'), 'utf8');
const blok = (ad) => kayit.slice(kayit.indexOf(`export const ${ad}`)).split('};')[0];
const tarifFoto = Object.fromEntries([...blok('V2_TARIF_FOTOGRAFLARI').matchAll(/(\w+): require\('([^']+)'\)/g)].map((m) => [m[1], m[2]]));
const malzFoto = Object.fromEntries([...blok('V2_MALZEME_FOTOGRAFLARI').matchAll(/(\w+): require\('([^']+)'\)/g)].map((m) => [m[1], m[2]]));
const vitrinMalz = Object.fromEntries([...blok('V2_VITRIN_MALZEMELERI').matchAll(/(\w+): \[([^\]]*)\]/g)].map((m) => [m[1], [...m[2].matchAll(/'(\w+)'/g)].map((x) => x[1])]));
for (const [id, yol] of [...Object.entries(tarifFoto), ...Object.entries(malzFoto)]) {
  assert.ok(fs.existsSync(path.join(kok, 'src/gorsel', yol)), id + ' görsel dosyası yok: ' + yol);
  assert.ok(yol.endsWith('.webp'), id + ' WebP değil');
}
const katalog = new Set(tv.KATALOG_BY_ID ? Object.keys(tv.KATALOG_BY_ID) : []);
for (const d of DUNYALAR) {
  const o = dunyaOzeti(d);
  assert.ok(tarifFoto[o.vitrin.id], d.id + ' vitrin tarifinin fotoğrafı yok: ' + o.vitrin.id);
  const liste = vitrinMalz[o.vitrin.id];
  assert.ok(liste && liste.length >= 5, d.id + ' süzülen malzeme listesi eksik');
  for (const m of liste) {
    assert.ok(malzFoto[m], m + ' malzeme fotoğrafı yok');
    assert.ok(katalog.has(m), m + ' katalogda yok');
    assert.ok(o.vitrin.malzemeler.some((x) => x.malzemeId === m), `${m}, "${o.vitrin.ad}" tarifinde gerçekten yok (uydurma malzeme katmanı)`);
  }
}
console.log(`V2 FOTOĞRAF TESTLERİ GEÇTİ (${Object.keys(tarifFoto).length} yemek, ${Object.keys(malzFoto).length} malzeme görseli, kimlikler katalogla uyumlu)`);
