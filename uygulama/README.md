# Mutfakta Ne Var?

Restoran/mutfak yönetimi için tarif maliyeti, stok, alışveriş listesi ve yapay zekâ asistanı. Expo (React Native Web) + Netlify Functions.

- Fiyatlar: eşleştirilmiş Migros ürün sayfalarından saatlik okunur (resmî API yoktur), Netlify Blobs'ta önbelleklenir. Okunamazsa son doğrulanan fiyat tarihiyle gösterilir; hiç yoksa "Fiyat bilgisi alınamadı". Fiyat uydurulmaz.
- Manuel fiyat: Migros fiyatı olmayan malzemeler için Fiyatlar ekranından girilir.
- Asistan: Gemini (`gemini-3.5-flash-lite`, ücretsiz katman), yalnızca Netlify sunucu işlevi üzerinden. Sayıları kod hesaplar, model yalnızca metin yazar.
  Gemini çalışmazsa (anahtar yok, kota, bağlantı) yerel öneri sistemi devreye girer ve kartlarda "Algoritmik öneri" yazar.
- Yapay zekâ sistemi, modeller ve gerçek ölçümler: YAPAY-ZEKA.md.
- Anahtar kurulumu ve yerel çalıştırma: TEST-DAGITIMI.md → "Gemini yapay zekâ bağlantısı". Yerelde `localhost-baslat.cmd` (http://localhost:8888).

Komutlar: `npm install`, `npm run test`, `npm run type-check`, `npm run fiyat:test`, `npm run gemini:test`, `npm run olcum`, `npm run benzer:uret`, `netlify dev`. Dağıtım için TEST-DAGITIMI.md, güvenlik için GUVENLIK.md.
