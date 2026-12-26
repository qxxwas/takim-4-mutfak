// expo export sonrası: GitHub Pages için gerekli düzeltmeler.
//   node scripts/derleme-sonrasi.js [dist]
//  - fonts/Ionicons.ttf kopyalanır (+html.tsx bu adrese bağlanır; URL'deki %40 sorununu önler)
//  - 404.html: bilinmeyen adres için uygulamanın kendi "bulunamadı" sayfası
//  - .nojekyll: "_expo" gibi alt çizgiyle başlayan klasörlerin Jekyll tarafından yok sayılmasını önler
const fs = require('fs');
const path = require('path');
const dist = path.resolve(process.argv[2] || 'dist');
if (!fs.existsSync(dist)) throw new Error(`dist klasörü yok: ${dist}`);
const font = path.join(__dirname, '..', 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf');
fs.mkdirSync(path.join(dist, 'fonts'), { recursive: true });
fs.copyFileSync(font, path.join(dist, 'fonts', 'Ionicons.ttf'));
const bulunamadi = path.join(dist, '+not-found.html');
if (fs.existsSync(bulunamadi)) fs.copyFileSync(bulunamadi, path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('derleme sonrası tamam:', dist);
