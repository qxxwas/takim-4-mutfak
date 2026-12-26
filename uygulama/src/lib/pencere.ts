// Pencere ölçüleri için hydration-güvenli kanca. react-native'in useWindowDimensions'ı ile aynı arayüzü sunar.
//
// Sorun: web'de statik çıktı (SSR) sunucuda üretilirken pencere ölçüsü yoktur (0x0). Tarayıcı ilk çizimde gerçek
// ölçüyü okuyunca ekran genişliğine bağlı düzenler sunucu çıktısından farklı olur ve React hydration hatası verir
// (#418/#421/#422), bazı sayfalar ise negatif ölçülerle çizilir. Çözüm: ilk çizimde sunucu ile BİREBİR aynı değeri
// (0x0) döndürmek, bağlandıktan hemen sonra gerçek ölçüye geçmek. Yerel (Android/iOS) uygulamada SSR yoktur, gerçek ölçü
// doğrudan döner.
import { startTransition, useEffect, useState } from 'react';
import { Platform, useWindowDimensions as rnPencere, type ScaledSize } from 'react-native';

const SUNUCU: ScaledSize = { width: 0, height: 0, scale: 1, fontScale: 1 };

export function useWindowDimensions(): ScaledSize {
  const gercek = rnPencere();
  const [hazir, setHazir] = useState(Platform.OS !== 'web');
  // Geçiş (transition) olarak uygulanır: üst bileşenin hidrasyon sürerken yeniden çizilmesi Suspense sınırında #421 üretmesin.
  useEffect(() => {
    startTransition(() => setHazir(true));
  }, []);
  return hazir ? gercek : SUNUCU;
}

/** Bağlanma tamamlandı mı (web'de ilk çizimden sonra true). İstemciye özgü içerik için. */
export function useBaglandi(): boolean {
  const [hazir, setHazir] = useState(Platform.OS !== 'web');
  // Geçiş (transition) olarak uygulanır: üst bileşenin hidrasyon sürerken yeniden çizilmesi Suspense sınırında #421 üretmesin.
  useEffect(() => {
    startTransition(() => setHazir(true));
  }, []);
  return hazir;
}
