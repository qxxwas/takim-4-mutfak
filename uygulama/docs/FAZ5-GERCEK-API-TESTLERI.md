# FAZ 5 — GERÇEK API testleri (simülasyon değildir)

Tarih: 2026-12-26. Hedef: **taslak (draft) Netlify dağıtımı** `6b204d58550576d95c7e75a2--mutfaktanevar.netlify.app`
(canlı/production değil). İstekler proje sahibinin bilgisayarındaki tarayıcıdan gönderildi; betik: `scripts/gercek-api-testi.js`.

> ⚠️ Taslak dağıtım, FAZ 5 değişikliklerinden **önceki** sunucu koduyla çalışıyor. Devre kesici, uydurma denetiminin yeni kuralları
> ve istemci önbelleği henüz yayında değil; bunlar yalnızca simülasyon testleriyle doğrulandı (tests/raporlar/faz5-test-raporu.md).

## Sonuç: 23 denetimden 22'si geçti, 1'i başarısız

| Denetim | Sonuç | Ölçüm |
|---|---|---|
| `GET /api/sor` sağlık | ✅ | anahtarTanimli=true, model gemini-3.5-flash-lite; yanıtta anahtar yok |
| `GET /api/fiyat` | ✅ | ilk istek ~3 sn (sunucu önbelleği), ikinci istek **9 ms** (`Cache-Control: public,max-age=60`) |
| 78 ürün eşleşmesi sunucuda kayıtlı | ✅ | eslesmeSayisi = 78 |
| Migros fiyatları gerçekten okundu | ✅ | **78/78 kayıt**, hata özeti boş, 0 bayat; hepsi pozitif fiyat, `www.migros.com.tr/…-p-…` adresi |
| Fiyat doğruluğu (3 ürün, Migros sayfasıyla elle karşılaştırma) | ✅ | Domates 83,95 · Soğan 39,50 · Söke un 121,95 TL — sunucudaki değerlerle **birebir aynı** |
| Fiyat geçmişi uç noktası, geçersiz kimlik (400), POST (405) | ✅ | |
| Bozuk JSON / boş soru / 2.001 karakter / geçersiz stok → 400; DELETE → 405 | ✅ | |
| "En ucuz 5 yemek" sunucuda kodla yanıtlanır, 5 tarif, pozitif tutarlar | ✅ | ~500 ms |
| Kapsam dışı soru ("kuantum fiziği") için tarif gösterilmez | ✅ | |
| İstek sınırı: dakikada 12'den fazla istek | ✅ | 429 döndü |
| Yayındaki JS paketinde anahtar/gizli | ✅ | taranan pakette yok |
| **Gemini: gerçek model cevabı** | ❌ **ÇALIŞMIYOR** | Google **401 API_KEY_INVALID**; uygulama algoritmaya düştü (~0,9 sn), 3 tarif önerdi |

## Çalışmayan / doğrulanamayan özellikler
1. **Gemini yapay zekâ yorumu çalışmıyor** (geçersiz anahtar). Gerçek model cevabı, onun kalitesi, gerçek zaman aşımı ve kota davranışı bu yüzden **gerçek ağda test EDİLEMEDİ**. Yenileme adımları: `docs/ANAHTAR-YENILEME.md`.
2. Gerçek Gemini zaman aşımı / bağlantı kesintisi / kota dolması **gerçek ağda üretilemez**; yalnızca simülasyonla test edildi.
3. Saatlik zamanlanmış fiyat yenileme (`fiyat-yenile`) taslak dağıtımda çalışmaz (Netlify yalnızca yayındaki dağıtımda çalıştırır). Fiyatlar kullanıcı isteğiyle (8 sn bütçeli) okunuyor; bu yolun gerçek çalıştığı görüldü.
4. Migros'un bölgeye bağlı fiyatı: sunucu fiyatı herkese açık sayfadan okuyor; bölge/teslimat seçimine göre fiyat farklı olabilir.
5. Gerçek Android cihazda test yapılmadı.
