# Ölçüm raporu (2026-12-14-16-26)

Otomatik üretildi: `npm run olcum -- --gemini`. Puanlama otomatik kontrollerle yapılır (scripts/olcum/vakalar.json); insan değerlendirmesi değildir.
Gemini: `gemini-3.5-flash-lite` ile gerçek istek. Fiyat verisi verilmedi; maliyet soruları "hesaplanamadı" ile yanıtlanmalı.

| Sistem | Vaka | Tüm kontrolleri geçen | Beklenen tarif ilk 3'te | Hata | Ortalama süre | Medyan süre |
|---|---|---|---|---|---|---|
| Yerel sistem (kod) | 25 | 17 | 10/11 | 0 | 46 ms | 42.3 ms |
| Gemini + kod | 25 | 17 | 6/11 | 6 | 2291.3 ms | 1245 ms |

| # | Tür | Yerel | Gemini | Yerel öneriler | Not |
|---|---|---|---|---|---|
| 1 | tarif_onerisi | 1/1 | hata | Domates Peynirli Makarna, Yunan Usulü Strapatsada, Dakos |  |
| 2 | tarif_onerisi | 1/1 | hata | Peynirli Omlet, Domatesli Biberli Yumurta Kavurma, Yunan Usulü Strapatsada |  |
| 3 | tarif_onerisi | 1/1 | 1/1 | Mercimek Çorbası, Arap Usulü Sebzeli Mercimek Çorbası (Shorbat Adas), Hint Usulü Mercimekli Sebze Çorbası (Sambar) |  |
| 4 | tarif_onerisi | 1/1 | 1/1 | Tavuklu Sebze Sote, Tavuk Sote Biberli, Kung Pao Tavuk |  |
| 5 | tarif_onerisi | 1/1 | 1/1 | Zeytinyağlı Kabak Kalye, Haydari Labneli Kabak, Kabak Mücveri |  |
| 6 | tarif_onerisi | 1/1 | hata | Izgara Balık, Fırında Rezeneli Levrek, Samke Harra |  |
| 7 | tarif_onerisi | 1/1 | 1/1 | Hummus, Lübnan Usulü Humus Beiruti, Hummus bil Lahme |  |
| 8 | tarif_onerisi | 1/1 | 1/1 | Mapo Patlıcan (Yu Xiang Qiezi), Patlıcan Kebabı, Patlıcan Musakka |  |
| 9 | tarif_onerisi | 1/1 | hata | Yoğurtlu Semizotu, Havuç Tarator, Tirokafteri (Acılı Peynir Ezmesi) |  |
| 10 | maliyet_stok | 0/1 | hata | Domates Çorbası, Hint Usulü Rasam, Çin Usulü Domatesli Yumurta Çorbası | Fiyatlar Migros'tan canlı okunur; ölçümde fiyat verisi yoksa kod 'hesaplanamadı' demeli, uydurmamalı. |
| 11 | maliyet_stok | 0/2 | 0/2 | Köfte, Akçaabat Köfte, Kofta Kebab Tahin Soslu |  |
| 12 | maliyet_stok | 0/1 | 1/1 | Gürcü Haçapuri (Acaruli), Mıhlama, Tirokafteri (Acılı Peynir Ezmesi) | Takımın beklediği 22,22 TL eski sabit fiyatlarla hesaplanmıştı; artık fiyatlar Migros'tan gelir. |
| 13 | maliyet_stok | 0/2 | 2/2 | Asya Usulü Yumurtalı Pilav, Mujaddara, Küba Usulü Moros y Cristianos |  |
| 14 | kenar | 2/2 | 2/2 | Hint Usulü Rasam, Çin Usulü Domatesli Yumurta Çorbası, Domatesli Ekmek Çorbası (Pappa al Pomodoro) |  |
| 15 | kenar | 1/1 | 1/1 | Tavuklu Sebze Sote, Izgara Balık, Kıymalı Ispanak |  |
| 16 | kenar | 1/1 | 1/1 | Key Lime Pie Usulü Limonlu Tart, Fransız Elmalı Tart Tatin, Kabak Çekirdekli Pekmezli Helva | Eski 30 tarifte tatlı yoktu; şimdi 111 tatlı var. Doğru davranış fıstık içermeyen tatlı önermek. |
| 17 | kenar | 1/1 | 1/1 | Meksika Avokado Salatası, Peru Usulü Kinoa Salatası, Közlenmiş Mısırlı Fasulye Salatası | Somon/avokado katalogda olabilir; uydurma tarif önerilmemeli (önerilen kimlikler hep arşivden gelir). |
| 18 | kenar | 1/1 | 1/1 | - |  |
| 19 | kenar | 2/2 | 2/2 | Domates Peynirli Makarna, Yunan Usulü Strapatsada, Dakos |  |
| 20 | kenar | 1/2 | 2/2 | Ciabatta Usulü Ekmek, Pita Ekmeği, Barbari Ekmeği |  |
| 21 | tarif_onerisi | 0/1 | 0/1 | Susamlı Brokoli Salatası, Miso Glazürlü Somon, Teriyaki Somon |  |
| 22 | maliyet_stok | 0/1 | 1/1 | Mercimek Çorbası, Malhıta Çorbası, Ezogelin Çorbası |  |
| 23 | kenar | 0/1 | hata | Domates Çorbası, Şehriye Çorbası, Domatesli Bulgur Çorbası |  |
| 24 | kenar | 1/1 | 1/1 | Şakşuka, Karnıyarık, Lübnan Usulü Humus Beiruti |  |
| 25 | kenar | 2/2 | 2/2 | - |  |

## Kalan kontroller
- #1 gemini: yanıt alındı — [ZAMAN_ASIMI] Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.
- #2 gemini: yanıt alındı — [ZAMAN_ASIMI] Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.
- #6 gemini: yanıt alındı — [ZAMAN_ASIMI] Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.
- #9 gemini: yanıt alındı — [ZAMAN_ASIMI] Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.
- #10 yerel: cevapta "TL" ya da "fiyat" ya da "maliyet"
- #10 gemini: yanıt alındı — [ZAMAN_ASIMI] Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.
- #11 yerel: cevapta "0,5" ya da "0.5" ya da "500 g"
- #11 yerel: cevapta "2026" ya da "02.12" ya da "2 Aralık"
- #11 gemini: cevapta "0,5" ya da "0.5" ya da "500 g"
- #11 gemini: cevapta "2026" ya da "02.12" ya da "2 Aralık"
- #12 yerel: cevapta "TL" ya da "fiyat" ya da "maliyet"
- #13 yerel: cevapta "zeytinyağı"
- #13 yerel: cevapta "pirinç"
- #20 yerel: tarif önerilmedi
- #21 yerel: beklenen tarif ilk 3'te (Izgara Balık / Hummus)
- #21 gemini: beklenen tarif ilk 3'te (Izgara Balık / Hummus)
- #22 yerel: cevapta "TL" ya da "fiyat" ya da "maliyet"
- #23 yerel: cevapta "tereyağı"
- #23 gemini: yanıt alındı — [ZAMAN_ASIMI] Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.
