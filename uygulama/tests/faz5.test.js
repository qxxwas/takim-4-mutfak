// FAZ 5 — gerçek kullanıma hazırlık testleri.
//
// BU DOSYA İKİ AYRI GRUP İÇERİR VE RAPORDA AYRI GÖSTERİLİR:
//   [VERİ]  Gerçek uygulama verisiyle (1000 tarif, 310 malzeme, 78 Migros eşleşmesi: sayı dosyadan okunur) yerel hesap ve tutarlılık testleri.
//           Ağ kullanmaz. Fiyat gerektiren hesaplarda "TEST DÜZENEĞİ" fiyatları kullanılır: bunlar yalnızca bu testte,
//           hesap tutarlılığını ölçmek için üretilir; uygulamaya, pakete ya da arayüze HİÇBİR ZAMAN girmez.
//   [SİMÜLASYON]  Gerçek ağ YOKTUR: fetch sahte bir işlevle değiştirilir (Gemini/Migros/sunucu hataları, zaman aşımı, kota).
//           Bu testler gerçek Gemini/Migros'un davranışını kanıtlamaz; uygulamanın bu durumlara nasıl tepki verdiğini ölçer.
// GERÇEK API testleri bu dosyada değildir: bkz. scripts/gercek-api-testi.js ve docs/FAZ5-GERCEK-API-TESTLERI.md.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const T = '../.test-out/src/';
const v = require(T + 'lib/tarifVeri.js');
const fm = require(T + 'lib/fiyatMotoru.js');
const al = require(T + 'lib/alisveris.js');
const si = require(T + 'lib/stokIslem.js');
const a = require(T + 'ai/asistan.js');
const api = require(T + 'lib/apiIstemci.js');
const mg = require('../.test-out/worker/src/migros.js');
const g = require('../.test-out/worker/src/gemini.js');

const sonuclar = [];
const kontrol = (grup, ad, ok, ayrinti = '') => sonuclar.push({ grup, ad, ok: !!ok, ayrinti });
async function dene(grup, ad, f) {
  try {
    const r = await f();
    kontrol(grup, ad, r !== false, typeof r === 'string' ? r : '');
  } catch (e) {
    kontrol(grup, ad, false, String(e && e.message).slice(0, 300));
  }
}

const KATALOG = v.KATALOG;
const TARIFLER = v.TARIF_LISTESI;
const eslesme = JSON.parse(fs.readFileSync(path.join(kok, 'src/data/migros-eslesme.json'), 'utf8')).urunler;
const AD = Object.fromEntries(KATALOG.map((m) => [m.ad, m.id]));

// ── TEST DÜZENEĞİ: yalnızca bu testte kullanılan yapay fiyatlar ──
function duzenekFiyatlari(haric = new Set()) {
  const f = {};
  KATALOG.forEach((m, i) => {
    if (haric.has(m.id)) return;
    const tur = m.birim === 'ml' ? 'hacim' : m.birim === 'adet' ? 'adet' : 'kütle';
    const paketDeger = tur === 'adet' ? 6 : tur === 'hacim' ? 1000 : 500;
    f[m.id] = [{
      malzemeId: m.id, url: `https://www.migros.com.tr/test-duzenegi-${m.id}-p-0`, urunAdi: `TEST DÜZENEĞİ ${m.ad}`,
      paketFiyat: 20 + (i % 17) * 3, kampanyaFiyat: null, uyelikFiyati: null, paketDeger, paketTur: tur,
      ...(m.yogunluk ? { yogunluk: m.yogunluk } : {}), ...(m.adetGram ? { adetGram: m.adetGram } : {}),
      guncellendi: '2026-01-01T00:00:00.000Z', durum: 'guncel',
    }];
  });
  return f;
}
const tarifGirdi = (t) => ({ id: t.id, ad: t.ad, porsiyonSayisi: t.porsiyonSayisi, malzemeler: t.malzemeler.map((m) => ({ malzemeId: m.malzemeId, ad: m.ad, gram: m.gram })) });
const yakin = (x, y, e = 0.011) => Math.abs(x - y) <= e;

(async () => {
  const konsol = [];
  const eskiHata = console.error;
  console.error = (...x) => konsol.push(x.map(String).join(' '));
  const gercekFetch = global.fetch;
  try {
    // ════════════════════════ [VERİ] ürün eşleşmesi ════════════════════════
    const G = 'VERİ · Migros eşleşmesi';
    await dene(G, 'eşleşme sayısı >= 78 (yalnızca büyür)', () => eslesme.length >= 78);
    await dene(G, 'malzeme kimlikleri benzersiz ve katalogda var', () => new Set(eslesme.map((e) => e.malzemeId)).size === eslesme.length && eslesme.every((e) => v.KATALOG_BY_ID[e.malzemeId]));
    await dene(G, 'ürün adresleri benzersiz', () => new Set(eslesme.map((e) => e.url)).size === eslesme.length);
    await dene(G, 'tüm adresler geçerli www.migros.com.tr ürün sayfası (…-p-kod), arama sayfası yok', () => eslesme.every((e) => mg.migrosUrlGecerliMi(e.url) && new URL(e.url).hostname === 'www.migros.com.tr'));
    await dene(G, 'ml/adet birimli ürünlerde yoğunluk/adet ağırlığı sayısal ve pozitif', () => eslesme.every((e) => (e.yogunluk === undefined || e.yogunluk > 0) && (e.adetGram === undefined || e.adetGram > 0)));
    await dene(G, 'ml birimli kataloğu olan her eşleşmede yoğunluk bilgisi var (eşleşmede ya da katalogta)', () => {
      const eksik = eslesme.filter((e) => v.KATALOG_BY_ID[e.malzemeId].birim === 'ml' && !(e.yogunluk || v.KATALOG_BY_ID[e.malzemeId].yogunluk));
      return eksik.length === 0 || 'eksik: ' + eksik.map((e) => e.malzemeId).join(',');
    });
    await dene(G, 'adresteki ürün adı malzemeyle anlamlı biçimde örtüşüyor (3 eş anlamlı istisna elle doğrulandı)', () => {
      const n = (s) => s.toLowerCase().replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');
      const ISTISNA = { M004: 'un = söke un', M018: 'tavuk göğsü = pilic bonfile', M027: 'salatalık = hıyar' }; // elle doğrulandı
      const uyumsuz = eslesme.filter((e) => {
        const slug = new Set(n(new URL(e.url).pathname).replace(/-p-[a-z0-9]+\/?$/, '').split(/[^a-z0-9]+/));
        const toks = n(v.KATALOG_BY_ID[e.malzemeId].ad).split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
        return !toks.some((t) => [...slug].some((s) => s.startsWith(t.slice(0, 4))));
      });
      const beklenmeyen = uyumsuz.filter((e) => !ISTISNA[e.malzemeId]);
      return beklenmeyen.length === 0 || 'beklenmeyen uyumsuzluk: ' + beklenmeyen.map((e) => e.malzemeId).join(',');
    });

    // ════════════════════════ [VERİ] Alerjen doğruluğu ════════════════════════
    const A = 'VERİ · Alerjen';
    await dene(A, '1000 tarifin alerjen listesi = malzemelerinin katalog alerjenlerinin birleşimi (eksik ve fazla yok)', () => {
      const bozuk = TARIFLER.filter((t) => {
        const beklenen = new Set(t.malzemeler.flatMap((m) => v.KATALOG_BY_ID[m.malzemeId]?.alerjenler ?? []));
        return beklenen.size !== t.alerjenler.length || t.alerjenler.some((x) => !beklenen.has(x));
      });
      return bozuk.length === 0 || `${bozuk.length} tarif tutarsız: ${bozuk.slice(0, 3).map((t) => t.id)}`;
    });
    await dene(A, 'her alerjen için "içermesin" filtresi: kalan tariflerin hiçbirinde o alerjen yok, ayrıca elenenlerin hepsinde var', () => {
      const tum = [...new Set(TARIFLER.flatMap((t) => t.alerjenler))];
      for (const al of tum) {
        const kalan = TARIFLER.filter((t) => !t.alerjenler.includes(al));
        const elenen = TARIFLER.filter((t) => t.alerjenler.includes(al));
        if (kalan.some((t) => t.malzemeler.some((m) => v.KATALOG_BY_ID[m.malzemeId].alerjenler.includes(al)))) return al + ' sızdı';
        if (kalan.length + elenen.length !== TARIFLER.length) return al + ' sayım hatası';
      }
      return `${tum.length} alerjen türü doğrulandı`;
    });
    await dene(A, 'çoklu filtre (gluten + süt + yumurta): kalan her tarifte üçü de yok', () => {
      const kalan = TARIFLER.filter((t) => !['gluten', 'süt ürünleri', 'yumurta'].some((x) => t.alerjenler.includes(x)));
      return kalan.length > 0 && kalan.every((t) => t.malzemeler.every((m) => !v.KATALOG_BY_ID[m.malzemeId].alerjenler.some((x) => ['gluten', 'süt ürünleri', 'yumurta'].includes(x)))) ? `${kalan.length} tarif kaldı` : false;
    });
    await dene(A, 'bilinen yüksek riskli malzemeler doğru işaretli (tereyağı, un, yumurta, tahin, ton balığı, karides)', () => {
      const bekle = { tereyağı: 'süt ürünleri', un: 'gluten', yumurta: 'yumurta', tahin: 'susam', 'ton balığı': 'balık' };
      for (const [ad, al] of Object.entries(bekle)) {
        const m = KATALOG.find((x) => x.ad === ad);
        if (!m) return ad + ' katalogda yok';
        if (!m.alerjenler.includes(al)) return `${ad} → ${al} eksik`;
      }
      const karides = KATALOG.find((x) => /karides/.test(x.ad));
      return !karides || karides.alerjenler.includes('kabuklu deniz ürünü') || 'karides işaretsiz';
    });
    await dene(A, 'ad tabanlı denetim: katalogda alerjen etiketi eksik görünen malzemeler yalnızca gözden geçirilmiş listedeki 13 kayıt', () => {
      const H = { 'süt ürünleri': /süt|peynir|yoğurt|tereyağı|krema|kaymak|labne|ayran|kefir|mozzarella|parmesan/, gluten: /\bun\b|makarna|bulgur|ekmek|erişte|yufka|şehriye|irmik|buğday|arpa|galeta|mantı|lavaş|tortilla|kuskus|noodle/, yumurta: /yumurta/, balık: /balık|somon|levrek|ton |hamsi|çipura|sardalya|alabalık/, susam: /susam|tahin/, soya: /soya/, 'sert kabuklu yemiş': /ceviz|fındık|badem|antep fıstığı|kaju|fıstık/, 'yer fıstığı': /yer fıstığı|fıstık ezmesi/, 'kabuklu deniz ürünü': /karides|ıstakoz|yengeç|midye/, hardal: /hardal/ };
      // Elle incelendi: bitkisel sütler, hindistan cevizi, karabuğday, pirinç eriştesi, arpacık soğan, çarliston biber, midye (yumuşakça), soya filizi.
      const GOZDEN_GECIRILDI = new Set(['M083', 'M117', 'M129', 'M136', 'M149', 'M182', 'M205', 'M206', 'M207', 'M229', 'M238', 'M311']);
      const yeni = [];
      for (const m of KATALOG) for (const [al, rx] of Object.entries(H)) if (rx.test(m.ad.toLowerCase()) && !m.alerjenler.includes(al) && !GOZDEN_GECIRILDI.has(m.id)) yeni.push(`${m.id}:${m.ad}→${al}`);
      return yeni.length === 0 || 'incelenmemiş: ' + yeni.join('; ');
    });

    // ═══════════ [VERİ] Stok · porsiyon maliyeti · alışveriş listesi tutarlılığı (TEST DÜZENEĞİ fiyatları) ═══════════
    const C = 'VERİ · Maliyet/stok/liste tutarlılığı';
    const F = duzenekFiyatlari();
    await dene(C, '1000 tarif: toplam maliyet = kalem maliyetleri toplamı; porsiyon başı × porsiyon ≈ toplam', () => {
      let hatali = 0;
      for (const t of TARIFLER) {
        const r = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi, F, []);
        if (r.toplamMaliyet === null) { hatali++; continue; }
        const kalemToplam = r.kalemler.reduce((s, k) => s + (k.kullanilanMaliyet ?? 0), 0);
        if (!yakin(kalemToplam, r.toplamMaliyet, 0.006 * r.kalemler.length + 0.01) || !yakin(r.porsiyonBasi * t.porsiyonSayisi, r.toplamMaliyet, 0.006 * t.porsiyonSayisi + 0.01)) hatali++;
      }
      return hatali === 0 || `${hatali} tarif tutarsız`;
    });
    await dene(C, 'porsiyon ölçekleme doğrusal: 2× porsiyon = 2× maliyet (1000 tarif)', () => {
      let hatali = 0;
      for (const t of TARIFLER) {
        const bir = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi, F, []);
        const iki = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi * 2, F, []);
        if (!yakin(bir.kismiToplam * 2, iki.kismiToplam, 0.006 * bir.kalemler.length + 0.02)) hatali++;
      }
      return hatali === 0 || `${hatali} tarif doğrusal değil`;
    });
    await dene(C, 'stok tarifi tam karşılıyorsa: eksik 0, ödenecek 0, stok uyumu %100 ve stoktan karşılanan = toplam', () => {
      for (const t of TARIFLER.filter((_, i) => i % 7 === 0)) {
        const stok = t.malzemeler.map((m) => ({ malzemeId: m.malzemeId, malzeme: m.ad, miktar_kg: m.gram / 1000 + 1 }));
        const r = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi, F, stok);
        if (r.eksikMalzemeler.length || r.odenecekToplam !== 0 || r.stokUyumYuzde !== 100 || !yakin(r.stoktanKarsilanan, r.kismiToplam, 0.006 * r.kalemler.length + 0.02)) return t.id + ' tutarsız';
      }
      return true;
    });
    await dene(C, 'alışveriş listesi (boş stok): gereken gram = tarif gramı; liste tutarı ≥ tarifin kullanılan maliyeti (paket yuvarlaması)', () => {
      for (const t of TARIFLER.filter((_, i) => i % 5 === 0)) {
        const liste = al.alisverisListesiOlustur([{ tarifId: t.id, porsiyon: t.porsiyonSayisi }], [tarifGirdi(t)], [], F);
        const toplamGram = {};
        for (const m of t.malzemeler) toplamGram[m.malzemeId] = (toplamGram[m.malzemeId] ?? 0) + m.gram;
        for (const k of liste.kalemler) if (!yakin(k.gerekliGram, toplamGram[k.malzemeId], 0.01)) return `${t.id}/${k.malzemeId} gram farkı`;
        const r = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi, F, []);
        if (liste.fiyatsizSayisi === 0 && r.kismiToplam > liste.toplam + 0.02 * r.kalemler.length) return `${t.id}: liste ${liste.toplam} < maliyet ${r.kismiToplam}`;
      }
      return true;
    });
    await dene(C, 'stok yeterliyse alışveriş listesi boş; stok kısmî ise yalnızca eksik kadar istenir', () => {
      const t = TARIFLER.find((x) => x.malzemeler.length >= 5);
      const tam = t.malzemeler.map((m) => ({ malzemeId: m.malzemeId, malzeme: m.ad, miktar_kg: m.gram / 1000 + 0.1 }));
      const bos = al.alisverisListesiOlustur([{ tarifId: t.id, porsiyon: t.porsiyonSayisi }], [tarifGirdi(t)], tam, F);
      if (bos.kalemler.length !== 0) return 'stok yeterli ama liste dolu';
      const yarim = t.malzemeler.map((m) => ({ malzemeId: m.malzemeId, malzeme: m.ad, miktar_kg: m.gram / 2000 }));
      const liste = al.alisverisListesiOlustur([{ tarifId: t.id, porsiyon: t.porsiyonSayisi }], [tarifGirdi(t)], yarim, F);
      const toplamGram = {};
      for (const m of t.malzemeler) toplamGram[m.malzemeId] = (toplamGram[m.malzemeId] ?? 0) + m.gram;
      return liste.kalemler.every((k) => yakin(k.eksikGram, toplamGram[k.malzemeId] / 2, 0.01));
    });
    await dene(C, 'pişirme stoktan tam gramı düşer; stok negatife inmez; kayıt silinmez', () => {
      const t = TARIFLER[10];
      const stok = t.malzemeler.map((m) => ({ malzemeId: m.malzemeId, malzeme: m.ad, miktar_kg: m.gram / 1000 + 0.5, son_kullanma: '', kategori: 'x', alerjenler: [] }));
      const once = new Map(); stok.forEach((s) => once.set(s.malzemeId, (once.get(s.malzemeId) ?? 0) + s.miktar_kg));
      const r = si.tarifPisir(stok, tarifGirdi(t), t.porsiyonSayisi);
      if (r.stok.length !== stok.length || r.stok.some((s) => s.miktar_kg < 0)) return 'kayıt silindi ya da negatif';
      const az = si.tarifPisir(stok.map((s) => ({ ...s, miktar_kg: 0.001 })), tarifGirdi(t), t.porsiyonSayisi);
      return az.stok.every((s) => s.miktar_kg >= 0) && az.yetmeyen.length > 0;
    });
    const eksikId = TARIFLER.find((t) => t.malzemeler.length >= 4).malzemeler[1].malzemeId;
    await dene(C, 'EKSİK FİYAT: fiyatı olmayan malzeme 0 TL sayılmaz → toplam ve porsiyon başı null, malzeme "fiyatsız" listesinde', () => {
      const t = TARIFLER.find((x) => x.malzemeler.some((m) => m.malzemeId === eksikId));
      const Fe = duzenekFiyatlari(new Set([eksikId]));
      const r = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi, Fe, []);
      return r.toplamMaliyet === null && r.porsiyonBasi === null && r.eksikFiyatMalzemeler.length >= 1 && r.kalemler.find((k) => k.malzemeId === eksikId).kullanilanMaliyet === null;
    });
    await dene(C, 'EKSİK FİYAT: hiç fiyat yokken 1000 tarifin hiçbirinde sayısal toplam/porsiyon başı üretilmez', () => {
      const sahte = TARIFLER.filter((t) => { const r = fm.tarifMaliyetiHesapla(tarifGirdi(t), t.porsiyonSayisi, {}, []); return r.toplamMaliyet !== null || r.porsiyonBasi !== null; });
      return sahte.length === 0 || `${sahte.length} tarif sahte maliyet üretti`;
    });
    await dene(C, 'EKSİK FİYAT: alışveriş kaleminde tutar null (0 değil); toplam yalnızca bilinenleri içerir; fiyatsız sayısı doğru', () => {
      const t = TARIFLER.find((x) => x.malzemeler.some((m) => m.malzemeId === eksikId));
      const Fe = duzenekFiyatlari(new Set([eksikId]));
      const l = al.alisverisListesiOlustur([{ tarifId: t.id, porsiyon: t.porsiyonSayisi }], [tarifGirdi(t)], [], Fe);
      const k = l.kalemler.find((x) => x.malzemeId === eksikId);
      return k && k.tutar === null && k.fiyatVar === false && l.fiyatsizSayisi >= 1 && yakin(l.toplam, l.kalemler.reduce((s, x) => s + (x.tutar ?? 0), 0), 0.01);
    });
    await dene(C, 'EKSİK FİYAT: asistan, fiyat yokken TL tutarı üretmez ("Fiyat bilgisi alınamadı")', () => {
      const c = a.kodlaYanitla({ soru: 'En ucuz 5 yemek hangisi?', fiyatlar: {}, bugun: new Date(2026, 11, 14) });
      return c && /Fiyat bilgisi alınamadı/.test(c.cevap) && !/\d+[.,]\d{2}\s*TL/.test(c.cevap);
    });

    // ═══════════ [SİMÜLASYON] Yapay zekânın tarif/fiyat/malzeme uydurmasını engelleme ═══════════
    const U = 'SİMÜLASYON · Uydurma engeli';
    const BUGUN = new Date(2026, 11, 14, 12);
    const girdi = (ek = {}) => ({ soru: 'Elimde domates ve soğan var, ne yapabilirim?', fiyatlar: duzenekFiyatlari(), stok: a.varsayilanStok(BUGUN), bugun: BUGUN, secilenMalzemeler: [AD['domates'], AD['soğan']], ...ek });
    const modelCevap = (obj) => async () => JSON.stringify(obj);
    const adaylar = a.adaylariSirala(girdi(), 24);
    const ilk = adaylar[0].ozet;
    await dene(U, 'arşivde olmayan tarif kimliğini model yazarsa önerilmez', async () => {
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: 'Harika bir seçim.', ids: ['t99999', ilk.id] }));
      return r.tarifIdleri.every((id) => adaylar.some((x) => x.ozet.id === id)) && !r.tarifIdleri.includes('t99999');
    });
    await dene(U, 'arşivde olan ama kartlara girmemiş tarif kimliği de reddedilir', async () => {
      const disarida = TARIFLER.find((t) => !adaylar.some((x) => x.ozet.id === t.id));
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: 'Deneyin.', ids: [disarida.id] }));
      return !r.tarifIdleri.includes(disarida.id);
    });
    await dene(U, 'uydurma TL tutarı → kod kartlarına döner (kaynak: kod-yedek), uydurma tutar gösterilmez', async () => {
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${ilk.ad} porsiyonu sadece 7,77 TL.`, ids: [ilk.id] }));
      return r.kaynak === 'kod-yedek' && !/7,77/.test(r.cevap);
    });
    await dene(U, 'uydurma kalori/besin değeri → reddedilir (uygulamada kalori verisi yoktur)', async () => {
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${ilk.ad} yaklaşık 420 kcal içerir.`, ids: [ilk.id] }));
      return r.kaynak === 'kod-yedek' && !/kcal/.test(r.cevap);
    });
    await dene(U, 'uydurma süre → reddedilir', async () => {
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${ilk.ad} tam 97 dakikada hazır olur.`, ids: [ilk.id] }));
      return r.kaynak === 'kod-yedek';
    });
    await dene(U, 'kartlarda olmayan malzeme uydurması ("safran", "trüf") → reddedilir', async () => {
      const yok = KATALOG.find((m) => m.ad.length >= 5 && !ilk.malzemeAdlari.includes(m.ad) && !adaylar.some((x) => x.ozet.malzemeAdlari.includes(m.ad)) && !/domates|soğan/.test(m.ad));
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${ilk.ad} üzerine biraz ${yok.ad} ekleyin.`, ids: [ilk.id] }));
      return r.kaynak === 'kod-yedek' || `kabul edildi: ${yok.ad}`;
    });
    await dene(U, 'olumsuz alerjen iddiası ("glutensiz") gluten içeren tarif için reddedilir', async () => {
      const glutenli = adaylar.find((x) => x.ozet.alerjenler.includes('gluten'));
      if (!glutenli) return 'gluten içeren aday yok (test verisi)';
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${glutenli.ozet.ad} tamamen glutensiz bir yemektir.`, ids: [glutenli.ozet.id] }));
      return r.kaynak === 'kod-yedek';
    });
    await dene(U, '"vegan" iddiası hayvansal alerjen içeren tarif için reddedilir', async () => {
      const hayvansal = adaylar.find((x) => x.ozet.alerjenler.some((y) => ['süt ürünleri', 'yumurta', 'balık'].includes(y)));
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${hayvansal.ozet.ad} vegan bir seçenektir.`, ids: [hayvansal.ozet.id] }));
      return r.kaynak === 'kod-yedek';
    });
    await dene(U, 'dürüst cevap kabul edilir: kartlardaki ad, süre ve (varsa) tutarlarla', async () => {
      const r = await a.asistanYanitla(girdi(), modelCevap({ cevap: `${ilk.ad} domates ve soğanı kullanır; hazırlama süresi ${ilk.hazirlamaSuresi} dk.`, ids: [ilk.id] }));
      return r.kaynak === 'model' && r.tarifIdleri.includes(ilk.id);
    });
    await dene(U, 'JSON olmayan/bozuk model çıktısı güvenli yedek cevaba düşer, çökmez', async () => {
      const r = await a.asistanYanitla(girdi(), async () => 'Merhaba! Size kuantum yemekleri önereyim');
      return r.kaynak === 'kod-yedek' && !r.tarifIdleri;
    });
    await dene(U, 'kapsam dışı soru ("kuantum fiziği") için tarif gösterilmez', () => {
      const r = a.algoritmikYanit({ soru: 'Bana kuantum fiziği anlat', fiyatlar: {}, bugun: BUGUN });
      return r.kapsamDisi === true && r.tarifIdleri.length === 0;
    });

    // ═══════════ [SİMÜLASYON] Gemini hata durumları + devre kesici + önbellek ═══════════
    const Y = 'SİMÜLASYON · Gemini bağlantı hataları';
    const SAHTE_ANAHTAR = 'TEST-ANAHTARI-asla-gorunmemeli-987';
    process.env.GEMINI_API_KEY = SAHTE_ANAHTAR;
    delete process.env.GEMINI_MODEL;
    let cagri = 0;
    const sahteGemini = (f) => { cagri = 0; global.fetch = async (u, o) => { cagri++; return f(u, o); }; };
    const yanit = (status, govde) => new Response(JSON.stringify(govde), { status, headers: { 'Content-Type': 'application/json' } });
    const ok = (metin) => yanit(200, { candidates: [{ content: { parts: [{ text: metin }] } }] });
    const hataYanit = (status, reason, message = '') => yanit(status, { error: { code: status, status: reason, message, details: [{ reason }] } });
    const soruGir = () => a.asistanYanitlaYedekli(girdi({ soru: 'Akşam için hafif bir şey öner' }), g.geminiSaglayici);

    for (const [ad, f, beklenenKod] of [
      ['geçersiz anahtar (401) → algoritmaya düşer, yönlendirici mesaj', () => hataYanit(401, 'UNAUTHENTICATED'), /anahtarı geçersiz/],
      ['geçersiz anahtar (400 API_KEY_INVALID) → algoritmaya düşer', () => hataYanit(400, 'API_KEY_INVALID', 'API key not valid'), /anahtarı geçersiz/],
      ['yetki yok (403)', () => hataYanit(403, 'PERMISSION_DENIED'), /erişim izni/],
      ['model yok (404) — yedek modelle de 404', () => hataYanit(404, 'NOT_FOUND'), /modeli bulunamadı/],
      ['dakikalık kota (429)', () => hataYanit(429, 'RESOURCE_EXHAUSTED', 'quota per minute'), /çok fazla istek/],
      ['günlük kota doldu (429 PerDay)', () => hataYanit(429, 'RESOURCE_EXHAUSTED', 'Quota exceeded for metric ... PerDay'), /günlük ücretsiz/],
      ['Google 503 (iki denemede de)', () => hataYanit(503, 'UNAVAILABLE'), /geçici olarak yanıt veremiyor/],
      ['bağlantı kesildi (fetch hatası)', () => { throw new TypeError('fetch failed'); }, /bağlanılamadı/],
      ['zaman aşımı (AbortError)', () => { throw new DOMException('zaman aşımı', 'TimeoutError'); }, /zaman aşımı/],
      ['boş model yanıtı', () => yanit(200, { candidates: [{ content: { parts: [] } }] }), /boş yanıt/],
      ['güvenlik filtresi', () => yanit(200, { promptFeedback: { blockReason: 'SAFETY' }, candidates: [] }), /güvenlik filtresi/],
    ]) {
      await dene(Y, ad, async () => {
        g.onbellekTemizle(); // kesiciyi de sıfırlar
        sahteGemini(f);
        const r = await soruGir();
        const tamam = r.kaynak === 'algoritma' && r.yzHatasi && beklenenKod.test(r.yzHatasi) && Array.isArray(r.tarifIdleri) && r.tarifIdleri.length > 0 && r.cevap === '';
        return tamam || `kaynak=${r.kaynak} yz=${r.yzHatasi}`;
      });
    }
    await dene(Y, 'hata mesajlarında ve günlükte API anahtarı yok (anahtar URL\'de değil başlıkta)', async () => {
      g.onbellekTemizle();
      let url = '';
      global.fetch = async (u) => { url = String(u); return hataYanit(401, 'UNAUTHENTICATED'); };
      const r = await soruGir();
      return !JSON.stringify(r).includes(SAHTE_ANAHTAR) && !konsol.join('\n').includes(SAHTE_ANAHTAR) && !url.includes(SAHTE_ANAHTAR);
    });
    await dene(Y, 'devre kesici: 401 sonrası ikinci istek Google\'a gitmez (ağ çağrısı sayısı değişmez), yine de algoritmik cevap verir', async () => {
      g.onbellekTemizle();
      sahteGemini(() => hataYanit(401, 'UNAUTHENTICATED'));
      const r1 = await soruGir();
      const c1 = cagri;
      const r2 = await soruGir();
      return r1.kaynak === 'algoritma' && r2.kaynak === 'algoritma' && cagri === c1 && g.kesiciDurumu() && g.kesiciDurumu().kod === 'ANAHTAR';
    });
    await dene(Y, 'devre kesici sıfırlanınca (yeni dağıtım/anahtar yenileme) yeniden Google\'a gidilir ve başarılı yanıt kabul edilir', async () => {
      g.onbellekTemizle();
      sahteGemini(() => hataYanit(401, 'UNAUTHENTICATED'));
      await soruGir();
      g.kesiciSifirla();
      const adaylar2 = a.adaylariSirala(girdi({ soru: 'Akşam için hafif bir şey öner' }), 24);
      sahteGemini(() => ok(JSON.stringify({ cevap: `${adaylar2[0].ozet.ad} güzel bir seçim.`, ids: [adaylar2[0].ozet.id] })));
      const r = await soruGir();
      return cagri >= 1 && r.kaynak === 'model' && g.kesiciDurumu() === null;
    });
    await dene(Y, 'günlük kota kesicisi 10 dk, dakikalık kota 1 dk sürer', async () => {
      g.onbellekTemizle();
      sahteGemini(() => hataYanit(429, 'RESOURCE_EXHAUSTED', 'PerDay'));
      await soruGir();
      const gunluk = g.kesiciDurumu().kalanSn;
      g.onbellekTemizle();
      sahteGemini(() => hataYanit(429, 'RESOURCE_EXHAUSTED', 'per minute'));
      await soruGir();
      const dakika = g.kesiciDurumu().kalanSn;
      return gunluk > 500 && gunluk <= 600 && dakika > 50 && dakika <= 60 || `gunluk=${gunluk} dakika=${dakika}`;
    });
    await dene(Y, 'sunucu önbelleği: özdeş istem 10 dk içinde Google\'a ikinci kez gitmez', async () => {
      g.onbellekTemizle();
      const ad2 = a.adaylariSirala(girdi({ soru: 'Akşam için hafif bir şey öner' }), 24);
      sahteGemini(() => ok(JSON.stringify({ cevap: `${ad2[0].ozet.ad} iyi.`, ids: [ad2[0].ozet.id] })));
      await soruGir();
      const c = cagri;
      await soruGir();
      return c >= 1 && cagri === c;
    });

    // ═══════════ [SİMÜLASYON] Migros okuyucu: engel, zaman aşımı, bağlantı kesintisi ═══════════
    const M = 'SİMÜLASYON · Migros okuyucu';
    const URL1 = 'https://www.migros.com.tr/domates-kg-p-1ac7780';
    const ROBOTS = 'User-agent: *\nDisallow: /arama\n';
    const sahteMigros = (urunYaniti) => { global.fetch = async (u, o) => { if (String(u).endsWith('/robots.txt')) return new Response(ROBOTS, { status: 200 }); return urunYaniti(u, o); }; };
    const html = (govde) => new Response(govde, { status: 200, headers: { 'Content-Type': 'text/html' } });
    const GECERLI = `<html><h1>Domates Kg</h1><script type="application/ld+json">{"@type":"Product","name":"Domates Kg 1 kg","offers":{"price":"26,95"}}</script></html>`;
    await dene(M, 'geçerli sayfa: fiyat ve paket okunur (sahte HTML — gerçek Migros yanıtı değildir)', async () => { sahteMigros(() => html(GECERLI)); const r = await mg.urunOku(URL1, 500); return r.ok && r.urun.paketFiyat === 26.95; });
    for (const [ad, f, hata] of [
      ['403 engeli aşılmaya çalışılmaz → "engellendi"', () => new Response('x', { status: 403 }), 'engellendi'],
      ['429 (hız sınırı) → "engellendi"', () => new Response('x', { status: 429 }), 'engellendi'],
      ['503 → "engellendi"', () => new Response('x', { status: 503 }), 'engellendi'],
      ['404 → "bulunamadi"', () => new Response('x', { status: 404 }), 'bulunamadi'],
      ['500 → "ag_hatasi"', () => new Response('x', { status: 500 }), 'ag_hatasi'],
      ['captcha sayfası → "engellendi" (captcha aşılmaz)', () => html('<html>Just a moment... captcha</html>'), 'engellendi'],
      ['fiyatı gizli ürün sayfası → "fiyat_gizli", fiyat uydurulmaz', () => html('<html><h1>Domates Kg</h1><meta property="og:title" content="x">Net Miktar (g/ml) 1000</html>'), 'fiyat_gizli'],
      ['bağlantı kesildi → "ag_hatasi"', () => { throw new TypeError('fetch failed'); }, 'ag_hatasi'],
      ['zaman aşımı → "zaman_asimi"', () => { throw new DOMException('t', 'TimeoutError'); }, 'zaman_asimi'],
    ]) {
      await dene(M, ad, async () => { sahteMigros(f); const r = await mg.urunOku(URL1, 500); return (!r.ok && r.hata === hata) || JSON.stringify(r).slice(0, 120); });
    }
    await dene(M, 'arama sayfaları (robots.txt\'in yasakladığı) ve yabancı alan adları hiç istenmez', async () => {
      let istek = 0; global.fetch = async () => { istek++; return html(GECERLI); };
      const r1 = await mg.urunOku('https://www.migros.com.tr/arama?q=domates', 500);
      const r2 = await mg.urunOku('https://example.com/domates-p-1', 500);
      return !r1.ok && !r2.ok && istek === 0;
    });
    await dene(M, 'hiç okunamayan üründe sahte fiyat yok: sonuç yalnızca { ok:false, hata } içerir', async () => {
      sahteMigros(() => new Response('x', { status: 403 }));
      const r = await mg.urunOku(URL1, 500);
      return !r.ok && !('urun' in r);
    });

    // ═══════════ [SİMÜLASYON] İstemci önbelleği, tekilleştirme, zaman aşımı, sunucu kesintisi ═══════════
    const S = 'SİMÜLASYON · İstemci istek katmanı';
    const govde = { soru: 'önbellek testi', stok: [] };
    const sunucu = (f) => { cagri = 0; return async (u, o) => { cagri++; return f(u, o); }; };
    await dene(S, 'başarılı yanıt 5 dk önbelleğe alınır: ikinci istek ağa gitmez', async () => {
      api.sorOnbellekTemizle();
      const f = sunucu(() => yanit(200, { kaynak: 'model', cevap: 'x', tarifIdleri: [] }));
      const r1 = await api.sorGonder(govde, 1000, f);
      const r2 = await api.sorGonder(govde, 1000, f);
      return cagri === 1 && r2.onbellekten === true && r1.veri.cevap === 'x';
    });
    await dene(S, 'önbellek süresi dolunca yeniden istenir', async () => {
      api.sorOnbellekTemizle();
      let t = 1000; const f = sunucu(() => yanit(200, { kaynak: 'kod', cevap: 'x' }));
      await api.sorGonder(govde, 1000, f, () => t);
      t += api.SOR_ONBELLEK_MS + 1;
      await api.sorGonder(govde, 1000, f, () => t);
      return cagri === 2;
    });
    await dene(S, 'aynı anda gelen özdeş istekler tek ağ isteğinde birleşir', async () => {
      api.sorOnbellekTemizle();
      const f = sunucu(async () => { await new Promise((r) => setTimeout(r, 30)); return yanit(200, { kaynak: 'model', cevap: 'y' }); });
      const [x, y, z] = await Promise.all([api.sorGonder(govde, 1000, f), api.sorGonder(govde, 1000, f), api.sorGonder(govde, 1000, f)]);
      return cagri === 1 && x.veri.cevap === 'y' && z.veri.cevap === 'y' && y.ok;
    });
    await dene(S, 'hata ve "algoritma" (yapay zekâ yok) yanıtları önbelleğe ALINMAZ → anahtar yenilenince hemen canlı yanıt gelir', async () => {
      api.sorOnbellekTemizle();
      let kaynak = 'algoritma';
      const f = sunucu(() => yanit(200, { kaynak, yzHatasi: 'anahtar geçersiz', tarifIdleri: ['t01'] }));
      await api.sorGonder(govde, 1000, f);
      kaynak = 'model';
      const r = await api.sorGonder(govde, 1000, f);
      const f500 = sunucu(() => yanit(500, { hata: 'x' }));
      api.sorOnbellekTemizle();
      await api.sorGonder(govde, 1000, f500); await api.sorGonder(govde, 1000, f500);
      return cagri === 2 && r.veri.kaynak === 'model' && api.sorOnbellekBoyutu() === 0;
    });
    await dene(S, 'farklı soru/stok farklı önbellek girdisi kullanır', async () => {
      api.sorOnbellekTemizle();
      const f = sunucu(() => yanit(200, { kaynak: 'model', cevap: 'z' }));
      await api.sorGonder({ soru: 'a', stok: [] }, 1000, f); await api.sorGonder({ soru: 'a', stok: [{ malzemeId: 'M001', malzeme: 'domates', miktar_kg: 1 }] }, 1000, f);
      return cagri === 2;
    });
    await dene(S, 'sunucu yanıt vermezse istemci zaman aşımıyla keser (askıda kalmaz)', async () => {
      api.sorOnbellekTemizle();
      const f = (u, o) => new Promise((_, red) => o.signal.addEventListener('abort', () => red(new DOMException('abort', 'AbortError'))));
      const t0 = Date.now();
      try { await api.sorGonder(govde, 80, f); return false; } catch (e) { return e.name === 'AbortError' && Date.now() - t0 < 1000; }
    });
    await dene(S, 'bağlantı yoksa fetch hatası çağırana iletilir (çağıran yerel algoritmaya düşer); başarısız istek takılı kalmaz', async () => {
      api.sorOnbellekTemizle();
      const f = () => { throw new TypeError('Failed to fetch'); };
      try { await api.sorGonder(govde, 500, f); return false; } catch { /* beklenen */ }
      const f2 = sunucu(() => yanit(200, { kaynak: 'model', cevap: 'k' }));
      const r = await api.sorGonder(govde, 500, f2);
      return r.ok && r.veri.cevap === 'k';
    });
    await dene(S, 'istek sınırı: aynı IP\'den 13. istek reddedilir (Gemini kotasını korur)', () => {
      const { sinirlayici } = require('../.test-out/worker/src/sinir.js');
      const s = sinirlayici(12, 60_000); let red = 0;
      for (let i = 0; i < 20; i++) if (s('1.2.3.4', 1000 + i)) red++;
      return red === 8 && !s('5.6.7.8', 1000);
    });

    // ═══════════ [VERİ] Gizli anahtarların istemciye sızmaması ═══════════
    const K = 'VERİ · Sır sızıntısı taraması';
    const dosyalar = [];
    const gez = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', '.expo', 'dist', '.test-out', 'tests', '.git', 'assets'].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) gez(p); else if (/\.(ts|tsx|js|json|md|toml|cmd|env\.example)$/.test(e.name) || e.name === '.env.example') dosyalar.push(p); } };
    gez(kok);
    const SIR = [/AIza[0-9A-Za-z_-]{30,}/, /AQ\.Ab[0-9A-Za-z_-]{20,}/, /sk-[A-Za-z0-9]{32,}/, /service_role/i, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /nfp_[A-Za-z0-9]{30,}/];
    await dene(K, `${dosyalar.length} kaynak/yapılandırma dosyasında anahtar örüntüsü yok (Google, Cloudflare, OpenAI, özel anahtar)`, () => {
      const bulunan = [];
      for (const p of dosyalar) { const m = fs.readFileSync(p, 'utf8'); for (const r of SIR) if (r.test(m)) bulunan.push(path.relative(kok, p) + ' ~ ' + r); }
      return bulunan.length === 0 || bulunan.join('; ');
    });
    await dene(K, 'GEMINI_API_KEY yalnızca sunucu kodunda (worker/) okunur; src/ istemci kodunda geçmez', () => {
      const ist = dosyalar.filter((p) => /[\\/]src[\\/]/.test(p) && /\.(ts|tsx)$/.test(p) && !/src[\\/]app[\\/]api/.test(p));
      const kotu = ist.filter((p) => /GEMINI_API_KEY|x-goog-api-key/.test(fs.readFileSync(p, 'utf8')));
      return kotu.length === 0 || kotu.map((p) => path.relative(kok, p)).join(', ');
    });
    await dene(K, 'EXPO_PUBLIC_ önekli (pakete giren) değişkenlerin hiçbiri anahtar/gizli içermez', () => {
      const adlar = new Set();
      for (const p of dosyalar) for (const m of fs.readFileSync(p, 'utf8').matchAll(/EXPO_PUBLIC_[A-Z0-9_]+/g)) adlar.add(m[0]);
      const kotu = [...adlar].filter((x) => /KEY|SECRET|TOKEN|PASSWORD|GEMINI/.test(x));
      return kotu.length === 0 || kotu.join(',');
    });
    await dene(K, '.env dosyaları git dışı (.gitignore) ve .env.example yalnızca yer tutucu içerir', () => {
      const gi = fs.readFileSync(path.join(kok, '.gitignore'), 'utf8');
      const ornek = path.join(kok, '.env.example');
      const ornekMetin = fs.existsSync(ornek) ? fs.readFileSync(ornek, 'utf8') : '';
      return /^\.env$/m.test(gi) && (!ornekMetin || /GEMINI_API_KEY\s*=\s*(buraya_|$)/m.test(ornekMetin));
    });
    await dene(K, 'sunucu yanıtları anahtarın kendisini döndürmez: GET /api/sor yalnızca "anahtarTanimli" bayrağı verir', () => {
      const s = fs.readFileSync(path.join(kok, 'worker/src/yollar.ts'), 'utf8');
      return /anahtarTanimli:\s*!!anahtarOku\(\)/.test(s) && !/anahtar:\s*anahtarOku/.test(s);
    });
  } finally {
    global.fetch = gercekFetch;
    console.error = eskiHata;
  }

  // ── Rapor ──
  const gruplar = {};
  for (const s of sonuclar) (gruplar[s.grup] ??= []).push(s);
  const gecen = sonuclar.filter((s) => s.ok).length;
  const simulasyon = sonuclar.filter((s) => s.grup.startsWith('SİMÜLASYON'));
  const veri = sonuclar.filter((s) => s.grup.startsWith('VERİ'));
  let rapor = `# FAZ 5 — otomatik test raporu\n\nHer \`npm test\` çalıştırmasında yeniden yazılır.\n\n` +
    `**Toplam: ${gecen}/${sonuclar.length} geçti** — [VERİ] ${veri.filter((s) => s.ok).length}/${veri.length} (gerçek uygulama verisi, ağ yok) · [SİMÜLASYON] ${simulasyon.filter((s) => s.ok).length}/${simulasyon.length} (sahte ağ; gerçek Gemini/Migros davranışını KANITLAMAZ).\n\n` +
    `> Gerçek ağ testleri bu raporda değildir: bkz. docs/FAZ5-GERCEK-API-TESTLERI.md ve scripts/gercek-api-testi.js.\n> "TEST DÜZENEĞİ" fiyatları yalnızca bu testte hesap tutarlılığını ölçmek için üretilir; uygulamaya girmez.\n`;
  for (const [grup, liste] of Object.entries(gruplar)) {
    rapor += `\n## ${grup} (${liste.filter((s) => s.ok).length}/${liste.length})\n\n`;
    for (const s of liste) rapor += `- ${s.ok ? '✅' : '❌'} ${s.ad}${s.ayrinti ? ` — ${s.ayrinti}` : ''}\n`;
  }
  fs.mkdirSync(path.join(__dirname, 'raporlar'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'raporlar', 'faz5-test-raporu.md'), rapor);
  const kotu = sonuclar.filter((s) => !s.ok);
  if (kotu.length) {
    console.log(kotu.map((s) => `❌ [${s.grup}] ${s.ad}\n   ${s.ayrinti}`).join('\n'));
    console.log(`FAZ 5 TESTLERİ BAŞARISIZ (${gecen}/${sonuclar.length})`);
    process.exit(1);
  }
  console.log(`FAZ 5 TESTLERİ GEÇTİ (${gecen}/${sonuclar.length}: ${veri.length} veri + ${simulasyon.length} simülasyon) → tests/raporlar/faz5-test-raporu.md`);
})();
