# FAZ 5 + FAZ 6 — Ayrıntılı test raporu (altyapı geçişi sonrası)

Tarih: 2026-12-26 · Dal: `v2-premium` · Canlı yayın YAPILMADI, `main` DEĞİŞMEDİ.

Etiketler: **[GERÇEK]** gerçek ağ/gerçek hizmet · **[SİMÜLASYON]** taklit ağ/bellek içi depo/yerel çalışma zamanı · **[YAPILAMADI]** bu ortamda yapılamadı (Cloudflare hesabı/yayın gerekir).

## 1. Özet
| Alan | Durum |
|---|---|
| `npm test` (7 paket + worker depo testi) | ✓ hepsi geçti [SİMÜLASYON] |
| `tsc --noEmit` (uygulama) ve `tsc -p worker` (Worker) | ✓ hatasız |
| Worker uç noktaları, workerd üzerinde yerel (26 kontrol) | ✓ 26/26 [SİMÜLASYON: yerel çalışma zamanı, dış ağ yok] |
| Worker depo/yenileme mantığı (9 kontrol) | ✓ 9/9 [SİMÜLASYON] |
| GitHub Pages alt dizini (`/takim-4-mutfak/app/`) yerelde: 11 rota × 3 ekran = 33 sayfa | ✓ taşma yok, uygulama hatası yok |
| Arayüz işlev testleri (porsiyon, favori, alışveriş, stok, filtre, asistan yedeği) alt dizinde | ✓ 14/14 |
| Android Hermes paketi derleniyor (`expo export --platform android`, 5,99 MB) | ✓ [derleme denetimi] |
| **Gerçek Gemini bağlantısı** | **[YAPILAMADI]** Worker yayınlanmadı; yeni anahtar henüz Cloudflare'e tanımlı değil. Eski test (Netlify taslağı): anahtar geçersizdi (401) |
| **Gerçek Migros fiyatları — yeni Worker'dan** | **[YAPILAMADI]**. Önceki gerçek test (Netlify taslağı, aynı okuma kodu): 78/78 ürün okundu, 3 örnekte sayfayla birebir eşleşti [GERÇEK, eski altyapı] |
| **10 ms CPU sınırı (Worker ücretsiz plan)** | **[ÖLÇÜLMEDİ]** yalnızca gerçek yayında ölçülebilir; risk: HTML ayrıştırma |
| Gerçek Android cihaz testi | **[YAPILMADI]** |

## 2. Gerçek ve simülasyon ayrımı
- **Gerçek** olanlar yalnızca: (a) Migros fiyat okuma (eski Netlify taslağında), (b) Gemini 401 sonucu (eski anahtar). Yeni altyapıdaki gerçek testler Worker yayınlandıktan sonra `scripts/gercek-api-testi.js` ile yapılacaktır.
- Worker yerel testi (`tests/worker-yerel.test.js`) Worker kodunu gerçek workerd'de çalıştırır; Gemini ve Migros'a ağ yoktur. Gemini erişilemezken yerel algoritmanın cevap verdiği, hata durumunda sahte fiyat yazılmadığı, CORS/hız sınırı/girdi doğrulamanın çalıştığı bu testte doğrulandı.
- Fiyat yenileme (`tests/worker.test.js`) taklit sayfalar kullanır; bu sayfalar yalnızca sınama düzeneğidir, uygulamaya girmez.

## 3. Altyapı geçişi — doğrulananlar
- Netlify bağımlılıkları (`@netlify/blobs`, `@netlify/functions`), `netlify.toml` ve `netlify dev` betiği aktif sistemden çıkarıldı; kod `arsiv/netlify-eski/` altında saklı.
- `/api/sor` (GET sağlık + POST), `/api/fiyat` (+`?gecmis=`), zamanlanmış yenileme Worker'a taşındı; tüm FAZ 5 mantığı (uydurma denetimi, devre kesici, önbellek, yedek model) aynen korundu.
- 78 Migros eşleşmesi korundu (test: 78/78 kayıt).
- Parti yenileme: tur başına ≤10 ürün (+1 robots.txt isteği; eşzamanlı okumalar tek robots isteğini paylaşır — testte yakalanıp düzeltilen hata), ≤3 KV yazması/tur, 8 turda 78 ürünün tamamı dolaşıldı.
- Başarısız okumada son doğrulanmış fiyat "eski" işaretiyle korunur; hiç okunamayan üründe kayıt oluşmaz (sahte fiyat yok).
- Fiyat geçmişi: yalnızca fiyat değişince nokta eklenir.
- CORS: izinli kaynak 204/Allow-Origin, izinsiz 403; izinsiz kaynaktan POST sunucuda da 403. Hız sınırı: IP başına 12/dk (Cloudflare bağlantısı yoksa bellek içi yedek). Girdi: boş/uzun soru, bozuk JSON, dizi gövde, yanlış içerik türü (415), >64 KB (413), yöntem (405), yol (404), geçmiş kimliği.
- Sızıntı denetimi: Pages paketinde ve Android Hermes paketinde `AIza…`, `AQ.Ab…`, `x-goog-api-key`, `GEMINI_API_KEY` bulunmadı; kaynak dosyalarda anahtar örüntüsü yok; `wrangler.toml` sır içermez.

## 4. FAZ 6 — performans ve kalite
- **Ekran uyumu:** 390×844, 820×1180, 1440×900 için 11 rota (ana sayfa, tarifler, tarif detayı, stok, alışveriş, fiyatlar, sor, favoriler, elindekiler, paralel, zaman makinesi): yatay taşma yok, boş sayfa yok, uygulama konsol hatası yok.
- **Alt dizin yolları:** font (`/takim-4-mutfak/app/fonts/Ionicons.ttf`), tarif detay parçaları (`…/tarif-detay/NNN.json`), betikler, favicon, iç bağlantılar ve doğrudan adres açma (`/tarif/t101`) alt dizinde çalışıyor. `404.html` ve `.nojekyll` üretiliyor (`_expo` klasörü Jekyll tarafından yok sayılmasın).
- **Hidrasyon (React #421):** ana sayfada kayıtlı hata vardı (öncesi: 12/12 yüklemede). Düzeltme: açılış durumu ve fiyat sonuçları `startTransition` ile uygulanıyor, gereksiz bağlam güncellemesi kaldırıldı, `useWindowDimensions/useBaglandi` geçişle güncelleniyor. **Sonuç: 36 yüklemede 3 (≈%8)** — tamamen giderilmedi, aralıklı kaldı; yalnızca ana sayfa; React o sınırı istemcide yeniden çizerek kurtarıyor (görünür bozulma yok). Diğer sayfalar 0/12.
- **Görseller/animasyon:** yemek fotoğrafları zaten WebP (FAZ 4 öncesi entegrasyon); yeni bir optimizasyon yapılmadı. Tarif detayları ihtiyaç anında parça parça indirilir (lazy). Fiyat yanıtı kenarda 60 sn önbelleklenir; istemci tarafında soru önbelleği (FAZ 5) sürüyor. "Hareketi azalt" tercihi destekleniyor.
- **Pages boyutu:** ~126 MB (1000 tarif sayfası ön-render) — GitHub Pages 1 GB sınırının altında.
- **Android:** Hermes paketi derleniyor; **gerçek cihazda test edilmedi.** Mobil uygulamanın sunucuya ulaşması için derlemede `EXPO_PUBLIC_API_URL` Worker adresine ayarlanmalı (CORS tarayıcıya özgüdür; mobil istekler etkilenmez).

## 5. Bilinen eksikler / riskler
1. Gerçek Gemini testi yok (Worker'ı sen yayınlayıp anahtarı tanımlayınca yapılacak).
2. 10 ms CPU sınırı: HTML ayrıştırma aşarsa Cloudflare cron çağrısını keser. Önlem: `YENILEME_PARTI` düşürülebilir (10 → 3). Gerçek yayında "Exceeded CPU" günlüğüne bakılacak.
3. Ana sayfada aralıklı #421 (≈%8, kurtarılabilir).
4. `docs/index.html` (V1 tanıtım sayfası) hâlâ `mutfaktanevar.netlify.app` bağlantılarını içeriyor — V1 olduğu için DOKUNULMADI; Pages kaynağı değişince güncellenmesi için onayını bekliyor.
5. Fiyatlar Migros'ta bölgeye göre değişebilir; sistem herkese açık sayfadaki fiyatı okur.
6. `M149 soya filizi` alerjen alanı boş (belirsiz: soya mı maş mı) — değiştirilmedi.
7. Yeni Pages iş akışı `main`'e alınmadan "Run workflow" düğmesi görünmez (GitHub kuralı); `ci.yml` `v2-premium` push'unda çalışır.
