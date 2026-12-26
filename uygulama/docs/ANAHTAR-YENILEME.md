# Gemini API anahtarını güvenle yenileme

Durum (FAZ 5 gerçek testi): taslak dağıtımda `GEMINI_API_KEY` tanımlı ama Google **401 / API_KEY_INVALID** döndürüyor.
Uygulama bu durumda çökmez: öneriler yerel algoritmayla sıralanır ve ekranda "yapay zekâya ulaşılamadı" notu çıkar.
Yapay zekâ yorumu yalnızca geçerli bir anahtarla çalışır.

## Kurallar
- Anahtarı **sohbete, koda, GitHub'a, ekran görüntüsüne yazma.** Sohbette paylaşılmış bir anahtar zaten ele geçmiş sayılır: iptal et.
- Anahtar yalnızca Netlify ortam değişkeni `GEMINI_API_KEY` (ve yerelde, git dışı `.env`) içinde durur. `EXPO_PUBLIC_` ile **başlatma** (pakete girer).
- Ücretli plana geçme: ücretsiz katman yeterlidir (istek sınırı ve önbellek bunun için var).

## Adımlar (yaklaşık 3 dakika, hepsini sen yaparsın)
1. https://aistudio.google.com/apikey adresine gir → eski anahtarın yanındaki **Sil/Revoke** ile iptal et.
2. **Create API key** ile yenisini oluştur ve panoya kopyala (başka yere yapıştırma).
3. Netlify → site **mutfaktanevar** → *Site configuration → Environment variables* → `GEMINI_API_KEY` → **Edit** → yeni değeri yapıştır → *Save*.
   - Alternatif: "mutfakta ne var" klasöründeki `netlify-anahtar-guncelle.cmd` dosyasını çalıştır; anahtarı o pencereye sen yapıştırırsın.
4. Yeniden dağıt (ortam değişkeni yalnızca yeni dağıtımda geçerli olur): `taslak-yayin-2.cmd` (taslak, güvenli). Canlıya geçiş ayrı onay ister.
5. Doğrula: `node scripts/gercek-api-testi.js https://<taslak-adresi>` çıktısında **"gemini: GERÇEK model cevabı alındı"** satırı ✅ olmalı.
   Hızlı kontrol: `https://<adres>/api/sor` → `{"anahtarTanimli":true,…}` (anahtarın kendisi asla gösterilmez).

## Hâlâ 401 görüyorsan
| Belirti | Anlamı | Çözüm |
|---|---|---|
| `anahtarı geçersiz (401)` | Değer yanlış/iptal edilmiş ya da başında-sonunda boşluk/tırnak var | Yeni anahtarı tırnaksız yapıştır, yeniden dağıt |
| `erişim izni yok (403)` | Anahtar kısıtlı ya da *Generative Language API* kapalı | AI Studio'da anahtarın kısıtlarını kaldır |
| `modeli bulunamadı (404)` | Proje bu modele erişemiyor | `GEMINI_MODEL=gemini-3.1-flash-lite` ayarla |
| `günlük ücretsiz kullanım sınırı (429)` | Kota doldu | Ertesi gün yenilenir; o ana kadar yerel algoritma çalışır |

Not: Devre kesici (FAZ 5) geçersiz anahtardan sonra 5 dakika Google'a gitmeyi bırakır; yeni dağıtım bunu sıfırlar.
`/api/sor` yanıtındaki `yzKesici` alanı kesicinin açık olup olmadığını gösterir.
