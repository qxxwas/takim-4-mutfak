// GitHub Pages paketini üretir:  site/  =  docs/ (V1 tanıtım sayfası, DEĞİŞMEDEN)  +  site/app/ (V2 Expo web uygulaması)
//   WORKER_URL=https://...workers.dev node scripts/pages-derle.js
// Not: Pages yayını ayrı ve onaylı bir adımdır (bkz. docs/ALTYAPI-CLOUDFLARE.md); bu betik yalnızca dosyaları hazırlar.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const depo = path.join(kok, '..');
const site = path.join(kok, 'site');
const taban = process.env.PAGES_BASE_URL || '/takim-4-mutfak/app';
fs.rmSync(site, { recursive: true, force: true });
if (!fs.existsSync(path.join(depo, 'docs'))) throw new Error('docs/ klasörü bulunamadı (tanıtım sayfası).');
fs.cpSync(path.join(depo, 'docs'), site, { recursive: true });
const ortam = { ...process.env, PAGES_BASE_URL: taban, CI: '1' };
if (process.env.WORKER_URL) ortam.EXPO_PUBLIC_API_URL = process.env.WORKER_URL.replace(/\/$/, '');
else console.warn('UYARI: WORKER_URL verilmedi; uygulama /api adresini aynı sitede arar ve yapay zekâ/fiyat sunucusuna ulaşamaz.');
execSync(`npx expo export --clear --platform web --output-dir "${path.join(site, 'app')}"`, { cwd: kok, stdio: 'inherit', env: ortam });
execSync(`node scripts/derleme-sonrasi.js "${path.join(site, 'app')}"`, { cwd: kok, stdio: 'inherit' });
fs.writeFileSync(path.join(site, '.nojekyll'), '');
console.log('Hazır:', site);
