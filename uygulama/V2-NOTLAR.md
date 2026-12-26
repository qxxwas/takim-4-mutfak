# Mutfakta Ne Var? — V2.0 Premium (branch: `v2-premium`)

V1.0 (üniversiteye teslim edilen sürüm) `main` dalında olduğu gibi durur. V2 çalışmaları yalnızca `v2-premium` dalındadır
ve `gemini-gelistirme` dalının son hâlinden (paralel pişirme, zaman makinesi, AI şefleri) türetilmiştir.

## Faz 1 — Analiz, yedek, dal
- Yedek: `mutfakta ne var/_yedek-v2/v2-oncesi-takim-4-mutfak-2026-12-26.tgz` (node_modules/dist hariç tüm proje + .git).
- Altyapı korunur: Expo SDK 52, React Native 0.76, expo-router 4, Reanimated 3, react-native-svg. **Yeni bağımlılık eklenmedi.**
- Veri korunur: 1000 tarif, 310 malzeme, 78 Migros eşleşmesi, stok/maliyet/alışveriş/öneri/Gemini akışları değişmedi.
- `src/lib/dunyalar.ts`: altı yemek dünyası. Tarifler arşivden **filtreyle** seçilir, sayılar her açılışta hesaplanır:

| Dünya | Filtre | Tarif | Vitrin tarifi |
|---|---|---|---|
| İtalyan | mutfakGrubu = İtalyan, tatlı hariç | 102 | Spagetti Bolonez |
| Türk | mutfakGrubu = Türk, tatlı hariç | 311 | Mantı |
| Fast food | mutfakGrubu = Amerikan ve ana yemek/atıştırmalık/hamur işi/kahvaltı/makarna | 49 | Ev Yapımı Hamburger |
| Akdeniz | mutfakGrubu = Akdeniz, tatlı hariç | 95 | Tavuklu Paella |
| Asya | mutfakGrubu = Asya, tatlı hariç | 127 | Kung Pao Tavuk |
| Tatlılar | kategori = Tatlı | 111 | Çikolatalı Brownie |

- `tests/v2.test.js`: dünyaların gerçek arşivden beslendiğini, vitrin tarifinin ve süzülen malzemelerin gerçek olduğunu,
  sayıların elle değil arşivden geldiğini ve tüm renk çiftlerinin WCAG AA kontrastını sağladığını doğrular.

## Faz 2 — Tasarım sistemi ve sinematik ana ekran
- `src/bilesenler/ana/Vitrin.tsx`: tam ekran hissi veren vitrin. Dünya değişince zemin + sahne ışığı değişir, tabak dönerek
  yer değiştirir, vitrin tarifinin **gerçek malzemeleri** bağımsız derinliklerde süzülür, başlık ve metinler satır satır akar.
  Fare paralaksı (web), parmakla kaydırma (dokunmatik), klavye ←/→, otomatik geçiş (8 sn; imleç sahnedeyken, sahne ekrandan
  çıkınca ve hareketi azalt açıkken durur; durdur/başlat düğmesi var). "Tarifi incele" gerçek tarife, "N tarifin tümü"
  `Tarifler` ekranına `?dunya=` filtresiyle gider.
- `src/gorsel/vitrinTabaklari.tsx`: Mantı, Hamburger, Tavuklu Paella, Kung Pao Tavuk ve Brownie için kuşbakışı özgün vektör
  tabaklar (yalnızca tarifte geçen malzemeler çizilir). İtalyan dünyası mevcut makarna tabağını kullanır.
- Her dünyanın açık ve koyu tema paleti vardır; büyük başlıklar için Fraunces (Google Fonts, yüklenemezse serif'e düşer).
- Gerçek fotoğraf: `src/gorsel/kayit.ts` → `TARIF_FOTOGRAFLARI`'na vitrin tarifinin fotoğrafı eklenirse vitrinde çizimin
  yerine geçer. Higgsfield MCP bu oturumda erişilebilir değildi; fotoğraf üretilmedi, sahte görsel kullanılmadı.
- Düzeltmeler: statik (sunucu) çizimde genişlik 0 geldiği için kiler karoları ve kase negatif SVG ölçüsü üretiyordu
  (konsol hatası); alt sınır eklendi.
