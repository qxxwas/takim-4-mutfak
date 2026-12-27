// Cloudflare Worker YEREL uç nokta testi (workerd üzerinde gerçek Worker kodu; "wrangler dev --local").
// ⚠ Bu bir YEREL SİMÜLASYONDUR: Gemini ve Migros'a giden ağ istekleri bu ortamda yoktur / engellidir.
//   Gerçek Gemini ve gerçek Migros testi, Worker yayınlandıktan sonra scripts/gercek-api-testi.js ile yapılır.
// Çalıştırma:  node tests/worker-yerel.test.js   (npm run worker:test)
const eslesme = require('../src/data/migros-eslesme.json').urunler;
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const PORT = 8791;
const TABAN = `http://127.0.0.1:${PORT}`;
const ORIGIN = 'https://qxxwas.github.io';
const SAHTE_ANAHTAR = 'TEST-SAHTE-ANAHTAR-0000'; // gerçek anahtar DEĞİL; yalnızca sızıntı denetimi için
const sonuc = [];
const kontrol = (grup, ad, ok, ayrinti = '') => { sonuc.push({ grup, ad, ok: !!ok, ayrinti }); console.log(`${ok ? '✓' : '✗'} [${grup}] ${ad}${ok ? '' : ' — ' + ayrinti}`); };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (govde, baslik = {}, ham = false) => fetch(`${TABAN}/api/sor`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...baslik }, body: ham ? govde : JSON.stringify(govde) });

(async () => {
  const dv = path.join(kok, 'worker', '.dev.vars');
  fs.writeFileSync(dv, `GEMINI_API_KEY=${SAHTE_ANAHTAR}\nGEMINI_ZAMAN_BUTCESI_MS=4000\n`);
  fs.rmSync(path.join(kok, 'worker', '.wrangler-test-durum'), { recursive: true, force: true });
  const log = fs.createWriteStream('/tmp/worker-yerel.log');
  const w = spawn('npx', ['wrangler', 'dev', '--config', 'worker/wrangler.toml', '--local', '--port', String(PORT), '--test-scheduled', '--persist-to', 'worker/.wrangler-test-durum'], { cwd: kok, env: { ...process.env, CI: '1' }, detached: true });
  w.stdout.pipe(log); w.stderr.pipe(log);
  try {
    let hazir = false;
    for (let i = 0; i < 90 && !hazir; i++) { await bekle(1000); try { hazir = (await fetch(`${TABAN}/api/sor`)).ok; } catch {} }
    kontrol('WORKER', 'Worker yerelde (workerd) başladı', hazir);
    if (!hazir) throw new Error('Worker başlamadı, bkz. /tmp/worker-yerel.log');

    // ── Sağlık ──
    let r = await fetch(`${TABAN}/api/sor`); let j = await r.json(); const ham = JSON.stringify(j);
    kontrol('WORKER', 'GET /api/sor → hazır, anahtar tanımlı=true, anahtarın kendisi yok', r.status === 200 && j.durum === 'hazir' && j.altyapi === 'cloudflare-workers' && j.anahtarTanimli === true && !ham.includes(SAHTE_ANAHTAR));

    // ── CORS ──
    r = await fetch(`${TABAN}/api/sor`, { method: 'OPTIONS', headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' } });
    kontrol('CORS', 'İzinli kaynak için OPTIONS → 204 + Allow-Origin', r.status === 204 && r.headers.get('access-control-allow-origin') === ORIGIN);
    r = await fetch(`${TABAN}/api/sor`, { method: 'OPTIONS', headers: { Origin: 'https://kotu.example', 'Access-Control-Request-Method': 'POST' } });
    kontrol('CORS', 'İzinsiz kaynak için OPTIONS → 403, Allow-Origin yok', r.status === 403 && !r.headers.get('access-control-allow-origin'));
    r = await post({ soru: 'merhaba' }, { Origin: 'https://kotu.example' });
    kontrol('CORS', 'İzinsiz kaynaktan POST → 403 (sunucu tarafı da reddeder)', r.status === 403);
    r = await fetch(`${TABAN}/api/fiyat`, { headers: { Origin: ORIGIN } });
    kontrol('CORS', 'GET /api/fiyat izinli kaynağa Allow-Origin döner', r.headers.get('access-control-allow-origin') === ORIGIN);

    // ── Girdi doğrulama ──
    r = await post({ soru: '   ' }); kontrol('DOĞRULAMA', 'Boş soru → 400', r.status === 400);
    r = await post({ soru: 'a'.repeat(2001) }); kontrol('DOĞRULAMA', '2001 karakter → 400', r.status === 400);
    r = await post('{bozuk', {}, true); kontrol('DOĞRULAMA', 'Bozuk JSON → 400', r.status === 400);
    r = await post('[1,2]', {}, true); kontrol('DOĞRULAMA', 'JSON dizi (nesne değil) → 400', r.status === 400);
    r = await post({ soru: 'x', stok: 'bozuk' }); kontrol('DOĞRULAMA', 'Geçersiz stok → 400', r.status === 400);
    r = await fetch(`${TABAN}/api/sor`, { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: ORIGIN }, body: 'soru' }); kontrol('DOĞRULAMA', 'JSON olmayan içerik türü → 415', r.status === 415);
    r = await post({ soru: 'x'.repeat(70 * 1024) }); kontrol('DOĞRULAMA', '64 KB üstü gövde → 413', r.status === 413);
    r = await fetch(`${TABAN}/api/sor`, { method: 'PUT' }); kontrol('DOĞRULAMA', 'PUT → 405', r.status === 405);
    r = await fetch(`${TABAN}/api/yok`); kontrol('DOĞRULAMA', 'Bilinmeyen yol → 404', r.status === 404);
    r = await fetch(`${TABAN}/api/fiyat?gecmis=../etc`); kontrol('DOĞRULAMA', 'Geçersiz geçmiş kimliği → 400', r.status === 400);
    r = await fetch(`${TABAN}/api/fiyat`, { method: 'POST' }); kontrol('DOĞRULAMA', 'POST /api/fiyat → 405', r.status === 405);

    // ── Fiyat (henüz yenileme yok) ──
    r = await fetch(`${TABAN}/api/fiyat`); j = await r.json();
    kontrol('FİYAT', 'İlk durum: tüm eşleşmeler, hiç fiyat yok, sahte fiyat yok, açıklayıcı mesaj var', r.status === 200 && j.eslesmeSayisi === eslesme.length && Object.keys(j.fiyatlar).length === 0 && /hiç okunmadı/.test(j.mesaj ?? ''), JSON.stringify(j).slice(0, 200));

    // ── Zamanlanmış yenileme (ağ yok → başarısızlık yolu) ──
    r = await fetch(`${TABAN}/cdn-cgi/handler/scheduled?cron=*/10+*+*+*+*`); await bekle(9000);
    r = await fetch(`${TABAN}/api/fiyat`); j = await r.json();
    const hataSayisi = Object.values(j.hataOzeti ?? {}).reduce((a, b) => a + b, 0);
    kontrol('CRON', 'Zamanlanmış çalışma tetiklendi ve en fazla 10 ürün denendi (parti sınırı)', !!j.sonDeneme && hataSayisi > 0 && hataSayisi <= 10, `hata=${hataSayisi} ozet=${JSON.stringify(j.hataOzeti)}`);
    kontrol('CRON', 'Ağ yokken SAHTE fiyat yazılmadı (fiyatlar boş, mesaj hatayı söylüyor)', Object.keys(j.fiyatlar).length === 0 && /okunamadı|alınamadı/.test(j.mesaj ?? ''));
    kontrol('CRON', 'sonGuncelleme null (hiç başarılı okuma yok)', j.sonGuncelleme === null);

    // ── Asistan: Gemini erişilemez (sahte anahtar + ağ yok) → yerel algoritma ──
    r = await post({ soru: 'Akşam için hafif ve hızlı bir şey öner' }); j = await r.json();
    kontrol('ASİSTAN', 'Gemini erişilemezken 200 + yerel/kod yanıtı (uygulama çalışmaya devam eder)', r.status === 200 && ['algoritma', 'kod', 'kod-yedek'].includes(j.kaynak) && (j.tarifIdleri?.length ?? 0) > 0, JSON.stringify(j).slice(0, 300));
    kontrol('ASİSTAN', 'Yanıtta anahtar sızmaz', !JSON.stringify(j).includes(SAHTE_ANAHTAR));
    r = await post({ soru: 'En ucuz 5 yemek hangisi?' }); j = await r.json();
    kontrol('ASİSTAN', 'Fiyat yokken maliyet sorusu fiyat UYDURMAZ', r.status === 200 && !/\d+[.,]?\d*\s*(TL|₺)/.test(j.cevap ?? '') , (j.cevap ?? '').slice(0, 200));

    // ── Hız sınırı ──
    let bir429 = 0;
    for (let i = 0; i < 16; i++) { const x = await post({ soru: 'merhaba' }, { 'CF-Connecting-IP': '9.9.9.9' }); if (x.status === 429) bir429++; }
    kontrol('SINIR', 'Aynı IP dakikada 12 isteği aşınca 429 döner', bir429 >= 1, `429 sayısı=${bir429}`);
    const baska = await post({ soru: 'merhaba' }, { 'CF-Connecting-IP': '8.8.4.4' });
    kontrol('SINIR', 'Başka IP etkilenmez', baska.status !== 429);
  } catch (e) {
    kontrol('WORKER', 'Test akışı hatasız tamamlandı', false, e.message);
  } finally {
    try { process.kill(-w.pid, 'SIGTERM'); } catch {} await bekle(800);
    try { fs.unlinkSync(path.join(kok, 'worker', '.dev.vars')); } catch {}
    fs.rmSync(path.join(kok, 'worker', '.wrangler-test-durum'), { recursive: true, force: true });
  }
  const gecen = sonuc.filter((s) => s.ok).length;
  const md = `# Cloudflare Worker — YEREL test raporu\n\n> Bu rapor **yerel simülasyondur**: Worker kodu gerçek workerd çalışma zamanında koşar, ancak Gemini/Migros ağ istekleri bu ortamda yapılamaz. Gerçek Gemini ve Migros testleri Worker yayınlandıktan sonra \`scripts/gercek-api-testi.js\` ile yapılır.\n\nSonuç: **${gecen}/${sonuc.length}** başarılı\n\n| Grup | Kontrol | Sonuç |\n|---|---|---|\n${sonuc.map((s) => `| ${s.grup} | ${s.ad} | ${s.ok ? '✓' : '✗ ' + s.ayrinti.replace(/\|/g, '/')} |`).join('\n')}\n`;
  fs.mkdirSync(path.join(kok, 'tests/raporlar'), { recursive: true });
  fs.writeFileSync(path.join(kok, 'tests/raporlar/worker-yerel-test-raporu.md'), md);
  console.log(`\n${gecen}/${sonuc.length} başarılı`);
  process.exit(gecen === sonuc.length ? 0 : 1);
})();
