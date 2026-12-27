/**
 * Pişirme modu adım sahnesi. Fotoğraf uydurulmaz: sahne, adım metninden TESPİT EDİLEN hazırlama tekniğinin (doğrama, kaynatma,
 * kızartma, fırın, karıştırma, dinlendirme, servis) vektör çizimidir ve o adımın metninde adı geçen, tarifin KENDİ malzemelerini
 * gösterir. Fırın adımında derece, yalnızca adım metninde yazıyorsa görünür. Hiçbir tarifte aynı genel yemek görseli kullanılmaz.
 */
import { memo } from 'react';
import { Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { MalzemeGlif } from '../../gorsel/sahneler';
import { Tabak, type TabakTuru } from '../../gorsel/parcalar';
import { useDongu } from '../../lib/hareket';
import { KATEGORI_BY_ID } from '../../lib/uygulama';
import { YAZI } from '../../lib/tema';
import type { Teknik } from '../../lib/sinema';

const AHSAP = '#B07A45';
const AHSAP_K = '#7C4F27';
const METAL = '#B9B3A8';
const METAL_K = '#6F6A62';
const KIL = '#C96A3F';
const KIL_K = '#8E4122';

export const AdimSahnesi = memo(function AdimSahnesi({ teknik, malzemeIdleri, derece, boyut, tur }: { teknik: Teknik; malzemeIdleri: string[]; derece: string | null; boyut: number; tur: TabakTuru }) {
  const o = boyut / 200;
  const yuk = 160 * o;
  const t1 = useDongu(1300);
  const t2 = useDongu(2200, 350);
  const t3 = useDongu(3000, 900);
  const g = 34 * o;

  const bicak = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(t1.value, [0, 0.5, 1], [-14, 8, -14]) * o }, { rotate: `${interpolate(t1.value, [0, 0.5, 1], [-24, 4, -24])}deg` }],
  }));
  const kabarcik = (t: typeof t1, x: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.2, 0.8, 1], [0, 0.9, 0.7, 0]), transform: [{ translateX: x * o + Math.sin(t.value * 6.28) * 3 * o }, { translateY: interpolate(t.value, [0, 1], [0, -34]) * o }, { scale: interpolate(t.value, [0, 1], [0.5, 1.2]) }] }));
  const b1 = kabarcik(t1, 70);
  const b2 = kabarcik(t2, 100);
  const b3 = kabarcik(t3, 128);
  const kivilcim = (t: typeof t1, x: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.15, 0.6, 1], [0, 1, 0.5, 0]), transform: [{ translateX: x * o + interpolate(t.value, [0, 1], [0, (x % 2 ? 1 : -1) * 10]) * o }, { translateY: interpolate(t.value, [0, 0.4, 1], [0, -22, 4]) * o }] }));
  const k1 = kivilcim(t1, 78);
  const k2 = kivilcim(t2, 101);
  const k3 = kivilcim(t3, 125);
  const kasik = useAnimatedStyle(() => ({ transform: [{ translateX: Math.cos(t2.value * 6.283) * 20 * o }, { translateY: Math.sin(t2.value * 6.283) * 6 * o }, { rotate: `${Math.cos(t2.value * 6.283) * 14}deg` }] }));
  const ibre = useAnimatedStyle(() => ({ transform: [{ rotate: `${t3.value * 360}deg` }] }));
  const isik = useAnimatedStyle(() => ({ opacity: interpolate(t2.value, [0, 0.5, 1], [0.55, 1, 0.55]) }));
  const yuzer = (t: typeof t1, faz: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useAnimatedStyle(() => ({ transform: [{ translateY: Math.sin((t.value + faz) * 6.283) * 3.5 * o }] }));
  const y1 = yuzer(t2, 0);
  const y2 = yuzer(t3, 0.3);
  const y3 = yuzer(t2, 0.6);
  const y4 = yuzer(t3, 0.9);
  const yuzenler = [y1, y2, y3, y4];
  const yer: [number, number][] = [[44, 8], [78, -2], [112, 4], [146, 10]];

  const mutlak = { position: 'absolute' as const, left: 0, top: 0 };
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: boyut, height: yuk }}>
      {/* Bu adımda kullanılan malzemeler (adım metninde adı geçenler): kabın üstünde hafifçe süzülür */}
      {malzemeIdleri.slice(0, 4).map((id, i) => (
        <Animated.View key={id} style={[{ position: 'absolute', left: yer[i][0] * o, top: yer[i][1] * o, width: g, height: g }, yuzenler[i]]}>
          <MalzemeGlif id={id} kategori={KATEGORI_BY_ID[id]} boyut={g} />
        </Animated.View>
      ))}

      {teknik === 'dograma' ? (
        <>
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Rect x="26" y="96" width="148" height="46" rx="10" fill={AHSAP_K} />
            <Rect x="26" y="90" width="148" height="46" rx="10" fill={AHSAP} />
            <Path d="M40 106 H160 M40 118 H150" stroke={AHSAP_K} strokeWidth={1.4} opacity={0.45} strokeLinecap="round" />
            <Circle cx="160" cy="100" r="3.4" fill={AHSAP_K} />
          </Svg>
          <Animated.View style={[{ position: 'absolute', left: 84 * o, top: 44 * o, width: 70 * o, height: 56 * o }, bicak]}>
            <Svg width={70 * o} height={56 * o} viewBox="0 0 70 56">
              <Path d="M6 6 H52 C60 6 64 12 62 18 L8 46 Z" fill={METAL} stroke={METAL_K} strokeWidth={1.2} />
              <Rect x="-4" y="2" width="14" height="10" rx="4" fill={AHSAP_K} />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {teknik === 'kaynatma' ? (
        <>
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Defs>
              <LinearGradient id="tn" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={METAL_K} />
                <Stop offset="0.5" stopColor={METAL} />
                <Stop offset="1" stopColor={METAL_K} />
              </LinearGradient>
            </Defs>
            <Ellipse cx="100" cy="146" rx="62" ry="7" fill="#000" opacity={0.22} />
            <Path d="M46 84 H154 V126 C154 138 146 144 134 144 H66 C54 144 46 138 46 126 Z" fill="url(#tn)" />
            <Ellipse cx="100" cy="84" rx="54" ry="10" fill={METAL_K} />
            <Ellipse cx="100" cy="85" rx="48" ry="7" fill="#E3A94B" opacity={0.85} />
            <Rect x="34" y="94" width="14" height="6" rx="3" fill={METAL_K} />
            <Rect x="152" y="94" width="14" height="6" rx="3" fill={METAL_K} />
          </Svg>
          {[b1, b2, b3].map((st, i) => (
            <Animated.View key={i} style={[{ position: 'absolute', left: 0, top: 80 * o, width: 10 * o, height: 10 * o, borderRadius: 10 * o, backgroundColor: 'rgba(255,255,255,0.8)' }, st]} />
          ))}
        </>
      ) : null}

      {teknik === 'kizartma' ? (
        <>
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Ellipse cx="96" cy="140" rx="66" ry="7" fill="#000" opacity={0.22} />
            <Path d="M30 96 H160 L150 130 C148 138 140 142 130 142 H62 C52 142 44 138 42 130 Z" fill="#3A3633" />
            <Ellipse cx="96" cy="96" rx="66" ry="12" fill="#25221F" />
            <Ellipse cx="96" cy="97" rx="58" ry="8" fill="#C27A2B" opacity={0.55} />
            <Rect x="158" y="98" width="38" height="9" rx="4.5" fill={KIL_K} />
          </Svg>
          {[k1, k2, k3].map((st, i) => (
            <Animated.View key={i} style={[{ position: 'absolute', left: 0, top: 84 * o, width: 5 * o, height: 5 * o, borderRadius: 5 * o, backgroundColor: '#FFC46B' }, st]} />
          ))}
        </>
      ) : null}

      {teknik === 'firin' ? (
        <>
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Rect x="30" y="52" width="140" height="94" rx="12" fill="#3B3733" />
            <Rect x="30" y="52" width="140" height="20" rx="10" fill="#2A2724" />
            <Circle cx="52" cy="62" r="4.5" fill={METAL} />
            <Circle cx="72" cy="62" r="4.5" fill={METAL} />
            <Rect x="46" y="80" width="108" height="56" rx="8" fill="#14110F" />
          </Svg>
          <Animated.View style={[{ position: 'absolute', left: 52 * o, top: 86 * o, width: 96 * o, height: 44 * o }, isik]}>
            <Svg width={96 * o} height={44 * o} viewBox="0 0 96 44">
              <Defs>
                <RadialGradient id="fr" cx="50%" cy="70%" r="70%">
                  <Stop offset="0" stopColor="#FFB04A" stopOpacity={0.95} />
                  <Stop offset="1" stopColor="#E8621A" stopOpacity={0.2} />
                </RadialGradient>
              </Defs>
              <Rect x="0" y="0" width="96" height="44" rx="6" fill="url(#fr)" />
              <Path d="M6 36 H90" stroke="#5B3A1B" strokeWidth={3} strokeLinecap="round" />
            </Svg>
          </Animated.View>
          {derece ? (
            <View style={{ position: 'absolute', right: 6 * o, top: 2 * o, backgroundColor: '#E8621A', borderRadius: 12 * o, paddingHorizontal: 9 * o, paddingVertical: 3 * o }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: Math.max(12, 14 * o), fontFamily: YAZI.govde }}>{derece}</Text>
            </View>
          ) : null}
        </>
      ) : null}

      {teknik === 'karistirma' ? (
        <>
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Ellipse cx="100" cy="148" rx="60" ry="6" fill="#000" opacity={0.2} />
            <Path d="M34 90 H166 C166 128 140 146 100 146 C60 146 34 128 34 90 Z" fill={KIL} />
            <Path d="M34 90 H166 C166 98 164 104 160 110 C140 100 60 100 40 110 C36 104 34 98 34 90 Z" fill={KIL_K} opacity={0.5} />
            <Ellipse cx="100" cy="90" rx="66" ry="12" fill="#F6E7CB" />
            <Ellipse cx="100" cy="91" rx="56" ry="8" fill="#E6C98E" />
          </Svg>
          <Animated.View style={[{ position: 'absolute', left: 74 * o, top: 40 * o, width: 70 * o, height: 56 * o }, kasik]}>
            <Svg width={70 * o} height={56 * o} viewBox="0 0 70 56">
              <Path d="M10 2 L34 40" stroke={AHSAP_K} strokeWidth={5} strokeLinecap="round" />
              <Ellipse cx="38" cy="46" rx="12" ry="7" fill={AHSAP} stroke={AHSAP_K} strokeWidth={1.4} />
            </Svg>
          </Animated.View>
          <Animated.View style={[{ position: 'absolute', left: 74 * o, top: 79 * o, width: 52 * o, height: 24 * o, alignItems: 'center', justifyContent: 'center' }, ibre]}>
            <Svg width={52 * o} height={24 * o} viewBox="0 0 52 24">
              <Path d="M6 12 C6 4 46 4 46 12 C46 20 14 20 14 12" stroke="#B88A3C" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {teknik === 'dinlendirme' ? (
        <>
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Ellipse cx="100" cy="146" rx="62" ry="6" fill="#000" opacity={0.2} />
            <Path d="M40 116 H160 C160 140 134 146 100 146 C66 146 40 140 40 116 Z" fill={KIL} />
            <Path d="M46 116 C46 70 154 70 154 116 Z" fill="#E9E2D3" opacity={0.92} />
            <Circle cx="100" cy="66" r="6" fill={METAL} />
          </Svg>
          <Animated.View style={[{ position: 'absolute', left: 84 * o, top: 92 * o, width: 32 * o, height: 32 * o }, ibre]}>
            <Svg width={32 * o} height={32 * o} viewBox="0 0 32 32">
              <Circle cx="16" cy="16" r="14" fill="none" stroke="#7C6E58" strokeWidth={1.6} />
              <Path d="M16 16 V6" stroke="#7C6E58" strokeWidth={2} strokeLinecap="round" />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {teknik === 'servis' || teknik === 'genel' ? (
        teknik === 'servis' ? (
          <View style={{ position: 'absolute', left: (boyut - 132 * o) / 2, top: 34 * o }}>
            <Tabak boyut={132 * o} tur={tur} koyu />
          </View>
        ) : (
          <Svg width={boyut} height={yuk} viewBox="0 0 200 160" style={mutlak}>
            <Ellipse cx="100" cy="148" rx="60" ry="6" fill="#000" opacity={0.2} />
            <Path d="M34 90 H166 C166 128 140 146 100 146 C60 146 34 128 34 90 Z" fill={KIL} />
            <Ellipse cx="100" cy="90" rx="66" ry="12" fill="#F6E7CB" />
          </Svg>
        )
      ) : null}
    </View>
  );
});
