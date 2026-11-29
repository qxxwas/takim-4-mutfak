# AI Akışı — Mutfakta Ne Var?

- **Tetikleyici:** Kullanıcı **Sor** ekranında sorusunu yazıp **Gönder** düğmesine basar. İstek sürerken düğme kilitlenir; boş veya 2.000 karakterden uzun soruda istek gönderilmez.
- **AI işlemi:** İstek sunucu tarafındaki `uygulama/src/app/api/sor+api.ts` rotasına gider. Sunucu, `SKILL` kurallarını (`src/ai/skill.ts`), `veri.json` içindeki 30 tarif ve 40 stok kaydını ve TypeScript (`porsiyonMaliyetiHesapla`) ile önceden hesaplanmış porsiyon maliyetlerini birleştirip `GEMINI_API_KEY` ile Gemini API'ye (`gemini-2.5-flash`) gönderir.
- **Hata koşulu:** Eksik `GEMINI_API_KEY`, boş veya >2.000 karakter girdi, kota aşımı (429), ağ/bağlantı hatası veya 20 saniyelik zaman aşımı durumunda kullanıcıya anlaşılır Türkçe hata mesajı gösterilir.
- **Çıktı:** Modelin yanıtı **Sor** ekranında gösterilir. Ayrıca **Tarif Detayı** ekranındaki "Benzer Öneriler" alanı, `notebooks/embeddinggemma.ipynb` çıktısı `src/data/benzerler.json` üzerinden doldurulur (henüz üretilmediyse boş durum mesajı gösterilir).
- **İnsan onayı:** Uygulama gerçek para veya sipariş işlemi yapmaz. Stoktan malzeme silme gibi kalıcı yerel işlemlerde web'de `window.confirm`, Android'de `Alert.alert` ile kullanıcı onayı istenir.
- **Kayıt:** AI kullanım günlüğü `docs/ai-log.md`, 25 vakalık test seti `docs/test-seti.csv`, model karşılaştırması `docs/karsilastirma.csv` ve `docs/karsilastirma.md`, teşhis kararları `docs/karar-tablosu.md` altında tutulur.

## İş akışı mı, ajan mı?

| Soru | Yanıt | Gerekçe |
| --- | --- | --- |
| 1. Adımlar önceden bilinir mi? | Evet | İstek doğrulama -> TypeScript maliyet hesabı -> Gemini çağrısı -> yanıt gösterme sırası sabittir. |
| 2. Adım sayısı sabit mi? | Evet | Her soruda tek sunucu çağrısı ve tek model yanıtı vardır; döngüsel araç seçimi yoktur. |
| 3. Hata olunca kod mu karar verir? | Evet | Zaman aşımı, kota (429), eksik anahtar ve girdi uzunluğu tamamen TypeScript kodu ile yönetilir. |
| 4. Her adım ayrı test edilebilir mi? | Evet | Maliyet fonksiyonu (`maliyet.ts`), API rotası (`sor+api.ts`) ve arayüz ayrı ayrı test edilebilir. |
| 5. Maliyet öngörülebilir mi? | Evet | İstek başına tek Gemini çağrısı yapılır ve girdi 2.000 karakterle sınırlıdır. |
| 6. Hata ayıklama kolay mı? | Evet | Hangi adımın (doğrulama, API, zaman aşımı) başarısız olduğu HTTP durum kodu ve mesajla görülür. |

**Karar:** **İş akışı**. **Gerekçe:** Altı sorunun tamamı "Evet" olduğu için, modelin kendi başına araç seçip döngüye girdiği bir ajan yerine adımları, hata yönetimi ve maliyet hesabı kodla belirlenmiş deterministik bir iş akışı kurulmuştur.
