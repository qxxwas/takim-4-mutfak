// Faz 2 — tarif öneri testleri (yerel algoritma + yapay zekâ yolu).
// Çalıştırma: npm test  (önce tsc ile .test-out üretilir)
// Rapor: tests/raporlar/faz2-oneri-testi.md (her çalıştırmada yeniden yazılır; beklenen ve gerçekleşen sonuçlar).
//
// Gerçek tarif ve stok verisi kullanılır (src/data). Tarih sabitlenir (2026-12-14) ki sonuçlar her gün aynı olsun.
// Yapay zekâ yolunda gerçek API çağrılmaz: model yerine davranışı bilinen "sahte" bir işlev verilir. Bu testler
// Gemini'nin cevap kalitesini değil, uygulamanın modele ne gönderdiğini ve modelden geleni nasıl denetlediğini ölçer.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const a = require('../.test-out/src/ai/asistan.js');
const v = require('../.test-out/src/lib/tarifVeri.js');
const u = require('../.test-out/src/lib/uyum.js');

const BUGUN_METIN = '2026-12-14';
const BUGUN = new Date(2026, 11, 14, 12, 0, 0);
const T = v.TARIF_LISTESI;
const KAT = v.KATALOG;
const AD = Object.fromEntries(KAT.map((m) => [m.ad, m.id]));
const ADI = Object.fromEntries(KAT.map((m) => [m.id, m.ad]));
const stok = a.varsayilanStok(BUGUN);
const id = (ad) => {
  const x = AD[ad];
  if (!x) throw new Error('Katalogda yok: ' + ad);
  return x;
};
const soruYap = (adlar) => `Elimde şu malzemeler var: ${adlar.join(', ')}. Bu malzemelerle hangi tarifleri yapabilirim? Seçtiğim malzemeleri en çok kullanan tarifleri öner ve kısaca nedenini açıkla.`;
const girdi = (adlar, ek = {}) => ({ soru: ek.soru ?? soruYap(adlar), fiyatlar: {}, stok, bugun: BUGUN, secilenMalzemeler: adlar.map(id), ...(ek.filtre ? { filtre: ek.filtre } : {}) });

/** Seçilen malzemelerle (tuz/karabiber hariç) en az bir ortak malzeme var mı? */
function ilgili(tarif, secIds) {
  return u.malzemeUyumu(tarif.malzemeler, secIds).puan > 0;
}
/** Filtrelere uyan tarifler arasında elde edilebilecek en yüksek uyum */
function enIyiUyum(secIds, filtre) {
  let en = 0;
  for (const t of T) {
    if (filtre?.kategori && t.kategori !== filtre.kategori) continue;
    if (filtre?.azamiSure && t.hazirlamaSuresi > filtre.azamiSure) continue;
    en = Math.max(en, u.malzemeUyumu(t.malzemeler, secIds).puan);
  }
  return en;
}

// ── 30 kombinasyon: seçilen malzemeler + insan tarafından yazılmış beklenti ──
const VAKALAR = [
  { m: ['domates', 'soğan'], b: 'Domates ve soğanın birlikte geçtiği tarifler (çorba, sebze yemeği)' },
  { m: ['yumurta', 'kıyma'], b: 'Kıyma ve yumurtanın birlikte geçtiği tarifler (köfte, kıymalı yumurta)' },
  { m: ['makarna', 'domates'], b: 'Domatesli makarna tarifleri' },
  { m: ['tavuk göğsü', 'havuç'], b: 'Tavuklu ve havuçlu tarifler; tavuksuz salata önerilmemeli' },
  { m: ['bulgur', 'salça'], b: 'Bulgur pilavı türleri' },
  { m: ['kırmızı lahana', 'havuç'], b: 'Lahana salatası türleri (lahana burada gerçekten seçildi)' },
  { m: ['ton balığı', 'domates'], b: 'Ton balıklı ve domatesli tarifler' },
  { m: ['karalahana'], b: 'Karalahana kullanan tarifler (Karalahana Çorbası burada beklenen bir sonuç)' },
  { m: ['kırmızı mercimek', 'soğan'], b: 'Mercimek çorbası / mercimekli yemekler' },
  { m: ['nohut', 'tahin'], b: 'Humus ve benzeri nohut-tahinli tarifler' },
  { m: ['patlıcan', 'kıyma'], b: 'Karnıyarık, musakka gibi patlıcanlı-kıymalı tarifler' },
  { m: ['ıspanak', 'yumurta'], b: 'Ispanaklı yumurta / ıspanaklı börek türleri' },
  { m: ['pirinç', 'tereyağı'], b: 'Tereyağlı pirinç pilavı türleri' },
  { m: ['un', 'yumurta', 'süt'], b: 'Krep, pankek, hamur tatlısı gibi un-yumurta-süt tarifleri' },
  { m: ['levrek', 'limon'], b: 'Levrekli balık tarifleri' },
  { m: ['kabak', 'yumurta', 'un'], b: 'Mücver ve kabaklı hamur işleri' },
  { m: ['mantar', 'krema'], b: 'Kremalı mantar tarifleri (çorba, makarna sosu)' },
  { m: ['tavuk but', 'patates'], b: 'Fırında tavuk-patates türleri' },
  { m: ['avokado', 'domates'], b: 'Guacamole, avokadolu salata' },
  { m: ['yoğurt', 'salatalık', 'sarımsak'], b: 'Cacık / tzatziki' },
  { m: ['elma', 'tarçın'], b: 'Elmalı-tarçınlı tatlılar' },
  { m: ['dana bonfile'], b: 'Bonfileli et yemekleri' },
  { m: ['kuru fasulye', 'soğan'], b: 'Kuru fasulye yemekleri' },
  { m: ['beyaz peynir', 'maydanoz'], b: 'Peynirli-maydanozlu börek, salata, kahvaltılık' },
  { m: ['karides', 'sarımsak'], b: 'Sarımsaklı karides tarifleri' },
  { m: ['muz', 'bitter çikolata'], b: 'Muzlu / çikolatalı tatlılar' },
  { m: ['kuzu eti'], b: 'Kuzu etli yemekler' },
  { m: ['petibör bisküvi', 'ceviz içi'], b: 'Bisküvili / cevizli tatlılar' },
  { m: ['midye', 'limon'], b: 'Midye tarifleri' },
  { m: ['tuz', 'karabiber'], b: 'Yalnızca temel baharat seçildi: tuz ve karabiberi kullanan tarifler (temel malzeme kuralı)' },
  // Uygun tarif OLMAMASI beklenen vakalar (filtre ya da diyet çelişkisi)
  { m: ['kıyma'], filtre: { kategori: 'Tatlı' }, bos: true, b: 'Kıymalı tatlı yok → "uygun tarif bulunamadı" bilgisi' },
  { m: ['kuzu eti'], filtre: { kategori: 'Çorba', azamiSure: 10 }, bos: true, b: '10 dakikada kuzu etli çorba yok → bilgi mesajı' },
  { m: ['kıyma'], soru: 'Elimde kıyma var, vegan bir tarif öner.', bos: true, b: 'Kıyma + vegan çelişkisi → bilgi mesajı (ilgisiz vegan tarif gösterilmez)' },
];

const satirlar = [];
const sayac = {};
let gecen = 0;
let kalan = 0;
const hatalar = [];

(async () => {
  VAKALAR.forEach((vk, i) => {
    const g = girdi(vk.m, vk);
    const secIds = g.secilenMalzemeler;
    const y = a.algoritmikYanit(g);
    const ids = y.tarifIdleri;
    const tarifler = ids.map((x) => v.tarifBul(x));
    const kontroller = [];
    const ekle = (ad, ok) => kontroller.push({ ad, ok });
    if (vk.bos) {
      ekle('liste boş', ids.length === 0);
      ekle('uygunYok bayrağı', y.uygunYok === true);
    } else {
      ekle('en az 1 öneri', ids.length > 0);
      ekle('her öneri seçilenlerden en az birini içeriyor', tarifler.every((t) => ilgili(t, secIds)));
      const ilkUyum = ids.length ? u.malzemeUyumu(tarifler[0].malzemeler, secIds).puan : 0;
      ekle('ilk öneri ulaşılabilir en yüksek uyumda', ilkUyum === enIyiUyum(secIds, vk.filtre));
      const hepsiSecili = T.some((t) => u.malzemeUyumu(t.malzemeler, secIds).seciliKapsama === 1);
      if (hepsiSecili) ekle('ilk öneri seçilenlerin hepsini kullanıyor', u.malzemeUyumu(tarifler[0].malzemeler, secIds).seciliKapsama === 1);
      const uyumlar = tarifler.map((t) => u.malzemeUyumu(t.malzemeler, secIds).puan);
      ekle('uyuma göre azalan sıralı', uyumlar.every((x, k) => k === 0 || uyumlar[k - 1] >= x));
      ekle('aynı girdi → aynı sonuç', JSON.stringify(a.algoritmikYanit(g).tarifIdleri) === JSON.stringify(ids));
    }
    for (const x of ids) sayac[x] = (sayac[x] ?? 0) + 1;
    const ok = kontroller.every((k) => k.ok);
    ok ? gecen++ : kalan++;
    if (!ok) hatalar.push(`${i + 1}. ${vk.m.join(' + ')}: ${kontroller.filter((k) => !k.ok).map((k) => k.ad).join(', ')}`);
    const gercek = ids.length
      ? tarifler.map((t) => `${t.ad} (uyum %${u.malzemeUyumu(t.malzemeler, secIds).puan}; ortak: ${u.malzemeUyumu(t.malzemeler, secIds).eslesen.map((x) => ADI[x]).join(', ')})`).join('<br>')
      : `Öneri yok — "${a.UYGUN_TARIF_YOK}"`;
    const filtreYazi = vk.filtre ? Object.entries(vk.filtre).map(([k, d]) => `${k}: ${d}`).join(', ') : vk.soru ? 'soru: "vegan"' : '—';
    satirlar.push(`| ${i + 1} | ${vk.m.join(' + ')} | ${filtreYazi} | ${vk.b} | ${gercek} | ${ok ? 'GEÇTİ' : 'KALDI: ' + kontroller.filter((k) => !k.ok).map((k) => k.ad).join(', ')} |`);
  });

  // ── Tek bir tarifin her şeye önerilmemesi (kara lahana hatası) ──
  const enSik = Object.entries(sayac).sort((x, y) => y[1] - x[1]);
  const sinir = 4;
  const tekrar = enSik.filter(([, n]) => n > sinir);
  const karaLahanaGorulen = VAKALAR.filter((vk) => !vk.bos && a.algoritmikYanit(girdi(vk.m, vk)).tarifIdleri.includes('t546')).map((vk) => vk.m.join('+'));
  const karaLahanaYalnizIlgili = karaLahanaGorulen.every((s) => /karalahana|mısır unu|kuru fasulye/.test(s));

  // ── SKT bonusu uyumu bozamaz ──
  // Kırmızı lahananın SKT'si yarın: domates + soğan seçilince lahana tarifi çıkmamalı, ilk öneri en yüksek uyumda kalmalı.
  const sktStok = stok.map((s) => (s.malzemeId === 'M040' ? { ...s, son_kullanma: '2026-12-15' } : s));
  const sg = { ...girdi(['domates', 'soğan']), stok: sktStok };
  const sktSonuc = a.adaylariSirala(sg, 24);
  const sktOk1 = sktSonuc.every((x) => x.ozet.malzemeIdleri.includes('M001') || x.ozet.malzemeIdleri.includes('M002'));
  const sktOk2 = sktSonuc.every((x, k) => k === 0 || sktSonuc[k - 1].uyum >= x.uyum);
  // Aynı uyumdakiler arasında SKT'si yaklaşan malzemeyi kullanan öne geçebilir (israfı azaltma amacı korunur).
  const sktOk = sktOk1 && sktOk2;

  // ── Yapay zekâ yolu (sahte model) ──
  const yz = [];
  {
    // 1) Modele giden kartların hepsi seçilen malzemelerle ilgili olmalı; Karalahana Çorbası (t546) bağlama girmemeli.
    let giden = '';
    const g = girdi(['domates', 'soğan']);
    const r = await a.asistanYanitla(g, async (sis, kul) => {
      giden = kul;
      return JSON.stringify({ cevap: 'Domates çorbası ve fasulye uygun.', ids: ['t546', 't01', 'yok'] });
    });
    const kartIdleri = giden.split('\n').filter((l) => /^t\d+\|/.test(l)).map((l) => l.split('|')[0]);
    yz.push({ ad: 'Bağlamdaki tüm kartlar seçilen malzemelerle ilgili (' + kartIdleri.length + ' kart)', ok: kartIdleri.length > 0 && kartIdleri.every((x) => ilgili(v.tarifBul(x), g.secilenMalzemeler)) });
    yz.push({ ad: 'Model bağlam dışı t546 (Karalahana Çorbası) ve uydurma "yok" kimliğini döndürse de elenir', ok: !(r.tarifIdleri ?? []).includes('t546') && !(r.tarifIdleri ?? []).includes('yok') });
    yz.push({ ad: 'Bağlamdaki geçerli kimlik (t01) kabul edilir ve kaynak "model"', ok: (r.tarifIdleri ?? []).includes('t01') && r.kaynak === 'model' });
    yz.push({ ad: 'Bağlam 20–30 kart', ok: kartIdleri.length >= 20 && kartIdleri.length <= 30 });
  }
  {
    // 2) Uygun aday yoksa model hiç çağrılmaz.
    let cagrildi = false;
    const r = await a.asistanYanitla(girdi(['kıyma'], { filtre: { kategori: 'Tatlı' } }), async () => {
      cagrildi = true;
      return '{}';
    });
    yz.push({ ad: 'Uygun aday yokken model çağrılmaz, uygunYok bilgisi döner', ok: !cagrildi && r.uygunYok === true && (r.tarifIdleri ?? []).length === 0 });
  }
  {
    // 3) Model kotası doluysa (429) algoritmaya düşülür; sonuç algoritmik yanıtla aynıdır ve yapay zekâ yorumu yoktur.
    const g = girdi(['patlıcan', 'kıyma']);
    const r = await a.asistanYanitlaYedekli(g, async () => {
      throw new a.AsistanHatasi('KOTA', 'Kota doldu.', 429);
    });
    const alg = a.algoritmikYanit(g);
    yz.push({ ad: 'Model hatasında (429) algoritmik öneriye düşülür, yorum üretilmez', ok: r.kaynak === 'algoritma' && r.cevap === '' && JSON.stringify(r.tarifIdleri) === JSON.stringify(alg.tarifIdleri) && !!r.yzHatasi });
  }
  {
    // 4) Model boş/bozuk yanıt verirse uydurma öneri çıkmaz.
    const r = await a.asistanYanitla(girdi(['nohut', 'tahin']), async () => 'bozuk yanıt');
    yz.push({ ad: 'Bozuk model yanıtında tarif kimliği uydurulmaz', ok: (r.tarifIdleri ?? []).length === 0 && r.kaynak === 'kod-yedek' });
  }
  {
    // 5) "Sor" ekranı: malzeme seçilmeden yazılan soruda da (metinden çıkarılan malzeme) ilgisiz tarif gelmez.
    const g = { soru: 'Elimde karides ve sarımsak var, ne pişirebilirim?', fiyatlar: {}, stok, bugun: BUGUN };
    const ad = a.adaylariSirala(g, 24);
    yz.push({ ad: '"Sor" sorusundaki malzemeler (karides, sarımsak) aday seçiminde kullanılır', ok: ad.length > 0 && ad.every((x) => x.ozet.malzemeIdleri.includes(id('karides')) || x.ozet.malzemeIdleri.includes(id('sarımsak'))) });
  }

  // ── Rapor ──
  const yzSatir = yz.map((x, i) => `| Y${i + 1} | ${x.ad} | ${x.ok ? 'GEÇTİ' : 'KALDI'} |`).join('\n');
  const rapor = `# Faz 2 — Tarif öneri testi

Otomatik üretildi: \`npm test\` (tests/oneri.test.js). Tarih sabit: ${BUGUN_METIN}. Veri: ${T.length} tarif, ${KAT.length} malzeme, varsayılan stok (${stok.length} kalem).

## Yöntem
- Her vaka, ana sayfadaki "Yapay zekâ ile tarif oluştur" düğmesinin gönderdiği soruyla aynı biçimde çalıştırıldı.
- "Gerçekleşen", yapay zekâya ulaşılamadığında kullanıcının gördüğü yerel (algoritmik) ilk 3 öneridir. Yapay zekâ da yalnızca aynı kurallarla seçilmiş adaylar arasından seçim yapar (Y1–Y5).
- Uyum puanı: seçilenlerin kullanılma oranı × 50 + tarifin ana malzemelerinde seçilenlerin oranı × 25 + gram payı × 25 (src/lib/uyum.ts). Tuz/karabiber, başka malzeme de seçildiyse uyum sayılmaz.
- Otomatik kontroller (her vaka): her öneri seçilenlerden en az birini içerir; ilk öneri ulaşılabilir en yüksek uyumdadır; seçilenlerin hepsini kullanan tarif varsa ilk sıradadır; liste uyuma göre azalan sıralıdır; aynı girdi aynı sonucu verir. Boş beklenen vakalarda liste boştur ve "uygun tarif yok" bilgisi döner.

## Sonuç: ${gecen}/${VAKALAR.length} vaka geçti

| # | Seçilen malzemeler | Filtre | Beklenen | Gerçekleşen (ilk 3) | Durum |
|---|---|---|---|---|---|
${satirlar.join('\n')}

## Tekrar kontrolü (kara lahana hatası)
- ${VAKALAR.length} vakada bir tarifin en fazla ${sinir} vakada önerilmesine izin verildi. En sık önerilenler: ${enSik.slice(0, 5).map(([x, n]) => `${v.tarifBul(x).ad} (${n})`).join(', ')}.
- Sınırı aşan tarif: ${tekrar.length ? tekrar.map(([x, n]) => `${v.tarifBul(x).ad} (${n})`).join(', ') : 'yok'}.
- Karalahana Çorbası (t546) yalnızca şu vakalarda önerildi: ${karaLahanaGorulen.length ? karaLahanaGorulen.join('; ') : 'hiçbiri'} (yalnızca karalahana ya da tarifin kendi malzemeleri seçildiğinde beklenir).

## SKT bonusu
- Kırmızı lahananın SKT'si yarına çekildi, domates + soğan seçildi: ilk 24 adayın hepsi domates ya da soğan içeriyor: ${sktOk1 ? 'EVET' : 'HAYIR'}; adaylar uyuma göre sıralı: ${sktOk2 ? 'EVET' : 'HAYIR'}.

## Yapay zekâ yolu (sahte model ile; gerçek Gemini çağrılmadı)
| # | Kontrol | Durum |
|---|---|---|
${yzSatir}

## Bu testlerin ölçmediği
- Gerçek Gemini yanıtlarının kalitesi ve süresi (Faz 3'te gerçek anahtarla ölçülecek).
- Kullanıcının kendi cihazındaki stok (testte varsayılan stok kullanıldı).
`;
  const yol = path.join(__dirname, 'raporlar');
  fs.mkdirSync(yol, { recursive: true });
  fs.writeFileSync(path.join(yol, 'faz2-oneri-testi.md'), rapor);

  // ── Doğrulamalar ──
  assert.ok(VAKALAR.length >= 25, 'en az 25 kombinasyon');
  assert.deepStrictEqual(hatalar, [], 'Kalan vakalar:\n' + hatalar.join('\n'));
  assert.deepStrictEqual(tekrar, [], 'Bir tarif çok sık öneriliyor');
  assert.ok(karaLahanaYalnizIlgili, 'Karalahana Çorbası ilgisiz seçimde önerildi: ' + karaLahanaGorulen.join('; '));
  assert.ok(sktOk, 'SKT bonusu uyumu bozdu');
  for (const x of yz) assert.ok(x.ok, 'Yapay zekâ yolu: ' + x.ad);
  console.log(`ÖNERİ TESTLERİ GEÇTİ (${gecen}/${VAKALAR.length} kombinasyon, ${yz.length} yapay zekâ yolu kontrolü) → tests/raporlar/faz2-oneri-testi.md`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
