# Test ve dağıtım (canlı siteye DOKUNMADAN)

Canlı siteyi yalnızca `--prod` bayrağıyla yapılan dağıtım değiştirir. Aşağıdaki komutların hiçbirinde `--prod` yoktur;
canlı yayın için son adımdaki komutu **siz onaylayınca** çalıştırın.

## 0. Hazırlık (bir kez)
    cd /d "C:\Users\psgam\OneDrive\Desktop\mutfakta ne var\uygulama"
    npm install
    npm audit fix        # --force KULLANMAYIN (Expo sürümünü kırar; ayrıntı GUVENLIK.md)
    npm install -g netlify-cli
    netlify login
    netlify link        # mevcut siteyi seçin (yalnızca bağlar, değiştirmez)

## 1. Otomatik testler (ağ gerekmez)
    npm run test         # birim, maliyet, eşleştirme, alışveriş, stok, asistan, öneri ve Faz 3 (Gemini hata/güvenlik) testleri
    npm run type-check   # TypeScript denetimi (tüm ekranlar)

### Performans kontrolü (isteğe bağlı)
    npm run web          # sonra tarayıcıda: http://localhost:8081/?profil=1
Kilerden malzeme seçin; konsolda bölüm başına render tablosu çıkar. Ayrıntı ve ölçüm sonuçları: `PERFORMANS.md`.

## 2. Migros fiyatları gerçekten okunuyor mu? (kendi bilgisayarınızdan)
    npm run fiyat:test
Eşleşmedeki her ürün için bir satır yazar (78 eşleşme). Beklenen: `OK ... fiyat=...`.
`fiyat_gizli` görürseniz Migros o sayfada fiyatı teslimat yöntemi seçilmeden göstermiyor demektir; `engellendi`/`HTTP 403`
görürseniz Migros isteği reddediyor demektir. İkisi de aşılmaya çalışılmaz: o ürünler için **Fiyatlar** ekranından manuel fiyat girin. M028 maydanoz, M029 semizotu, M042 enginar bilerek eşleştirilmemiştir
(demet/adet satılır, ağırlığı belli değildir): bunlar için **Fiyatlar** ekranından manuel fiyat girilir.

### Fiyatların canlıda 0 görünmesi (0/68) — teşhis
Canlı sitede (mutfaktanevar.netlify.app) `/api/fiyat` şu an istemci hatası (4xx) döndürüyor ve site 30 tarifle eski derlemeyi gösteriyor.
En olası neden: canlıda eski `netlify.toml` (`/api/*` yönlendirmesi) çalışıyor; düzeltme yerel projede var ama **canlıya dağıtılmadı**.
Doğrulamak için aşağıdaki taslak dağıtımda `/api/fiyat` adresini açın: yanıtta `hataOzeti` ve `mesaj` alanları nedeni söyler
(`fiyat_gizli`, `engellendi`, `zaman_asimi` …). Sayı 0'dan büyükse sorun yalnızca dağıtımdır.

### Tarif ayrıntı dosyaları (public/tarif-detay)
Web derlemesinde tarif açıklaması ve adımları `public/tarif-detay/000.json … 019.json` dosyalarından istenir.
`npm run build:web` sonrası `dist/tarif-detay/` klasörünün oluştuğunu kontrol edin; yoksa tarif detayında "Ayrıntılar yüklenemedi" görünür.
Dosyalar `netlify.toml` ile 1 gün önbelleğe alınır; adresler sürüm parametresi (`?v=`) taşıdığı için yeni üretimde eski önbellek kullanılmaz.
Tarifleri yeniden üretmek için: `python scripts/tarif-arsivi/uret.py .`

## 3. Yerelde Functions + Blobs ile tam deneme
    netlify dev
(ya da `localhost-baslat.cmd` dosyasına çift tıklayın)
Tarayıcı: http://localhost:8888  — fiyatlar: http://localhost:8888/api/fiyat — yapay zekâ durumu: http://localhost:8888/api/sor
(`npm run web` yalnızca arayüzü açar; /api/fiyat için `netlify dev` gerekir. Aksi hâlde uygulama "Fiyat bilgisi alınamadı" gösterir.)

## 4. Taslak (draft) dağıtım — canlı site değişmez
    netlify deploy --build
Çıktıdaki "Website draft URL" adresini açıp şunları kontrol edin:
- `/api/fiyat`            -> eşleşen ürünlerde `durum: "guncel"` ve gerçek fiyat
- `/api/fiyat?gecmis=M035` -> fiyat geçmişi
- Ana sayfa               -> özet kutuları, grafikler (yalnızca gerçek veri), uyarılar
- Tarif detayı            -> porsiyon +/−, maliyet iki ondalıklı, Migros bağlantısı, "Pişirdim" ile stok düşme
- Alışveriş               -> tarif ekle, toplam, CSV indir, PDF/Yazdır, "Satın aldım, stoğa ekle"
- Fiyatlar                -> manuel fiyat (yalnızca Migros fiyatı olmayanlar için)
- Sor                     -> Gemini yanıtı (stok + fiyat + manuel fiyatlarla); anahtar yoksa/kota dolarsa "Algoritmik öneri" etiketi
- Ana sayfa stüdyosu      -> malzeme seç, bütçe/süre/tür seç, "Yapay zekâ ile tarif oluştur"; kartlarda % eşleşme ve stok uyumu
- Tarifler                -> 500 tarif, Hamur İşi/Atıştırmalık kategorileri, mutfak grupları; tarif detayında "Saklama"
- Koyu tema               -> kaydırma çubuğu koyu olmalı
Not: GEMINI_API_KEY yalnızca "Production" kapsamındaysa taslak dağıtımda görünmeyebilir. Netlify > Site configuration >
Environment variables içinde anahtarın kapsamına "Deploy Previews / Branch deploys" ekleyin.
Zamanlanmış (saatlik) fonksiyon yalnızca yayındaki sürümde çalışır; taslakta `/api/fiyat` ilk çağrıda bir kez yeniler.

## 5. Yayın (yalnızca siz onaylayınca)
    netlify deploy --build --prod

## Ücretsiz limitler ve maliyet (doğrulayın: değişebilir)
- **Netlify:** Yeni hesaplarda kredi tabanlı plan geçerli; Free plan aylık 300 kredi içerir ve sınıra ulaşınca site duraklar.
  Her canlı (production) dağıtım 15 kredi harcar; fonksiyon çalışma süresi, bant genişliği ve istekler de krediden düşer.
  Bu yüzden canlıya gereksiz sık dağıtım yapmayın. Taslak dağıtımlar canlı yayın kredisi harcamaz ama build/fonksiyon kullanımı sayılabilir.
  Hesabınız 4 Eylül 2025'ten önce açıldıysa eski (legacy) plan geçerlidir; kendi limitlerinizi Netlify > Usage & billing'den görün.
- **Saatlik fiyat yenileme:** günde 24 çalışma; her biri eşleşmedeki ürün sayfalarını (67) (en çok 3 paralel, nazik aralıklarla) okur. Kullanıcı isteği Migros'a gitmez, önbellekten (Blobs) döner.
- **Gemini:** Sınırlar (dakika/gün istek, token) projeye ve modele göre değişir ve AI Studio > Rate limit sayfasında görünür.
  Sınır aşılınca uygulama kullanıcıya "kullanım sınırına ulaşıldı" mesajı verir; bütçe, en ucuz N tarif, en kârlı yemek gibi sayısal sorular zaten yapay zekâ kullanmadan yanıtlanır.
  Bu proje faturalandırma bağlamaz; ücretsiz kota dolarsa uygulama ertesi güne kadar yerel öneri sistemiyle çalışır.

## Gemini yapay zekâ bağlantısı (Faz 3)

**Neden canlıda 404 alınıyordu?** 2026-12-14 kontrolünde canlı sitede `/api/sor`, `/api/fiyat` ve `/.netlify/functions/sor`
adreslerinin hepsi boş gövdeli 404 döndürdü; `netlify.toml` içindeki güvenlik başlıkları da yanıtlarda yoktu. Yani site
`netlify.toml` ve Functions olmadan (yalnızca `dist` klasörü sürüklenip bırakılarak) yayınlanmış. Sorun Gemini'de değil,
sunucu işlevinin hiç yüklenmemiş olmasında. Çözüm: uygulama klasöründen `netlify deploy --build` (önce taslak).

**Model:** `gemini-3.5-flash-lite` (ücretsiz katmanda, kararlı). Bulunamazsa (404) bir kez `gemini-3.1-flash-lite` denenir.
Google'ın modeller sayfası yeni projeler için 3.5 Flash-Lite'ı önerir; 2.5 modelleri yalnızca daha önce kullananlara açık.
Başka model denemek için `GEMINI_MODEL` ortam değişkeni (ücretli bir model seçmeyin).

**Anahtarı güvenle tanımlama (ücretsiz, kart gerekmez):**
1. https://aistudio.google.com/apikey → "Create API key". Faturalandırma (billing) **bağlamayın**; ücretsiz katman yeter.
2. Yerel: uygulama klasöründe `.env` dosyası → tek satır `GEMINI_API_KEY=...` (bkz. `.env.example`). `.env` git'e girmez.
3. Netlify: `netlify env:set GEMINI_API_KEY "anahtar" --secret` ya da Site configuration → Environment variables.
   Kapsamda Functions, Deploy Previews ve Local development işaretli olsun.
4. Anahtarı **asla** `EXPO_PUBLIC_` ile başlayan bir değişkene, koda, ekran görüntüsüne veya sohbete yazmayın:
   `EXPO_PUBLIC_` değişkenleri tarayıcıya giden dosyaya gömülür.

**Gerçek test (anahtar gerekir, ~6 ücretsiz istek harcar):**
    npm run gemini:test
Çıktıda anahtar gösterilmez. Her tarif satırında "GEMİNİ YANITI" ya da "YEREL YEDEK (Gemini çalışmadı)" yazar.

**Sağlık kontrolü:** `netlify dev` çalışırken http://localhost:8888/api/sor (taslakta `<taslak-adres>/api/sor`) açılır.
`{"durum":"hazir","anahtarTanimli":true,...}` görülmeli. Anahtarın kendisi asla döndürülmez. 404 görülüyorsa Functions yüklenmemiştir.

**Hata yönetimi:** 400 geçersiz istek / geçersiz anahtar, 401 anahtar, 403 izin, 404 model, 429 kota (dakikalık ve günlük ayrı mesaj),
5xx Google sunucusu (bir kez yeniden denenir), 8,5 sn zaman aşımı, bağlantı hatası. Hepsinde uygulama yerel öneri sistemine geçer;
kartlarda "Algoritmik öneri" etiketi ve Gemini'nin neden çalışmadığı yazar. Gemini yanıtı ise "yapay zekâ yorumu" ile gösterilir.
Aynı soru 10 dk içinde tekrar gelirse yanıt önbellekten döner; aynı IP'den dakikada en fazla 12 istek kabul edilir (kota koruması).

## Yerel calistirma ve portlar

- `npx expo start --web` Expo'yu **8081** portunda acar.
- `npm run netlify:dev` (netlify dev) `netlify.toml` icindeki `[dev]` blogu sayesinde Expo'yu 8081'de baslatir ve **http://localhost:8888** adresinde Functions ile birlikte sunar (19006 beklenmez).
- Netlify yine 19006 bekliyorsa: bir terminalde `npx expo start --web --port 8081`, digerinde `netlify dev --target-port 8081`.
- Bu komutlar canli siteyi etkilemez; yalnizca `netlify deploy --build --prod` canliyi degistirir.

## Taslak dağıtımda bilinen farklar

- **Zamanlanmış fonksiyon:** `fiyat-yenile` (@hourly) yalnızca *yayındaki* dağıtımda çalışır, taslak dağıtımda çalışmaz. Taslakta fiyatlar ilk istekte (süre sınırlı) okunur; tamamlanmazsa sayfayı yenileyin. Başarısız ürünler 15 dk boyunca yeniden denenmez.
- **Fiyatlar 0 ise:** Fiyatlar sayfasındaki uyarı hata türünü gösterir (ör. `engellendi: 40; HTTP 403` = Migros sunucu IP'sini reddediyor; bu engel aşılmaya çalışılmaz). Ayrıntı: `netlify logs:function fiyat` veya Netlify → Logs → Functions.
- **Gemini:** Netlify senkron fonksiyonları 10 sn ile sınırlıdır; Gemini çağrısı 8,5 sn'de kesilir. Hata nedeni (durum kodu, model, bitiş nedeni) fonksiyon günlüğüne yazılır, anahtar yazılmaz. `GEMINI_API_KEY` için Deploy Previews/Local development kapsamlarını da işaretleyin.

## Yeni arayüz sonrası ilk kurulum

```
npx expo install react-native-svg
npm install
npm run test
npx expo start --web
```
`react-native-svg` illüstrasyonlar için gereklidir; `expo install` Expo SDK 52 ile uyumlu sürümü kurar. Tasarım öncesi proje `_yedek/tasarim-oncesi-2026-12-07.zip` içindedir.

## Yerel yapay zekâ (Ollama) ile deneme
Not: Uygulama statik çıktı (`web.output: "static"`) kullandığı için `src/app/api/sor+api.ts` etkin değildir; `/api/sor` yalnızca
`netlify dev` (8888) altında Netlify işleviyle (Gemini) çalışır. Aşağıdaki Ollama yolu yalnızca `sor+api.ts` içindedir ve
ancak `web.output: "server"` ile etkinleşir; isteğe bağlıdır, varsayılan kurulumda kullanılmaz. Ollama ayarları: varsayılan `http://localhost:11434/api/chat` ve `qwen2.5:14b`;
farklıysa `OLLAMA_URL` / `OLLAMA_MODEL` ortam değişkenleriyle değiştirin (90 sn süre sınırı). Önce `ollama pull qwen2.5:14b`. Netlify'da yalnızca `GEMINI_API_KEY` (sunucu ortam değişkeni) kullanılır; anahtar istemciye gönderilmez.
Model yanıt vermezse uygulama algoritmik öneriye düşer ve bunu açıkça belirtir.
