// Hareket sistemi (Reanimated): kaydırmayla tetiklenen açılışlar, kelime kelime başlık, maske/perde açılışı,
// mıknatıslı düğme, fare paralaksı, yay (spring) basma geri bildirimi. Hepsi transform + opacity tabanlıdır
// ve "hareketi azalt" tercihinde anında son durumuna geçer.
import { useBaglandi } from './pencere';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

export const YAY = { damping: 18, stiffness: 150, mass: 0.9 };
export const YAY_YUMUSAK = { damping: 22, stiffness: 90, mass: 1 };
export const EGRI = Easing.bezier(0.2, 0.8, 0.2, 1); // "expo out" benzeri, sinematik yavaşlama

export const WEB = Platform.OS === 'web';

/** Sistem "hareketi azalt" tercihi (web: prefers-reduced-motion). */
export function useHareketAzalt(): boolean {
  const tercih = useReducedMotion();
  // Sunucu çıktısı tercihi bilemez (false varsayar); tarayıcı ilk çizimde gerçek değeri okuyunca yapı farklılaşıp
  // hydration hatası veriyordu. Bağlanana kadar false döner, sonra gerçek tercih uygulanır (animasyonlar durur).
  const baglandi = useBaglandi();
  return baglandi && tercih;
}

// ── Görünür olunca tetikleme ─────────────────────────────────────────────────
/** Kaydırma alanının bilgisi (yerel platformlarda görünürlük hesabı için). */
export const KaydirmaCtx = createContext<{ scrollY: SharedValue<number>; yukseklik: number } | null>(null);

/**
 * Öğe ekrana girdiğinde bir kez true olur.
 * Web: IntersectionObserver. Mobil: kaydırma konumu + ölçüm. Bağlam yoksa hemen görünür.
 */
export function useGorununce(esik = 0.15): { ref: React.RefObject<View>; gorundu: boolean; olcum: () => void } {
  const ref = useRef<View>(null);
  const [gorundu, setGorundu] = useState(false);
  const ctx = useContext(KaydirmaCtx);
  const konum = useRef<number | null>(null);

  useEffect(() => {
    if (gorundu) return;
    if (WEB) {
      const el = ref.current as unknown as Element | null;
      const IO = typeof window !== 'undefined' ? (window as any).IntersectionObserver : undefined;
      if (!el || !IO) {
        setGorundu(true);
        return;
      }
      const g = new IO(
        (girdiler: { isIntersecting: boolean }[]) => {
          if (girdiler.some((x) => x.isIntersecting)) {
            setGorundu(true);
            g.disconnect();
          }
        },
        { threshold: esik, rootMargin: '0px 0px -6% 0px' }
      );
      g.observe(el);
      return () => g.disconnect();
    }
    if (!ctx) {
      setGorundu(true);
      return;
    }
    // Mobil: düşük maliyetli yoklama (kaydırma sırasında 120 ms'de bir), görününce durur.
    const t = setInterval(() => {
      if (konum.current === null) return;
      if (ctx.scrollY.value + ctx.yukseklik * 0.9 > konum.current) {
        setGorundu(true);
        clearInterval(t);
      }
    }, 120);
    return () => clearInterval(t);
  }, [gorundu, ctx, esik]);

  const olcum = () => {
    if (WEB || !ctx) return;
    ref.current?.measureInWindow?.((_x: number, y: number) => {
      konum.current = y + ctx.scrollY.value;
    });
  };
  return { ref, gorundu, olcum };
}

// ── Belir: farklı karakterde açılışlar ────────────────────────────────────────
export type BelirTuru = 'yukari' | 'olcek' | 'yandan' | 'maske' | 'perde' | 'bulanik';

/**
 * Bölüm açılışı. Aynı fade'i tekrar etmemek için tür seçilir:
 *  yukari: yumuşak yükselme · olcek: hafif büyüyerek · yandan: soldan kayma
 *  maske: içerik bir maskenin altından yükselir · perde: üstündeki perde sağa çekilir
 */
export function Belir({
  children,
  tur = 'yukari',
  gecikme = 0,
  stil,
  perdeRengi,
}: {
  children: ReactNode;
  tur?: BelirTuru;
  gecikme?: number;
  stil?: StyleProp<ViewStyle>;
  perdeRengi?: string;
}) {
  const azalt = useHareketAzalt();
  const { ref, gorundu, olcum } = useGorununce();
  const p = useSharedValue(azalt ? 1 : 0);

  useEffect(() => {
    if (azalt) {
      p.value = 1;
      return;
    }
    if (gorundu) p.value = withDelay(gecikme, tur === 'olcek' ? withSpring(1, YAY_YUMUSAK) : withTiming(1, { duration: tur === 'perde' ? 1100 : 900, easing: EGRI }));
  }, [gorundu, azalt]);

  const ic = useAnimatedStyle(() => {
    const v = p.value;
    switch (tur) {
      case 'olcek':
        return { opacity: v, transform: [{ scale: interpolate(v, [0, 1], [0.94, 1]) }] };
      case 'yandan':
        return { opacity: v, transform: [{ translateX: interpolate(v, [0, 1], [-36, 0]) }] };
      case 'maske':
        return { transform: [{ translateY: interpolate(v, [0, 1], [90, 0]) }], opacity: interpolate(v, [0, 0.4, 1], [0, 1, 1]) };
      case 'perde':
        return { opacity: 1, transform: [{ scale: interpolate(v, [0, 1], [1.04, 1]) }] };
      case 'bulanik':
        return { opacity: v, transform: [{ translateY: interpolate(v, [0, 1], [14, 0]) }, { scale: interpolate(v, [0, 1], [0.985, 1]) }] };
      default:
        return { opacity: v, transform: [{ translateY: interpolate(v, [0, 1], [28, 0]) }] };
    }
  });
  const perde = useAnimatedStyle(() => ({ width: `${(1 - p.value) * 100}%` as `${number}%` }));

  return (
    <View ref={ref} onLayout={olcum} style={[tur === 'maske' || tur === 'perde' ? { overflow: 'hidden' } : null, stil]} collapsable={false}>
      <Animated.View style={ic}>{children}</Animated.View>
      {tur === 'perde' ? (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, right: 0, backgroundColor: perdeRengi ?? '#14281D' }, perde]} />
      ) : null}
    </View>
  );
}

// ── Kelime kelime başlık (maskeli, kademeli) ───────────────────────────────────
export function KelimeKelime({
  metin,
  stil,
  gecikme = 0,
  aralik = 70,
  hemen = false,
  vurgu,
  vurguStil,
}: {
  metin: string;
  stil: StyleProp<TextStyle>;
  gecikme?: number;
  aralik?: number;
  /** Görünürlük beklemeden açılır (hero). */
  hemen?: boolean;
  /** Bu kelimeler vurguStil ile yazılır (ör. "harikalar"). */
  vurgu?: string[];
  vurguStil?: StyleProp<TextStyle>;
}) {
  const { ref, gorundu, olcum } = useGorununce(0.3);
  const basla = hemen || gorundu;
  const kelimeler = metin.split(' ');
  return (
    <View
      ref={ref}
      onLayout={olcum}
      collapsable={false}
      style={{ flexDirection: 'row', flexWrap: 'wrap' }}
      accessible
      accessibilityRole="header"
      accessibilityLabel={metin}
    >
      {kelimeler.map((k, i) => (
        <Kelime
          key={`${k}-${i}`}
          metin={k + (i < kelimeler.length - 1 ? ' ' : '')}
          stil={[stil, vurgu?.some((v) => k.toLocaleLowerCase('tr').startsWith(v)) ? vurguStil : null]}
          gecikme={gecikme + i * aralik}
          basla={basla}
        />
      ))}
    </View>
  );
}

function Kelime({ metin, stil, gecikme, basla }: { metin: string; stil: StyleProp<TextStyle>; gecikme: number; basla: boolean }) {
  const azalt = useHareketAzalt();
  const p = useSharedValue(azalt ? 1 : 0);
  const h = useSharedValue(60);
  useEffect(() => {
    if (azalt) p.value = 1;
    else if (basla) p.value = withDelay(gecikme, withTiming(1, { duration: 1000, easing: EGRI }));
  }, [basla, azalt]);
  const a = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(p.value, [0, 1], [h.value * 1.05, 0]) }, { rotate: `${interpolate(p.value, [0, 1], [4, 0])}deg` }],
  }));
  return (
    <View
      style={{ overflow: 'hidden', paddingBottom: 6, marginBottom: -6, paddingRight: 4, marginRight: -4 }}
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => (h.value = e.nativeEvent.layout.height)}
    >
      <Animated.Text style={[stil, a]}>{metin}</Animated.Text>
    </View>
  );
}

// ── Basma geri bildirimi (yay) ─────────────────────────────────────────────────
export function useYayBasma(olcek = 0.965) {
  const s = useSharedValue(1);
  const stil = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return {
    stil,
    basIni: () => (s.value = withSpring(olcek, YAY)),
    basSon: () => (s.value = withSpring(1, { ...YAY, damping: 12 })),
  };
}

/**
 * Kart derinliği (yalnızca fare olan web): kart imlece doğru 3B eğilir, hafifçe yükselir; içindeki görsel ters yönde kayarak
 * derinlik verir (paralaks), gölge katmanı belirginleşir. Dokunmatikte ve "hareketi azalt" açıkken etkisizdir.
 */
export function useKartDerinlik(genlik = 4.5) {
  const azalt = useHareketAzalt();
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const yuk = useSharedValue(0);
  const stil = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateX: `${rx.value}deg` }, { rotateY: `${ry.value}deg` }, { translateY: -yuk.value * 4 }, { scale: 1 + yuk.value * 0.012 }],
  }));
  const gorsel = useAnimatedStyle(() => ({ transform: [{ translateX: ry.value * -1.6 }, { translateY: rx.value * 1.6 }, { scale: 1 + yuk.value * 0.05 }] }));
  const golge = useAnimatedStyle(() => ({ opacity: yuk.value * 0.22, transform: [{ translateY: 10 + yuk.value * 8 }] }));
  const fare = WEB && !azalt;
  const handlers = fare
    ? {
        onPointerMove: (e: any) => {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          const el = e.currentTarget as HTMLElement | undefined;
          if (!el?.getBoundingClientRect) return;
          const r = el.getBoundingClientRect();
          const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
          const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
          ry.value = withSpring(nx * genlik, YAY_YUMUSAK);
          rx.value = withSpring(-ny * genlik, YAY_YUMUSAK);
          yuk.value = withSpring(1, YAY_YUMUSAK);
        },
        onPointerLeave: () => {
          rx.value = withSpring(0, YAY_YUMUSAK);
          ry.value = withSpring(0, YAY_YUMUSAK);
          yuk.value = withSpring(0, YAY_YUMUSAK);
        },
      }
    : {};
  return { stil, gorsel, golge, handlers, azalt };
}

// ── Mıknatıslı düğme (yalnızca fare olan web) ──────────────────────────────────
export function useMiknatis(guc = 0.28) {
  const ref = useRef<View>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const ustunde = useRef(false);
  const azalt = useHareketAzalt();

  useEffect(() => {
    if (!WEB || azalt || typeof window === 'undefined') return;
    const hareket = (e: MouseEvent) => {
      if (!ustunde.current) return;
      const el = ref.current as unknown as HTMLElement | null;
      const r = el?.getBoundingClientRect?.();
      if (!r) return;
      x.value = withSpring((e.clientX - (r.left + r.width / 2)) * guc, YAY);
      y.value = withSpring((e.clientY - (r.top + r.height / 2)) * guc, YAY);
    };
    window.addEventListener('mousemove', hareket);
    return () => window.removeEventListener('mousemove', hareket);
  }, [azalt]);

  const stil = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  return {
    ref,
    stil,
    onHoverIn: () => (ustunde.current = true),
    onHoverOut: () => {
      ustunde.current = false;
      x.value = withSpring(0, YAY);
      y.value = withSpring(0, YAY);
    },
  };
}

// ── Fare paralaksı (geniş web ekranları) ───────────────────────────────────────
/** -1..1 aralığında yumuşatılmış fare konumu. Dokunmatik ve "hareketi azalt"ta 0 kalır. */
export function useFareKonumu(): { fx: SharedValue<number>; fy: SharedValue<number> } {
  const fx = useSharedValue(0);
  const fy = useSharedValue(0);
  const azalt = useHareketAzalt();
  useEffect(() => {
    if (!WEB || azalt || typeof window === 'undefined') return;
    const dokunmatik = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (dokunmatik) return;
    let kare = 0;
    const hareket = (e: MouseEvent) => {
      cancelAnimationFrame(kare);
      kare = requestAnimationFrame(() => {
        fx.value = withSpring((e.clientX / window.innerWidth) * 2 - 1, YAY_YUMUSAK);
        fy.value = withSpring((e.clientY / window.innerHeight) * 2 - 1, YAY_YUMUSAK);
      });
    };
    window.addEventListener('mousemove', hareket);
    return () => {
      cancelAnimationFrame(kare);
      window.removeEventListener('mousemove', hareket);
    };
  }, [azalt]);
  return { fx, fy };
}

// ── Sürekli döngüler ───────────────────────────────────────────────────────────
/** 0→1→0 süzülme döngüsü (süre ms). Hareket azaltılmışsa 0.5'te sabit kalır. */
export function useSuzulme(sure = 4200, gecikme = 0): SharedValue<number> {
  const azalt = useHareketAzalt();
  const v = useSharedValue(0.5);
  useEffect(() => {
    if (azalt) return;
    v.value = withDelay(gecikme, withRepeat(withSequence(withTiming(1, { duration: sure / 2, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: sure / 2, easing: Easing.inOut(Easing.sin) })), -1, false));
  }, [azalt]);
  return v;
}

/** Sürekli 0→1 ilerleyen döngü (buhar, dönen parçalar). */
export function useDongu(sure = 3000, gecikme = 0): SharedValue<number> {
  const azalt = useHareketAzalt();
  const v = useSharedValue(azalt ? 0.4 : 0);
  useEffect(() => {
    if (azalt) return;
    v.value = withDelay(gecikme, withRepeat(withTiming(1, { duration: sure, easing: Easing.linear }), -1, false));
  }, [azalt]);
  return v;
}

/** Sayı sayacı: hedef değere yumuşakça çıkar (yalnızca gerçek değerler için). */
export function SayiSayaci({ deger, bicim, stil }: { deger: number; bicim: (n: number) => string; stil: StyleProp<TextStyle> }) {
  const azalt = useHareketAzalt();
  const [gosterilen, setGosterilen] = useState(azalt ? deger : 0);
  const onceki = useRef(azalt ? deger : 0);
  useEffect(() => {
    if (azalt) {
      setGosterilen(deger);
      return;
    }
    const bas = onceki.current;
    const t0 = Date.now();
    let kare = 0;
    const adim = () => {
      const t = Math.min(1, (Date.now() - t0) / 900);
      const e = 1 - Math.pow(1 - t, 3);
      setGosterilen(bas + (deger - bas) * e);
      if (t < 1) kare = requestAnimationFrame(adim);
      else onceki.current = deger;
    };
    kare = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(kare);
  }, [deger, azalt]);
  return <Text style={stil}>{bicim(gosterilen)}</Text>;
}

export const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ── Eğim (3B tilt): fare kartın üzerindeyken karta hafif perspektifli eğim ve yükselme verir ──
export function useEgim(derece = 7) {
  const ref = useRef<View>(null);
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const kalk = useSharedValue(0);
  const ustunde = useRef(false);
  const azalt = useHareketAzalt();

  useEffect(() => {
    if (!WEB || azalt || typeof window === 'undefined') return;
    const hareket = (e: MouseEvent) => {
      if (!ustunde.current) return;
      const el = ref.current as unknown as HTMLElement | null;
      const r = el?.getBoundingClientRect?.();
      if (!r || !r.width) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ry.value = withSpring(nx * derece * 2, YAY);
      rx.value = withSpring(-ny * derece * 2, YAY);
    };
    window.addEventListener('mousemove', hareket);
    return () => window.removeEventListener('mousemove', hareket);
  }, [azalt]);

  const stil = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${rx.value}deg` },
      { rotateY: `${ry.value}deg` },
      { translateY: -kalk.value * 6 },
      { scale: 1 + kalk.value * 0.015 },
    ],
  }));
  return {
    ref,
    stil,
    onHoverIn: () => {
      ustunde.current = true;
      kalk.value = withSpring(1, YAY);
    },
    onHoverOut: () => {
      ustunde.current = false;
      rx.value = withSpring(0, YAY);
      ry.value = withSpring(0, YAY);
      kalk.value = withSpring(0, YAY);
    },
  };
}
