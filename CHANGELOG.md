## Gemini doğrulama başarısı ve fiyat kapsamı (2026-12-28)
- Gemini yanıtı doğrulamadan geçemezse artık bir kez, reddin nedeni (tutar, besin değeri, süre, malzeme, alerjen, JSON) söylenerek yeniden yazdırılır. İkinci yanıt AYNI sıkı doğrulayıcıdan geçer; doğrulama kuralları gevşetilmedi. İlk çağrı 9 sn'den uzun sürdüyse yeniden deneme yapılmaz (zaman bütçesi).
- `/api/sor` yanıtına tanılama alanları eklendi: `deneme` ve `reddNedenleri` (yalnızca kodlar, model metni yok). Böylece canlıda hangi kuralın reddettiği ölçülebilir.
- Migros eşleşmeleri 78 → 89: mor soğan, taze zencefil, kereviz, sivri biber, dana kuşbaşı, kuzu eti, yufka, mayonez, lor peyniri, spagetti, kuru üzüm (yalnızca gerçek ürün sayfaları; fiyatı Worker'ın kendi ayrıştırıcısı okur, tahmini fiyat yok). Tam fiyatlanabilen tarif sayısı 254 → 312.
- Eşleşmeler 89 → 101 (tarifte en çok geçen fiyatsız malzemelerden): pudra şekeri, hindistan cevizi sütü, tatlı toz biber, tofu, ekmek, beyaz lahana, elma, portakal, fındık, kiraz domates, roka, hindi füme. Tam fiyatlanabilen tarif: 365. 101 ürün x 5 ürün/10 dk = ~210 dk tur, TTL 240 dk içinde kalır; ücretsiz plan ayarları değişmedi.
- Canlı tanı: reddedilen yanıtların tamamı `malzeme` kuralındandı; tanılama koduna reddeden katalog malzemesinin adı eklendi (`malzeme:<ad>`), doğrulama gevşetilmedi.
- Testler: `tests/yenidenyazim.test.js`; eşleşme sayısı sabit 78 yerine dosyadan okunur.

# Sürüm Notları

## 2026-12-14 — Final geliştirme (Faz 1–8)
- Uygulama 1000 tarif / 310 malzeme sürümüne güncellendi (`uygulama/`); ayrıntılı değişiklik günlüğü `uygulama/CHANGELOG.md`.
- Gemini `gemini-3.5-flash-lite` ile çalışıyor (ekip anahtarıyla doğrulandı); Netlify sunucu işlevleri; yerel yedek öneri sistemi.
- SKILL.md sürüm 2, EmbeddingGemma 2 ile 1000 tarifin benzerleri, 25 vakalık otomatik ölçüm (`docs/olcum-2026-12-14.md`).
- GitHub Pages tanıtım sayfası: `docs/index.html`.

## 14. hafta (v1.0) — Taslak / Yayın Öncesi Hazırlık
- Tüm dokümantasyon, sunum planı, kullanıcı testi formu ve `takim-4-site` final şablonu hazırlandı.
- Canlı yayın, `v1.0` Git etiketi ve son kontroller takım onayı bekliyor.

## 13. hafta (v0.4) — Taslak
- 25 vakalık test seti (`docs/test-seti.csv`) ve model karşılaştırma şablonları (`docs/karsilastirma.csv`, `docs/karsilastirma.md`) eklendi.
- Sınıf dışı 3 kişi için kullanıcı testi formu (`docs/kullanici-testi.md`) oluşturuldu.

## 12. hafta (v0.3)
- `skills/mutfak-asistani/SKILL.md` ve `uygulama/src/ai/skill.ts` eşleştirildi; Claude için `skills/mutfak-asistani.zip` hazırlandı.
- `notebooks/embeddinggemma.ipynb` ve `Tarif Detayı` ekranında benzer tarifler (boş durum desteğiyle) eklendi.
- Stok silme işlemlerine web (`window.confirm`) ve mobil (`Alert.alert`) onay penceresi eklendi.
- `eas.json` (`preview` APK profili) ve `app.json` Expo Router `origin` ayarı eklendi.

## 11. hafta (v0.2)
- `uygulama/src/app/api/sor+api.ts` sunucu rotası ve `Sor` ekranı eklendi.
- `.env.example` ve `.gitignore` ile anahtar güvenliği sağlandı.
- `docs/video-senaryolari.md` içinde Short 1, Short 2 ve tanıtım videosu senaryoları yazıldı.

## 10. hafta (v0.1)
- `takim-4-mutfak` ve `takim-4-site` klasör yapısı, ilk ekranlar, 30 tarif ve 42 stok malzemesi (`veri.json`), `docs/ai-akisi.md` ve `docs/ai-log.md` oluşturuldu.
