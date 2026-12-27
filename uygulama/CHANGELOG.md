## Sinematik deneyim güncellemesi (2026-12-27)
- Vitrin: çok katmanlı fare paralaksı, tabakta hafif 3B eğim, tabağın altında gerçek zamanlı temas gölgesi, kaydırmada stüdyoya akan geçiş; sıcak yemek kategorilerinde (çorba, ana yemek, pilav, makarna, hamur işi) yarı saydam buhar.
- Kase: malzeme kaseye düşünce komşu malzemeler çarpışma itmesi alır; çıkarılan malzeme kaseden kilere dönüş uçuşuyla gider. Sürükle-bırak ve dokunma korundu.
- Tarif oluşturma: yapay bekleme (1,2 sn) kaldırıldı. Aşama listesi yalnızca gerçekten ölçülen süreleri gösterir (arşiv taraması, istek, doğrulama). Sonuç kartları tabaktan açılır.
- Kartlarda derinlik/eğim (yalnızca fareli cihazlarda), pişirme modunda halka zamanlayıcı, yönlü adım geçişi ve adım tekniğine göre vektör sahneler (gerçek adım metninden; genel yemek fotoğrafı kullanılmaz).
- Performans: açılışta donanım ipucu + 90 karelik ölçümle 'tam/orta/düşük' kademe; yalnızca düşer. `?perf=dusuk|orta|tam` ile zorlanabilir. `prefers-reduced-motion` desteklenir.
- Düzeltme: dar ekranda (320 px) alt menü etiketleri küçültüldü; 'kıyma' kelimesi doğrama sanılıyordu, düzeltildi.
- Canlı testte bulunan hata: sonuç kartları web'de `entering`+`layout` birlikte kullanılınca `position:absolute`'ta takılıp birbirinin üstüne biniyordu. Açılış animasyonu paylaşılan değerle yeniden yazıldı.
- Testler: `tests/sinema.test.js` (3613 gerçek tarif adımı üzerinde dahil).

## V2 yayın düzeltmeleri (2026-12-27)
- CI: `Vitrin.tsx` Pressable `hovered` tipleri düzeltildi (temiz `npm ci`'de tsc hatası); sır taraması kapsamı netleştirildi.
- Hydration #421 kalıcı olarak giderildi: statik çıktıda yalnızca arka plan vardır, ekranlar bağlandıktan sonra istemcide çizilir (60 ana sayfa yüklemesinde 0 hata).
- V1 tanıtım sayfası ve README'deki Netlify bağlantıları V2 adresiyle (https://qxxwas.github.io/takim-4-mutfak/app/) değiştirildi.

## V2 Altyapı geçişi — Cloudflare Workers + GitHub Pages + GitHub Actions
- Netlify kullanımdan kalktı: sunucu işlevleri `worker/` altında Cloudflare Worker olarak yeniden yazıldı (`/api/sor`, `/api/fiyat`, zamanlanmış fiyat yenileme); eski dosyalar `arsiv/netlify-eski/` içinde.
- Fiyat önbelleği Netlify Blobs yerine Cloudflare KV; yenileme parça parça (10 dk'da ≤10 ürün) ve en çok 3 KV yazması/tur.
- CORS izin listesi, IP başına hız sınırı (Cloudflare bağlantısı + bellek içi yedek), gövde boyutu/içerik türü denetimi, kenar önbelleği.
- Expo web derlemesi GitHub Pages alt dizini için hazırlandı (`app.config.js`, `scripts/pages-derle.js`, `scripts/derleme-sonrasi.js`).
- GitHub Actions: `ci.yml` (derle+test, yayın yapmaz), `yayin.yml` (yalnızca elle).
- Yeni testler: `tests/worker.test.js` (depo/yenileme simülasyonu), `tests/worker-yerel.test.js` (workerd üzerinde uç noktalar).

## V2 Faz 5 — gerçek kullanıma hazırlık
- Yapay zekâ cevap denetimi genişletildi: uydurma TL, kalori/kcal, süre, kartlarda olmayan malzeme ve yanlış "glutensiz/vegan" iddiaları reddedilir (kod kartlarına düşülür).
- Gemini devre kesici: geçersiz anahtar/yetki/kota sonrası Google'a boşuna gidilmez; `/api/sor` sağlık yanıtında `yzKesici`.
- İstemci: `/api/sor` yanıt önbelleği (5 dk), özdeş eşzamanlı isteklerin birleştirilmesi, 20 sn zaman aşımı.
- Testler: `tests/faz5.test.js` (veri + simülasyon, ayrı raporlanır), `scripts/gercek-api-testi.js` (gerçek ağ). Rehber: `docs/ANAHTAR-YENILEME.md`.

# Değişiklik günlüğü

## Faz 4–8: Uygulama, yapay zekâ ölçümü, tanıtım sayfası, veri ve yayın hazırlığı (2026-12-14)
Yedekler: `_yedek/faz4-5-oncesi-2026-12-14.zip`, `_yedek/takim-4-mutfak-calisma-agaci-oncesi-2026-12-14.zip`.
- **Faz 4 (uygulama):** Manuel fiyat silme ve sohbet geçmişini temizleme artık onay istiyor. Diğer silme/pişirme/satın alma onayları, form doğrulamaları, yükleme iskeletleri zaten vardı; denetlendi.
- **Faz 5 (yapay zekâ ve ölçüm):** Ayrıntı ve tüm sayılar `YAPAY-ZEKA.md`.
  - Gerçek Gemini bağlantısı doğrulandı (`gemini-3.5-flash-lite`, ekip anahtarıyla 14.12.2026).
  - 25 vakalık ölçüm betiği (`npm run olcum`): Gemini 1. ölçümde 6 zaman aşımı → gecikme önlemi (3,5 sn'de yedek modelle paralel istek) sonrası 0; tüm kontrolleri geçen 17/25 → 24/25.
  - SKILL v2: alerjen ve stok soruları kapsam içi; soruda geçen malzemelerin stok satırları modele gönderiliyor; cevaptaki "t123" kimlikleri tarif adına çevriliyor.
  - Yerel sistem: alerji ifadeleri ("süt ürünleri alerjim var", "fıstık alerjisi"), yazım hatası toleransı ("dmoates"), "çorba olmasın" gibi tür dışlama; kapsam dışı soruda alakasız tarif gösterilmiyor. 13/25 → 17/25.
  - EmbeddingGemma 2 (`google/embeddinggemma-2`, float32) ile 1000 tarifin benzerleri gerçekten üretildi (`npm run benzer:uret`, 51,7 sn, CPU). Önceki malzeme örtüşmesi sonucu `benzerler-jaccard.json` olarak saklandı.
- **Faz 6:** GitHub Pages tanıtım sayfası (`docs/index.html` takım deposunda): gerçek ekran görüntüleri (canlı siteden), doğrulanmış bağlantılar; YouTube videosu henüz yok, "yakında" olarak işaretli.
- **Faz 7 (veri):** 1000 tarif / 310 malzeme denetlendi: tekrarlanan ad yok, bozuk kayıt yok, geçersiz malzeme kimliği yok, 1000 tarifin hepsinin hazırlanış adımları var, süre alanları tutarlı. 5.000 tarif / 1.000 malzeme hedefine henüz ulaşılmadı (1000/310).
- **Faz 8:** Windows'ta `npm test` ve `npm run build:web` başarılı (1000 tarif sayfası dışa aktarıldı). Takım deposu çalışma ağacı yeni sürümle güncellendi (commit/push yapılmadı).

## Faz 3: Gemini bağlantısı, örnek stok tarihleri, günlük öneri çeşitliliği (2026-12-14)
Otomatik test raporu: `tests/raporlar/faz3-testleri.md`. Yedek: `_yedek/faz3-oncesi-2026-12-14.zip`.
- **404'ün kaynağı:** Canlı sitede `/api/sor`, `/api/fiyat`, `/.netlify/functions/sor` boş 404 dönüyor ve `netlify.toml` başlıkları yanıtlarda yok: site Functions ve `netlify.toml` olmadan yayınlanmış. Kodda değil dağıtım biçiminde sorun var; `netlify deploy --build` ile çözülür (onayınızla).
- **Model:** eski `gemini-2.5-flash-lite` yerine `gemini-3.5-flash-lite` (Google'ın yeni projeler için önerdiği ücretsiz Flash-Lite). 404'te bir kez `gemini-3.1-flash-lite` denenir. `GEMINI_MODEL` ile değiştirilebilir.
- **Uç nokta:** `v1beta/models/{model}:generateContent`, anahtar `x-goog-api-key` başlığında.
- **Hata yönetimi:** 400/401/403/404/429 (günlük ve dakikalık ayrı)/5xx/zaman aşımı/bağlantı için ayrı, anlaşılır mesajlar. 5xx'te bir kez yeniden deneme. 10 dk yanıt önbelleği, IP başına dakikada 12 istek sınırı.
- **Yerel yedek:** Ana sayfa stüdyosu ve Sor ekranı sunucu hatasında yerel öneri sistemine geçer; "Algoritmik öneri" ile Gemini yanıtı ayrı etiketlenir. 404 mesajı artık "Functions yüklenmemiş, yerelde netlify dev kullanın" der.
- **Öneri kalitesi:** Gemini'ye giden istem uyum puanını, farklı kategori tercihini ve hangi seçilen malzemenin kullanıldığını yazmasını ister; tekrarlanan kimlikler ayıklanır.
- **Sağlık kontrolü:** `GET /api/sor` → anahtar tanımlı mı, hangi model (anahtar değeri asla dönmez).
- **Örnek stok tarihleri:** İlk açılışta yüklenen örnek stoğun son kullanma tarihleri bugüne taşınır (aralar korunur; `src/lib/ornekStok.ts`). Kayıtlı kullanıcı stoğu değiştirilmez.
- **"Bugün ne pişirsen?":** Aynı tarifin her gün görünmesi engellendi. En iyiye yakın (15 puan içinde, en çok 12) adaylar arasından güne göre değişen sıra; SKT'si yaklaşanı kurtaran tarifler yine önce, üç öneri farklı türlerden. Aynı gün içinde sabit kalır.
- `localhost-baslat.cmd` artık `netlify dev` ile 8888 portunda uygulama + yapay zekâ + fiyat işlevlerini birlikte açar.
- Yeni: `npm run gemini:test` (gerçek API denemesi, anahtar gösterilmez), `tests/faz3.test.js` (47 kontrol), `.gitignore`'a `.env.local`.

## Faz 2: Tarif öneri hatası (2026-12-14)
Ayrıntılı test raporu: `tests/raporlar/faz2-oneri-testi.md` (`npm test` ile yeniden üretilir).
- **Hatanın kaynağı:** Seçilen malzemelerle hiç ortak malzemesi olmayan tarifler listeden atılmıyordu (yalnızca puan kırılıyordu). Seçim zayıf eşleşince sıralamayı stok uyumu ve son kullanma tarihi (SKT) bonusu belirliyordu; az malzemeli, stokta olan ve SKT'si yaklaşan lahana tarifleri hemen her seçimde öne çıkıyordu (60 rastgele seçimde Kırmızı Lahana Salatası 27, Lahana Turşusu 24 kez). Canlıda yapay zekâ uç noktası 404 verdiği için her istek bu algoritmaya düşüyordu.
- **Ortak uyum ölçüsü (`src/lib/uyum.ts`):** seçilenlerin kullanılma oranı ×50 + tarifin ana malzemelerinde seçilenlerin oranı ×25 + gram payı ×25. Yerel öneri, yapay zekâya gönderilen adaylar ve sonuç kartları aynı ölçüyü kullanır.
- Seçilen malzemelerden hiçbirini kullanmayan tarif elenir (tuz/karabiber tek başına eşleşme sayılmaz).
- Sıralama önce malzeme uyumuna göre; stok, SKT, süre ve maliyet yalnızca aynı uyumdaki tarifler arasında sıra belirler. Seçim varken SKT bonusu en fazla 2 kalemle sınırlı.
- Uygun tarif yoksa yapay zekâya hiç istek gönderilmez; kullanıcıya "uygun tarif bulunamadı" bilgisi gösterilir.
- Türkçe metin hatası: "salatalık" kelimesi "salata" türü isteği sanılıp yalnızca salataları bırakıyordu (cacık önerilemiyordu). Tür ve mutfak sözcükleri artık malzeme adları ayıklandıktan sonra, kelime başında aranır.
- Kartlarda "malzeme eşleşmesi" yerine "malzeme uyumu" yazar.
- Yeni test dosyası `tests/oneri.test.js`: 33 malzeme kombinasyonu + 8 yapay zekâ yolu kontrolü.
- Yedek: `_yedek/faz2-oncesi-2026-12-14.zip`.

## Performans: malzeme seçimi ve kase (2026-12-09)
Ayrıntılı ölçümler: `PERFORMANS.md`.
- Kaynak (React Profiler): her malzeme seçiminde ana sayfanın neredeyse tamamı (kilerdeki tüm karolar ve SVG çizimleri, "Mutfağın bugünü", "Nasıl çalışır", kase katmanları) yeniden çiziliyordu; uçuş başlayıp bitince kiler bir kez daha çiziliyordu.
- Memo + kararlı işlevler/bağlamlar: basış başına çizilen bileşen 6.690 → 328; production'da basış başına commit 33,7 → 3,0 ms (masaüstü), 85 → 17 ms (4× yavaş mobil).
- Kiler web'de 4 satırlık bloklarla sanallaştırıldı; uzaktaki blokların çizimleri DOM'da tutulmaz (310 malzemede DOM 14.284 → 6.829 öğe).
- Aynı anda en fazla 4 uçuş; hızlı art arda seçimlerde animasyonlar birikmez.
- 5.000 tarif / 1.000 malzemelik sentetik veriyle ölçüldü: "Tümünü göster" açıkken 12,8 → 59,6 FPS.
- Tasarım, renkler ve çizimler değişmedi (ekran görüntüsü karşılaştırması: kenar yumuşatma dışında aynı).
- `?profil=1` ile isteğe bağlı render ölçümü (web, geliştirme modu); ölçüm düzeneği `scripts/performans/`.

## Genişleme 1. aşama: 1.000 tarif, 310 malzeme, isteğe bağlı yükleme (2026-12-09)
**Aşamalı plan:** hedef 5.000 tarif / 1.000 malzeme. Bu aşamada 1.000 tarif ve 310 malzemeye çıkıldı; kalan 4.000 tarif ve ~690 malzeme sonraki aşamalardadır.

**Tarif arşivi**
- t01–t500 aynen korundu; 500 yeni tarif (t501–t1000). Mutfak grupları: Türk 360, İtalyan 115, Asya 135, Amerikan 75, Akdeniz 105, Orta Doğu 85, Diğer 125.
- Kategoriler: Ana Yemek 253, Tatlı 111, Çorba 95, Salata 90, Hamur İşi 89, Kahvaltı 82, Atıştırmalık 79, Makarna 77, Meze 71, Pilav 53. 213 vegan, 612 vejetaryen.
- Mevcut tariflerle aynı yemeği tekrar eden adaylar elendi (ör. ikinci ratatouille, pico de gallo, miso çorbası yerine farklı yemekler).
- Veri hatası düzeltmesi: adet birimli malzemelerde `lavas:3` gibi değerler 3 gram okunuyordu; artık `3a` sözdizimi adet × adetGram olarak çevrilir ve yarım adetten az gram üretici tarafından reddedilir.
- Yeni alerjen etiketleri: yumuşakça, kereviz.

**Malzemeler**
- 193 yeni malzeme (M120–M312), toplam 310; hepsi en az bir tarifte kullanılır. Her birine özgün SVG çizim (`malzemeler2a/b/c.tsx`), ortak çizim yardımcıları `cizimTemel.tsx`.

**Performans**
- Web paketi artık tarif ayrıntılarını içermez: dizin (`src/data/tarifler.json`, tarif başına ~190 bayt) pakete girer; açıklama, adımlar, püf noktaları `public/tarif-detay/NNN.json` parçalarından (50 tarif/parça) yalnızca tarif açılınca indirilir, 12 parçalık önbellekte tutulur. Mobil (native) derlemede parçalar paketle gelir.
- Arama: Türkçe karakter/büyük-küçük harf katlamalı, her kelime eşleşmeli (VE); tarif başına arama metni önbellekte. Tarifler ekranında arama `useDeferredValue` ile yazmayı bloklamaz.
- Eşleşme/maliyet hesapları ekranlar arasında ortak önbellekte (`eslesmeler.ts`); ana sayfada maliyet yalnızca aday tarifler için hesaplanır.

**Yapay zekâ**
- Algoritma önce en uygun 24 tarifi seçer (20–30 aralığı test edilir); modele tarif başına tek satırlık sıkıştırılmış kart gider (eski JSON bağlama göre ≥ %40 daha kısa, testle doğrulanır). SKT'si geçmiş stok kartlara girmez. Model çalışmazsa algoritmik öneri açık etiketle gösterilir (önceki davranış korunur).

**Migros**
- 11 yeni ürün eşleşmesi (toplam 78): krema, mozzarella, parmesan, nar ekşisi, sumak, zerdeçal, badem, siyah zeytin, esmer şeker, domates püresi, doğranmış domates. Adresler yalnızca arama sonuçlarında görülen ürün sayfalarıdır.
- Fiyat sorunu araştırması: Migros ürün sayfaları teslimat yöntemi seçilmeden fiyatı herkese açık HTML'de vermiyor (`og:price` boş). Bu engel aşılmaz; fiyat okunamayan ürün "fiyat yok" görünür, tahmini fiyat gösterilmez; manuel fiyat girişi kullanılır.

**Güvenlik**
- Kullanılmayan `query-string` kaldırıldı; `postcss` için `^8.5.18` override. Kalan audit bulguları ve gerekçeleri `GUVENLIK.md` içinde.
- Yedek: `_yedek/genisleme-oncesi-2026-12-09.zip`.

## Altyapı güncellemesi: 500 tarif, yapay zekâ yedeği, fiyat teşhisi (2026-12-08)
**Tarif arşivi 500**
- Önceki 100 tarif aynen korundu (t01–t100); 400 yeni tarif eklendi (t101–t500). Mutfak grupları: Türk 180, İtalyan 60, Asya 60 (Hint, Çin, Japon, Tay, Kore, Vietnam), Amerikan 40, Akdeniz 50 (Yunan, İspanyol), Orta Doğu 40 (Lübnan, İran), Diğer 70 (Fransız, Meksika, Kuzey Afrika, Rus, Alman, Macar, İngiliz, Brezilya, Peru, Gürcü, Balkan, Kreol).
- Kategoriler: Ana Yemek 124, Tatlı 52, Çorba 48, Hamur İşi 45, Salata 45, Kahvaltı 42, Makarna 40, Atıştırmalık 40, Meze 38, Pilav 26. 115 vegan, 329 vejetaryen.
- Yeni alanlar: `mutfakGrubu`, `saklama` (kategori ve malzemelere göre temkinli saklama önerisi; tarif detayında "Saklama" bölümü).
- Katalog 117 malzeme (49 yeni: M071–M119) — her biri en az bir tarifte kullanılır; 49 yeni özgün SVG çizim. 6 yeni Migros eşleşmesi (toplam 67).
- Üretici doğrulamaları: tam 500 tarif, benzersiz kimlik/ad, aynı malzeme setine sahip iki tarif yok, tarif içinde yinelenen malzeme yok, 1–3000 g aralığı, baharat miktarı sınırı, porsiyon 1–16, mutfak grubu hedefleri birebir.
- Yeni tabak çizimleri: Hamur İşi ve Atıştırmalık; kategori renkleri.
- Tarifler ekranında mutfak filtresi 7 bölgesel gruba indirildi (alt mutfaklar gruba dahil, aramada alt mutfak adı da çalışır). Liste sanallaştırılmış (FlatList) kalır.

**Yapay zekâ**
- Seçilen malzemeler sunucuya gider; her öneri için ayrı ayrı "% malzeme eşleşmesi" (seçtiklerinizden kaçı tarifte) ve "stok uyumu" (gramaj olarak stoğun karşıladığı oran) gösterilir.
- Eksik malzemeler için ikame önerisi (`IKAMELER`; stokta olan ikame öne alınır). SKT'si geçmiş stok kullanılmaz.
- Bütçe seçimi (Fark etmez / Alışveriş yok / ≤ 100, 250, 500 TL): eksik malzemelerin alışveriş tutarını sınırlar; fiyatı bilinmeyen tarifler not ile ve geride sıralanır.
- Model ulaşılamaz, zaman aşımı, kota veya anahtar hatasında **algoritmik öneri** döner ve açıkça "Algoritmik öneri" olarak etiketlenir; uydurma yapay zekâ metni gösterilmez. Ağ yoksa aynı hesap cihazda yapılır.
- Yeni kategori ve mutfak anahtarları (börek, atıştırmalık, Japon, Lübnan, uzak doğu…); mutfak tercihi gruba da uyar.

**Fiyatlar (Migros)**
- 0/68 teşhisi: canlı sitedeki `/api/fiyat` istemci hatası (4xx) döndürüyor; canlıda eski derleme çalışıyor (eski `/api/*` yönlendirmesi). Düzeltme `netlify.toml` içinde, ancak canlıya dağıtılmadı.
- Ürün sayfası fiyatı göstermiyor (teslimat yöntemi seçimi isteniyor) ise yeni `fiyat_gizli` hatası ve açık mesaj; bu ürünler 6 saatte bir yeniden denenir. `og:price`/`product:price` meta etiketleri de okunur.
- Manuel fiyat: fiyat + miktar + birim (kg, g, L, ml, adet), isteğe bağlı bölge ve Migros bağlantısı; kg/L/adet başına fiyat gösterimi.

**Arayüz**
- Koyu temada beyaz kaydırma çubuğu düzeltildi (`color-scheme` ve tema bağlı kaydırma çubuğu renkleri).
- Stüdyo seçimlerinde süre ve yemek türü satırları alta kayar; kesilen filtreler düzeldi. Kiler ilk açılışta 40 (mobilde 15) malzeme çizer, "Tümünü göster" ile tamamı.
- Yedek: `_yedek/altyapi-oncesi-tam-yedek-2026-12-08.zip`.

## Yapay zekâ tarif stüdyosu (2026-12-08)
- Ana sayfadaki komut çubuğu ile ayrı malzeme rafı tek bir stüdyoda birleşti (`src/bilesenler/ana/Studyo.tsx`). Masaüstünde %65 kiler / %35 tezgâh; mobilde kiler üstte, tezgâh altta ve ekranın altında sabit kase çubuğu.
- Kiler: arama (Enter ilk eşleşmeyi ekler, Escape temizler), "Stokta" ve kategori filtreleri, kategori başına seçili sayacı, 68 malzemenin özgün çizimleri; stoktaki ve SKT'si yaklaşan malzemeler işaretli.
- Tezgâh: katmanlı kase (`src/gorsel/Kase.tsx`) — malzemeler karodan kasenin ağzına uçar, kasenin içinde birikir; seçilenler, çıkarma düğmeleri, "Stoğumdan ekle" (SKT'si geçenler hariç).
- İsteğe bağlı seçimler: kaç kişilik, en fazla süre, yemek türü. Sunucuya `filtre` olarak gider ve kesin uygulanır (süre/tür dışındaki tarifler aday olmaz; maliyet seçilen porsiyona göre hesaplanır). Sonuç kartları da aynı seçimlerle süzülür.
- "Yapay zekâ ile tarif oluştur" düğmesi: ışık süpürmesi, mıknatıs, gerçek geçen süre. Kasedeki karıştırma yalnızca istek sürerken döner; yanıt gelince malzemeler birleşip tabağa dönüşür, ardından sonuçlara kaydırılır. Sahte ilerleme yüzdesi yok.
- Giriş bölümü kompaktlaştırıldı (büyük sahne ve boş alan kaldırıldı). Hareketi azalt açıkken uçuş, karıştırma ve tabak geçişi animasyonsuz uygulanır.
- Yedek: `_yedek/studyo-oncesi-2026-12-08.zip`.

## Tarif arşivi 100'e çıktı (2026-12-07)
- Mevcut 30 tarif korundu (ad, malzeme, gramaj, porsiyon, toplam süre aynı); 70 yeni tarif eklendi (t31–t100). Kategoriler: Kahvaltı 10, Çorba 12, Salata 11, Meze 13, Ana Yemek 26, Makarna 9, Pilav 9, Tatlı 10; 11 mutfak türü.
- Tüm tariflerde yeni alanlar: `mutfak`, `hazirlikSuresi`, `pisirmeSuresi` (toplamı `hazirlamaSuresi`), `zorluk`, `adimlar`, `pufNoktalari`, `alternatifler`. Gram kanonik birim olarak kaldı.
- Malzeme kataloğu `src/data/malzemeler.json` (68 malzeme; 28 yeni: M043–M070) — kimlik, kategori, gösterim birimi (g/ml/adet), yoğunluk/adet ağırlığı, alerjenler. `KATEGORI_BY_ID` ve `MALZEME_ADLARI` artık katalogdan türetilir.
- 24 yeni Migros eşleşmesi (yalnızca doğrulanmış www.migros.com.tr ürün sayfaları). Krema, yeşil soğan, dereotu ve marul için gramajı okunabilir ürün sayfası bulunamadı: eşleşme yok, "Fiyat bilgisi alınamadı" görünür.
- 28 yeni malzeme çizimi; Makarna tabağı; tarif görseli artık tarifin baskın malzemeleriyle kişiselleşir.
- Asistan: 100 tarif kodla puanlanır (stok uyumu, eksik sayısı, SKT'si yaklaşan malzeme, süre, porsiyon maliyeti, vegan/vejetaryen/glütensiz, "-siz" dışlama, kategori/mutfak tercihi); modele yalnızca en uygun 12 aday ve "nedenler" gider. SKT'si geçmiş stok sunucuda da 0 kg sayılır.
- Tarifler ekranı: mutfak, süre, zorluk, uyum eşiği, eksiksiz filtreleri; "En düşük maliyet" sıralaması; sonuç sayısı ve filtre temizleme; liste sanallaştırma ayarları.
- Tarif detayı: hazırlık/pişirme süresi, kayıtlı adımlar, püf noktaları ve alternatifler; malzemeler ml/adet gösterimiyle.
- Stok ekranında katalogdaki bir adla eklenen malzeme katalog kimliğini alır (tarif ve fiyat eşleşmesi için).
- Üretici betik: `python3 scripts/tarif-arsivi/uret.py .` (yeniden çalıştırmak güvenli). Yedek: `_yedek/tarif-arsivi-oncesi-2026-12-07.zip`.

## Premium kalite turu (2026-12-07)
- 40 kayıtlı malzemenin her biri için özgün, yarı gerçekçi SVG çizim (`src/gorsel/malzemeler.tsx`); hiçbir görsel tekrar kullanılmaz.
- Tabaklar: el yapımı seramik dokusu, yemek gölgesi, yağ damlaları, damarlı otlar, serpintiler; zemin/yemek katmanları ayrılabilir.
- Hero: başlık sol sütuna göre ölçeklenir (sahneyle çakışmaz); tabak katmanlı 3B paralaks (zemin, yemek, gölge ayrı derinlik); malzemeler imleçten kaçar.
- Malzeme rafı kompakt (kategori sayaçları, "Tümünü göster"); seçilen malzeme komut çubuğundaki sayaca yay çizerek uçar.
- Tarif oluşturma: malzemeler sarmal çizerek birleşir, ışıma ile bir yemek tabağına dönüşür.
- Sayfa geçişleri: perde kalkışı + içerik yükselişi (hareketi azalt'ta kapalı).
- Kesilen uyum/eşleşme etiketleri düzeltildi; mobilde ağır bulanıklık ve fazla süzülen öğe kapatıldı.


## Ana sayfa yeniden kurgulandı (2026-12-07, ikinci tur)
- Sinematik hero: fareyi izleyen ışık lekeleri, paralaks dev arka plan yazısı, çok katmanlı (lekeler, tabak + kase, 9 süzülen malzeme) kompozisyon.
- Yapay zekâ komut çubuğu hero'nun merkezinde; stoktan hızlı ekleme (SKT'si geçenler hariç). Malzeme rafı ayrı bölüm.
- Kompakt "nabız" şeridi; öneri kartları farklı biçimlerde (kemer, bilet, kaydırılmış gölge) ve 3B eğimli; eşit boyutlu israf ızgarası; editoryal grafik sütunları.
- Palet: koyu yeşil ağırlığı kaldırıldı; sıcak siyah + kırmızı biber, safran, taze ot, erik, deniz vurguları. Açık tema varsayılan.
- Tipografi: Bricolage Grotesque (başlık) + Instrument Serif italik (vurgu) + Manrope (gövde).
- Düzeltmeler: günün önerilerinde numara satır kırılması; SKT'si geçmiş malzemeler öneri, eşleşme ve yapay zekâ bağlamına katılmaz (`kullanilabilirStok`); fiyat yoksa stok değeri "Hesaplanamadı".


## Yeni arayüz (2026-12-07)
- **Tasarım sistemi:** krem / koyu orman yeşili / tarçın turuncusu paleti, Fraunces (başlık) + Manrope (gövde), ortak yarıçap, gölge ve aralık belirteçleri (`src/lib/tema.ts`).
- **Hareket sistemi (Reanimated):** kaydırmayla açılan bölümler (yükselme, ölçek, yandan, maske, perde), kelime kelime başlıklar, mıknatıslı düğmeler, fare paralaksı, yaylı basma geri bildirimi, iskelet ışıltısı; "hareketi azalt" tercihine uyar (`src/lib/hareket.tsx`).
- **Gezinme:** kaydırınca dönüşen üst gezinme (logo, bağlantılar, tema, "Tarif oluştur"); dar ekranda kayan göstergeli alt sekme çubuğu (etiketler her zaman görünür).
- **Ana sayfa baştan yazıldı:** hero → akıllı malzeme seçici (klavyeyle öneri, animasyonlu etiketler, kategoriler, stoktan ekleme) → pişirme animasyonlu bekleme → yapay zekâ sonuç kartları (hazırlanış adımları açılır/kapanır) → bento "mutfağın durumu" → nasıl çalışır → alt bilgi.
- **Özgün SVG illüstrasyonlar:** malzeme glifleri, katmanlı tabaklar, buhar, tencere sahnesi; emoji yerine kullanılır. Gerçek fotoğraflar `src/gorsel/kayit.ts` ile eklenebilir.
- Tüm sekmeler yeni başlık, kart ve tipografi diline taşındı; iş mantığı, API'ler, fiyat/stok/maliyet hesapları değişmedi.
- Yeni bağımlılık: `react-native-svg` (Expo SDK 52 sürümü 15.8.0).


## Düzeltmeler (taslak dağıtım testi)
- Fiyat yenileme: süre bütçeli, artımlı ve ürün başına denemeli hale getirildi; taslak dağıtımda ve ilk kullanımda fiyatlar tamamlanana kadar okunur. Hata türleri arayüze yansır, sahte fiyat yazılmaz.
- Gemini: zaman aşımı Netlify sınırına uyarlandı, 2.5 Flash modellerinde "düşünme" belirteçleri kapatıldı, hata nedenleri ayrıştırıldı.
- Asistan: JSON olmayan sunucu yanıtlarında gerçek durum gösterilir.
- Koyu tema: web'de statik çıktı ile istemci ilk render'ı eşitlendi (alt menünün açık kalması giderildi).


## Bu sürüm
- **Sentetik fiyatlar kaldırıldı:** `veri.json` ve stok kayıtlarında birim fiyat yok. Eski sürümden kalan kayıtlı stoktaki `kg_fiyat` alanı ilk açılışta ayıklanır; stok miktarlarına dokunulmaz.
- **Migros eşleştirmesi:** 37 malzeme gerçek ürün sayfasıyla eşleşti (37/37 yerel okuma testi başarılı). 3 malzeme (maydanoz, semizotu, enginar) manuel fiyatla çalışır.
- **Maliyet motoru ekranlara bağlandı:** tarif listesi/detayı, elimdekiler, alışveriş, ana sayfa ve asistan aynı motoru kullanır. Porsiyon artırınca her şey yeniden hesaplanır; paket maliyeti ile kullanılan miktar maliyeti ayrı gösterilir; fiyatı olmayan malzeme 0 TL sayılmaz.
- **Manuel fiyat:** Fiyatlar ekranı; yalnızca geçerli Migros fiyatı olmayan malzemeler için, "Manuel giriş" etiketiyle, asistana da iletilir.
- **Akıllı eşleştirme:** miktar bazlı uyum %, yetersiz/eksik listeleri, aynı kategoriden ikame önerisi, eksik maliyeti; uyum / maliyet / süre / en az eksik / kârlılık sıralaması.
- **Alışveriş listesi:** tarifleri birleştirir, stoğu düşer, en ucuz paket kombinasyonunu seçer, ürün bağlantısı, CSV ve PDF/yazdır, onayla stoğa ekleme.
- **Stok:** kategori, kritik seviye, SKT uyarıları, giriş/çıkış, hareket geçmişi, stok değeri, israf riski, tüketim istatistiği, "pişirdim" ile otomatik düşme (stok asla negatife inmez, kayıt silinmez).
- **Ana sayfa:** gerçek veriden özet, uyarılar, günün önerileri, grafikler (veri yoksa boş durum gösterilir; uydurma değer çizilmez).
- **Tema:** açık/koyu/sistem; favoriler; arama ve filtre; iskelet yükleme; bildirimler; iki ondalıklı Türkçe para/tarih biçimi.
- **Gemini:** geçici 5xx için tek yeniden deneme, kota mesajı, sohbet geçmişi kalıcı, hazır sorular şartnameye göre; manuel fiyat ve satış fiyatları bağlama dahil.
- **Güvenlik:** kullanılmayan bağımlılıklar çıkarıldı, güvenli `overrides`, güvenlik başlıkları, `npm run guvenlik:ozet`.
- Eski sentetik `src/lib/maliyet.ts`, `src/ai/maliyet.ts`, `src/ai/types.ts` silindi.

## Bilinen sınırlar
- Migros'ta fiyat bölgeye (çerez) göre değişebilir; uygulama şehir seçmez, ürün sayfasındaki varsayılan fiyatı okur.
- "Money ile" üyelik fiyatı hiçbir hesapta kullanılmaz; kampanya fiyatı yalnızca açıkça seçilirse kullanılır.
- Stok ve manuel fiyatlar cihazda (tarayıcıda) saklanır; cihazlar arası senkron yoktur.
- Ekran düzeni gerçek cihazda/tarayıcıda henüz denenmedi (bu ortamda uygulama derlenemiyor); `npm run web` ile görsel kontrol önerilir.
