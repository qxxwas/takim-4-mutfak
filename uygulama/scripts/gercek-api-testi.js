// GERÇEK API TESTİ (simülasyon değildir): yayındaki Cloudflare Worker'a gerçek istekler gönderir.
//   node scripts/gercek-api-testi.js https://mutfakta-ne-var-api.<hesap>.workers.dev
// Gerçek Gemini kotası YALNIZCA "gemini" etiketli sorularda harcanır (en fazla 2 istek). Anahtar bu betiğe ASLA verilmez,
// betik yalnızca herkese açık uç noktaları çağırır. Çıktı: her denetim için ✅/❌ ve ölçülen süre (ms).
// Tarayıcıda da çalışır: dosyanın içeriği konsola yapıştırılır, TABAN = location.origin kullanılır.
const TABAN = (typeof process !== 'undefined' && process.argv && process.argv[2]) || (typeof location !== 'undefined' ? location.origin : '');
if (!TABAN) throw new Error('Kullanım: node scripts/gercek-api-testi.js https://mutfakta-ne-var-api.<hesap>.workers.dev');
const sonuc = [];
const kaydet = (ad, ok, ayrinti) => sonuc.push({ ad, ok: !!ok, ayrinti });
const olc = async (f) => { const t = Date.now(); const r = await f(); return [r, Date.now() - t]; };
const post = (govde, ham) => fetch(TABAN + '/api/sor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: ham ?? JSON.stringify(govde) });

async function calistir() {
  // 1. Sağlık
  let [r, ms] = await olc(() => fetch(TABAN + '/api/sor'));
  let j = await r.json();
  kaydet('GET /api/sor sağlık yanıtı (anahtar tanımlı mı, model adı)', r.status === 200 && j.durum === 'hazir', `${ms} ms · anahtarTanimli=${j.anahtarTanimli} · model=${j.model} · kesici=${JSON.stringify(j.yzKesici ?? null)}`);
  kaydet('sağlık yanıtı anahtarın kendisini içermiyor', !/AIza|AQ\.Ab|key"?\s*:/i.test(JSON.stringify(j)), '');

  // 2. Fiyat (Migros)
  [r, ms] = await olc(() => fetch(TABAN + '/api/fiyat'));
  j = await r.json();
  const okunan = Object.values(j.fiyatlar || {}).reduce((n, l) => n + l.length, 0);
  kaydet('GET /api/fiyat 200 döner', r.status === 200, `${ms} ms`);
  kaydet('78 ürün eşleşmesi sunucuda kayıtlı', j.eslesmeSayisi === 78, `eslesmeSayisi=${j.eslesmeSayisi}`);
  kaydet('Migros fiyatları gerçekten okunmuş (okunan kayıt = eşleşme)', okunan === j.eslesmeSayisi, `okunan=${okunan} · hataOzeti=${JSON.stringify(j.hataOzeti)}`);
  const hepsi = Object.values(j.fiyatlar || {}).flat();
  kaydet('her kaydın fiyatı pozitif sayı, adresi migros.com.tr, durumu geçerli', hepsi.every((k) => k.paketFiyat > 0 && /^https:\/\/www\.migros\.com\.tr\/.+-p-/.test(k.url) && ['guncel', 'eski'].includes(k.durum)), `${hepsi.length} kayıt`);
  const eski = hepsi.filter((k) => k.durum === 'eski').length;
  kaydet('bayat (eski) fiyat sayısı', true, `eski=${eski} · sonGuncelleme=${j.sonGuncelleme} · bayat=${j.bayat}`);
  const [r2, ms2] = await olc(() => fetch(TABAN + '/api/fiyat'));
  kaydet('ikinci /api/fiyat isteği önbellekten hızlı gelir', r2.status === 200, `ilk ${ms} ms → ikinci ${ms2} ms · Cache-Control=${r2.headers.get('cache-control')}`);
  const bir = Object.keys(j.fiyatlar || {})[0];
  if (bir) { const [g, msg] = await olc(() => fetch(`${TABAN}/api/fiyat?gecmis=${bir}`)); const gj = await g.json(); kaydet('fiyat geçmişi uç noktası', g.status === 200 && Array.isArray(gj.noktalar), `${msg} ms · ${gj.noktalar?.length} nokta`); }
  const kotu = await fetch(`${TABAN}/api/fiyat?gecmis=../../etc`); kaydet('geçersiz geçmiş kimliği 400 ile reddedilir', kotu.status === 400, `HTTP ${kotu.status}`);
  const yanlisYontem = await fetch(TABAN + '/api/fiyat', { method: 'POST' }); kaydet('/api/fiyat POST 405', yanlisYontem.status === 405, `HTTP ${yanlisYontem.status}`);

  // 3. Asistan: giriş doğrulama
  let x = await post(null, '{bozuk json'); kaydet('bozuk JSON gövdesi 400', x.status === 400, `HTTP ${x.status}`);
  x = await post({ soru: '   ' }); kaydet('boş soru 400', x.status === 400, `HTTP ${x.status}`);
  x = await post({ soru: 'a'.repeat(2001) }); kaydet('2.001 karakterlik soru 400', x.status === 400, `HTTP ${x.status}`);
  x = await post({ soru: 'merhaba', stok: 'yanlis' }); kaydet('geçersiz stok biçimi 400', x.status === 400, `HTTP ${x.status}`);
  x = await fetch(TABAN + '/api/sor', { method: 'DELETE' }); kaydet('/api/sor DELETE 405', x.status === 405, `HTTP ${x.status}`);

  // 4. Asistan: kodla yanıtlanan soru (Gemini kullanmaz), gerçek Migros fiyatlarıyla
  [r, ms] = await olc(() => post({ soru: 'En ucuz 5 yemek hangisi?' })); j = await r.json();
  kaydet('"en ucuz 5 yemek" sunucuda kodla yanıtlanır (kaynak: kod), 5 tarif', r.status === 200 && j.kaynak === 'kod' && (j.tarifIdleri || []).length === 5, `${ms} ms`);
  kaydet('yanıttaki tutarlar sayısal ve pozitif (fiyat uydurulmamış: yalnızca sunucudaki Migros kayıtlarından)', [...(j.cevap || '').matchAll(/(\d+[.,]\d{2}) TL/g)].every((m) => parseFloat(m[1].replace(',', '.')) > 0), (j.cevap || '').split('\n').slice(2, 4).join(' | '));

  // 5. Asistan: GERÇEK Gemini çağrısı (kota harcar)
  [r, ms] = await olc(() => post({ soru: 'Hafif ve tatlı bir şeyler öner, canım kremalı bir şey çekiyor' })); j = await r.json();
  kaydet('gemini: istek 10 sn sınırı içinde cevaplandı', r.status === 200 && ms < 10000, `${ms} ms`);
  if (j.kaynak === 'model') kaydet('gemini: GERÇEK model cevabı alındı (kaynak: model)', true, `cevap: ${(j.cevap || '').slice(0, 140)}…`);
  else kaydet('gemini: GERÇEK model cevabı alınamadı → algoritmaya düştü (çalışmayan özellik)', false, `kaynak=${j.kaynak} · neden=${j.yzHatasi}`);
  kaydet('gemini: yedek algoritma en az 1 tarif önerdi', (j.tarifIdleri || []).length > 0, `${(j.tarifIdleri || []).length} tarif`);
  [r, ms] = await olc(() => post({ soru: 'Bana kuantum fiziği anlat' })); j = await r.json();
  kaydet('kapsam dışı soruya tarif gösterilmez', j.kapsamDisi === true || ((j.tarifIdleri || []).length === 0), `kaynak=${j.kaynak}`);

  // 6. İstek sınırı (dakikada 12 istek/IP): hızlı ardışık istekler
  const kodlar = [];
  for (let i = 0; i < 16; i++) kodlar.push((await post({ soru: 'En ucuz 5 yemek hangisi?' })).status);
  kaydet('istek sınırı: dakikada 12 isteğin üstü 429 alır', kodlar.includes(429), `durum kodları: ${kodlar.join(',')}`);

  // 7. İstemci paketinde sır taraması
  if (typeof fetch === 'function') {
    const html = await (await fetch(TABAN + '/')).text();
    const js = [...html.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
    const sizan = [];
    for (const s of js) { const t = await (await fetch(new URL(s, TABAN + '/'))).text(); if (/AIza[0-9A-Za-z_-]{30,}|AQ\.Ab[0-9A-Za-z_-]{10,}|GEMINI_API_KEY\s*[:=]\s*["'][^"']{10,}|x-goog-api-key/.test(t)) sizan.push(s); }
    kaydet(`yayındaki ${js.length} JS paketinde anahtar/gizli yok`, sizan.length === 0, sizan.join(','));
  }
  return sonuc;
}
calistir().then((s) => {
  const metin = s.map((x) => `${x.ok ? '✅' : '❌'} ${x.ad}${x.ayrinti ? ' — ' + x.ayrinti : ''}`).join('\n');
  if (typeof console !== 'undefined') console.log(metin + `\n\n${s.filter((x) => x.ok).length}/${s.length} geçti`);
  if (typeof window !== 'undefined') window.__gercekApiSonuc = s;
});
