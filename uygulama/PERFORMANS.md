# Performans: malzeme seçimi ve kase (2026-12-09)

## 1. Kasmanın kaynağı (React Profiler ile)

Ölçüm, gerçek uygulama bileşenleriyle (ana sayfa, kiler, tezgâh, kase, uçuş, sonuçlar, "Mutfağın bugünü")
Chromium'da React Profiler'ın kullandığı kancayla yapıldı. Her commit'te hangi bileşenin gerçekten çizildiği,
React DevTools'un kuralıyla belirlendi (PerformedWork bayrağı, bailout olan alt ağaçlar sayılmaz).

Bir malzemeye her basışta (eski sürüm, masaüstü):

| Bölüm | Basış başına çizilen bileşen | Neden |
|---|---|---|
| Kiler | ~2.950 | Seçim durumu ana sayfada tutuluyor; hiçbir karo memo değildi, her karonun `onPress` işlevi her render'da yeniydi → **tüm karolar ve SVG çizimleri** yeniden çiziliyordu |
| Mutfağın bugünü | ~910 | Her render'da yeni `v` nesnesi gidiyordu; grafikler yeniden çiziliyordu |
| Tezgâh + kase | ~2.000 | Kase renk nesnesi her render'da yeniydi; kasenin iki büyük SVG katmanı, gizli tabak çizimi ve seçim paneli yeniden çiziliyordu |
| Nasıl çalışır | ~530 | Prop almadığı hâlde memo değildi; ayrıca kaydırma bağlamının değeri her render'da yeni nesneydi → tüm `Belir`/`KelimeKelime` bileşenleri yeniden çiziliyordu |
| Hero, alt bilgi | ~50+ | Memo değildi |

Ek olarak uçuş bağlamının (`UcusSaglayici`) değeri her render'da yeni nesneydi: uçuş **başlarken ve biterken**
kiler ve tezgâh bir kez daha baştan çiziliyordu (basış başına 2 tam commit).

**Tarif arşivi hesabı seçimde yapılmıyordu** (eşleşme hesabı zaten stok/fiyata bağlı önbellekteydi);
seçimde yapılan küçük taramalar (`hazirSayi`, `fiyatli`, seçim panelindeki uygun tarif sayısı) da artık yalnızca
ilgili veri değişince yapılıyor ve bunu bir test denetliyor.

## 2. Yapılanlar

- **Memo ve kararlı işlevler:** `Karo`, `KilerBlogu`, `Kiler`, `TarifStudyosu`, `Secimler` (seçim paneli), `Kase`,
  `KaseArka`, `KaseOn`, `KaseParca`, `UcanParca`, `MalzemeGlif`, `Tabak`, `Hero`, `MutfakDurumu`, `NasilCalisir`,
  `Altbilgi`, `TarifSonuclari`. Karo basma işlevi tek ve kararlı (güncel seçim ref'ten okunur).
- **Bağlam değerleri kararlı:** uçuş bağlamı, kaydırma bağlamı, gezinme bağlamı `useMemo` ile.
- **Kiler sanallaştırma (web):** ızgara 4 satırlık bloklara bölünür; görünür alana ±700 px yakın olmayan blokların
  karoları çizilmez, yerine aynı yükseklikte boş alan kalır (satır yüksekliği ilk bloktan ölçülür). Karo giriş animasyonu
  oturumda bir kez oynar. Mobil uygulamada (yerel) bloklar her zaman çizilir; kiler orada zaten ilk 15 malzemeyle açılır.
- **SVG:** çizimler değiştirilmedi (renk, biçim, ayrıntı aynı). Her çizim artık yalnızca kimlik/boyut değişince çizilir;
  kasenin statik katmanları ve gizli tabak seçim sırasında hiç yeniden çizilmez; görünmeyen karoların çizimleri DOM'da yok.
- **Uçuş birikmesi:** aynı anda en fazla 4 parça havada (`AZAMI_UCUS`); hızlı art arda basışlarda en eski uçuş düşer.
- **Arama:** kiler aramasında malzeme adları bir kez normalize edilip saklanır.
- **İsteğe bağlı ölçüm:** web'de adrese `?profil=1` eklenince (geliştirme modunda) bölümlerin render sayısı ve süresi
  konsola tablo olarak yazılır (`src/lib/profil.tsx`). Kapalıyken hiçbir etkisi yoktur.

## 3. Ölçüm sonuçları

Senaryo: kiler görünür; **normal** = 6 malzeme, 700 ms arayla; **hızlı** = 10 malzeme, 60 ms arayla.
"Mobil" = 390 px genişlik + işlemci 4 kat yavaşlatılmış (orta seviye telefon yaklaşımı). "Tümü" = "Tümünü göster" açık.
Production = React'in profiling derlemesi (production ile aynı kod + süre ölçümü). Kare süresi `requestAnimationFrame` aralığıdır.

| Senaryo | Sürüm | Basış başına commit süresi | En uzun commit | Basış başına çizilen bileşen | Ortalama FPS | 50 ms üstü kare | Uzun görev (>50 ms) |
|---|---|---|---|---|---|---|---|
| Masaüstü, production, normal | önce | 33,7 ms | 31,7 ms | 6.690 | 52,9 | 5 | 1 |
| | **sonra** | **3,0 ms** | **3,5 ms** | **328** | **59,8** | **0** | **0** |
| Masaüstü, production, hızlı | önce | 28,8 ms | 58,9 ms | 5.155 | 36,3 | 10 | 8 |
| | **sonra** | **2,0 ms** | **3,0 ms** | **243** | **60,0** | **0** | **0** |
| Masaüstü, production, tümü (310) normal | önce | 113,9 ms | 102,5 ms | 27.388 | 22,0 | 23 | 28 |
| | **sonra** | **4,9 ms** | **6,6 ms** | **344** | **59,3** | **0** | **0** |
| Mobil, production, normal | önce | 85,1 ms | 74,3 ms | 5.096 | 34,3 | 20 | 18 |
| | **sonra** | **16,9 ms** | **18,7 ms** | **420** | **57,4** | **1** | **0** |
| Mobil, production, hızlı | önce | 61,9 ms | 85,1 ms | 4.040 | 20,3 | 19 | 14 |
| | **sonra** | **9,7 ms** | **15,6 ms** | **307** | **52,0** | **1** | **0** |

### Geliştirme (development) ve production karşılaştırması

| Senaryo | Sürüm | development: commit/basış · FPS | production: commit/basış · FPS |
|---|---|---|---|
| Masaüstü normal | önce | 115,2 ms · 52,6 | 33,7 ms · 52,9 |
| | sonra | 14,7 ms · 59,3 | 3,0 ms · 59,8 |
| Mobil normal | önce | 462,5 ms · 22,2 | 85,1 ms · 34,3 |
| | sonra | 56,0 ms · 55,7 | 16,9 ms · 57,4 |
| Masaüstü tümü normal | önce | 269,4 ms · 31,1 | 113,9 ms · 22,0 |
| | sonra | 14,9 ms · 59,4 | 4,9 ms · 59,3 |

Geliştirme modu, React'in denetimleri nedeniyle 3–5 kat yavaştır; kasma değerlendirmesi production derlemesiyle yapılmalıdır.

### Bellek ve DOM

| Senaryo | Sürüm | DOM öğesi | SVG öğesi | JS bellek |
|---|---|---|---|---|
| Masaüstü, tümü (310 malzeme) | önce | 14.284 | 11.453 | 33,2 MB |
| | sonra | 6.829 | 5.391 | 19,0 MB |

### 5.000 tarif / 1.000 malzeme (sentetik ölçek verisi; uygulamaya eklenmedi)

| Senaryo | Sürüm | Commit/basış | Çizilen bileşen/basış | FPS | DOM öğesi | JS bellek |
|---|---|---|---|---|---|---|
| Masaüstü, tümü (1.000 malzeme), normal | önce | 188,3 ms | 53.332 | 12,8 | 25.574 | 104,6 MB |
| | **sonra** | **3,2 ms** | **310** | **59,6** | **4.547** | **45,6 MB** |
| Mobil, normal | önce | 70,2 ms | 3.899 | 41,7 | 2.379 | 43,7 MB |
| | **sonra** | **13,9 ms** | **310** | **57,2** | 2.380 | 43,0 MB |

Hesap maliyeti (Node, masaüstü işlemci; seçimde değil, stok/fiyat değişince çalışır):

| İşlem | 1.000 tarif / 310 malzeme | 5.000 tarif / 1.000 malzeme |
|---|---|---|
| Tüm tariflerin stok/fiyat eşleşmesi | 20 ms | 87 ms |
| İsraf riski | 0,5 ms | 2,6 ms |
| Tarif araması (tek tuş) | 0,2 ms | 0,7–1,0 ms |
| Yapay zekâ aday seçimi (tarif oluştur) | 12 ms | 65 ms |

### Görsel karşılaştırma
Aynı düzenekte, 3 malzeme seçiliyken kiler + tezgâhın ekran görüntüleri karşılaştırıldı:
masaüstünde 1.296.000 pikselden 19'u, mobilde 351.000 pikselden 2'si farklı (kenar yumuşatma).

## 4. Ölçümün sınırları (dürüstçe)

- Ölçüm düzeneği, react-native-web yerine onun davranışına yakın küçük bir DOM köprüsü ve Reanimated'in web motoruna
  benzer bir animasyon motoru kullanır (`scripts/performans/shims`). Bileşenler gerçektir; ancak mutlak milisaniyeler gerçek
  Expo web derlemesinde farklı olur. **Önce/sonra oranları** aynı düzenekte ölçüldüğü için karşılaştırılabilir.
- Düzenek React 19 ile çalıştı (proje React 18.3). Memo/bailout davranışı iki sürümde aynıdır.
- **Gerçek telefonda (iOS/Android yerel uygulama) ölçüm yapılamadı.** Yerel uygulamada kiler sanallaştırması uygulanmadı
  (memo kazanımları geçerlidir).
- 5.000/1.000 ölçeği sentetik veridir (mevcut tarifler çoğaltıldı); yalnızca ölçeklenebilirliği ölçmek içindir.

## 5. Kendi bilgisayarınızda doğrulama

1. Geliştirme modunda: `npm run web` → `http://localhost:8081/?profil=1` → kilerden malzeme seçin → tarayıcı konsolunda
   bölüm başına render tablosu çıkar. "Stüdyo" dışındaki bölümlerin seçimle artmaması beklenir.
2. React DevTools → Profiler → kayıt → malzeme seçin: yalnızca `Kiler`, basılan `Karo`, `Tezgah`, `Kase` ve uçuş çizilmeli.
3. Chrome DevTools → Performance (CPU 4× yavaşlatma) → art arda malzeme seçin: 50 ms üstü uzun görev olmamalı.
4. Ölçüm düzeneği (isteğe bağlı; Python Playwright gerekir):
   `bash scripts/performans/yap.sh src /tmp/p.js production && python3 scripts/performans/olc.py /tmp/p.js deneme masaustu`

## 6. Sonraki aşamalar için (5.000 tarif / 1.000 malzeme)

- Tüm tariflerin eşleşme hesabı 5.000 tarifte ~90 ms (masaüstü). Stok/fiyat değişiminde ekranı dondurmaması için
  `startTransition` ya da web worker'a taşınması önerilir.
- 1.000 malzeme çizimi JS paketini büyütür; çizimlerin kategori bazında parçalara ayrılıp ihtiyaç anında yüklenmesi
  bir sonraki aşamada ele alınmalıdır (bu aşamada paket yapısı değiştirilmedi).
- Tarif dizini 5.000 tarifte ~1 MB olur; o aşamada dizin de parçalı yüklemeye geçirilmelidir.
