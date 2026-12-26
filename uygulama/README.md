# Mutfakta Ne Var?

Restoran/mutfak yönetimi için tarif maliyeti, stok, alışveriş listesi ve yapay zekâ asistanı. Expo (React Native Web) + Cloudflare Workers (sunucu) + GitHub Pages (arayüz).

- Fiyatlar: eşleştirilmiş Migros ürün sayfalarından Worker'ın zamanlanmış görevi ile parça parça (her 10 dk'da en fazla 10 ürün) okunur (resmî API yoktur), Cloudflare KV'de önbelleklenir. Okunamazsa son doğrulanan fiyat tarihiyle gösterilir; hiç yoksa "Fiyat bilgisi alınamadı". Fiyat uydurulmaz.
- Manuel fiyat: Migros fiyatı olmayan malzemeler için Fiyatlar ekranından girilir.
- Asistan: Gemini (`gemini-3.5-flash-lite`, ücretsiz katman), yalnızca Cloudflare Worker üzerinden. Sayıları kod hesaplar, model yalnızca metin yazar.
  Gemini çalışmazsa (anahtar yok, kota, bağlantı) yerel öneri sistemi devreye girer ve kartlarda "Algoritmik öneri" yazar.
- Yapay zekâ sistemi, modeller ve gerçek ölçümler: YAPAY-ZEKA.md.
- Anahtar kurulumu ve yerel çalıştırma: TEST-DAGITIMI.md → "Gemini yapay zekâ bağlantısı". Yerelde `localhost-baslat.cmd` (http://localhost:8888).

Komutlar: `npm install`, `npm run test`, `npm run type-check`, `npm run fiyat:test`, `npm run gemini:test`, `npm run olcum`, `npm run benzer:uret`, `npm run worker:dev`, `npm run worker:test`, `npm run build:pages`. Altyapı ve kurulum için docs/ALTYAPI-CLOUDFLARE.md, güvenlik için GUVENLIK.md.
