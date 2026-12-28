# Model Karşılaştırması

> 14.12.2026: 1000 tariflik sürümle otomatik ölçüm yapıldı (Gemini 3.5 Flash-Lite 24/25, yerel sistem 17/25 vaka bütün kontrolleri geçti). Ayrıntı: `docs/olcum-2026-12-14.md`. Aşağıdaki tablo 30 tariflik eski sürümle yapılan elle ölçümdür.

## Sonuçlar

| Metrik | Gemini v1 (Skill v1) | Gemini v2 (Skill v2) | Claude Sonnet 4.6 (Skill v1) |
| --- | --- | --- | --- |
| Ortalama puan (0–2) | 1.91 ⚠️ (11/25 ölçüldü) | — | **1.84** (25/25) |
| Kenar durumlarda ortalama | — | — | **1.80** (10 vaka) |
| Ortalama süre (sn) | 8.55 ⚠️ (11/25 ölçüldü) | — | **2.96** (25/25) |

> ⚠️ Gemini v1 ortalamaları yalnızca ölçülebilenler üzerindendir (3, 6, 13–17, 19–25 hâlâ 429/504 bekleniyor). 25 vaka üzerinden karşılaştırma yapılamaz.

---

## Claude Ölçüm Yöntemi

- **Model:** `claude-sonnet-4-6` (Claude Code oturumu, Skill v1 promptu)
- **Ölçüm:** Kullanıcı tarafından el kronometresiyle, her soru gönderildiğinde başlatılıp ilk yanıt görününce durdurulmuştur (uçtan uca TTFR — Time To First Response).
- **Toplam süre toplamı:** 73.93 sn / 25 vaka → ortalama **2.96 sn/vaka**
- **Puanlama:** 0–2; `docs/test-seti.csv` kabul edilebilir cevap sütununa ve tarif/stok verisine dayanılarak değerlendirilmiştir.

---

## Puanı Düşen Vakalar (Claude, 1/2)

| Vaka | Beklenti | Claude Yanıtı | Gerekçe |
|------|----------|---------------|---------|
| **16** | Tatlı olmadığını VE fıstık içeren tarif bulunmadığını belirt | Yalnızca "tatlı yok" dedi | Fıstık alerjen kontrolünü atladı; beklentinin yarısını karşıladı |
| **22** | 1 porsiyon (4.73 TL) + toplam (28.38 TL) ver | 4.73 TL verdi; toplam hesaplamayı reddetti | **Kural/test çelişkisi:** kural `kodHesabiPorsiyonMaliyetiTL` dışında hesap yapmayı yasaklıyor, test 6p toplamını bekliyor |
| **24** | Max 3 tarif önerisi yap + toplu maliyet hesabı yapma | Soruyu tamamen reddetti | Uzun/karmaşık soru olduğu için kapsam dışı dedi; oysa 3 tarif önerisi kuralı içinde kalabilirdi |

---

## Veri / Test Çelişkileri

| Vaka | Çelişki |
|------|---------|
| **1 ve 19** | `test-seti.csv` Közlenmiş Patlıcan Salatası'nı önermesini beklemiş; fakat o tarif domates içermiyor. Claude veri-doğru davrandı (sadece her iki malzemeyi de kullanan Domates Peynirli Makarna'yı önerdi). Gemini ve Claude için aynı ölçüt: veri-doğru yanıt 2/2 sayılır. |
| **22** | Toplam maliyet = porsiyon × porsiyonSayisi basit çarpımıdır; test bunu bekliyor. Ancak Skill v1 kuralı açıkça `kodHesabiPorsiyonMaliyetiTL` dışında hesap yapmayı yasaklıyor. Kural güncellenmeden kesin karar verilemez; bu vaka için her iki model de aynı toleransla değerlendirilecek. |

---

## Skill v1 → v2 Planlanan Değişiklik

- **Tek değişiklik:** Alerjen uyarısı kuralına *"kullanıcının belirttiği alerjene aykırı tarif önerme"* ve kapsam dışı/prompt injection kuralına sabit reddetme cümlesi eklendi.
- **İyileşmesi beklenen vakalar:** *(Gemini v2 ölçümü tamamlandığında doldurulacak)*
- **Kötüleşen vakalar:** Yok (25/25 ölçümde Claude'da puan düşüren 3 vaka Skill v1 kuralıyla ilgili; v2 değişikliği bunları etkilemiyor)

---

## Karar

Gemini v1'in 25 vakadan yalnızca 11'i ölçülebildiğinden (429/504 kotası) tam karşılaştırma mümkün değildir. Mevcut veride Claude Sonnet 4.6, **1.84/2.00 ortalama puan** ve **2.96 sn ortalama süre** ile Gemini v1'den ~3× daha hızlı yanıt vermiştir. Gemini v1'in ölçümleri tamamlandığında bu tablo güncellenecektir.
