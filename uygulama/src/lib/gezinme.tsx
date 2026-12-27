// Gezinme: kaydırınca dönüşen üst gezinme (logo, bağlantılar, tema, ana eylem) ve dar ekranlarda
// kayan göstergeli alt sekme çubuğu. Ayrıca ekranların ortak kaydırma kabuğu (Sahne).
import { createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, Text, View, type ScrollViewProps } from 'react-native';
import { useWindowDimensions } from './pencere';
import Animated, { Easing, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring, withTiming, Extrapolation, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from './ikon';
import Svg, { Circle, Path } from 'react-native-svg';
import { GENIS_ALAN, YARICAP, YAZI, GOLGE } from './tema';
import { useUygulama, type TemaTercihi } from './uygulama';
import { AnimatedPressable, KaydirmaCtx, YAY, useHareketAzalt, useMiknatis, useYayBasma } from './hareket';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export const GENIS_ESIK = 900;
const UST_GENIS = 78;
const UST_DAR = 60;
const ALT_BAR = 66;

const NavCtx = createContext<{ kaydirma: SharedValue<number> } | null>(null);

export function NavSaglayici({ children }: { children: ReactNode }) {
  const kaydirma = useSharedValue(0);
  const deger = useMemo(() => ({ kaydirma }), [kaydirma]);
  return <NavCtx.Provider value={deger}>{children}</NavCtx.Provider>;
}

export function useGenisEkran(): boolean {
  return useWindowDimensions().width >= GENIS_ESIK;
}

/** Ekran içeriğinin gezinme çubuklarının altında kalmaması için gereken boşluklar. */
export function useSahneBosluk(): { ust: number; alt: number } {
  const genis = useGenisEkran();
  const { top, bottom } = useSafeAreaInsets();
  return { ust: top + (genis ? UST_GENIS : UST_DAR) + 8, alt: genis ? 56 : ALT_BAR + bottom + 28 };
}

/** FlatList gibi kaydırılabilir bileşenler için: gezinmeyi bilgilendiren kaydırma işleyicisi. */
export function useSahneKaydirma() {
  const nav = useContext(NavCtx);
  const yerel = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    yerel.value = e.contentOffset.y;
    if (nav) nav.kaydirma.value = e.contentOffset.y;
  });
  return { onScroll, scrollY: yerel };
}

/**
 * Sayfa geçişi: sekmeye her gelişte, sayfa rengindeki perde ince bir biber çizgisiyle yukarı kalkar,
 * içerik hafifçe yükselerek belirir. Yalnızca transform + opacity; "hareketi azalt"ta devre dışı.
 */
export function SayfaGecisi({ children }: { children: ReactNode }) {
  const { R } = useUygulama();
  const azalt = useHareketAzalt();
  const { height } = useWindowDimensions();
  const p = useSharedValue(azalt ? 1 : 0);
  // "Hareketi azalt" tercihi ilk çizimden sonra çözülebilir (web); o durumda içerik asla gizli kalmamalı.
  useEffect(() => {
    if (azalt) p.value = 1;
  }, [azalt]);
  useFocusEffect(
    useCallback(() => {
      if (azalt) return;
      p.value = 0;
      p.value = withTiming(1, { duration: 620, easing: Easing.bezier(0.7, 0, 0.2, 1) });
    }, [azalt])
  );
  const icerik = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.35, 1], [0, 0.4, 1]),
    transform: [{ translateY: interpolate(p.value, [0, 1], [26, 0]) }],
  }));
  const perde = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [0, 1], [0, -height - 8]) }] }));
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <Animated.View style={[{ flex: 1 }, icerik]}>{children}</Animated.View>
      {azalt ? null : (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, height: height + 4, backgroundColor: R.arkaplan, zIndex: 30 }, perde]}>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: R.terracotta }} />
        </Animated.View>
      )}
    </View>
  );
}

/** Ekranların ortak kaydırma kabuğu: gezinme boşlukları, kaydırma bağlamı ve dönüşen gezinme. */
export const Sahne = forwardRef<Animated.ScrollView, ScrollViewProps & { children: ReactNode }>(function Sahne({ children, contentContainerStyle, ...rest }, ref) {
  const { height } = useWindowDimensions();
  const b = useSahneBosluk();
  const { onScroll, scrollY } = useSahneKaydirma();
  // Bağlam değeri kararlı: ekranın her render'ında görünürlük izleyen tüm bileşenler (Belir, KelimeKelime) yeniden çizilmesin.
  const kaydirmaDegeri = useMemo(() => ({ scrollY, yukseklik: height }), [scrollY, height]);
  return (
    <SayfaGecisi>
    <KaydirmaCtx.Provider value={kaydirmaDegeri}>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        {...rest}
        contentContainerStyle={[{ paddingTop: b.ust, paddingBottom: b.alt }, contentContainerStyle]}
      >
        {children}
      </Animated.ScrollView>
    </KaydirmaCtx.Provider>
    </SayfaGecisi>
  );
});

// ── Logo ──────────────────────────────────────────────────────────────────────
export function LogoIsareti({ boyut = 30, renk, vurgu }: { boyut?: number; renk: string; vurgu: string }) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 40 40" accessibilityElementsHidden>
      <Circle cx="20" cy="24" r="14" stroke={renk} strokeWidth={2.4} fill="none" />
      <Circle cx="20" cy="24" r="8" fill={vurgu} />
      <Path d="M15 9 C12 6 17 4 14 1 M21 10 C18 7 23 5 20 2 M27 9 C24 6 29 4 26 1" stroke={renk} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

const TEMA_SIRA: TemaTercihi[] = ['sistem', 'acik', 'koyu'];
const TEMA_IKON: Record<TemaTercihi, IoniconName> = { sistem: 'contrast-outline', acik: 'sunny-outline', koyu: 'moon-outline' };
const TEMA_AD: Record<TemaTercihi, string> = { sistem: 'Sistem', acik: 'Açık', koyu: 'Koyu' };

function TemaDugmesi() {
  const { R, temaTercihi, temaDegistir, bildir } = useUygulama();
  const { stil, basIni, basSon } = useYayBasma(0.88);
  const sonraki = TEMA_SIRA[(TEMA_SIRA.indexOf(temaTercihi) + 1) % TEMA_SIRA.length];
  return (
    <AnimatedPressable
      onPress={() => {
        temaDegistir(sonraki);
        bildir(`Tema: ${TEMA_AD[sonraki]}`);
      }}
      onPressIn={basIni}
      onPressOut={basSon}
      accessibilityRole="button"
      accessibilityLabel={`Tema: ${TEMA_AD[temaTercihi]}. ${TEMA_AD[sonraki]} temaya geç`}
      style={[{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: R.tan, backgroundColor: R.yuzey }, stil]}
    >
      <Ionicons name={TEMA_IKON[temaTercihi]} size={18} color={R.olive} />
    </AnimatedPressable>
  );
}

/** Ana eylem: tarif oluşturma alanına gider. */
export function tarifOlusturmayaGit(router: ReturnType<typeof useRouter>) {
  router.navigate({ pathname: '/', params: { odak: 'secici', z: String(Date.now()) } } as never);
}

function AnaEylem({ kucuk }: { kucuk?: boolean }) {
  const { R } = useUygulama();
  const router = useRouter();
  const m = useMiknatis(0.22);
  const { stil, basIni, basSon } = useYayBasma(0.95);
  return (
    <View ref={m.ref} collapsable={false}>
    <Animated.View style={m.stil}>
      <AnimatedPressable
        onPress={() => tarifOlusturmayaGit(router)}
        onPressIn={basIni}
        onPressOut={basSon}
        onHoverIn={m.onHoverIn}
        onHoverOut={m.onHoverOut}
        accessibilityRole="button"
        accessibilityLabel="Tarif oluştur: malzeme seçme alanına git"
        style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: R.terracotta, paddingHorizontal: kucuk ? 12 : 18, height: 40, borderRadius: 20 }, stil]}
      >
        <Ionicons name="sparkles-outline" size={16} color="#FFFFFF" />
        {!kucuk ? <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14, fontFamily: YAZI.govde }}>Tarif oluştur</Text> : null}
      </AnimatedPressable>
    </Animated.View>
    </View>
  );
}

function UstBaglanti({ etiket, aktif, onPress, rozet }: { etiket: string; aktif: boolean; onPress: () => void; rozet?: number }) {
  const { R } = useUygulama();
  const g = useSharedValue(aktif ? 1 : 0);
  const [ustunde, setUstunde] = useState(false);
  useEffect(() => {
    g.value = withSpring(aktif || ustunde ? 1 : 0, YAY);
  }, [aktif, ustunde]);
  const cizgi = useAnimatedStyle(() => ({ transform: [{ scaleX: g.value }], opacity: interpolate(g.value, [0, 1], [0, 1]) }));
  return (
    <Pressable onPress={onPress} onHoverIn={() => setUstunde(true)} onHoverOut={() => setUstunde(false)} accessibilityRole="link" accessibilityState={{ selected: aktif }} style={{ paddingVertical: 8, paddingHorizontal: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Text style={{ fontSize: 14, fontWeight: aktif ? '700' : '600', color: aktif ? R.murekkep : R.soluk, fontFamily: YAZI.govde }}>{etiket}</Text>
        {rozet ? (
          <View style={{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: R.terracotta, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFFFFF' }}>{rozet > 99 ? '99+' : rozet}</Text>
          </View>
        ) : null}
      </View>
      <Animated.View style={[{ height: 2, borderRadius: 1, backgroundColor: R.terracotta, marginTop: 4 }, cizgi]} />
    </Pressable>
  );
}

type SekmeProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation: { navigate: (ad: string) => void; emit: (o: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
};

const IKONLAR: Record<string, IoniconName> = {
  index: 'home-outline',
  tarifler: 'restaurant-outline',
  elindekiler: 'checkmark-circle-outline',
  alisveris: 'cart-outline',
  stok: 'cube-outline',
  sor: 'chatbubble-ellipses-outline',
};

/** Expo Router Tabs için özel sekme çubuğu (üst + alt). */
export function Gezinme(props: SekmeProps) {
  const { state, descriptors, navigation } = props;
  const { R, uyarilar } = useUygulama();
  const nav = useContext(NavCtx);
  const genis = useGenisEkran();
  const cokDar = useWindowDimensions().width < 370;
  const { top, bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (nav) nav.kaydirma.value = 0;
  }, [state.index]);

  const git = (i: number) => {
    const r = state.routes[i];
    const e = navigation.emit({ type: 'tabPress', target: r.key, canPreventDefault: true });
    if (!e.defaultPrevented && state.index !== i) navigation.navigate(r.name);
  };

  const kaydirma = nav?.kaydirma;
  const zemin = useAnimatedStyle(() => {
    const v = interpolate(kaydirma?.value ?? 0, [0, 90], [0, 1], Extrapolation.CLAMP);
    return { opacity: v, transform: [{ translateY: interpolate(v, [0, 1], [-6, 0]) }, { scaleX: interpolate(v, [0, 1], [1.02, 1]) }] };
  });
  const ic = useAnimatedStyle(() => {
    const v = interpolate(kaydirma?.value ?? 0, [0, 90], [0, 1], Extrapolation.CLAMP);
    return { transform: [{ translateY: interpolate(v, [0, 1], [4, 0]) }] };
  });
  const yukseklik = genis ? UST_GENIS : UST_DAR;
  const rozet = uyarilar.length;

  return (
    <>
      {/* Üst gezinme */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: top, zIndex: 20 }}>
        <View pointerEvents="box-none" style={{ height: yukseklik, paddingHorizontal: genis ? 24 : 12, justifyContent: 'center' }}>
          <Animated.View
            pointerEvents="none"
            style={[
              { position: 'absolute', left: genis ? 16 : 8, right: genis ? 16 : 8, top: 8, bottom: 6, borderRadius: YARICAP.l, backgroundColor: R.yuzey, borderWidth: 1, borderColor: R.tan, ...GOLGE.orta },
              Platform.OS === 'web' ? ({ backdropFilter: 'saturate(1.2)' } as object) : null,
              zemin,
            ]}
          />
          <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 16, width: '100%', maxWidth: GENIS_ALAN, alignSelf: 'center', paddingHorizontal: genis ? 14 : 8 }, ic]}>
            <Pressable onPress={() => git(0)} accessibilityRole="link" accessibilityLabel="Mutfakta Ne Var? ana sayfa" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <LogoIsareti renk={R.olive} vurgu={R.terracotta} boyut={genis ? 32 : 28} />
              {cokDar ? null : <Text style={{ fontFamily: YAZI.baslik, fontSize: genis ? 20 : 18, fontWeight: '700', color: R.murekkep, letterSpacing: -0.4 }}>Mutfakta Ne Var?</Text>}
            </Pressable>
            <View style={{ flex: 1 }} />
            {genis ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, marginRight: 8 }}>
                {state.routes.map((r, i) => (
                  <UstBaglanti key={r.key} etiket={descriptors[r.key]?.options.title ?? r.name} aktif={state.index === i} onPress={() => git(i)} rozet={r.name === 'stok' ? rozet : undefined} />
                ))}
              </View>
            ) : null}
            <TemaDugmesi />
            <AnaEylem kucuk={!genis} />
          </Animated.View>
        </View>
      </View>

      {/* Alt sekme çubuğu (dar ekran) */}
      {!genis ? <AltCubuk state={state} descriptors={descriptors} git={git} rozet={rozet} alt={bottom} /> : null}
    </>
  );
}

function AltCubuk({ state, descriptors, git, rozet, alt }: { state: SekmeProps['state']; descriptors: SekmeProps['descriptors']; git: (i: number) => void; rozet: number; alt: number }) {
  const { R } = useUygulama();
  const [genislik, setGenislik] = useState(0);
  const n = state.routes.length;
  const hucre = genislik / Math.max(1, n);
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withSpring(state.index * hucre, YAY);
  }, [state.index, hucre]);
  const gosterge = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(alt, 10), paddingHorizontal: 12, zIndex: 20 }}>
      <View
        onLayout={(e) => setGenislik(e.nativeEvent.layout.width - 12)}
        style={{ height: ALT_BAR, borderRadius: YARICAP.l, backgroundColor: R.baslikBar, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, ...GOLGE.derin }}
        accessibilityRole="tablist"
      >
        {genislik > 0 ? (
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 6, top: 7, bottom: 7, width: hucre, borderRadius: YARICAP.m, backgroundColor: 'rgba(243,237,226,0.12)' }, gosterge]} />
        ) : null}
        {state.routes.map((r, i) => {
          const aktif = state.index === i;
          const etiket = descriptors[r.key]?.options.title ?? r.name;
          const ikon = IKONLAR[r.name] ?? 'ellipse-outline';
          return (
            <Pressable key={r.key} onPress={() => git(i)} accessibilityRole="tab" accessibilityState={{ selected: aktif }} accessibilityLabel={etiket} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: '100%' }}>
              <View>
                <Ionicons name={(aktif ? ikon.replace('-outline', '') : ikon) as IoniconName} size={20} color={aktif ? '#F3C38A' : 'rgba(243,237,226,0.62)'} />
                {r.name === 'stok' && rozet > 0 ? (
                  <View style={{ position: 'absolute', top: -5, right: -10, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: R.terracotta, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
                    <Text style={{ fontSize: 9, fontWeight: '800', color: '#FFFFFF' }}>{rozet > 99 ? '99+' : rozet}</Text>
                  </View>
                ) : null}
              </View>
              <Text numberOfLines={1} style={{ fontSize: genislik > 0 && genislik < 330 ? 9 : 10, letterSpacing: genislik > 0 && genislik < 330 ? -0.2 : 0, fontWeight: aktif ? '800' : '600', color: aktif ? '#F3EDE2' : 'rgba(243,237,226,0.62)', fontFamily: YAZI.govde }}>{etiket}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
