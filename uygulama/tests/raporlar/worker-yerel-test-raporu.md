# Cloudflare Worker — YEREL test raporu

> Bu rapor **yerel simülasyondur**: Worker kodu gerçek workerd çalışma zamanında koşar, ancak Gemini/Migros ağ istekleri bu ortamda yapılamaz. Gerçek Gemini ve Migros testleri Worker yayınlandıktan sonra `scripts/gercek-api-testi.js` ile yapılır.

Sonuç: **26/26** başarılı

| Grup | Kontrol | Sonuç |
|---|---|---|
| WORKER | Worker yerelde (workerd) başladı | ✓ |
| WORKER | GET /api/sor → hazır, anahtar tanımlı=true, anahtarın kendisi yok | ✓ |
| CORS | İzinli kaynak için OPTIONS → 204 + Allow-Origin | ✓ |
| CORS | İzinsiz kaynak için OPTIONS → 403, Allow-Origin yok | ✓ |
| CORS | İzinsiz kaynaktan POST → 403 (sunucu tarafı da reddeder) | ✓ |
| CORS | GET /api/fiyat izinli kaynağa Allow-Origin döner | ✓ |
| DOĞRULAMA | Boş soru → 400 | ✓ |
| DOĞRULAMA | 2001 karakter → 400 | ✓ |
| DOĞRULAMA | Bozuk JSON → 400 | ✓ |
| DOĞRULAMA | JSON dizi (nesne değil) → 400 | ✓ |
| DOĞRULAMA | Geçersiz stok → 400 | ✓ |
| DOĞRULAMA | JSON olmayan içerik türü → 415 | ✓ |
| DOĞRULAMA | 64 KB üstü gövde → 413 | ✓ |
| DOĞRULAMA | PUT → 405 | ✓ |
| DOĞRULAMA | Bilinmeyen yol → 404 | ✓ |
| DOĞRULAMA | Geçersiz geçmiş kimliği → 400 | ✓ |
| DOĞRULAMA | POST /api/fiyat → 405 | ✓ |
| FİYAT | İlk durum: tüm eşleşmeler, hiç fiyat yok, sahte fiyat yok, açıklayıcı mesaj var | ✓ |
| CRON | Zamanlanmış çalışma tetiklendi ve en fazla 10 ürün denendi (parti sınırı) | ✓ |
| CRON | Ağ yokken SAHTE fiyat yazılmadı (fiyatlar boş, mesaj hatayı söylüyor) | ✓ |
| CRON | sonGuncelleme null (hiç başarılı okuma yok) | ✓ |
| ASİSTAN | Gemini erişilemezken 200 + yerel/kod yanıtı (uygulama çalışmaya devam eder) | ✓ |
| ASİSTAN | Yanıtta anahtar sızmaz | ✓ |
| ASİSTAN | Fiyat yokken maliyet sorusu fiyat UYDURMAZ | ✓ |
| SINIR | Aynı IP dakikada 12 isteği aşınca 429 döner | ✓ |
| SINIR | Başka IP etkilenmez | ✓ |
