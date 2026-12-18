# DEVELOPMENT_PROGRESS — Mutfakta Ne Var? (gemini-gelistirme dalı)

Bu dosya 33 bölümlük ana geliştirme promptunun kalıcı görev listesidir. Yeni oturum buradan devam eder.
Durum etiketleri: ✅ tamamlandı · 🔧 devam ediyor · 🧪 test bekliyor · 🔒 harici erişim gerekiyor · ⬜ başlanmadı

Kurallar: sahte veri yok, göstermelik düğme yok; ölçülmeyen sonuç yazılmaz; API anahtarı dosyaya/commit'e girmez; canlıya yayınlama, ücretli işlem ve kalıcı silme yok.
Uygulama klasörü: `uygulama/` (Expo Router web + Netlify Functions). Test: `cd uygulama && npm test`. Tip: `npm run type-check`.

## Tamamlananlar
- ✅ Paralel Pişirme Motoru (`src/lib/paralelPlan.ts`, `/paralel`) — Gantt, aşçı/ocak/fırın kapasitesi, 300 rastgele menü testi
- ✅ Mutfak Zaman Makinesi (`src/lib/zamanMakinesi.ts`, `/zaman-makinesi`) — girilen SKT'yi ileri sarar, tahmin yok

- ✅ AI şefleri öneri motoru (`src/lib/sefler.ts`, `tests/sefler.test.js`) — 11 şef, ayrı filtre/ağırlık, alerjen/diyet kısıtı, tekrar cezası. EKRAN HENÜZ YOK.

## Sıradaki adımlar (kaldığı yer)
1. `/sefler` ekranı: şef seçimi + `sefOner` sonuçları (`useTumEslesmeler`, `KATEGORI_BY_ID`, israf için `useUygulama().israf`); öneri geçmişini kalıcı depoda tut (`src/lib/depo.ts` — yazılacak, AsyncStorage + useSyncExternalStore).
2. Lezzet DNA'sı: `src/lib/lezzetDna.ts` — malzeme adı anahtar kelimelerinden tatlı/tuzlu/ekşi/acı/umami vektörü (sezgisel, etiketli), favori+pişirilen tariflerden kullanıcı vektörü, `sefOner`a `damak` bileşeni; sıfırlama/düzenleme.
3. Lezzet Evreni (1000 tariften birlikte-kullanım grafiği, SVG), Dijital Mutfak İkizi (stokta `konum` alanı), Füzyon Lab, Playwright(Edge, `playwright-core` kurulu) tarayıcı testleri, ana sayfa giriş kartları.

## Görev listesi (ana prompt bölümleri)
| # | Alan | Durum | Not |
|---|------|-------|-----|
| 3 | Teknik denetim | 🔧 | Test/tip/build temiz; konsol ve erişilebilirlik denetimi tarayıcı testleriyle sürüyor |
| 4-5 | Özgün tasarım + animasyon | 🔧 | Mevcut tasarım dili korunuyor; yeni ekranlar bu dile uyuyor |
| 5 | 3D sahneler / WebGL | ⬜ | Önce 2D etkileşimli sürümler; 3D adaptif ekleme sonra |
| 6 | Sinematik ana sayfa | 🔧 | Mevcut hero var; yeni özelliklere giriş kartları eklenecek |
| 7 | 10.000 tarif / 2.000 malzeme | 🔒 | Lisanslı kaynak gerekir. Mevcut: 1000 tarif, 310 malzeme (sentetik veri notu var). İçe aktarma şeması hazırlanacak |
| 8 | Tarif detay sistemi | 🔧 | Adım/püf/alternatif/saklama var; besin değeri ve köken verisi yok (kaynak gerekir) |
| 9 | Gelişmiş öneri motoru | 🔧 | Mantık + test hazır (`sefler.ts`); ekran ve kalıcı geçmiş bekliyor |
| 10 | Yapay zekâ şefleri | 🔧 | 11 şef mantığı tamam; `/sefler` ekranı yok |
| 11 | Dijital Mutfak İkizi | ⬜ | Konum bazlı envanter (buzdolabı/dolap/dondurucu/baharat) |
| 12 | Lezzet Evreni | ⬜ | 1000 tarıftan türetilen gerçek birlikte-kullanım grafiği |
| 13 | Lezzet DNA'sı | ⬜ | Favori/pişirme geçmişinden türetilen profil; sıfırlanabilir |
| 14 | Füzyon Laboratuvarı | ⬜ | Gemini sunucu fonksiyonu + yerel yedek; "deneysel" etiketi |
| 15 | Zaman Makinesi | ✅ | |
| 16 | Paralel Pişirme | ✅ | |
| 17 | Diğer özellikler | ⬜ | Porsiyon motoru, Mutfak Navigasyonu, Sürpriz Yemek, Mevsimsel Motor öncelikli (yerel veriyle yapılabilir) |
| 17 | Yemek Dedektifi / Buzdolabı / Fiş tarayıcı | 🔒 | Gemini görsel model + anahtar (Netlify env) gerekir |
| 18 | Market/ürün ekosistemi | 🔒 | Migros adaptörü var (78 eşleşme). Diğer marketler için izinli veri kaynağı yok |
| 19 | Kullanıcı hesapları | 🔒 | Sunucu tarafı kimlik doğrulama (Supabase vb.) gerekir; şu an veriler cihazda |
| 20 | Topluluk | 🔒 | Hesap + veritabanı gerektirir |
| 21 | Admin paneli | 🔒 | Backend yetkilendirme gerektirir |
| 23 | Performans | 🧪 | Lighthouse ölçümü yapılacak |
| 24 | Güvenlik | 🔧 | Anahtar yalnızca sunucuda; `npm audit` raporu mevcut |
| 25 | Erişilebilirlik / PWA | 🔧 | |
| 26 | SEO | 🔧 | |
| 28 | Otomatik + tarayıcı testleri | 🔧 | Birim testleri var; Playwright (Edge) kuruluyor |
| 29 | Yayına hazırlık | ⬜ | Yayınlama yapılmaz; hazırlık ve README |

## Harici erişim gerektirenler (özet)
Lisanslı tarif/besin/alerjen veri seti · Gemini anahtarı (ücretli katman gerekebilir; ücretsiz katmanda Pro modeli kapalı) · Hesap/veritabanı sağlayıcısı · Market veri izinleri · Görsel lisansları.

## Oturum günlüğü
- 2026-12-18: Gemini CLI denendi, ücretsiz kotada çalışmadı; geliştirme doğrudan yapıldı. Paralel Pişirme + Zaman Makinesi eklendi.
