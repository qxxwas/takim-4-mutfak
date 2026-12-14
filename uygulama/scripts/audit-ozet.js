// `npm audit` çıktısını önem derecesine göre özetler ve düzeltme yollarını listeler.
// Kullanım: npm run guvenlik:ozet   (ağ erişimi gerekir; kritik/yüksek bulgu varsa çıkış kodu 1)
const { spawnSync } = require('child_process');
const r = spawnSync('npm', ['audit', '--json'], { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
let j;
try { j = JSON.parse(r.stdout); } catch { console.error('npm audit çıktısı okunamadı:\n', r.stderr || r.stdout); process.exit(2); }
const v = j.vulnerabilities || {};
const sira = ['critical', 'high', 'moderate', 'low', 'info'];
const toplam = j.metadata?.vulnerabilities || {};
console.log('Toplam:', JSON.stringify(toplam));
for (const sev of sira) {
  const liste = Object.values(v).filter((x) => x.severity === sev);
  if (!liste.length) continue;
  console.log(`\n== ${sev.toUpperCase()} (${liste.length}) ==`);
  for (const x of liste) {
    const fix = x.fixAvailable === true ? 'npm audit fix' : x.fixAvailable ? `${x.fixAvailable.name}@${x.fixAvailable.version}${x.fixAvailable.isSemVerMajor ? ' (MAJOR - dikkat)' : ''}` : 'düzeltme yok';
    console.log(`- ${x.name} [${x.range}] doğrudan:${x.isDirect ? 'evet' : 'hayır'} -> ${fix}`);
  }
}
process.exit(toplam.critical || toplam.high ? 1 : 0);
