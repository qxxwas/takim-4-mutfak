# FAZ 5 — otomatik test raporu

Her `npm test` çalıştırmasında yeniden yazılır.

**Toplam: 74/74 geçti** — [VERİ] 27/27 (gerçek uygulama verisi, ağ yok) · [SİMÜLASYON] 47/47 (sahte ağ; gerçek Gemini/Migros davranışını KANITLAMAZ).

> Gerçek ağ testleri bu raporda değildir: bkz. docs/FAZ5-GERCEK-API-TESTLERI.md ve scripts/gercek-api-testi.js.
> "TEST DÜZENEĞİ" fiyatları yalnızca bu testte hesap tutarlılığını ölçmek için üretilir; uygulamaya girmez.

## VERİ · Migros eşleşmesi (7/7)

- ✅ 78 kayıt var
- ✅ malzeme kimlikleri benzersiz ve katalogda var
- ✅ ürün adresleri benzersiz
- ✅ tüm adresler geçerli www.migros.com.tr ürün sayfası (…-p-kod), arama sayfası yok
- ✅ ml/adet birimli ürünlerde yoğunluk/adet ağırlığı sayısal ve pozitif
- ✅ ml birimli kataloğu olan her eşleşmede yoğunluk bilgisi var (eşleşmede ya da katalogta)
- ✅ adresteki ürün adı malzemeyle anlamlı biçimde örtüşüyor (3 eş anlamlı istisna elle doğrulandı)

## VERİ · Alerjen (5/5)

- ✅ 1000 tarifin alerjen listesi = malzemelerinin katalog alerjenlerinin birleşimi (eksik ve fazla yok)
- ✅ her alerjen için "içermesin" filtresi: kalan tariflerin hiçbirinde o alerjen yok, ayrıca elenenlerin hepsinde var — 12 alerjen türü doğrulandı
- ✅ çoklu filtre (gluten + süt + yumurta): kalan her tarifte üçü de yok — 255 tarif kaldı
- ✅ bilinen yüksek riskli malzemeler doğru işaretli (tereyağı, un, yumurta, tahin, ton balığı, karides)
- ✅ ad tabanlı denetim: katalogda alerjen etiketi eksik görünen malzemeler yalnızca gözden geçirilmiş listedeki 13 kayıt

## VERİ · Maliyet/stok/liste tutarlılığı (10/10)

- ✅ 1000 tarif: toplam maliyet = kalem maliyetleri toplamı; porsiyon başı × porsiyon ≈ toplam
- ✅ porsiyon ölçekleme doğrusal: 2× porsiyon = 2× maliyet (1000 tarif)
- ✅ stok tarifi tam karşılıyorsa: eksik 0, ödenecek 0, stok uyumu %100 ve stoktan karşılanan = toplam
- ✅ alışveriş listesi (boş stok): gereken gram = tarif gramı; liste tutarı ≥ tarifin kullanılan maliyeti (paket yuvarlaması)
- ✅ stok yeterliyse alışveriş listesi boş; stok kısmî ise yalnızca eksik kadar istenir
- ✅ pişirme stoktan tam gramı düşer; stok negatife inmez; kayıt silinmez
- ✅ EKSİK FİYAT: fiyatı olmayan malzeme 0 TL sayılmaz → toplam ve porsiyon başı null, malzeme "fiyatsız" listesinde
- ✅ EKSİK FİYAT: hiç fiyat yokken 1000 tarifin hiçbirinde sayısal toplam/porsiyon başı üretilmez
- ✅ EKSİK FİYAT: alışveriş kaleminde tutar null (0 değil); toplam yalnızca bilinenleri içerir; fiyatsız sayısı doğru
- ✅ EKSİK FİYAT: asistan, fiyat yokken TL tutarı üretmez ("Fiyat bilgisi alınamadı")

## SİMÜLASYON · Uydurma engeli (11/11)

- ✅ arşivde olmayan tarif kimliğini model yazarsa önerilmez
- ✅ arşivde olan ama kartlara girmemiş tarif kimliği de reddedilir
- ✅ uydurma TL tutarı → kod kartlarına döner (kaynak: kod-yedek), uydurma tutar gösterilmez
- ✅ uydurma kalori/besin değeri → reddedilir (uygulamada kalori verisi yoktur)
- ✅ uydurma süre → reddedilir
- ✅ kartlarda olmayan malzeme uydurması ("safran", "trüf") → reddedilir
- ✅ olumsuz alerjen iddiası ("glutensiz") gluten içeren tarif için reddedilir
- ✅ "vegan" iddiası hayvansal alerjen içeren tarif için reddedilir
- ✅ dürüst cevap kabul edilir: kartlardaki ad, süre ve (varsa) tutarlarla
- ✅ JSON olmayan/bozuk model çıktısı güvenli yedek cevaba düşer, çökmez
- ✅ kapsam dışı soru ("kuantum fiziği") için tarif gösterilmez

## SİMÜLASYON · Gemini bağlantı hataları (16/16)

- ✅ geçersiz anahtar (401) → algoritmaya düşer, yönlendirici mesaj
- ✅ geçersiz anahtar (400 API_KEY_INVALID) → algoritmaya düşer
- ✅ yetki yok (403)
- ✅ model yok (404) — yedek modelle de 404
- ✅ dakikalık kota (429)
- ✅ günlük kota doldu (429 PerDay)
- ✅ Google 503 (iki denemede de)
- ✅ bağlantı kesildi (fetch hatası)
- ✅ zaman aşımı (AbortError)
- ✅ boş model yanıtı
- ✅ güvenlik filtresi
- ✅ hata mesajlarında ve günlükte API anahtarı yok (anahtar URL'de değil başlıkta)
- ✅ devre kesici: 401 sonrası ikinci istek Google'a gitmez (ağ çağrısı sayısı değişmez), yine de algoritmik cevap verir
- ✅ devre kesici sıfırlanınca (yeni dağıtım/anahtar yenileme) yeniden Google'a gidilir ve başarılı yanıt kabul edilir
- ✅ günlük kota kesicisi 10 dk, dakikalık kota 1 dk sürer
- ✅ sunucu önbelleği: özdeş istem 10 dk içinde Google'a ikinci kez gitmez

## SİMÜLASYON · Migros okuyucu (12/12)

- ✅ geçerli sayfa: fiyat ve paket okunur (sahte HTML — gerçek Migros yanıtı değildir)
- ✅ 403 engeli aşılmaya çalışılmaz → "engellendi"
- ✅ 429 (hız sınırı) → "engellendi"
- ✅ 503 → "engellendi"
- ✅ 404 → "bulunamadi"
- ✅ 500 → "ag_hatasi"
- ✅ captcha sayfası → "engellendi" (captcha aşılmaz)
- ✅ fiyatı gizli ürün sayfası → "fiyat_gizli", fiyat uydurulmaz
- ✅ bağlantı kesildi → "ag_hatasi"
- ✅ zaman aşımı → "zaman_asimi"
- ✅ arama sayfaları (robots.txt'in yasakladığı) ve yabancı alan adları hiç istenmez
- ✅ hiç okunamayan üründe sahte fiyat yok: sonuç yalnızca { ok:false, hata } içerir

## SİMÜLASYON · İstemci istek katmanı (8/8)

- ✅ başarılı yanıt 5 dk önbelleğe alınır: ikinci istek ağa gitmez
- ✅ önbellek süresi dolunca yeniden istenir
- ✅ aynı anda gelen özdeş istekler tek ağ isteğinde birleşir
- ✅ hata ve "algoritma" (yapay zekâ yok) yanıtları önbelleğe ALINMAZ → anahtar yenilenince hemen canlı yanıt gelir
- ✅ farklı soru/stok farklı önbellek girdisi kullanır
- ✅ sunucu yanıt vermezse istemci zaman aşımıyla keser (askıda kalmaz)
- ✅ bağlantı yoksa fetch hatası çağırana iletilir (çağıran yerel algoritmaya düşer); başarısız istek takılı kalmaz
- ✅ istek sınırı: aynı IP'den 13. istek reddedilir (Gemini kotasını korur)

## VERİ · Sır sızıntısı taraması (5/5)

- ✅ 198 kaynak/yapılandırma dosyasında anahtar örüntüsü yok (Google, Cloudflare, OpenAI, özel anahtar)
- ✅ GEMINI_API_KEY yalnızca sunucu kodunda (worker/) okunur; src/ istemci kodunda geçmez — src/lib/apiIstemci.ts, worker/src/gemini.ts, worker/src/index.ts, worker/src/ortam.ts
- ✅ EXPO_PUBLIC_ önekli (pakete giren) değişkenlerin hiçbiri anahtar/gizli içermez
- ✅ .env dosyaları git dışı (.gitignore) ve .env.example yalnızca yer tutucu içerir
- ✅ sunucu yanıtları anahtarın kendisini döndürmez: GET /api/sor yalnızca "anahtarTanimli" bayrağı verir
