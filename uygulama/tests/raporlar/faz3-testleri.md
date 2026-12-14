# Faz 3 — Otomatik test sonuçları

Otomatik üretildi: `npm test` (tests/faz3.test.js). Gerçek Gemini'ye bağlanılmadı; ağ sahte işlevle değiştirildi.
Gerçek API testi ayrı yapılır: `npm run gemini:test` (bkz. TEST-DAGITIMI.md).

## Sonuç: 58/58 kontrol geçti

| # | Kontrol | Durum |
|---|---|---|
| 1 | Anahtar yokken ANAHTAR hatası ve nasıl tanımlanacağı yazıyor | GEÇTİ |
| 2 | .env.example yer tutucusu anahtar sayılmaz | GEÇTİ |
| 3 | 200 yanıtında metin döner | GEÇTİ |
| 4 | Varsayılan model gemini-3.5-flash-lite | GEÇTİ |
| 5 | Uç nokta resmi v1beta generateContent | GEÇTİ |
| 6 | Anahtar URL'de değil | GEÇTİ |
| 7 | Anahtar x-goog-api-key başlığında ve tırnaksız | GEÇTİ |
| 8 | Aynı istek 10 dk içinde önbellekten (Gemini çağrılmaz) | GEÇTİ |
| 9 | 404 → gemini-3.1-flash-lite ile bir kez daha denenir | GEÇTİ |
| 10 | İki model de yoksa MODEL hatası (404) | GEÇTİ |
| 11 | 400 + API_KEY_INVALID → geçersiz anahtar | GEÇTİ |
| 12 | 400 → geçersiz istek | GEÇTİ |
| 13 | 401 → geçersiz anahtar | GEÇTİ |
| 14 | 403 → erişim izni yok | GEÇTİ |
| 15 | 429 dakikalık → kota | GEÇTİ |
| 16 | 429 günlük → kota | GEÇTİ |
| 17 | 500 → Google sunucu hatası | GEÇTİ |
| 18 | 503 → Google servisi yoğun | GEÇTİ |
| 19 | 429 günlük ve dakikalık için farklı mesaj | GEÇTİ |
| 20 | 500/503 sonrası bir kez yeniden denenir | GEÇTİ |
| 21 | Ana model yavaşsa yedek modelle paralel istek, hızlı olan kullanılır | GEÇTİ |
| 22 | Ana model hızlıysa ek istek gönderilmez | GEÇTİ |
| 23 | Zaman aşımı → ZAMAN_ASIMI | GEÇTİ |
| 24 | Ağ hatası → BAGLANTI | GEÇTİ |
| 25 | Güvenlik filtresi → anlaşılır mesaj | GEÇTİ |
| 26 | Gemini 429 → kaynak "algoritma", yorum yok, hata nedeni taşınır | GEÇTİ |
| 27 | Gemini yanıtı → kaynak "model" (yerel sonuçtan ayrı işaretlenir) | GEÇTİ |
| 28 | Cevaptaki tarif kimliği ("t01") tarif adına çevrilir | GEÇTİ |
| 29 | Hata mesajlarında anahtar yok | GEÇTİ |
| 30 | Sunucu günlüklerinde anahtar yok | GEÇTİ |
| 31 | Aynı IP dakikada 12 istekten sonra sınırlanır | GEÇTİ |
| 32 | 404 mesajı nedeni ve çözümü söylüyor (Functions / netlify dev) | GEÇTİ |
| 33 | Sunucunun kendi mesajı varsa o gösterilir | GEÇTİ |
| 34 | 504 → zaman aşımı mesajı | GEÇTİ |
| 35 | HTML/bozuk yanıt geçersiz sayılır | GEÇTİ |
| 36 | Kaynak kodda Google API anahtarı yok (97 dosya tarandı) | GEÇTİ |
| 37 | Anahtar istemci değişkenine (EXPO_PUBLIC_) konmamış | GEÇTİ |
| 38 | .env dosyası .gitignore'da | GEÇTİ |
| 39 | Gemini isteğinde ?key= kullanılmıyor | GEÇTİ |
| 40 | Sağlık kontrolü anahtarı değil yalnızca tanımlı olup olmadığını döndürür | GEÇTİ |
| 41 | Örnek stok tarihleri bugüne taşınır (gün farkı korunur) | GEÇTİ |
| 42 | Taşınan örnek stokta bugün itibarıyla tarihi geçen kalem yok | GEÇTİ |
| 43 | Veri dosyası değiştirilmez (kopya döner) | GEÇTİ |
| 44 | Referans gününden önce kaydırma yapılmaz | GEÇTİ |
| 45 | Kayıtlı kullanıcı stoğu değiştirilmez (örnek stok yalnızca kayıt yokken) | GEÇTİ |
| 46 | 7 günde ilk öneri değişiyor (5 farklı ilk öneri, 9 farklı tarif) | GEÇTİ |
| 47 | Aynı gün aynı öneriler (sayfa yenilenince zıplamaz) | GEÇTİ |
| 48 | Öneriler stokla yapılabilir (uyum > 0) | GEÇTİ |
| 49 | Üç öneri farklı yemek türlerinden | GEÇTİ |
| 50 | SKT'si yaklaşanı kurtaran tarifler önce gelir (israf mantığı korunur) | GEÇTİ |
| 51 | "Süt ürünleri alerjim var" → süt ürünleri dışlanır | GEÇTİ |
| 52 | "Fıstık alerjim var" → yer fıstığı dışlanır | GEÇTİ |
| 53 | "balık veya susam alerjeni var" (tarif özelliği) alerji sayılmaz | GEÇTİ |
| 54 | Yazım hatası: "dmoates", "pyenirle" → domates, peynir | GEÇTİ |
| 55 | "çorba omasın" → çorba dışlanır | GEÇTİ |
| 56 | Yazım toleransı yanlış eşleşme üretmez ("kalabalığız", "maliyetlendirip") | GEÇTİ |
| 57 | Kapsam dışı soruda yerel sistem alakasız tarif göstermez | GEÇTİ |
| 58 | "Bugün ne pişirsem?" kapsam dışı sayılmaz | GEÇTİ |

## "Bugün ne pişirsen?" örnek (varsayılan stok, ilk 3 gün)
- 2026-12-14: Lahmacun (Hamur İşi; SKT: kıyma, maydanoz) · Limonlu Tavuk Piccata (Ana Yemek; SKT: tavuk göğsü, maydanoz) · Yoğurtlu Semizotu (Meze; SKT: semizotu)
- 2026-12-15: Yoğurtlu Semizotu (Meze; SKT: semizotu) · Kıymalı Ispanak (Ana Yemek; SKT: ıspanak, kıyma) · Çoban Salatası (Salata; SKT: maydanoz)
- 2026-12-16: Lahmacun (Hamur İşi; SKT: kıyma, maydanoz) · Ispanaklı Yumurta Kavurma (Ana Yemek; SKT: ıspanak) · Mantarlı Tapas (Champiñones al Ajillo) (Meze; SKT: mantar, maydanoz)
