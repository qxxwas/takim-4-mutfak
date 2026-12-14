// Eşleştirilen ürünlerin Migros sayfasından gerçekten okunup okunamadığını gösterir.
// Kullanım (kendi bilgisayarında): npm run fiyat:test
// Hiçbir şey kaydedilmez, Netlify'a bağlanmaz; yalnızca okuma sonucunu yazdırır.
import eslesme from '../src/data/migros-eslesme.json';
import { urunOku } from '../netlify/functions/_shared/migros';

async function main() {
  const liste = (eslesme as { urunler: { malzemeId: string; url: string }[] }).urunler;
  let ok = 0;
  for (const e of liste) {
    const s = await urunOku(e.url);
    if (s.ok) {
      ok++;
      const u = s.urun;
      console.log(`OK    ${e.malzemeId}  ${u.urunAdi}  fiyat=${u.paketFiyat}  kampanya=${u.kampanyaFiyat ?? '-'}  paket=${u.paket ? u.paket.deger + ' ' + u.paket.tur : 'yok'}  birim=${u.birimFiyat ?? '-'}`);
    } else {
      console.log(`HATA  ${e.malzemeId}  ${s.hata}  ${s.ayrinti ?? ''}  ${e.url}`);
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  console.log(`\n${ok}/${liste.length} ürün okundu.`);
  process.exit(ok === liste.length ? 0 : 1);
}
main();
