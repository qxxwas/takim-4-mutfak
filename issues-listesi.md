# GitHub Issues Görev Listesi (10.–14. Haftalar)

| Hafta | Issue Başlığı | Açıklama | Sorumlu |
| --- | --- | --- | --- |
| 10 | Adım 10.1 · Takım toplantısı ve rol dağılımı | İletişim grubu kur, 3 BP rolünü dağıt, uygulama adını kesinleştir. | Tüm takım |
| 10 | Adım 10.2 · Hesaplar ve geliştirme ortamı | GitHub, claude.ai, Expo, Node.js, Git ve Colab hesaplarını hazırla. | Tüm takım |
| 10 | Adım 10.3 · `takim-4-mutfak` reposunu aç | Public repo oluştur, `.gitignore` altına `.env` ekle, ekibi ekle. | Tuğberk Başar Gök |
| 10 | Adım 10.4 · Dal ve pull request akışı | Özellik dalları üzerinden PR açıp `main` dalına birleştir. | Tuğberk Başar Gök |
| 10 | Adım 10.5 · Expo projesini kur | `uygulama/` altında Expo Router + sunucu modu (`output: server`) kur. | Tuğberk Başar Gök |
| 10 | Adım 10.6 · Ekran akışı ve ilk ekranlar | Ana Sayfa, Tarifler, Stok, Elimdekiler ve Sor ekranlarını oluştur. | Kumsal Tuana Aygün |
| 10 | Adım 10.7 · Problem tanımı ve `veri.json` | Problem, 3 kullanıcı görevi ve 30 tarif / 42 stok verisini ekle. | Muhammet Emir Çirişoğlu |
| 10 | Adım 10.8 · AI akışı ve AI kullanım günlüğü | `docs/ai-akisi.md` (6 soru) ve `docs/ai-log.md` dosyalarını oluştur. | Sirac Kara |
| 10 | Adım 10.9 · Tanıtım sayfası iskeleti | `takim-4-site` reposunu aç ve GitHub Pages'i etkinleştir. | Sadık Kaya |
| 10 | Adım 10.10 · YouTube kanalı ve Short 1 senaryosu | Kanalı aç, `docs/video-senaryolari.md` içine Short 1 yaz. | Ahmet Furkan Sezen |
| 10 | Adım 10.11 · 10. hafta CHANGELOG ve demo hazırlığı | `CHANGELOG.md` 10. hafta notunu ekle, 7 dk demo için hazırlan. | Tüm takım |
| 11 | Adım 11.1 · Test setinin ilk 20 vakası | `docs/test-seti.csv` için ilk 20 vakayı ve beklenen yanıtları yaz. | Muhammet Emir Çirişoğlu |
| 11 | Adım 11.2 · Gemini API anahtarı ve `.env` | AI Studio'dan ücretsiz anahtar al, `.env` ve `.env.example` ekle. | Tuğberk Başar Gök |
| 11 | Adım 11.3 · `sor+api.ts` sunucu rotası | `@google/genai` ile sunucu rotasını ve hata yönetimini kur. | Tuğberk Başar Gök & Kumsal Tuana Aygün |
| 11 | Adım 11.4 · Sor ekranı bağlantısı | `sor.tsx` ekranını `/api/sor` rotasına bağla ve karakter sınırı ekle. | Kumsal Tuana Aygün |
| 11 | Adım 11.5 · İlk talimat denemesi ve log | 5 soruyu dene, hataları `docs/ai-log.md` içine kaydet. | Sirac Kara |
| 11 | Adım 11.6 · EAS Hosting web yayını | `eas env:create` ile anahtarı ekle, `eas deploy --prod` çalıştır. | Tuğberk Başar Gök |
| 11 | Adım 11.7 · Short 1 ve benimseme paragrafı | Short 1'i çekip yükle, README'ye benimseme paragrafını ekle. | Ahmet Furkan Sezen |
| 11 | Adım 11.8 · Tanıtım sayfasını güncelle | Canlı web linkini, Short 1'i ve 11. hafta notunu siteye ekle. | Sadık Kaya |
| 12 | Adım 12.1 · Karar tablosu | 5 memnun olunmayan yanıtı teşhis edip `docs/karar-tablosu.md` doldur. | Muhammet Emir Çirişoğlu |
| 12 | Adım 12.2 · `SKILL.md` ve `skill.ts` eşleştirme | `SKILL.md` oluştur, Claude'a ZIP yükle ve `skill.ts` ile eşitle. | Sirac Kara |
| 12 | Adım 12.3 · EmbeddingGemma 2 benzer tarifler | `notebooks/embeddinggemma.ipynb` çalıştır, `benzerler.json` üret. | Sirac Kara |
| 12 | Adım 12.4 · Benzer öneriler ve onay penceresi | Detay ekranına benzerleri, silme işlemine `onayIste` bağla. | Kumsal Tuana Aygün |
| 12 | Adım 12.5 · İlk Android APK derlemesi | `app.json` origin ve `eas.json` preview ile APK derle. | Tuğberk Başar Gök |
| 12 | Adım 12.6 · Short 2 çekimi ve yayını | Ekran kaydıyla eldeki malzemeden tarif bulmayı göster ve yükle. | Ahmet Furkan Sezen |
| 12 | Adım 12.7 · Tanıtım sayfası ekran görüntüleri | Ekran görüntülerini, 3 kullanım adımını ve Short 2'yi ekle. | Sadık Kaya |
| 13 | Adım 13.1 · Test setini 25 vakaya tamamla | 5 yeni vaka ekleyip en az 10 kenar durumla 25 vakaya tamamla. | Muhammet Emir Çirişoğlu |
| 13 | Adım 13.2 · Referans ölçüm (Gemini Skill v1) | 25 vakayı Gemini v1 ile ölçüp `docs/karsilastirma.csv` doldur. | Kumsal Tuana Aygün |
| 13 | Adım 13.3 · Model karşılaştırması (Claude) | Aynı 25 vakayı Claude Sonnet veya Haiku ile ölç. | Sirac Kara |
| 13 | Adım 13.4 · Tek değişiklik (Skill v2) | Tek kural değiştir, `skill.ts` güncelle ve 25 vakayı yeniden ölç. | Sirac Kara |
| 13 | Adım 13.5 · Ölçüm özeti | `docs/karsilastirma.md` özetini ve model seçim kararını yaz. | Sirac Kara |
| 13 | Adım 13.6 · APK'yı Android telefona kur | Derlenen APK'yı telefonda test et, iPhone PWA adımlarını doğrula. | Tuğberk Başar Gök |
| 13 | Adım 13.7 · 3 kişilik kullanıcı testi | Sınıf dışından 3 kişiyle testi yap, `docs/kullanici-testi.md` doldur. | Muhammet Emir Çirişoğlu & Ahmet Furkan Sezen |
| 13 | Adım 13.8 · Kullanıcı testi düzeltmeleri | Çıkan en az 2 sorunu düzeltip webi yeniden yayınla. | Tuğberk Başar Gök |
| 13 | Adım 13.9 · Tanıtım videosu kaba kurgusu | Yatay tanıtım videosunu çekip Liste dışı olarak yükle. | Ahmet Furkan Sezen |
| 13 | Adım 13.10 · Sayfaya ölçüm sonucu ekle | Ortalama puanları ve 13. hafta sürüm notunu siteye ekle. | Sadık Kaya |
| 14 | Adım 14.1 · README ve katkı beyanı | Tüm README başlıklarını ve onaylı katkı beyanını tamamla. | Muhammet Emir Çirişoğlu |
| 14 | Adım 14.2 · AI kullanım günlüğünü tamamla | `docs/ai-log.md` eksiksiz hale getir. | Sirac Kara |
| 14 | Adım 14.3 · Tanıtım videosu final yayını | Son kurguyu Herkese açık yayınla ve açıklamalara linkleri ekle. | Ahmet Furkan Sezen |
| 14 | Adım 14.4 · Tanıtım sayfası finali | Videoyu göm, tüm linkleri test et, Sürüm 1.0 yaz. | Sadık Kaya |
| 14 | Adım 14.5 · Kodu dondur (`v1.0`) | `git tag v1.0 && git push origin v1.0` ile sürümü etiketle. | Tuğberk Başar Gök |
| 14 | Adım 14.6 · Final sunumu ve prova | Claude Slides sunumu ve yedek demo kaydıyla prova yap. | Tüm takım |
