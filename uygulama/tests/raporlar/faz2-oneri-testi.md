# Faz 2 — Tarif öneri testi

Otomatik üretildi: `npm test` (tests/oneri.test.js). Tarih sabit: 2026-12-14. Veri: 1000 tarif, 310 malzeme, varsayılan stok (40 kalem).

## Yöntem
- Her vaka, ana sayfadaki "Yapay zekâ ile tarif oluştur" düğmesinin gönderdiği soruyla aynı biçimde çalıştırıldı.
- "Gerçekleşen", yapay zekâya ulaşılamadığında kullanıcının gördüğü yerel (algoritmik) ilk 3 öneridir. Yapay zekâ da yalnızca aynı kurallarla seçilmiş adaylar arasından seçim yapar (Y1–Y5).
- Uyum puanı: seçilenlerin kullanılma oranı × 50 + tarifin ana malzemelerinde seçilenlerin oranı × 25 + gram payı × 25 (src/lib/uyum.ts). Tuz/karabiber, başka malzeme de seçildiyse uyum sayılmaz.
- Otomatik kontroller (her vaka): her öneri seçilenlerden en az birini içerir; ilk öneri ulaşılabilir en yüksek uyumdadır; seçilenlerin hepsini kullanan tarif varsa ilk sıradadır; liste uyuma göre azalan sıralıdır; aynı girdi aynı sonucu verir. Boş beklenen vakalarda liste boştur ve "uygun tarif yok" bilgisi döner.

## Sonuç: 33/33 vaka geçti

| # | Seçilen malzemeler | Filtre | Beklenen | Gerçekleşen (ilk 3) | Durum |
|---|---|---|---|---|---|
| 1 | domates + soğan | — | Domates ve soğanın birlikte geçtiği tarifler (çorba, sebze yemeği) | Domates Çorbası (uyum %85; ortak: domates, soğan)<br>Domatesli Ekmek Çorbası (Pappa al Pomodoro) (uyum %77; ortak: domates, soğan)<br>Domatesli Bulgur Çorbası (uyum %76; ortak: domates, soğan) | GEÇTİ |
| 2 | yumurta + kıyma | — | Kıyma ve yumurtanın birlikte geçtiği tarifler (köfte, kıymalı yumurta) | Fırında Köfte Somun (Meatloaf) (uyum %75; ortak: kıyma, yumurta)<br>Tay Usulü Fesleğenli Kıyma (uyum %75; ortak: kıyma, yumurta)<br>Domatesli Kıymalı Yumurta (uyum %74; ortak: kıyma, yumurta) | GEÇTİ |
| 3 | makarna + domates | — | Domatesli makarna tarifleri | Penne Arrabbiata (uyum %82; ortak: makarna, domates)<br>Domates Peynirli Makarna (uyum %81; ortak: makarna, domates)<br>Napoliten Soslu Makarna (uyum %79; ortak: makarna, domates) | GEÇTİ |
| 4 | tavuk göğsü + havuç | — | Tavuklu ve havuçlu tarifler; tavuksuz salata önerilmemeli | Limonlu Tavuklu Şehriye Çorbası (uyum %79; ortak: tavuk göğsü, havuç)<br>Tavuklu Arpa Şehriye Çorbası (uyum %78; ortak: tavuk göğsü, havuç)<br>Tavuklu Bezelye (uyum %70; ortak: tavuk göğsü, havuç) | GEÇTİ |
| 5 | bulgur + salça | — | Bulgur pilavı türleri | Mercimekli Bulgur Pilavı (uyum %74; ortak: bulgur, salça)<br>Mas Fasulyeli Bulgur Pilavı (uyum %72; ortak: bulgur, salça)<br>Bulgur Pilavı (uyum %70; ortak: bulgur, salça) | GEÇTİ |
| 6 | kırmızı lahana + havuç | — | Lahana salatası türleri (lahana burada gerçekten seçildi) | Kırmızı Lahana Salatası (uyum %85; ortak: kırmızı lahana, havuç)<br>Coleslaw (uyum %66; ortak: kırmızı lahana, havuç)<br>Asya Usulü Lahana Salatası (uyum %65; ortak: kırmızı lahana, havuç) | GEÇTİ |
| 7 | ton balığı + domates | — | Ton balıklı ve domatesli tarifler | Ton Balıklı Makarna (uyum %71; ortak: ton balığı, domates)<br>Puttanesca (uyum %69; ortak: domates, ton balığı)<br>Ton Balıklı Limonlu Orzo (uyum %68; ortak: ton balığı, domates) | GEÇTİ |
| 8 | karalahana | — | Karalahana kullanan tarifler (Karalahana Çorbası burada beklenen bir sonuç) | Karalahana Çorbası (uyum %69; ortak: karalahana)<br>Etli Karalahana Sarması (uyum %66; ortak: karalahana)<br>Zuppa Toscana Usulü Sosisli (uyum %59; ortak: karalahana) | GEÇTİ |
| 9 | kırmızı mercimek + soğan | — | Mercimek çorbası / mercimekli yemekler | Fava (Yunan Bezelye Ezmesi) (uyum %83; ortak: kırmızı mercimek, soğan)<br>Mercimek Çorbası (uyum %79; ortak: kırmızı mercimek, soğan)<br>Fava (uyum %78; ortak: kırmızı mercimek, soğan) | GEÇTİ |
| 10 | nohut + tahin | — | Humus ve benzeri nohut-tahinli tarifler | Hummus (uyum %81; ortak: nohut, tahin)<br>Lübnan Usulü Humus Beiruti (uyum %75; ortak: nohut, tahin)<br>Tortilla Cipsli Humus Tabağı (uyum %74; ortak: nohut, tahin) | GEÇTİ |
| 11 | patlıcan + kıyma | — | Karnıyarık, musakka gibi patlıcanlı-kıymalı tarifler | Mapo Patlıcan (Yu Xiang Qiezi) (uyum %77; ortak: patlıcan, kıyma)<br>Patlıcan Kebabı (uyum %76; ortak: kıyma, patlıcan)<br>Patlıcan Musakka (uyum %75; ortak: patlıcan, kıyma) | GEÇTİ |
| 12 | ıspanak + yumurta | — | Ispanaklı yumurta / ıspanaklı börek türleri | Şakşuka Yeşil (Ispanaklı) (uyum %78; ortak: yumurta, ıspanak)<br>Ispanaklı Yumurta Kavurma (uyum %77; ortak: ıspanak, yumurta)<br>Yumurtalı Muffin Kapları (uyum %77; ortak: yumurta, ıspanak) | GEÇTİ |
| 13 | pirinç + tereyağı | — | Tereyağlı pirinç pilavı türleri | Şehriyeli Pirinç Pilavı (uyum %88; ortak: pirinç, tereyağı)<br>Kavurmalı Pilav (uyum %85; ortak: pirinç, tereyağı)<br>Havuçlu Pilav (uyum %84; ortak: pirinç, tereyağı) | GEÇTİ |
| 14 | un + yumurta + süt | — | Krep, pankek, hamur tatlısı gibi un-yumurta-süt tarifleri | Kaygana Ballı (uyum %86; ortak: yumurta, un, süt)<br>Kete (uyum %86; ortak: un, süt, yumurta)<br>Tulum Peynirli Kaygana (uyum %85; ortak: yumurta, un, süt) | GEÇTİ |
| 15 | levrek + limon | — | Levrekli balık tarifleri | Izgara Balık (uyum %86; ortak: levrek, limon)<br>Peru Usulü Limonlu Levrek (Ceviche) (uyum %80; ortak: levrek, limon)<br>Fırında Rezeneli Levrek (uyum %79; ortak: levrek, limon) | GEÇTİ |
| 16 | kabak + yumurta + un | — | Mücver ve kabaklı hamur işleri | Kabak Mücveri (uyum %86; ortak: kabak, yumurta, un)<br>Fırında Mücver (uyum %82; ortak: kabak, yumurta, un)<br>Kabaklı Yoğurt Çorbası (uyum %75; ortak: kabak, un, yumurta) | GEÇTİ |
| 17 | mantar + krema | — | Kremalı mantar tarifleri (çorba, makarna sosu) | Kremalı Mantarlı Makarna (uyum %73; ortak: mantar, krema)<br>Mantarlı Krem Soslu Tagliatelle (uyum %71; ortak: mantar, krema)<br>Kremalı Mantar Çorbası (uyum %71; ortak: mantar, krema) | GEÇTİ |
| 18 | tavuk but + patates | — | Fırında tavuk-patates türleri | Tavuk Haşlama (uyum %80; ortak: tavuk but, patates)<br>Fırında Tavuk Patates (uyum %79; ortak: tavuk but, patates)<br>Dakbokkeumtang (Kore Tavuk Yahnisi) (uyum %74; ortak: tavuk but, patates) | GEÇTİ |
| 19 | avokado + domates | — | Guacamole, avokadolu salata | Meksika Avokado Salatası (uyum %77; ortak: avokado, domates)<br>Guacamole ve Lavaş Cipsi (uyum %75; ortak: avokado, domates)<br>Meksika Tavuklu Tortilla Çorbası (uyum %64; ortak: domates, avokado) | GEÇTİ |
| 20 | yoğurt + salatalık + sarımsak | — | Cacık / tzatziki | Cacık (uyum %89; ortak: yoğurt, salatalık, sarımsak)<br>Tzatziki (uyum %86; ortak: yoğurt, salatalık, sarımsak)<br>Hint Usulü Raita (uyum %71; ortak: yoğurt, salatalık) | GEÇTİ |
| 21 | elma + tarçın | — | Elmalı-tarçınlı tatlılar | Elma Tatlısı (uyum %83; ortak: elma, tarçın)<br>Ballı Fırın Elmalı Yoğurt (uyum %74; ortak: elma, tarçın)<br>Elmalı Turta (Apple Pie) (uyum %71; ortak: elma, tarçın) | GEÇTİ |
| 22 | dana bonfile | — | Bonfileli et yemekleri | Saltimbocca alla Romana (uyum %72; ortak: dana bonfile)<br>Mongolian Beef (uyum %70; ortak: dana bonfile)<br>Avusturya Wiener Schnitzel Usulü Dana (uyum %69; ortak: dana bonfile) | GEÇTİ |
| 23 | kuru fasulye + soğan | — | Kuru fasulye yemekleri | Sucuklu Kuru Fasulye (uyum %79; ortak: kuru fasulye, soğan)<br>Kuru Fasulye (uyum %77; ortak: kuru fasulye, soğan)<br>Etli Kuru Fasulye (uyum %74; ortak: kuru fasulye, soğan) | GEÇTİ |
| 24 | beyaz peynir + maydanoz | — | Peynirli-maydanozlu börek, salata, kahvaltılık | Sigara Böreği (uyum %70; ortak: beyaz peynir, maydanoz)<br>Su Böreği (uyum %67; ortak: beyaz peynir, maydanoz)<br>Milföy Peynirli Börek (uyum %67; ortak: beyaz peynir, maydanoz) | GEÇTİ |
| 25 | karides + sarımsak | — | Sarımsaklı karides tarifleri | Gambas al Ajillo (Sarımsaklı Karides) (uyum %78; ortak: karides, sarımsak)<br>Cajun Karidesli Grits Usulü Polenta (uyum %71; ortak: karides, sarımsak)<br>Tom Yum Karides Çorbası (uyum %67; ortak: karides, sarımsak) | GEÇTİ |
| 26 | muz + bitter çikolata | — | Muzlu / çikolatalı tatlılar | Karayip Usulü Muz Cipsi (uyum %55; ortak: muz)<br>Fransız Çikolatalı Mus (uyum %40; ortak: bitter çikolata)<br>Çikolatalı Salam (uyum %38; ortak: bitter çikolata) | GEÇTİ |
| 27 | kuzu eti | — | Kuzu etli yemekler | Fırında Biberiyeli Kuzu (uyum %69; ortak: kuzu eti)<br>Kuzu Kapama (uyum %69; ortak: kuzu eti)<br>İran Usulü Elmalı Kuzu Yahnisi (uyum %68; ortak: kuzu eti) | GEÇTİ |
| 28 | petibör bisküvi + ceviz içi | — | Bisküvili / cevizli tatlılar | Mozaik Pasta (uyum %72; ortak: petibör bisküvi, ceviz içi)<br>S'mores Usulü Çikolatalı Bisküvi (uyum %43; ortak: petibör bisküvi)<br>Muhammara Cevizli Ezme (uyum %41; ortak: ceviz içi) | GEÇTİ |
| 29 | midye + limon | — | Midye tarifleri | Spagetti alle Vongole Usulü Midyeli (uyum %74; ortak: midye, limon)<br>Midye Dolma (uyum %71; ortak: midye, limon)<br>Lahana Turşusu (uyum %42; ortak: limon) | GEÇTİ |
| 30 | tuz + karabiber | — | Yalnızca temel baharat seçildi: tuz ve karabiberi kullanan tarifler (temel malzeme kuralı) | Cacio e Pepe (uyum %61; ortak: karabiber, tuz)<br>Bal Kabaklı Çorba (uyum %60; ortak: tuz, karabiber)<br>Izgara Balık (uyum %59; ortak: tuz, karabiber) | GEÇTİ |
| 31 | kıyma | kategori: Tatlı | Kıymalı tatlı yok → "uygun tarif bulunamadı" bilgisi | Öneri yok — "Seçtiğin malzemeleri kullanan ve seçimlerine (süre, tür, bütçe, diyet) uyan kayıtlı tarif bulunamadı. Farklı ya da daha fazla malzeme ekleyip tekrar dene." | GEÇTİ |
| 32 | kuzu eti | kategori: Çorba, azamiSure: 10 | 10 dakikada kuzu etli çorba yok → bilgi mesajı | Öneri yok — "Seçtiğin malzemeleri kullanan ve seçimlerine (süre, tür, bütçe, diyet) uyan kayıtlı tarif bulunamadı. Farklı ya da daha fazla malzeme ekleyip tekrar dene." | GEÇTİ |
| 33 | kıyma | soru: "vegan" | Kıyma + vegan çelişkisi → bilgi mesajı (ilgisiz vegan tarif gösterilmez) | Öneri yok — "Seçtiğin malzemeleri kullanan ve seçimlerine (süre, tür, bütçe, diyet) uyan kayıtlı tarif bulunamadı. Farklı ya da daha fazla malzeme ekleyip tekrar dene." | GEÇTİ |

## Tekrar kontrolü (kara lahana hatası)
- 33 vakada bir tarifin en fazla 4 vakada önerilmesine izin verildi. En sık önerilenler: Izgara Balık (2), Domates Çorbası (1), Domatesli Ekmek Çorbası (Pappa al Pomodoro) (1), Domatesli Bulgur Çorbası (1), Fırında Köfte Somun (Meatloaf) (1).
- Sınırı aşan tarif: yok.
- Karalahana Çorbası (t546) yalnızca şu vakalarda önerildi: karalahana (yalnızca karalahana ya da tarifin kendi malzemeleri seçildiğinde beklenir).

## SKT bonusu
- Kırmızı lahananın SKT'si yarına çekildi, domates + soğan seçildi: ilk 24 adayın hepsi domates ya da soğan içeriyor: EVET; adaylar uyuma göre sıralı: EVET.

## Yapay zekâ yolu (sahte model ile; gerçek Gemini çağrılmadı)
| # | Kontrol | Durum |
|---|---|---|
| Y1 | Bağlamdaki tüm kartlar seçilen malzemelerle ilgili (24 kart) | GEÇTİ |
| Y2 | Model bağlam dışı t546 (Karalahana Çorbası) ve uydurma "yok" kimliğini döndürse de elenir | GEÇTİ |
| Y3 | Bağlamdaki geçerli kimlik (t01) kabul edilir ve kaynak "model" | GEÇTİ |
| Y4 | Bağlam 20–30 kart | GEÇTİ |
| Y5 | Uygun aday yokken model çağrılmaz, uygunYok bilgisi döner | GEÇTİ |
| Y6 | Model hatasında (429) algoritmik öneriye düşülür, yorum üretilmez | GEÇTİ |
| Y7 | Bozuk model yanıtında tarif kimliği uydurulmaz | GEÇTİ |
| Y8 | "Sor" sorusundaki malzemeler (karides, sarımsak) aday seçiminde kullanılır | GEÇTİ |

## Bu testlerin ölçmediği
- Gerçek Gemini yanıtlarının kalitesi ve süresi (Faz 3'te gerçek anahtarla ölçülecek).
- Kullanıcının kendi cihazındaki stok (testte varsayılan stok kullanıldı).
