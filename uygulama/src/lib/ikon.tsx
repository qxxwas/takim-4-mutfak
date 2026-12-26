// Ionicons için hydration-güvenli sarmalayıcı.
//
// @expo/vector-icons web'de yazı tipinin yüklü olup olmadığını `document.fonts` ile sorar: sunucu çıktısında (SSR) bu
// false olduğundan boş <Text/> üretilir, tarayıcıda ise +html.tsx ön yüklemesi nedeniyle ilk çizimde true olup glifi
// çizer. Bu uyuşmazlık React hydration hatalarına (#418/#421/#422) yol açıyordu. Burada bağlanana kadar kütüphanenin
// sunucudaki çıktısıyla aynı boş öğe çizilir, hemen sonra gerçek ikon gelir (yazı tipi ön yüklü olduğundan göz kırpmaz).
import type { ComponentProps } from 'react';
import { Text } from 'react-native';
import { Ionicons as GercekIonicons } from '@expo/vector-icons';
import { useBaglandi } from './pencere';

export function Ionicons(props: ComponentProps<typeof GercekIonicons>) {
  const baglandi = useBaglandi();
  if (!baglandi) return <Text />;
  return <GercekIonicons {...props} />;
}
