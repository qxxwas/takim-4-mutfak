/**
 * Tezgâh sahnesi (FAZ 3): mermer/koyu taş tezgâh zemini, pencereden süzülen ışık ve pişirme anının sinematik katmanı.
 * Zemin dokuları programla üretilmiş (assets/v2/tezgah); hiçbir fotoğraf veya veri uydurulmaz.
 * Yalnızca transform/opacity canlandırılır; hareketi azalt tercihinde her şey duruk kalır.
 */
import { efektButcesi, usePerf } from '../../lib/performans';
import { memo, useMemo } from 'react';
import { Image, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useDongu, useHareketAzalt } from '../../lib/hareket';
import { Buhar } from '../../gorsel/sahneler';

const TEZGAH_ACIK = require('../../../assets/v2/tezgah/tezgah-acik.webp');
const TEZGAH_KOYU = require('../../../assets/v2/tezgah/tezgah-koyu.webp');

/** Panelin arkasını dolduran tezgâh: taş doku + yumuşak yan ışık + kenar karartması. */
export const TezgahZemin = memo(function TezgahZemin({ koyu, pisiyor }: { koyu: boolean; pisiyor: boolean }) {
  const azalt = useHareketAzalt();
  const t = useDongu(26_000);
  // Pencere ışığı: yatayda çok yavaş kayan iki açık şerit (yalnızca transform + opacity)
  const s1 = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.5, 1], [0.1, 0.2, 0.1]), transform: [{ translateX: interpolate(t.value, [0, 1], [-30, 30]) }, { rotate: '16deg' }] }));
  const s2 = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.5, 1], [0.07, 0.14, 0.07]), transform: [{ translateX: interpolate(t.value, [0, 1], [24, -24]) }, { rotate: '16deg' }] }));
  const ISIK = koyu ? '#FFE2B0' : '#FFFFFF';
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
      <Image source={koyu ? TEZGAH_KOYU : TEZGAH_ACIK} resizeMode="cover" style={{ width: '100%', height: '100%', opacity: koyu ? 0.95 : 0.9 }} accessibilityIgnoresInvertColors />
      <Animated.View style={[{ position: 'absolute', left: '8%', top: '-30%', width: '16%', height: '170%', backgroundColor: ISIK }, azalt ? { opacity: 0.12, transform: [{ rotate: '16deg' }] } : s1]} />
      <Animated.View style={[{ position: 'absolute', left: '34%', top: '-30%', width: '9%', height: '170%', backgroundColor: ISIK }, azalt ? { opacity: 0.08, transform: [{ rotate: '16deg' }] } : s2]} />
      {/* Kenarlara doğru hafif karartma: göz kaseye toplanır */}
      <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="vin" cx="50%" cy="46%" rx="70%" ry="64%">
            <Stop offset="0.55" stopColor="#000000" stopOpacity="0" />
            <Stop offset="1" stopColor={koyu ? '#000000' : '#3A2410'} stopOpacity={koyu ? 0.5 : 0.2} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#vin)" />
      </Svg>
      {/* Pişerken tezgâh loşlaşır */}
      {pisiyor ? <Animated.View entering={FadeIn.duration(500)} exiting={FadeOut.duration(500)} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: '#120A04', opacity: koyu ? 0.38 : 0.32 }} /> : null}
    </View>
  );
});

const KOR_SAYISI = 12;

function Kor({ i, boyut }: { i: number; boyut: number }) {
  const t = useDongu(2600 + (i % 5) * 480, (i * 337) % 2400);
  const x = 22 + ((i * 53) % 56); // % cinsinden
  const dx = ((i % 2 ? 1 : -1) * (6 + (i % 4) * 5)) * (boyut / 300);
  const r = 2.2 + (i % 3) * 1.1;
  const st = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.15, 0.7, 1], [0, 0.95, 0.4, 0]),
    transform: [{ translateY: interpolate(t.value, [0, 1], [0, -boyut * 0.7]) }, { translateX: interpolate(t.value, [0, 0.5, 1], [0, dx, -dx * 0.4]) }, { scale: interpolate(t.value, [0, 1], [1, 0.4]) }],
  }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: `${x}%`, top: '58%', width: r * 2, height: r * 2, borderRadius: r, backgroundColor: i % 3 ? '#FFB347' : '#FF7A3C' }, st]} />;
}

/**
 * Sinematik pişirme katmanı (kasenin üstüne biner): sıcak ışık nabzı, yükselen buhar sütunları, kıvılcımlar.
 * Süre göstergesi veya yüzde uydurmaz; ilerleme metni üst bileşendeki gerçek geçen süredir.
 */
export const PisirmeKatmani = memo(function PisirmeKatmani({ boyut }: { boyut: number }) {
  const azalt = useHareketAzalt();
  const t = useDongu(2200);
  const isik = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.5, 1], [0.45, 0.85, 0.45]), transform: [{ scale: interpolate(t.value, [0, 0.5, 1], [0.94, 1.06, 0.94]) }] }));
  const perf = usePerf();
  const butce = efektButcesi(perf);
  const kors = useMemo(() => Array.from({ length: Math.min(KOR_SAYISI, butce.kivilcim) }, (_, i) => i), [butce.kivilcim]);
  return (
    <Animated.View pointerEvents="none" entering={FadeIn.duration(420)} exiting={FadeOut.duration(320)} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center', overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', top: 40 + boyut * 0.5 - boyut * 0.8, width: boyut * 1.6, height: boyut * 1.6 }, azalt ? { opacity: 0.55 } : isik]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="isik" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFD08A" stopOpacity="0.85" />
              <Stop offset="0.5" stopColor="#FF9A3D" stopOpacity="0.28" />
              <Stop offset="1" stopColor="#FF9A3D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill="url(#isik)" />
        </Svg>
      </Animated.View>
      {!azalt && perf !== 'dusuk' ? (
        <View style={{ position: 'absolute', top: 40, width: boyut, height: boyut }}>
          {[28, 46, 64].slice(0, perf === 'orta' ? 2 : 3).map((x, i) => (
            <Buhar key={x} x={x} y={42 - i * 3} boyut={boyut * 0.34} renk="#F6EEDD" gecikme={i * 520} sure={2600 + i * 300} />
          ))}
          {kors.map((i) => (
            <Kor key={i} i={i} boyut={boyut} />
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
});
