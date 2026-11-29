# AI Kullanım Günlüğü

| Tarih | Kim | Araç ve model | Ne istendi | Sonuç | Ne değiştirildi |
| --- | --- | --- | --- | --- | --- |
| 2026-11-29 | Antigravity (oturum kaydı) | Antigravity | Expo Router uygulama iskeleti, 30 tarif / 42 stok malzemeli sentetik `veri.json`, TypeScript maliyet hesabı (`maliyet.ts`), `sor+api.ts`, `SKILL.md`, `embeddinggemma.ipynb`, `docs/` ve `takim-4-site/index.html` üretimi | Dosyalar çalışma klasörüne yazıldı, tip kontrolü ve web export ile doğrulandı | İnsan ekip üyelerinin (Gastronomi ve İşletme) gramaj, alerjen, gerçekçi fiyat ve canlı API test kontrolleri henüz yapılmadı |
| 2026-11-29 | Claude Sonnet (bu oturum) | Claude Code + Gemini API | "AI şu an yanıt veremiyor" hatasının gerçek nedenini bul; `gemini-3.5-flash` ile API'yi çalıştır; alerjen + porsiyon maliyet doğrulaması yap | ✅ HTTP 200 alındı; AI yanıtı ve TypeScript hesabı **15.07 TL** değerinde eşleşti | `uygulama/src/app/api/sor+api.ts`: `model: 'gemini-2.5-flash'` → `model: 'gemini-3.5-flash'` |
