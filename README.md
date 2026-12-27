# Mutfakta Ne Var?

Alanya’daki küçük restoranların şefleri ve işletmecileri için geliştirilmiş tarif, stok ve porsiyon maliyeti asistanı.

## Takım ve Roller

| Rol | Üye | Sorumluluk |
| --- | --- | --- |
| Ürün sahibi | Muhammet Emir Çirişoğlu (Gastronomi) | Problem ve kullanıcı tanımı, 30 tarif ve alerjen/gramaj kontrolü, 25 vakalık test seti, kullanıcı testi |
| İçerik ve yayın sorumlusu | Ahmet Furkan Sezen (İşletme) | Maliyet/fiyatlama mantığı, YouTube videoları (Short 1, Short 2, Tanıtım), benimseme planı, final sunumu |
| Teknik lider | Tuğberk Başar Gök (BP) | Mimari, repo düzeni, PR onayı, EAS Hosting ve Android APK yayını |
| Uygulama geliştiricisi | Kumsal Tuana Aygün (BP) | Expo ekranları, `sor+api.ts` sunucu rotası, Gemini bağlantısı, onay pencereleri |
| AI ve ölçüm sorumlusu | Sirac Kara (BP) | `SKILL.md`, EmbeddingGemma 2 (`notebooks/embeddinggemma.ipynb`), 25 vakalık karşılaştırma, AI günlüğü |
| Web sayfası sorumlusu | Sadık Kaya (BP) | `takim-4-site` GitHub Pages tanıtım sayfası, ekran görüntüleri, YouTube ve uygulama bağlantıları |

## Problem ve Hedef Kullanıcı

Alanya’daki küçük restoranlarda şefler ve işletmeciler gün içinde depoda hangi malzemeden ne kadar kaldığını, eldeki malzemelerle hangi yemeğin çıkabileceğini ve bir porsiyonun gerçek maliyetini çoğu zaman kâğıt-kalem veya tahminle takip eder. Bu durum hem bozulan malzeme israfına hem de yanlış menü fiyatlamasına yol açar. **Mutfakta Ne Var?**, stok miktarını yalnızca cihazda tutarak eldeki malzemeyle yapılabilen tarifleri listeler, porsiyon maliyetini kodla hesaplar ve AI asistanıyla hızlı soru-cevap imkânı sunar.

### Üç Temel Kullanıcı Görevi
1. **Domates ve peynirle yapılabilecek tarif bulma:** *Elimdekiler* veya *Sor* ekranından eldeki malzemeye göre uygun tarifleri ve eksik malzemeleri görme.
2. **Porsiyon maliyetini görme:** *Tarifler -> Tarif Detayı* ekranında gramaj, alerjen uyarısı ve TypeScript ile hesaplanmış 1 porsiyon maliyetini inceleme.
3. **Stoğa malzeme ekleme:** *Stok* ekranından yeni malzeme ekleme, miktar/fiyat düzenleme ve onay penceresiyle silme (veriler yalnızca cihazda `AsyncStorage` içinde saklanır).

## Benimseme Planı

Bu uygulamayı Alanya’daki küçük lokanta ve kafe işletmecileri ile şefleri sabah hazırlık (mise en place) veya gün sonu stok sayımı sırasında kullanır. Kurulum gerektirmeden tarayıcıdan veya Android APK olarak açılabilmesi ve stok verisinin sunucuya gönderilmeden cihazda kalması benimsemeyi kolaylaştırır. Öte yandan, başlangıçta örnek stoğun (40 kalem) elle güncellenmesi gerektiği için yoğun servis saatlerinde giriş zahmetli görünebilir; bu yüzden hızlı arama ve sade düzenleme akışı tercih edilmiştir.

## Canlı Linkler

| Bağlantı | Durum (27.12.2026) |
|---|---|
| Web uygulaması (V2): https://qxxwas.github.io/takim-4-mutfak/app/ | Yayında. GitHub Pages üzerinde; yapay zekâ ve fiyat işlevleri Cloudflare Worker'da (`https://mutfakta-ne-var-api.psgaming5467.workers.dev`). V1 tanıtım sayfasından erişilir. |
| Tanıtım sayfası (V1): https://qxxwas.github.io/takim-4-mutfak/ | Yayında; `gh-pages` dalının kökünde V1 sayfası, `/app/` altında V2 uygulaması durur (GitHub Actions üretir). |
| GitHub: https://github.com/qxxwas/takim-4-mutfak | Depo adresi git ayarından alındı. |
| YouTube tanıtım videosu | **Henüz yok.** Video yüklenince tanıtım sayfasındaki "YouTube · yakında" düğmesi güncellenmeli. |
| Android APK (EAS) | **Henüz derlenmedi.** |

## Kurulum ve Çalıştırma (Windows)

Expo SDK 52 (React Native 0.76.5, expo-router 4), GitHub Pages (arayüz), Cloudflare Workers + KV (sunucu işlevleri) ve Gemini API (ücretsiz katman) kullanılır. Kurulum: `uygulama/docs/ALTYAPI-CLOUDFLARE.md`.

```
cd uygulama
npm install
copy .env.example .env      (sonra notepad .env ile GEMINI_API_KEY=... yazın; .env GitHub'a yüklenmez)
npm test                    (birim, öneri ve Gemini hata/güvenlik testleri)
npm run type-check
npm run gemini:test         (gerçek Gemini bağlantı testi; anahtar ekrana yazılmaz)
npm run worker:dev          (ya da localhost-baslat.cmd → Worker http://localhost:8787 + arayüz http://localhost:8081)
npm run build:web
```

Yayın (yalnızca takım onayıyla): Worker için `npx wrangler deploy --config worker/wrangler.toml`, arayüz için GitHub Actions "Yayınla (elle)" iş akışı. `GEMINI_API_KEY` Cloudflare Worker sırrı olarak tanımlanır (`npx wrangler secret put GEMINI_API_KEY`). Ayrıntılar: `uygulama/docs/ALTYAPI-CLOUDFLARE.md`, güvenlik: `uygulama/GUVENLIK.md`.

## Mimari

- **İstemci (Expo Router, web):** `uygulama/src/app/` altında Ana Sayfa (tarif stüdyosu), Tarifler, Tarif Detayı, Elimdekiler, Alışveriş, Stok, Sor, Fiyatlar.
- **Veri:** 1000 tarif (`src/data/tarifler.json`, ayrıntılar `public/tarif-detay/` içinde isteğe bağlı yüklenir), 310 malzeme (`src/data/malzemeler.json`), 78 Migros eşleşmesi.
- **Yerel depolama:** Stok, alışveriş listesi ve tercihler `AsyncStorage` ile yalnızca cihazda.
- **Sunucu işlevleri (`uygulama/worker/src/`):** Cloudflare Worker — `/api/sor` (yapay zekâ), `/api/fiyat` ve zamanlanmış fiyat yenileme (Migros fiyatları, Cloudflare KV önbelleği). `GEMINI_API_KEY` yalnızca burada okunur.
- **Hesaplar kodla yapılır:** malzeme uyumu, stok, son kullanma tarihi, porsiyon maliyeti. Yapay zekâ yalnızca kodun seçtiği adaylardan seçim yapar ve açıklar; yanıtındaki tarif kimlikleri ve TL tutarları kodla denetlenir.

## AI Bileşenleri ve Ölçüm

Ayrıntılı açıklama, model doğrulamaları ve gerçek ölçümler: **`uygulama/YAPAY-ZEKA.md`**.

- **Gemini:** `gemini-3.5-flash-lite` (ana), `gemini-3.1-flash-lite` (yedek). İkisi de ücretsiz katmanda; 14.12.2026'da ekip anahtarıyla bağlantı doğrulandı.
- **Agent Skill:** `skills/mutfak-asistani/SKILL.md` (sürüm 2; sürüm 1 `SKILL-v1.md`), uygulamadaki kopyası `uygulama/src/ai/skill.ts`.
- **EmbeddingGemma 2:** `google/embeddinggemma-2`, float32. `uygulama/scripts/embeddinggemma/benzerler_uret.py` ile 1000 tarifin benzerleri üretildi (CPU'da 51,7 sn). Not defteri: `notebooks/embeddinggemma.ipynb`.
- **Ölçüm:** Takımın 25 vakalık `docs/test-seti.csv` dosyası, `npm run olcum -- --gemini` ile otomatik kontrollerden geçirilir. 14.12.2026 sonuçları:

  | | Yerel sistem | Gemini |
  |---|---|---|
  | Bütün kontrollerini geçen | 17/25 | 24/25 |
  | Beklenen tarif ilk 3'te | 10/11 | 10/11 |
  | Medyan süre | 45 ms | 1,6 sn |

  Önceki elle yapılan ölçüm `docs/karsilastirma.md` dosyasında; yeni ölçüm `docs/olcum-2026-12-14.md` dosyasında.

## Sınırlılıklar

- Tarifler, gramajlar ve örnek stok sentetiktir. Gastronomi (gramaj/alerjen) ve işletme (fiyat) kontrolleri ilgili takım üyelerinin onayını bekliyor.
- Fiyatlar Migros ürün sayfalarından okunur; okunamayan fiyat "Fiyat bilgisi alınamadı" olarak gösterilir, uydurulmaz.
- 5.000 tarif / 1.000 malzeme hedefinin şu an 1000 tarif / 310 malzemesi tamam.
- Otomatik ölçüm insan değerlendirmesinin yerini tutmaz; 0–2 ölçeğinde elle puanlama ve 3 kişilik kullanıcı testi henüz yapılmadı.
- YouTube videosu ve Android APK henüz yok.

## Katkı Beyanı

Doğrulanabilen katkılar, yapay zekâ araçlarıyla yapılan işler ve üye onay tablosu: **`docs/KATKILAR.md`**. Final raporu: `docs/final-teslim-raporu.md`.

*(Her takım üyesi kendi katkısını onaylayacaktır. Depodaki commit'ler ortak "Takim 4" hesabıyla yapıldığı için kişi bazında katkı git geçmişinden doğrulanamıyor. Yapay zekâ araçlarıyla yapılan işler `docs/ai-log.md` dosyasında kayıtlı.)*
- Muhammet Emir Çirişoğlu — Ürün sahibi
- Ahmet Furkan Sezen — İçerik ve yayın sorumlusu
- Tuğberk Başar Gök — Teknik lider
- Kumsal Tuana Aygün — Uygulama geliştiricisi
- Sirac Kara — AI ve ölçüm sorumlusu
- Sadık Kaya — Web sayfası sorumlusu
