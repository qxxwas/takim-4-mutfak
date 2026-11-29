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

Bu uygulamayı Alanya’daki küçük lokanta ve kafe işletmecileri ile şefleri sabah hazırlık (mise en place) veya gün sonu stok sayımı sırasında kullanır. Kurulum gerektirmeden tarayıcıdan veya Android APK olarak açılabilmesi ve stok verisinin sunucuya gönderilmeden cihazda kalması benimsemeyi kolaylaştırır. Öte yandan, başlangıçta 40 malzemelik stoğun elle güncellenmesi gerektiği için yoğun servis saatlerinde giriş zahmetli görünebilir; bu yüzden hızlı arama ve sade düzenleme akışı tercih edilmiştir.

## Canlı Linkler

> Not: Aşağıdaki dış yayınlar henüz ilgili hesaplarda (GitHub, EAS, YouTube) yayımlanmadığı için yer tutucu olarak bırakılmıştır; yayınlandıkça gerçek adreslerle güncellenecektir.

- **Web uygulaması (EAS Hosting):** *(EAS deploy sonrası eklenecek — `app.json` origin: `https://mutfakta-ne-var.expo.app/`)*
- **Android APK (EAS Build `preview`):** *(EAS Build sonrası eklenecek)*
- **iPhone (Safari PWA):** Web adresi Safari’de açılıp **Paylaş > Ana Ekrana Ekle** adımlarıyla ana ekrana eklenir.
- **Tanıtım sayfası (`takim-4-site`):** *(GitHub Pages sonrası eklenecek)*
- **YouTube kanalı:** *(Kanal ve videolar yüklendikten sonra eklenecek)*

## Kurulum ve Çalıştırma

Kılavuzdaki `npx create-expo-app@latest uygulama --template default@sdk-58` örneği yerine, mevcut ortamda kararlı çalışan Expo SDK 52 (`expo ~52.0.0`, React 18.3.1, React Native 0.76.5, `expo-router ~4.0.9`) ve resmi `@google/genai` SDK (`gemini-2.5-flash`) kullanılmıştır. `app.json` içinde `"web": { "output": "server" }` ayarı aktiftir.

```bash
cd uygulama
npm install
cp .env.example .env
# .env içine kendi GEMINI_API_KEY değerinizi yazın
npx expo start
```

Web derlemesi ve tip kontrolü için:
```bash
npm run type-check
npx expo export --platform web
```

EAS Hosting ve Android APK için:
```bash
eas env:create --name GEMINI_API_KEY --value <ANAHTAR> --environment production
npx expo export -p web
eas deploy --prod
eas build -p android --profile preview
```

## Mimari

- **İstemci (Expo Router):** `src/app/(tabs)/` altında `Ana Sayfa`, `Tarifler`, `Elimdekiler`, `Stok`, `Sor` ve `src/app/tarif/[id].tsx` detay ekranı.
- **Yerel Depolama:** `AsyncStorage` (`mutfak_stok_v1` anahtarı) ile stok yalnızca kullanıcının cihazında/tarayıcısında saklanır; sunucuya otomatik aktarılmaz.
- **Maliyet Hesabı (`src/lib/maliyet.ts`):** `(gram / 1000) * kg_fiyat` formülüyle TypeScript’te hesaplanır ve porsiyon sayısına bölünür. Fiyatı eksik veya `0` olan malzeme sıfır kabul edilmez, kullanıcıya uyarı verilir. Gemini maliyet hesaplamaz.
- **Sunucu API Rotası (`src/app/api/sor+api.ts`):** `GEMINI_API_KEY` yalnızca sunucuda okunur. Boş / >2.000 karakter girdi, eksik anahtar, kota (429), bağlantı hatası ve 20 sn zaman aşımı durumlarını yönetir.

## AI Bileşenleri ve Kaynaklar

- **Gemini (`gemini-2.5-flash`):** `@google/genai` SDK üzerinden `sor+api.ts` rotasıyla çağrılır. Yalnızca `veri.json` ve kodun hesapladığı maliyet bağlamını kullanır.
- **Agent Skill (`skills/mutfak-asistani/SKILL.md` & `src/ai/skill.ts`):** Alerjen kuralları, eksik malzeme işaretleme, fiyat uydurmama, en fazla 5 cümle / 3 tarif sınırı ve prompt injection reddi kurallarını belirler. Claude’a yüklemek için `skills/mutfak-asistani.zip` hazırdır.
- **EmbeddingGemma 2 (`notebooks/embeddinggemma.ipynb`):** `google/embeddinggemma-2` modeli `torch.float32` ile yalnızca tariflerin `id` ve `metin` alanlarını kodlar, tarifin kendisini hariç tutup en yakın 3 tarifi `src/data/benzerler.json` dosyasına yazar.

## Ölçüm ve Model Karşılaştırması

25 vakalık test seti `docs/test-seti.csv` dosyasında hazırdır (10 tarif önerisi, 5 maliyet/stok, 10 kenar durum). Karşılaştırma tabloları `docs/karsilastirma.csv` ve `docs/karsilastirma.md` dosyalarında açılmıştır; canlı ölçüm yapıldıkça doldurulacaktır.

## Sınırlılıklar

- Tüm tarifler, gramajlar ve fiyatlar sentetiktir (`veri.json`).
- **Gastronomi kontrolü:** Gramaj ve alerjen doğrulamaları Ürün Sahibi (Muhammet Emir Çirişoğlu) tarafından onaylanmayı beklemektedir.
- **İşletme kontrolü:** Kilogram fiyatları örnek sentetik değerlerdir; İşletme üyesi (Ahmet Furkan Sezen) tarafından güncellenmelidir.
- `Sor` ekranı gizlilik gereği cihazdaki düzenlenmiş stoğu sunucuya göndermez; yalnızca varsayılan `veri.json` stok listesini görür.
- `benzerler.json` dosyası henüz Colab üzerinde EmbeddingGemma 2 çalıştırılmadığı için boştur; detay ekranında boş durum mesajı gösterilir.
- Gerçek EAS yayını, Android APK derlemesi, telefon testi, YouTube yüklemesi ve 3 kişilik kullanıcı testi dış hesap işlemleri tamamlandığında güncellenecektir.

## Katkı Beyanı

*(Her takım üyesi kendi commit ve PR’larını tamamladıktan sonra bu bölümü imzalayıp onaylayacaktır.)*
- Muhammet Emir Çirişoğlu — Ürün sahibi
- Ahmet Furkan Sezen — İçerik ve yayın sorumlusu
- Tuğberk Başar Gök — Teknik lider
- Kumsal Tuana Aygün — Uygulama geliştiricisi
- Sirac Kara — AI ve ölçüm sorumlusu
- Sadık Kaya — Web sayfası sorumlusu
