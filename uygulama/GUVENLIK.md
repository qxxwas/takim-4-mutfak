# Güvenlik notları

## Bağımlılık açıkları (npm audit) — 2026-12-09 incelemesi
Kaynak: kullanıcı makinesinde üretilen `audit-raporu.json` (42 bulgu: 1 kritik, 6 yüksek, 35 orta). Rapor bu ortamda yeniden
üretilemez (ağ yok); aşağıdaki sınıflandırma o dosyaya dayanır. **`npm audit fix --force` kullanılmadı ve önerilmez**:
önerdiği yol Expo 58 / React Native 0.89'a ana sürüm sıçramasıdır ve uygulamayı bozar.

### Bu turda kapatılanlar (paket.json değişikliği; `npm install` sonrası etkin)
| Bulgu | Önem | Neden | Yapılan |
|---|---|---|---|
| `query-string` → `decode-uri-component` (DoS) | yüksek ×2 | Doğrudan bağımlılık ama kodda hiç kullanılmıyor | `dependencies`'ten çıkarıldı |
| `postcss` < 8.5.12 / < 8.5.18 (dosya okuma, XSS) | yüksek | `@expo/metro-config` ~8.4 sabitliyor | `overrides.postcss = ^8.5.18` (aynı ana sürüm 8) |

### `npm audit fix` (zorlamasız) ile kapanması beklenenler
`image-size` (yüksek, Metro), `@jest/transform`, `expo-router` — raporda `fixAvailable: true`, ana sürüm değişmez.

### Bilerek bırakılanlar (yalnızca Expo SDK yükseltmesiyle kapanır)
| Paket | Önem | Nerede | Risk değerlendirmesi |
|---|---|---|---|
| `tar` 6.2.1 | kritik | `@expo/cli`, `cacache` | Yalnızca geliştirme/derleme aracında arşiv açarken; güvenilmeyen .tar/.tgz açılmadıkça tetiklenmez. Düzeltme tar 7 (API değişikliği) → zorlanmadı. |
| `@expo/cli`, `cacache` | yüksek | Expo CLI | `tar`/`glob` üzerinden; aynı gerekçe. |
| `glob`, `minimatch`, `rimraf`, `temp`, `del`, `tempy`, `test-exclude`, `jscodeshift`, `sucrase` | orta | derleme zinciri | Kötü niyetli desen/kalıp girdisi gerektirir; kullanıcı girdisi bu araçlara gitmez. |
| `uuid` 7/8 | orta | `@expo/bunyan`, `xcode` | Yalnızca `buf` parametresiyle çağrılınca; bu araçlar o yolu kullanmıyor. |
| `@react-native/*`, `babel-preset-expo`, `expo`, `expo-*`, `react-native` | orta | yukarıdakilerin üst paketleri | Doğrudan bir açık değil; alt bağımlılıklardan devralınmış. |

Hiçbiri tarayıcıya giden web paketinin çalışma zamanında yer almaz (`npm run guvenlik` = `--omit=dev` ile ayrıca bakılabilir).
Kalıcı çözüm ayrı ve test edilmiş bir **Expo SDK yükseltmesi** projesidir; bu turun kapsamı dışında bırakıldı (sürüm değiştirmeme kuralı).

### Kullanıcı makinesinde yapılacaklar
    npm install                 # query-string kaldırılır, postcss override uygulanır
    npm audit fix               # zorlamasız, yalnızca uyumlu yamalar
    npm run guvenlik:ozet       # kalan bulguların özeti
    npm run type-check && npm test && npm run build:web

## Uygulama düzeyi önlemler
- API anahtarı yalnızca Cloudflare Worker sırrındadır (`wrangler secret put GEMINI_API_KEY`; yerelde git dışı `.env` / `worker/.dev.vars`); istemci koduna, repoya veya sohbete yazılmaz (`.env`, `.env.local` git'e girmez).
- Gemini'ye anahtar URL'de (`?key=`) değil `x-goog-api-key` başlığında gönderilir; böylece sunucu günlüklerine ve hata mesajlarına adres içinde düşmez.
- `GET /api/sor` yalnızca anahtarın *tanımlı olup olmadığını* söyler, değerini asla döndürmez. Hata günlüklerine durum kodu ve model yazılır, anahtar yazılmaz.
- Anahtar `EXPO_PUBLIC_` ile başlayan bir değişkene konmaz (bu değişkenler tarayıcıya giden pakete gömülür). `npm test` kaynak kodda `AIza...` biçimli anahtar ve `EXPO_PUBLIC_..._KEY` arar; bulursa test kalır.
- Kota koruması: aynı IP'den dakikada en fazla 12 yapay zekâ isteği; aynı soru 10 dk önbellekten yanıtlanır. Bellek içidir, tam bir saldırı koruması değildir.
- Worker yanıtlarında `X-Content-Type-Options: nosniff`, CORS izin listesi (`ALLOWED_ORIGINS`), IP başına hız sınırı, gövde boyutu (64 KB) ve içerik türü denetimi vardır. GitHub Pages özel yanıt başlığı eklemeye izin vermez (HSTS/HTTPS'i GitHub sağlar). (Tam bir CSP Expo'nun satır içi betikleri nedeniyle eklenmedi.)
- `/api/sor` girdileri doğrulanır: soru ≤ 2000 karakter, stok/manuel fiyat/satış fiyatı biçim ve aralık denetimi, kimlikler `^[A-Za-z0-9_-]{1,32}$`.
- Kullanıcı isteği asla doğrudan Migros'a gitmez; Migros okuması yalnızca eşleştirilmiş ürün sayfalarına, robots.txt'e uygun (`/arama`, `*espv` yasak) ve nazik hızda yapılır.
- Yapay zekâ cevabındaki her TL tutarı bağlamda yoksa reddedilir; fiyat ve maliyeti model değil kod hesaplar.
- Dışa aktarılan HTML (yazdır) içindeki tüm metinler kaçışlıdır (XSS'e karşı); CSV hücreleri tırnaklanır.
