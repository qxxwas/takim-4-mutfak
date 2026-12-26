# Yapay zekâ sistemi, kullanılan modeller ve ölçümler

Bu belge Sirac Kara'nın görev listesindeki maddeleri karşılar: SKILL.md, EmbeddingGemma 2, model karşılaştırması, doğruluk ve süre ölçümleri, kullanılan modeller ve çalışma mantığı. Bu belgedeki sayıların hepsi 14 Aralık 2026'da gerçekten çalıştırılmış ölçümlerden alındı. Ölçülemeyen şeyler "Yapılamayanlar" bölümünde ayrıca yazılı.

## 1. Sistem nasıl çalışır? (1. sınıf düzeyinde)

Uygulamada iki ayrı "beyin" var:

1. **Kod (TypeScript).** Hesap gerektiren her şeyi kod yapar: malzeme uyumu, stok, son kullanma tarihi, porsiyon maliyeti, alerjen filtreleri. Sonuç her seferinde aynıdır ve test edilebilir.
2. **Gemini (dil modeli).** Kodun hazırladığı en uygun 24 tarif kartı arasından 3 tanesini seçer ve neden seçtiğini Türkçe olarak açıklar.

Akış adım adım şöyle:

```
Kullanıcı malzeme seçer / soru yazar
        │
        ▼
src/ai/asistan.ts  ── tercihCikar(): sorudan malzeme, alerji, süre, tür çıkarır (yazım hatalarına dayanıklı)
        │          ── adaylariSirala(): 1000 tarifi uyum puanıyla sıralar, seçilen malzemeyi hiç kullanmayanı eler
        │          ── kodlaYanitla(): bütçe / en ucuz / en kârlı gibi sayısal soruları yapay zekâsız yanıtlar
        ▼
worker/src/index.ts + yollar.ts (Cloudflare Worker)  ── anahtar yalnızca burada okunur (GEMINI_API_KEY)
        ▼
worker/src/gemini.ts ── gemini-3.5-flash-lite'a istek; 3,5 sn'de yanıt yoksa gemini-3.1-flash-lite ile paralel istek
        ▼
Kod denetimi: yanıttaki tarif kimlikleri adaylar arasında mı? TL tutarları bağlamda var mı? Değilse yanıt reddedilir.
        ▼
Ekranda gösterim: Gemini yanıtı "yapay zekâ yorumu" olarak; Gemini çalışmazsa "Algoritmik öneri" etiketiyle yerel sonuç
```

**Neden ajan değil iş akışı?** Adımlar sabittir, her istekte tek model çağrısı yapılır ve hatalarda kararı kod verir. Bu karar `docs/ai-akisi.md` dosyasındaki tabloyla aynıdır.

## 2. Kullanılan modeller (resmî kaynaklardan doğrulandı)

| Model | Nerede | Ücret | Doğrulama |
|---|---|---|---|
| `gemini-3.5-flash-lite` | Tarif seçme ve açıklama (ana model) | Ücretsiz katman, faturalandırma bağlı değil | Google modeller sayfası, yeni projeler için 3.5 Flash-Lite'ı öneriyor. Ekibin anahtarıyla `models.list` çağrısında **listede var** (14.12.2026). |
| `gemini-3.1-flash-lite` | Yedek: model bulunamazsa (404) ya da ana model 3,5 sn içinde yanıt vermezse | Ücretsiz katman | Aynı `models.list` çağrısında **listede var**. |
| `google/embeddinggemma-2` | "Benzer Tarifler" (tarif detayı) | Açık ağırlıklı, Apache 2.0; bilgisayarda çalışır | Google model kartı. Model kartının uyarısına uyularak float32 kullanıldı. |

Eski `gemini-2.5-flash` ve `gemini-2.5-flash-lite` modellerine Google artık yalnızca bunları daha önce kullanmış projelerden erişim veriyor; bu yüzden ana model 3.5 Flash-Lite'a geçirildi. 3.5 Flash-Lite varsayılan olarak en düşük "düşünme" seviyesinde (minimal) çalışır, bu nedenle ek bir ayar yapılmadı.

## 3. SKILL.md

Kurallar `skills/mutfak-asistani/SKILL.md` dosyasında (sürüm 2), uygulamadaki kopyası `src/ai/skill.ts` dosyasında. Sürüm 1, `SKILL-v1.md` olarak saklanıyor. Sürüm 2'de eklenenler şunlar; her birinin nedeni gerçek ölçümde görülen bir hatadır:

- Kartlar koddan gelen en uygun adaylardır; yalnızca bunlardan öneri yapılır ve her öneri "nedenler" alanıyla açıklanır.
- Alerjen soruları kapsam içindedir. İlk ölçümde Gemini, "süt ürünleri alerjim var" ve "hangi tariflerde balık alerjeni var" sorularını kapsam dışı sayıp reddetti.
- Stok soruları kapsam içindedir ve bağlamdaki stok satırlarına dayanılarak yanıtlanır. İlk ölçümde Gemini "kaç kilo kıyma var" sorusuna "bu veri uygulamada yok" dedi, çünkü stok bilgisi Gemini'ye hiç gönderilmiyordu. Artık soruda adı geçen malzemelerin stok satırları da gönderiliyor.

## 4. EmbeddingGemma 2: benzer tarifler

- **Betik:** `scripts/embeddinggemma/benzerler_uret.py`. Çalıştırmak için `npm run benzer:uret` yeterli. Takımın `notebooks/embeddinggemma.ipynb` defterindeki yöntem 1000 tarife genişletildi.
- **Kılavuza uygunluk:**

  | Kural | Durum |
  |---|---|
  | Model adı `google/embeddinggemma-2` | Uygun |
  | float32 kullanımı (float16 sessizce bozuk sonuç verebilir) | Uygun; betik NaN değerleri de kontrol ediyor |
  | Belgeler `prompt_name="Document"` ile kodlanır | Uygun, `title: ... \| text: ...` biçiminde |
  | Benzerlik `model.similarity` ile hesaplanır | Uygun |

- **Gerçek çalıştırma (14.12.2026 19:28, ekip bilgisayarı, yalnızca CPU):**

  | Ölçüm | Değer |
  |---|---|
  | Ortam | Python 3.14.6, torch 2.15.0+cpu |
  | Tarif sayısı | 1000 |
  | Model yükleme | 6,63 sn |
  | Kodlama | 51,7 sn (tarif başına 51,7 ms) |
  | En yakın komşunun ortalama kosinüs benzerliği | 0,881 |

- **Eski yöntemle karşılaştırma.** Önceki `benzerler.json` dosyası malzeme örtüşmesiyle (Jaccard) üretilmişti; o dosya `src/data/benzerler-jaccard.json` adıyla saklandı.
  - Benzer tarifin aynı yemek türünden olma oranı EmbeddingGemma'da %79,4, Jaccard'da %94,4. Jaccard'da tür eşleşmesine ek puan verildiği için oran yüksek çıkıyor.
  - İki yöntemin 3 öneriden ortak olanı ortalamada 0,96. 298 tarifte iki yöntemin hiç ortak önerisi yok.
  - Örnek, Domates Çorbası: EmbeddingGemma → Domatesli Bulgur Çorbası, Çin Usulü Domatesli Yumurta Çorbası, Şehriye Çorbası. Jaccard → Bamya Çorbası, Kesme Çorbası, Bal Kabaklı Çorba.
  - Hangi yöntemin "daha iyi" olduğu insan değerlendirmesi gerektirir. Bu değerlendirme yapılmadı (bkz. bölüm 7).
- Uygulama artık EmbeddingGemma sonucunu kullanıyor. Hangi yöntemle ve ne zaman üretildiği `src/data/benzerler-bilgi.json` dosyasında yazılı. Ham ölçüm verisi `scripts/embeddinggemma/olcum.json` dosyasında.

## 5. Model karşılaştırması ve doğruluk ölçümü

- **Betik:** `npm run olcum` yalnızca yerel sistemi ölçer. `npm run olcum -- --gemini` yerel sistemle Gemini'yi aynı 25 soruda karşılaştırır. Test seti takımın `docs/test-seti.csv` dosyasıdır.
- **Puanlama otomatiktir.** Her vakanın kontrolleri `scripts/olcum/vakalar.json` dosyasında yazılı ve bu kontroller test setindeki "kabul edilebilir cevap" sütunundan türetildi. Örnekler: beklenen tarif ilk 3 öneride mi, alerjik kullanıcıya o alerjeni içeren tarif önerildi mi, kapsam dışı soruda tarif gösterildi mi, cevapta doğru stok miktarı var mı.
- Süre, isteğin başından yanıtın gelişine kadar `performance.now()` ile ölçüldü. Gemini süresi ağ gecikmesini de içerir.

| Ölçüm (25 vaka) | Yerel sistem | Gemini, 1. ölçüm (19:26) | Gemini, 2. ölçüm (19:33, iyileştirmelerden sonra) |
|---|---|---|---|
| Bütün kontrollerini geçen vaka | 17/25 | 17/25 | **24/25** |
| Beklenen tarifin ilk 3'te olması | 10/11 | 6/11 | 10/11 |
| Hata (zaman aşımı) | 0 | 6 (8,5 sn sınırı aşıldı) | **0** |
| Ortalama süre | 46–52 ms | 2.291 ms (başarılı yanıtlar) | 2.115 ms |
| Medyan süre | 42–45 ms | 1.245 ms | 1.558 ms |
| En uzun süre | – | > 8.500 ms | 6.684 ms |

İki Gemini ölçümü arasında yapılan değişiklikler:

1. Ana model 3,5 sn içinde yanıt vermezse yedek modele paralel istek gönderiliyor; 2. ölçümde bu 3 kez devreye girdi.
2. SKILL kurallarına alerjen ve stok soruları eklendi.
3. Soruda adı geçen malzemelerin stok satırları Gemini'ye gönderiliyor.

Yerel sistemde de iki iyileştirme yapıldı:

- Alerji ifadelerini tanıma ("süt ürünleri alerjim var"), yazım hatası toleransı ("dmoates" → domates), "çorba olmasın" gibi tür dışlama.
- Kapsam dışı sorularda alakasız tarif göstermeme.

Bu iyileştirmelerden önce yerel sistem 13/25 vakada bütün kontrolleri geçiyordu, 9/11 vakada beklenen tarifi ilk 3'te veriyordu.

**Yerel sistemin geçemediği vakalar:** Stok ve maliyet soruları (10, 11, 12, 13, 22, 23) ile "hangi tariflerde X alerjeni var" sorusu (21). Yerel sistem metin cevap yazmaz, yalnızca tarif sıralar. Bu sorular Gemini ya da tarif detayındaki hesaplar üzerinden yanıtlanır.

**Gemini'de otomatik kontrolün yakalayamadığı ama elle görülen sorunlar (2. ölçüm):**

- **#21:** Cevapta tarif adı yerine "t306" gibi kimlikler yazdı. Düzeltme: koddaki son işlem kimlikleri tarif adına çeviriyor (birim testi var). Bu düzeltmeden sonra gerçek API ile yeniden ölçüm yapılmadı.
- **#23:** "20 gram tereyağıyla da yapılabilir" dedi. Bu yanlış, çünkü tarif 40 gram istiyor. Kullanıcının yazdığı miktar stok kaydıyla çelişince model hata yapabiliyor.
- **#14:** Domates Çorbası ve Mantı, süt ürünleri içerdiği için kod tarafından aday listesinden çıkarıldı. Gemini bu yüzden "kartlarda yok" dedi. Cevap güvenli ama nedenini açıklamıyor.

**Takımın önceki ölçümüyle karşılaştırma (docs/karsilastirma.md):** O ölçümde insan puanlaması (0–2) ve el kronometresi kullanıldı; o zamanki uygulamada 30 tarif vardı. Claude Sonnet 4.6 ortalama 1,84 puan ve 2,96 sn aldı; Gemini v1 yalnızca 11 vakada ölçülebildi. Bu belgedeki ölçüm otomatik kontrollerle, 1000 tariflik veriyle ve kod içinde zaman ölçülerek yapıldı. Yöntemler farklı olduğu için sayılar doğrudan karşılaştırılamaz.

Ham veriler:

- `scripts/olcum/sonuclar/2026-12-14-16-26.json`, raporu `RAPOR-1-iyilestirme-oncesi.md`
- `scripts/olcum/sonuclar/2026-12-14-16-33.json`, raporu `RAPOR-2-iyilestirme-sonrasi.md`
- Gerçek bağlantı testinin çıktısı (`npm run gemini:test`, 14.12.2026 19:23): model listesi alındı (51 model). Üç malzeme kombinasyonunun üçünde de "GEMİNİ YANITI" geldi; süreler 8.428, 990 ve 1.033 ms.

## 6. Güvenlik ve ücretsiz kullanım

- API anahtarı yalnızca sunucuda okunur (yerelde `.env`, canlıda Cloudflare Worker sırrı). Tarayıcıya hiç gönderilmez. Testler kaynak kodda anahtar biçimi (`AIza…`) arar.
- Faturalandırma bağlanmadı; yalnızca ücretsiz katman kullanılıyor.
- Kota koruması:
  - Aynı soru 10 dakika boyunca önbellekten yanıtlanır.
  - Aynı IP'den dakikada en fazla 12 istek kabul edilir.
  - Sayısal sorular hiç yapay zekâya gitmez.
  - Uygun aday yoksa Gemini çağrılmaz.

## 7. Yapılamayanlar ve sınırlar (dürüst liste)

- **İnsan değerlendirmesi:** Puanlar otomatik kontrollere dayanıyor. Cevabın Türkçesi ve doğallığı gibi nitelikler için takımın 0–2 ölçeğiyle elle puanlama yapması gerekiyor.
- **Canlı sitede Gemini:** Canlı site sunucu işlevleri olmadan yayında olduğu için `/api/sor` adresi 404 veriyor. Ölçümler ekip bilgisayarından doğrudan Google'a bağlanarak yapıldı. Canlıda ölçüm, onaylı yayından sonra yapılabilir.
- **Ücretsiz katmanın dakikalık ve günlük sınırları:** Resmî fiyat sayfasında sayı olarak okunamadı. AI Studio'daki Rate limit sayfasından kontrol edilmeli.
- **EmbeddingGemma ile Jaccard karşılaştırması:** Hangisinin daha iyi benzer tarif önerdiği insan değerlendirmesi gerektiriyor; bu değerlendirme yapılmadı.
- **Kimlik → ad düzeltmesi:** Gerçek API ile yeniden ölçülmedi; yalnızca birim testiyle doğrulandı.
