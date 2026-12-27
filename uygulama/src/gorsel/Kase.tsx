// Tarif stüdyosunun katmanlı mutfak kasesi.
// Katmanlar (arkadan öne): aura → gölge → kasenin iç yüzü ve arka kenarı → malzemeler → kasenin dış gövdesi ve ön kenarı → buhar.
// Malzemeler ön gövdenin ARKASINDA çizildiği için kasenin içinde birikmiş gibi görünür.
// Aşamalar gerçek işlem durumunu izler: 'karistiriliyor' istek sürdükçe döner (süre/yüzde uydurulmaz),
// 'tabak' yanıt geldikten sonra oynar ve bitince onTabakHazir çağrılır.
import { memo, useEffect, useMemo, useRef, type RefObject } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { useHareketAzalt, YAY } from '../lib/hareket';
import { darbeItme } from '../lib/sinema';
import { MalzemeGlif, Buhar } from './sahneler';
import { Tabak, type TabakTuru } from './parcalar';

export type KaseAsamasi = 'bekliyor' | 'karistiriliyor' | 'tabak' | 'hata';

// viewBox 200×190 — ağız elipsi merkez (100,78), yarıçap 90×26
const VB_W = 200;
const VB_H = 190;
const AGIZ = { cx: 100, cy: 78, rx: 90, ry: 26 };
/** Yığın yuvaları: alttan üste katmanlar; her katmanda ortadan kenarlara doğru dolar. */
const YUVALAR: { x: number; y: number }[] = [
  ...[100, 73, 127, 46, 154].map((x) => ({ x, y: 85 })),
  ...[86, 114, 58, 142].map((x) => ({ x, y: 71 })),
  ...[100, 72, 128].map((x) => ({ x, y: 58 })),
  ...[86, 114].map((x) => ({ x, y: 46 })),
  { x: 100, y: 36 },
];
export const KASE_KAPASITE = YUVALAR.length;
const GLIF = 42; // viewBox birimi

function karma(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export interface KaseRenk {
  govde: string;
  govdeKoyu: string;
  ic: string;
  icKoyu: string;
  serit: string;
  aura: string;
  buhar: string;
}

function KaseIc({
  boyut,
  malzemeler,
  asama,
  tabakTuru,
  renk,
  koyu,
  hedefRef,
  onTabakHazir,
  yeniGelenler,
}: {
  boyut: number;
  malzemeler: string[];
  asama: KaseAsamasi;
  tabakTuru: TabakTuru;
  renk: KaseRenk;
  koyu: boolean;
  /** Uçuş hedefi olarak kasenin ağzı */
  hedefRef?: RefObject<View>;
  onTabakHazir?: () => void;
  /** Uçarak gelen malzemeler (iniş, uçuşun bitişine göre gecikir) */
  yeniGelenler?: Set<string>;
}) {
  const azalt = useHareketAzalt();
  const olcek = boyut / VB_W;
  const yukseklik = VB_H * olcek;
  const g = GLIF * olcek;

  // Paylaşılan zaman çizelgeleri
  const karis = useSharedValue(0); // 0→1 sonsuz döngü (karıştırma açısı)
  const mod = useSharedValue(0); // 0: yığın, 1: karıştırma yörüngesi
  const birles = useSharedValue(0); // 0→1: merkeze toplanma
  const donus = useSharedValue(0); // 0→1: kase çekilir, tabak gelir
  const salla = useSharedValue(0);
  const nefes = useSharedValue(0);
  // Çarpışma: bir parça yere değince çevresindeki parçalar kısa süre itilir. En son 4 darbe izlenir (yuvarlak sırayla).
  const d0 = useSharedValue(0), d1 = useSharedValue(0), d2 = useSharedValue(0), d3 = useSharedValue(0);
  const x0s = useSharedValue(0), x1s = useSharedValue(0), x2s = useSharedValue(0), x3s = useSharedValue(0);
  const y0s = useSharedValue(0), y1s = useSharedValue(0), y2s = useSharedValue(0), y3s = useSharedValue(0);
  const s0 = useSharedValue(-1), s1 = useSharedValue(-1), s2 = useSharedValue(-1), s3 = useSharedValue(-1);
  const darbe = useMemo(() => ({ p: [d0, d1, d2, d3], x: [x0s, x1s, x2s, x3s], y: [y0s, y1s, y2s, y3s], sahip: [s0, s1, s2, s3] }), []);
  const darbeSayac = useRef(0);
  const oncekiListe = useRef<string[]>([]);

  useEffect(() => {
    if (azalt) {
      mod.value = 0;
      birles.value = asama === 'tabak' ? 1 : 0;
      donus.value = asama === 'tabak' ? 1 : 0;
      if (asama === 'tabak') onTabakHazir?.();
      return;
    }
    if (asama === 'karistiriliyor') {
      birles.value = 0;
      donus.value = withTiming(0, { duration: 250 });
      mod.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
      karis.value = 0;
      karis.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1, false);
      nefes.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true);
    } else if (asama === 'tabak') {
      // Yanıt geldi: yörüngeden merkeze toplan → parlama → tabak.
      nefes.value = withTiming(0, { duration: 300 });
      birles.value = withTiming(1, { duration: 520, easing: Easing.in(Easing.cubic) });
      donus.value = withDelay(
        380,
        withTiming(1, { duration: 760, easing: Easing.out(Easing.cubic) }, (son) => {
          if (son && onTabakHazir) runOnJS(onTabakHazir)();
        })
      );
    } else {
      // bekliyor / hata: malzemeler yığına geri döner
      nefes.value = withTiming(0, { duration: 250 });
      mod.value = withSpring(0, YAY);
      birles.value = withTiming(0, { duration: 300 });
      donus.value = withTiming(0, { duration: 380 });
      if (asama === 'hata') salla.value = withSequence(withTiming(1, { duration: 70 }), withTiming(-1, { duration: 90 }), withTiming(0.6, { duration: 80 }), withTiming(0, { duration: 90 }));
    }
  }, [asama, azalt]);

  useEffect(() => {
    const gorunenIdler = malzemeler.slice(0, KASE_KAPASITE);
    const yeniler = gorunenIdler.map((m, sira) => ({ m, sira })).filter((x) => !oncekiListe.current.includes(x.m));
    oncekiListe.current = gorunenIdler;
    if (azalt || !oncekiListe.current.length) return;
    for (const { m, sira } of yeniler) {
      const k = darbeSayac.current++ % 4;
      const gecikme = yeniGelenler?.has(m) ? 560 : 40;
      darbe.x[k].value = YUVALAR[sira].x * olcek;
      darbe.y[k].value = YUVALAR[sira].y * olcek;
      darbe.sahip[k].value = sira;
      darbe.p[k].value = 0;
      darbe.p[k].value = withDelay(gecikme + 430, withTiming(1, { duration: 560, easing: Easing.out(Easing.quad) }));
    }
  }, [malzemeler, azalt]);

  const kaseSt = useAnimatedStyle(() => ({
    opacity: interpolate(donus.value, [0, 0.5], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateX: salla.value * 8 },
      { translateY: interpolate(donus.value, [0, 1], [0, boyut * 0.08]) },
      { scale: interpolate(donus.value, [0, 1], [1, 0.82]) },
    ],
  }));
  const auraSt = useAnimatedStyle(() => ({
    opacity: 0.55 + nefes.value * 0.35 - donus.value * 0.2,
    transform: [{ scale: 1 + nefes.value * 0.08 + mod.value * 0.04 }],
  }));
  const isimaSt = useAnimatedStyle(() => ({
    opacity: interpolate(donus.value, [0, 0.25, 0.7], [0, 0.9, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(donus.value, [0, 0.4, 0.8], [0.2, 1.05, 1.5], Extrapolation.CLAMP) }],
  }));
  const tabakSt = useAnimatedStyle(() => ({
    opacity: interpolate(donus.value, [0.3, 0.6], [0, 1], Extrapolation.CLAMP),
    transform: [
      { scale: interpolate(donus.value, [0.3, 0.85, 1], [0.55, 1.04, 1], Extrapolation.CLAMP) },
      { rotate: `${interpolate(donus.value, [0.3, 1], [-38, 0], Extrapolation.CLAMP)}deg` },
    ],
  }));
  const buharSt = useAnimatedStyle(() => ({ opacity: interpolate(donus.value, [0.75, 1], [0, 1], Extrapolation.CLAMP) }));

  const gorunen = malzemeler.slice(0, KASE_KAPASITE);
  const fazla = malzemeler.length - gorunen.length;
  const tabakBoy = boyut * 0.86;
  const id = koyu ? 'k' : 'a'; // gradyan kimlikleri tema başına ayrı (web'de aynı sayfada çakışmasın)

  return (
    <View style={{ width: boyut, height: yukseklik }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
      {/* Aura */}
      <Animated.View style={[{ position: 'absolute', left: boyut * 0.05, top: yukseklik * 0.04, width: boyut * 0.9, height: boyut * 0.9, borderRadius: boyut, backgroundColor: renk.aura }, auraSt]} />

      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: boyut, height: yukseklik }, kaseSt]}>
        {/* Arka katman: gölge, ayak, iç yüz, arka kenar */}
        <KaseArka boyut={boyut} yukseklik={yukseklik} renk={renk} koyu={koyu} id={id} />

        {/* Malzemeler (yığın / karıştırma / birleşme) */}
        {gorunen.map((m, i) => (
          <KaseParca
            key={m}
            id={m}
            sira={i}
            olcek={olcek}
            g={g}
            karis={karis}
            mod={mod}
            birles={birles}
            gecikme={azalt ? 0 : yeniGelenler?.has(m) ? 560 : 40}
            azalt={azalt}
            toplam={gorunen.length}
            darbe={darbe}
          />
        ))}

        {/* Ön katman: dış gövde, şerit, ön kenar */}
        <KaseOn boyut={boyut} yukseklik={yukseklik} renk={renk} koyu={koyu} id={id} />
      </Animated.View>

      {/* Uçuş hedefi: kasenin ağzı */}
      <View
        ref={hedefRef}
        collapsable={false}
        style={{ position: 'absolute', left: (AGIZ.cx - 40) * olcek, top: (AGIZ.cy - 22) * olcek, width: 80 * olcek, height: 30 * olcek }}
      />

      {fazla > 0 ? (
        <View style={{ position: 'absolute', right: boyut * 0.06, top: yukseklik * 0.08, backgroundColor: renk.govdeKoyu, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 }}>
          <Animated.Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>+{fazla}</Animated.Text>
        </View>
      ) : null}

      {/* Birleşme parlaması ve tabak */}
      <Animated.View style={[{ position: 'absolute', left: boyut * 0.3, top: yukseklik * 0.18, width: boyut * 0.4, height: boyut * 0.4, borderRadius: boyut, backgroundColor: '#F7B733' }, isimaSt]} />
      <Animated.View style={[{ position: 'absolute', left: (boyut - tabakBoy) / 2, top: (yukseklik - tabakBoy) / 2 }, tabakSt]}>
        <Tabak boyut={tabakBoy} tur={tabakTuru} koyu={koyu} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: boyut, height: yukseklik }, buharSt]}>
        {asama === 'tabak' && !azalt ? (
          <>
            <Buhar x={44} y={4} boyut={boyut * 0.08} renk={renk.buhar} gecikme={0} sure={2400} />
            <Buhar x={57} y={1} boyut={boyut * 0.09} renk={renk.buhar} gecikme={800} sure={2400} />
          </>
        ) : null}
      </Animated.View>
    </View>
  );
}
/** Kase yalnızca malzeme listesi, aşama ya da boyut değişince yeniden çizilir. */
export const Kase = memo(KaseIc);

type KatmanP = { boyut: number; yukseklik: number; renk: KaseRenk; koyu: boolean; id: string };
/** Kasenin statik arka katmanı. Malzeme eklenip çıkarılırken yeniden çizilmez. */
const KaseArka = memo(function KaseArka({ boyut, yukseklik, renk, koyu, id }: KatmanP) {
  return (
    <Svg width={boyut} height={yukseklik} viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ position: 'absolute' }}>
      <Defs>
        <RadialGradient id={`kase-ic-${id}`} cx="50%" cy="20%" r="80%">
          <Stop offset="0" stopColor={renk.ic} />
          <Stop offset="1" stopColor={renk.icKoyu} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="100" cy="181" rx="72" ry="7" fill="#000000" opacity={koyu ? 0.35 : 0.12} />
      <Ellipse cx={AGIZ.cx} cy={AGIZ.cy} rx={AGIZ.rx} ry={AGIZ.ry} fill={`url(#kase-ic-${id})`} />
      {/* İç duvarın gölgeli arka yüzü */}
      <Path d="M14 78 C22 62 60 54 100 54 C140 54 178 62 186 78 C170 68 138 63 100 63 C62 63 30 68 14 78 Z" fill={renk.icKoyu} opacity={0.55} />
      <Path d={`M${AGIZ.cx - AGIZ.rx} ${AGIZ.cy} A${AGIZ.rx} ${AGIZ.ry} 0 0 1 ${AGIZ.cx + AGIZ.rx} ${AGIZ.cy}`} stroke={renk.govdeKoyu} strokeWidth={3} fill="none" />
    </Svg>
  );
});

/** Kasenin statik ön katmanı (gövde, şerit, benekler, dudak). Malzeme eklenip çıkarılırken yeniden çizilmez. */
const KaseOn = memo(function KaseOn({ boyut, yukseklik, renk, koyu, id }: KatmanP) {
  return (
    <Svg width={boyut} height={yukseklik} viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ position: 'absolute' }}>
      <Defs>
        <LinearGradient id={`kase-dis-${id}`} x1="0" y1="0" x2="1" y2="0.4">
          <Stop offset="0" stopColor={renk.govdeKoyu} />
          <Stop offset="0.35" stopColor={renk.govde} />
          <Stop offset="0.7" stopColor={renk.govde} />
          <Stop offset="1" stopColor={renk.govdeKoyu} />
        </LinearGradient>
        <LinearGradient id={`kase-parlak-${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d="M10 78 A90 26 0 0 0 190 78 C190 128 156 166 100 168 C44 166 10 128 10 78 Z" fill={`url(#kase-dis-${id})`} />
      {/* Ayak */}
      <Path d="M66 160 C70 172 130 172 134 160 L134 166 C130 178 70 178 66 166 Z" fill={renk.govdeKoyu} />
      {/* Dekor şeridi + benekler */}
      <Path d="M20 112 C56 128 144 128 180 112" stroke={renk.serit} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
      <Path d="M26 124 C60 138 140 138 174 124" stroke={renk.serit} strokeWidth={1.4} fill="none" strokeDasharray="1 6" strokeLinecap="round" opacity={0.85} />
      {[[44, 146], [70, 156], [128, 156], [156, 144], [100, 150], [36, 100], [164, 100]].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={1.3} fill={renk.govdeKoyu} opacity={0.7} />
      ))}
      {/* Sırlı parlama */}
      <Path d="M30 96 C34 120 48 140 66 150" stroke={`url(#kase-parlak-${id})`} strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* Ön kenar (dudak) */}
      <Path d={`M${AGIZ.cx - AGIZ.rx} ${AGIZ.cy} A${AGIZ.rx} ${AGIZ.ry} 0 0 0 ${AGIZ.cx + AGIZ.rx} ${AGIZ.cy}`} stroke={renk.ic} strokeWidth={4} fill="none" />
      <Path d={`M${AGIZ.cx - AGIZ.rx + 2} ${AGIZ.cy + 3} A${AGIZ.rx - 2} ${AGIZ.ry} 0 0 0 ${AGIZ.cx + AGIZ.rx - 2} ${AGIZ.cy + 3}`} stroke={renk.govdeKoyu} strokeWidth={1.2} fill="none" opacity={0.6} />
    </Svg>
  );
});

const KaseParca = memo(function KaseParca({
  id,
  sira,
  olcek,
  g,
  karis,
  mod,
  birles,
  gecikme,
  azalt,
  toplam,
  darbe,
}: {
  id: string;
  sira: number;
  olcek: number;
  g: number;
  karis: SharedValue<number>;
  mod: SharedValue<number>;
  birles: SharedValue<number>;
  gecikme: number;
  azalt: boolean;
  toplam: number;
  darbe: { p: SharedValue<number>[]; x: SharedValue<number>[]; y: SharedValue<number>[]; sahip: SharedValue<number>[] };
}) {
  const h = useMemo(() => karma(id), [id]);
  const yuva = YUVALAR[sira];
  const jx = ((h % 7) - 3) * 0.8;
  const jy = (((h >> 3) % 5) - 2) * 0.8;
  const aci0 = ((h >> 5) % 50) - 25;
  // Yığın konumu (px, sol-üst köşe)
  const x0 = (yuva.x + jx) * olcek - g / 2;
  const y0 = (yuva.y + jy) * olcek - g / 2;
  // Karıştırma yörüngesi
  const faz = (sira / Math.max(1, toplam)) * Math.PI * 2;
  const yrx = (44 + (sira % 3) * 12) * olcek;
  const yry = (12 + (sira % 3) * 3) * olcek;
  const mx = AGIZ.cx * olcek - g / 2;
  const my = (AGIZ.cy - 8) * olcek - g / 2;

  // Fiziksel düşüş: yerçekimiyle hızlanan düşüş (ease-in), iniş anında sıkışma (squash) ve iki küçük sekme,
  // kasenin suyuna/yüzeyine değince yayılan halka. Süreler yaklaşık gerçek bir cismin ~0,4 sn düşüşüne göre ayarlıdır.
  const DUSME_MS = 430;
  const dus = useSharedValue(azalt ? 1 : 0);
  const sekme = useSharedValue(0); // 0..1 arası ilerleme; yüksekliği sekme eğrisi belirler
  const sikis = useSharedValue(0);
  const halka = useSharedValue(azalt ? 1 : 0);
  useEffect(() => {
    if (azalt) return;
    dus.value = withDelay(gecikme, withTiming(1, { duration: DUSME_MS, easing: Easing.in(Easing.quad) }));
    const t0 = gecikme + DUSME_MS;
    sekme.value = withDelay(t0, withSequence(withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) }), withTiming(2, { duration: 110, easing: Easing.in(Easing.quad) }), withTiming(3, { duration: 70, easing: Easing.out(Easing.quad) }), withTiming(4, { duration: 65, easing: Easing.in(Easing.quad) })));
    sikis.value = withDelay(t0, withSequence(withTiming(1, { duration: 55 }), withSpring(0, { damping: 6, stiffness: 260 })));
    halka.value = withDelay(t0, withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }));
  }, []);
  // Bir malzeme çıkarıldığında kalanlar yeni yuvalarına kayarak yerleşir.
  const px = useSharedValue(x0);
  const py = useSharedValue(y0);
  useEffect(() => {
    px.value = azalt ? x0 : withSpring(x0, YAY);
    py.value = azalt ? y0 : withSpring(y0, YAY);
  }, [x0, y0, azalt]);

  const st = useAnimatedStyle(() => {
    const a = faz + karis.value * Math.PI * 2;
    const ox = mx + Math.cos(a) * yrx;
    const oy = my + Math.sin(a) * yry;
    let x = px.value + (ox - px.value) * mod.value;
    let y = py.value + (oy - py.value) * mod.value;
    x = x + (mx - x) * birles.value;
    y = y + (my - y) * birles.value;
    const inis = (1 - dus.value) * -g * 3.4;
    // Sekme: 0→1 yükselir, 1→2 düşer, 2→3 küçük yükselir, 3→4 düşer
    const q = sekme.value;
    const sy = q <= 1 ? q : q <= 2 ? 2 - q : q <= 3 ? (q - 2) * 0.32 : (4 - q) * 0.32;
    const zip = -g * 0.24 * sy;
    const dusTur = (h % 2 ? 1 : -1) * (1 - dus.value) * 150;
    // Komşu parçaların yere değişinden gelen itmeler (yalnızca yığın halindeyken)
    let itx = 0;
    let ity = 0;
    for (let q = 0; q < 4; q++) {
      if (darbe.sahip[q].value === sira) continue;
      const it = darbeItme(px.value + g / 2 - darbe.x[q].value, py.value + g / 2 - darbe.y[q].value, darbe.p[q].value, g * 0.3, g * 2.4);
      itx += it.x;
      ity += it.y;
    }
    itx *= 1 - mod.value;
    ity *= 1 - mod.value;
    return {
      opacity: interpolate(dus.value, [0, 0.12], [0, 1], Extrapolation.CLAMP) * (1 - birles.value * 0.9),
      transform: [
        { translateX: x + itx },
        { translateY: y + inis + zip + ity },
        { rotate: `${aci0 + dusTur + mod.value * karis.value * 360 + birles.value * 180}deg` },
        { scaleX: (0.78 + dus.value * 0.22) * (1 - birles.value * 0.7) * (1 + sikis.value * 0.12) },
        { scaleY: (0.78 + dus.value * 0.22) * (1 - birles.value * 0.7) * (1 - sikis.value * 0.16) },
      ],
    };
  });
  const halkaSt = useAnimatedStyle(() => ({
    opacity: interpolate(halka.value, [0, 0.12, 1], [0, 0.55, 0], Extrapolation.CLAMP) * (1 - mod.value),
    transform: [{ translateX: x0 + g / 2 }, { translateY: y0 + g * 0.82 }, { scaleX: 0.3 + halka.value * 1.5 }, { scaleY: 0.3 + halka.value * 1.5 }],
  }));

  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -g * 0.7, top: -g * 0.16, width: g * 1.4, height: g * 0.32, borderRadius: g, borderWidth: Math.max(1, g * 0.035), borderColor: 'rgba(255,255,255,0.8)' }, halkaSt]} />
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: g, height: g }, st]}>
        <MalzemeGlif id={id} boyut={g} />
      </Animated.View>
    </>
  );
});
