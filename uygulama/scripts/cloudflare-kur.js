// Cloudflare kurulumu (Windows/Mac/Linux): KV oluşturur, Worker'ı yayınlar, Gemini anahtarını SENİN girmen için sorar.
// Önkoşul: `npx wrangler login` yapılmış olmalı. Ücretli plan gerekmez. Anahtar bu betikten/geçmişten/depodan geçmez:
// `wrangler secret put` doğrudan senin terminalinde çalışır ve anahtarı Cloudflare'e iletir.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const ayar = path.join(kok, 'worker', 'wrangler.toml');
const yerel = path.join(kok, 'worker', 'wrangler.yerel.toml'); // git dışı kopya (KV kimliği yazılı)
const calistir = (args, secenek = {}) => spawnSync('npx', ['wrangler', ...args], { cwd: kok, shell: true, encoding: 'utf8', ...secenek });
const log = (m) => console.log('\n▶ ' + m);

log('Cloudflare oturumu denetleniyor');
let r = calistir(['whoami']);
console.log(r.stdout || r.stderr);
if (r.status !== 0 || /not authenticated|You are not/i.test(r.stdout + r.stderr)) { console.log('Giriş yok. Önce:  npx wrangler login'); process.exit(1); }

log('KV alanı (FIYAT_KV) hazırlanıyor');
let id = null;
r = calistir(['kv', 'namespace', 'list']);
try { const l = JSON.parse((r.stdout.match(/\[[\s\S]*\]/) || ['[]'])[0]); const m = l.find((x) => /FIYAT_KV/i.test(x.title)); if (m) id = m.id; } catch {}
if (!id) {
  r = calistir(['kv', 'namespace', 'create', 'FIYAT_KV']);
  console.log(r.stdout, r.stderr);
  const m = (r.stdout + r.stderr).match(/"?id"?\s*[=:]\s*"([0-9a-f]{32})"/i);
  if (m) id = m[1];
}
if (!id) { console.log('KV kimliği alınamadı. Yukarıdaki çıktıyı bana ilet.'); process.exit(1); }
console.log('KV kimliği: ' + id);
fs.writeFileSync(yerel, fs.readFileSync(ayar, 'utf8').replace('BURAYA_KV_KIMLIGI', id));

log('Worker yayınlanıyor');
r = calistir(['deploy', '--config', 'worker/wrangler.yerel.toml']);
console.log(r.stdout, r.stderr);
if (r.status !== 0) { console.log('Yayın başarısız. Çıktıyı bana ilet.'); process.exit(1); }
const url = ((r.stdout + r.stderr).match(/https:\/\/[a-z0-9.-]+\.workers\.dev/i) || [])[0];
if (url) { fs.writeFileSync(path.join(kok, 'worker', 'worker-adresi.txt'), url + '\n'); console.log('Worker adresi: ' + url); }

log('Gemini anahtarı: aşağıda SENDEN istenecek. Yeni anahtarı yapıştırıp Enter\'a bas (ekranda görünmez).');
r = calistir(['secret', 'list', '--config', 'worker/wrangler.yerel.toml']);
if (/GEMINI_API_KEY/.test(r.stdout || '')) { console.log('\n✓ GEMINI_API_KEY zaten tanımlı; yeniden sorulmuyor. Yenilemek istersen: npx wrangler secret put GEMINI_API_KEY --config worker/wrangler.yerel.toml'); console.log('\nBitti. Adres: worker/worker-adresi.txt'); process.exit(0); }
const s = calistir(['secret', 'put', 'GEMINI_API_KEY', '--config', 'worker/wrangler.yerel.toml'], { stdio: 'inherit' });
console.log(s.status === 0 ? '\n✓ Anahtar tanımlandı.' : '\n✗ Anahtar tanımlanamadı; betiği yeniden çalıştırabilirsin.');
console.log('\nBitti. Worker adresi worker/worker-adresi.txt dosyasında. Bana "kurulum tamam" yaz; gerçek testleri yapacağım.');
