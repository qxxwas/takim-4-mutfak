# Altyapı: GitHub Pages + Cloudflare Workers + GitHub Actions

Netlify kullanımdan kalktı. Yeni mimari:

| Parça | Nerede | Dosyalar |
|---|---|---|
| Arayüz (Expo web) | GitHub Pages — `https://qxxwas.github.io/takim-4-mutfak/app/` | `app.config.js`, `scripts/pages-derle.js` |
| V1 tanıtım sayfası | GitHub Pages kökü — `https://qxxwas.github.io/takim-4-mutfak/` (DEĞİŞMEDİ) | `../docs/` |
| Sunucu (yapay zekâ + fiyat) | Cloudflare Worker — `https://mutfakta-ne-var-api.<hesap>.workers.dev` | `worker/` |
| Fiyat önbelleği | Cloudflare KV (`FIYAT_KV`) | `worker/src/depo.ts` |
| Derleme/yayın | GitHub Actions | `../.github/workflows/ci.yml`, `yayin.yml` |

Eski Netlify kodu silinmedi: `arsiv/netlify-eski/` içinde durur (yayın sistemine bağlı değildir).

## Hangi işlemi kim yapar?
Hesap açma, giriş, sır tanımlama ve canlıya alma **sende**; kod, test ve yapılandırma hazır. Hiçbir adım ücretli plan gerektirmez
(Workers Free + KV Free + GitHub Free). Kartsız çalışır; kart istenirse DURUP bana yaz.

## Adım adım kurulum (yaklaşık 15 dk)

### 1) Cloudflare hesabı (ücretsiz)
1. https://dash.cloudflare.com/sign-up → e-posta + şifre ile kayıt ol, e-postayı doğrula. (Plan sorulursa **Free** seç; alan adı eklemene gerek yok.)
2. Sol menü **Workers & Pages** → ilk kez açıyorsan bir "workers.dev alt alan adı" seçmeni ister (ör. `takim4`). Bu, Worker adresinin parçası olur.

### 2) Wrangler ile giriş (terminal, `uygulama` klasöründe)
```
cd uygulama
npm ci
npx wrangler login
```
Tarayıcı açılır → **Allow**. (Şifreni terminale yazmazsın.)

### 3) KV alanı oluştur
```
npx wrangler kv namespace create FIYAT_KV
```
Çıktıdaki `id = "xxxxxxxx…"` değerini kopyala. `worker/wrangler.toml` içindeki `BURAYA_KV_KIMLIGI` yerine yapıştır
(KV kimliği gizli değildir). GitHub Actions ile yayınlayacaksan bunun yerine depo değişkeni `KV_ID` tanımla (adım 7).

### 4) Gemini anahtarını GÜVENLİ tanımla
1. https://aistudio.google.com/apikey → yeni anahtar (faturalandırma BAĞLAMA).
2. Terminalde:
```
npx wrangler secret put GEMINI_API_KEY --config worker/wrangler.toml
```
İstendiğinde anahtarı yapıştır → Enter. Ekranda görünmez; repoya, commit geçmişine, sohbete ve ön yüz koduna **hiçbir zaman** girmez.
Anahtarı sohbete yazma; eski anahtar sohbette görünmüştü, onu AI Studio'dan sil (revoke).

### 5) Worker'ı yayınla (ilk kez elle)
```
npx wrangler deploy --config worker/wrangler.toml
```
Çıktıda adres görünür: `https://mutfakta-ne-var-api.<alt-alan>.workers.dev`. Tarayıcıda `<adres>/api/sor` aç:
`{"durum":"hazir","anahtarTanimli":true,…}` görmelisin. `anahtarTanimli:false` ise adım 4'ü tekrarla.

`worker/wrangler.toml` içinde `ALLOWED_ORIGINS` kendi GitHub Pages kaynağın olmalı (varsayılan `https://qxxwas.github.io`).
İlk fiyat güncellemesi ≤ 10 dakika içinde cron ile başlar; 78 ürünün tamamı ~80 dakikada bir tur atar.
Cron'u beklemeden denemek istersen Cloudflare paneli → Worker → **Settings → Trigger Events** bölümünden elle tetikleyebilirsin; `/api/fiyat` o ana kadar "henüz okunmadı" mesajı verir (sahte fiyat göstermez).

### 6) Gerçek API testi (bana haber ver — ben yaparım)
Worker adresini bana yaz; yerleşik tarayıcıdan `scripts/gercek-api-testi.js` ile gerçek Gemini + gerçek Migros testlerini çalıştırıp raporlarım.

### 7) GitHub tarafı (otomatik derleme/yayın)
Depo → **Settings → Secrets and variables → Actions**:
- *Secrets:* `CLOUDFLARE_API_TOKEN` (Cloudflare → My Profile → API Tokens → "Edit Cloudflare Workers" şablonu), `CLOUDFLARE_ACCOUNT_ID` (Workers & Pages sayfasının sağ kenarı).
- *Variables:* `KV_ID` (adım 3), `WORKER_URL` (adım 5 adresi, sonunda `/` olmadan).

Depo → **Settings → Pages → Source: GitHub Actions** (şimdiki "Deploy from a branch / docs" yerine). **Bu, canlı siteyi değiştirir; onayından önce yapma.**

İş akışları:
- `Derle ve test et` (`ci.yml`): `v2-premium`'a her push'ta tsc + `npm test` + Pages paketi derleme + sır taraması. **Yayın yapmaz.**
- `Yayınla (elle)` (`yayin.yml`): yalnızca Actions sekmesinden "Run workflow" ile; hedef: `worker`, `pages` veya `ikisi`.
  (GitHub, elle çalıştırılan iş akışlarını ancak varsayılan dalda — `main` — listeler; `main`'e birleştirme onayından sonra görünür.)

## Yerel geliştirme
```
cd uygulama
# worker/.dev.vars dosyası (git dışı):  GEMINI_API_KEY=...   ve   ALLOWED_ORIGINS=http://localhost:8081
npm run worker:dev                      # http://localhost:8787
EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start --web --port 8081
npm run worker:test                     # Worker'ı workerd'de başlatıp uç noktaları dener (yerel simülasyon)
npm run build:pages                     # site/ = tanıtım sayfası + app/ (WORKER_URL=… ile)
```

## Sınırlar ve kötüye kullanım riskleri (ücretsiz plan)
- Workers Free: 100.000 istek/gün, istek başına 10 ms CPU, çağrı başına 50 alt istek. Fiyat yenileme bu yüzden her turda en fazla 10 ürünü okur
  (`YENILEME_PARTI`, en çok 40). **HTML ayrıştırmanın 10 ms CPU'ya sığıp sığmadığı yalnızca gerçek yayında ölçülebilir** (Worker günlüklerinde "Exceeded CPU" aranır);
  sığmazsa `YENILEME_PARTI` düşürülür.
- KV Free: günde ~1000 yazma. Tur başına en fazla 3 yazma × günde 144 tur ≈ 432 yazma. Okuma önbelleği: `/api/fiyat` kenarda 60 sn önbelleklenir.
- Gemini ücretsiz kotası: IP başına dakikada 12 istek sınırı, 10 dk yanıt önbelleği, kota bitince devre kesici → istemci yerel algoritmaya düşer.
- Kötüye kullanım: CORS yalnızca tarayıcıyı bağlar; betikle doğrudan çağıran biri kotayı tüketebilir. Önlem: hız sınırı + devre kesici + Cloudflare panelinden (ücretsiz) Security → WAF rate-limiting kuralı eklenebilir.
- Ücretli plan **kendiliğinden başlamaz**; Workers Free'de limit aşılırsa istekler hata verir, ücret kesilmez. Ücretli plana geçmek tamamen senin kararındır.

## Geri alma
Worker: Cloudflare paneli → Worker → *Deployments* → önceki sürüme dön. Pages: önceki Actions çalışmasını yeniden çalıştır
veya Pages kaynağını eski "branch / docs" ayarına çevir. V1 ve tanıtım sayfası bu süreçte değişmez.
