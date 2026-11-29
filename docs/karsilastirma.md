# Model Karşılaştırması

> Not: Bu tablo 25 vakalık (`docs/test-seti.csv`) canlı ölçüm yapıldığında doldurulmak üzere hazırlanmıştır. Henüz canlı API anahtarı ve `claude.ai` oturumuyla 25 vakalık ölçüm çalıştırılmadığı için puan ve süre hücreleri boş bırakılmıştır.

| Metrik | Gemini (Skill v1) | Gemini (Skill v2) | Claude (Sonnet veya Haiku) |
| --- | --- | --- | --- |
| Ortalama puan (0–2) | | | |
| Kenar durumlarda ortalama | | | |
| Ortalama süre (sn) | | | |

- **Skill v1 -> Skill v2 tek değişiklik:** Alerjen uyarısı kuralına *"kullanıcının belirttiği alerjene aykırı tarif önerme"* ve kapsam dışı/prompt injection kuralına sabit reddetme cümlesi eklendi.
- **İyileşen vakalar:** *(Ölçüm tamamlandığında doldurulacak)*
- **Kötüleşen vakalar:** *(Ölçüm tamamlandığında doldurulacak — düşen vaka çıkmazsa olduğu gibi yazılacak)*
- **Karar:** *(Ölçüm sonuçlarına göre uygulamada hangi modelin neden seçildiği yazılacak)*
