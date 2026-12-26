// Animasyonlu illüstrasyon sahneleri: hero kompozisyonu, buhar, tarif oluşturma (pişirme) sahnesi,
// "Nasıl çalışır" sahneleri ve tarif görselleri. Gerçek fotoğraflar kayit.ts üzerinden eklenince
// TarifGorseli fotoğrafı kullanır; diğer sahneler dekoratiftir ve hiçbir veri iddiası taşımaz.
import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Image, Platform, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { EGRI, YAY_YUMUSAK, useDongu, useFareKonumu, useHareketAzalt, useSuzulme } from '../lib/hareket';
import { KATEGORI_RENK_ACIK } from '../lib/tema';
import { TARIF_FOTOGRAFLARI } from './kayit';
import { V2_MALZEME_FOTOGRAFLARI } from './kayit-v2';
import { anaMalzemeler, tarifBul } from '../lib/tarifVeri';
import { MALZEME_CIZIMLERI } from './malzemeler';
import {
  Balik, BuharCizgisi, Damla, EtDilimi, Karabiber, LimonDilimi, Peynir, Tabak, Taneler, Yaprak, Yumurta,
  kategoriTuru,
  type TabakTuru,
} from './parcalar';

type Fare = { fx: SharedValue<number>; fy: SharedValue<number> };

/** Malzeme kimliğine göre özgün çizim (katalogdaki tüm malzemeler); bilinmeyen kimlikte kategori glifine düşer. */
function MalzemeGlifIc({ id, kategori, boyut = 40 }: { id?: string; kategori?: string; boyut?: number }) {
  // Fotogerçekçi (alfa kanallı) görseli olan malzemelerde fotoğraf, diğerlerinde özgün vektör çizim kullanılır.
  const foto = id ? V2_MALZEME_FOTOGRAFLARI[id] : undefined;
  if (foto) return <Image source={foto} style={{ width: boyut, height: boyut }} resizeMode="contain" accessibilityIgnoresInvertColors />;
  const Cizim = id ? MALZEME_CIZIMLERI[id] : undefined;
  if (Cizim) return <Cizim b={boyut} />;
  switch (kategori) {
    case 'Sebze': return <Yaprak boyut={boyut} />;
    case 'Baharat': return <Karabiber boyut={boyut} />;
    case 'Meyve': return <LimonDilimi boyut={boyut} />;
    case 'Tahıl': return <Taneler boyut={boyut} />;
    case 'Bakliyat': return <Taneler boyut={boyut} renk="#E58A45" golge="#B8642E" />;
    case 'Et': return <EtDilimi boyut={boyut} />;
    case 'Balık': return <Balik boyut={boyut} />;
    case 'Protein': return <Yumurta boyut={boyut} />;
    case 'Süt Ürünleri': return <Peynir boyut={boyut} />;
    case 'Sos': return <Damla boyut={boyut} />;
    case 'Yağ': return <Damla boyut={boyut} renk="#C9A43A" />;
    default: return <Yaprak boyut={boyut} />;
  }
}
/** Çizimler yalnızca kimlik/kategori/boyut değişince yeniden çizilir (kiler, kase, uçuş ve çiplerde tekrar tekrar kullanılır). */
export const MalzemeGlif = memo(MalzemeGlifIc);

/** Havada süzülen, dönen ve fareye derinliğine göre tepki veren parça. Giriş animasyonu dışarıdan içeri gelir. */
type Imlec = { mx: SharedValue<number>; my: SharedValue<number>; alan: number };

function Suzen({ children, x, y, boyut, derinlik, fare, sure, aci = 10, gecikme = 0, imlec }: {
  children: ReactNode; x: number; y: number; boyut: number; derinlik: number; fare: Fare; sure: number; aci?: number; gecikme?: number; imlec?: Imlec;
}) {
  const azalt = useHareketAzalt();
  const s = useSuzulme(sure, gecikme % 1200);
  const g = useSharedValue(azalt ? 1 : 0);
  useEffect(() => {
    if (!azalt) g.value = withDelay(500 + gecikme, withSpring(1, YAY_YUMUSAK));
  }, []);
  const st = useAnimatedStyle(() => {
    const disari = 1 - g.value;
    // İmleç yaklaşınca malzeme ondan kaçar (itme), hafifçe döner ve büyür.
    let ix = 0;
    let iy = 0;
    let it = 0;
    if (imlec) {
      const px = (x / 100) * imlec.alan;
      const py = (y / 100) * imlec.alan;
      const dx = px - imlec.mx.value;
      const dy = py - imlec.my.value;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const menzil = imlec.alan * 0.26;
      it = Math.max(0, 1 - d / menzil);
      ix = (dx / d) * it * 34;
      iy = (dy / d) * it * 34;
    }
    return {
      opacity: interpolate(g.value, [0, 0.4, 1], [0, 1, 1]),
      transform: [
        { translateX: fare.fx.value * derinlik * 18 + disari * (x - 50) * 2.4 + ix },
        { translateY: fare.fy.value * derinlik * 14 + interpolate(s.value, [0, 1], [-9, 9]) * derinlik + disari * (y - 50) * 2.4 + iy },
        { rotate: `${interpolate(s.value, [0, 1], [-aci, aci]) + disari * 90 + it * 28}deg` },
        { scale: interpolate(g.value, [0, 1], [0.5, 1]) * (1 + it * 0.12) },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -boyut / 2, marginTop: -boyut / 2, width: boyut, height: boyut }, st]}>
      {children}
    </Animated.View>
  );
}

/** Yükselip kaybolan buhar teli. */
export function Buhar({ x, y, boyut = 36, renk = '#FFFFFF', gecikme = 0, sure = 3400 }: { x: number; y: number; boyut?: number; renk?: string; gecikme?: number; sure?: number }) {
  const t = useDongu(sure, gecikme);
  const st = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.2, 0.65, 1], [0, 0.55, 0.3, 0]),
    transform: [
      { translateY: interpolate(t.value, [0, 1], [10, -boyut * 1.1]) },
      { scaleX: interpolate(t.value, [0, 0.5, 1], [0.8, 1.1, 0.7]) },
      { scaleY: interpolate(t.value, [0, 1], [0.7, 1.15]) },
    ],
  }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -boyut / 2 }, st]}>
      <BuharCizgisi boyut={boyut} renk={renk} />
    </Animated.View>
  );
}

/** Organik leke (hero arka planı). */
function Leke({ boyut, renk, d }: { boyut: number; renk: string; d: string }) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <Path d={d} fill={renk} />
    </Svg>
  );
}
const LEKE_1 = 'M41 32 C66 6 128 4 160 30 C192 56 198 110 176 146 C154 182 98 198 60 180 C22 162 4 118 10 86 C14 64 24 48 41 32 Z';
const LEKE_2 = 'M58 22 C98 4 150 18 172 52 C194 86 190 140 158 168 C126 196 66 192 36 160 C6 128 8 74 26 48 C34 36 44 28 58 22 Z';

/** Katmanlı katman: fareye derinliğine göre kayar. */
function Katman({ derinlik, fare, stil, children }: { derinlik: number; fare: Fare; stil: object; children: ReactNode }) {
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: fare.fx.value * derinlik * 22 }, { translateY: fare.fy.value * derinlik * 16 }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, stil, st]}>{children}</Animated.View>;
}

/** Ana sayfa hero kompozisyonu: arka lekeler, ana tabak + yan kase, süzülen malzemeler, buhar, çok katmanlı fare paralaksı. */
export function HeroSahne({ boyut, koyu, zemin, cizgi, leke1, leke2 }: { boyut: number; koyu: boolean; zemin: string; cizgi: string; leke1?: string; leke2?: string }) {
  const fare = useFareKonumu();
  const azalt = useHareketAzalt();
  const halka = useDongu(70_000);
  const lekeDon = useDongu(40_000);
  const tabakG = useSharedValue(azalt ? 1 : 0);
  useEffect(() => {
    if (!azalt) tabakG.value = withDelay(150, withTiming(1, { duration: 1500, easing: EGRI }));
  }, []);
  const tabakSt = useAnimatedStyle(() => ({
    opacity: tabakG.value,
    transform: [
      { translateX: fare.fx.value * 8 },
      { translateY: fare.fy.value * 6 + interpolate(tabakG.value, [0, 1], [50, 0]) },
      { rotate: `${interpolate(tabakG.value, [0, 1], [-50, 0]) + fare.fx.value * 4}deg` },
      { scale: interpolate(tabakG.value, [0, 1], [0.8, 1]) },
    ],
  }));
  const kaseSt = useAnimatedStyle(() => ({
    opacity: interpolate(tabakG.value, [0, 0.5, 1], [0, 0, 1]),
    transform: [
      { translateX: fare.fx.value * 14 + interpolate(tabakG.value, [0, 1], [40, 0]) },
      { translateY: fare.fy.value * 11 },
      { rotate: `${interpolate(tabakG.value, [0, 1], [40, 0])}deg` },
    ],
  }));
  const halkaSt = useAnimatedStyle(() => ({ transform: [{ rotate: `${halka.value * 360}deg` }] }));
  const leke1St = useAnimatedStyle(() => ({ opacity: tabakG.value, transform: [{ rotate: `${lekeDon.value * 360}deg` }, { scale: interpolate(tabakG.value, [0, 1], [0.6, 1]) }] }));
  const leke2St = useAnimatedStyle(() => ({ opacity: tabakG.value, transform: [{ rotate: `${-lekeDon.value * 360}deg` }, { scale: interpolate(tabakG.value, [0, 1], [0.5, 1]) }] }));
  const kucuk = boyut < 340;
  const b = (o: number) => Math.round(boyut * o);
  const buharRenk = koyu ? '#E9E1D0' : '#FFFFFF';

  // İmlecin sahne içindeki konumu (px). Sahne dışındayken uzağa park edilir.
  const kap = useRef<View>(null);
  const mx = useSharedValue(-9999);
  const my = useSharedValue(-9999);
  useEffect(() => {
    if (Platform.OS !== 'web' || azalt || typeof window === 'undefined') return;
    const hareket = (e: MouseEvent) => {
      const r = (kap.current as unknown as HTMLElement | null)?.getBoundingClientRect?.();
      if (!r) return;
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const icinde = x > -80 && y > -80 && x < r.width + 80 && y < r.height + 80;
      mx.value = withSpring(icinde ? x : -9999, { damping: 30, stiffness: 260 });
      my.value = withSpring(icinde ? y : -9999, { damping: 30, stiffness: 260 });
    };
    window.addEventListener('mousemove', hareket);
    return () => window.removeEventListener('mousemove', hareket);
  }, [azalt]);
  const imlec = { mx, my, alan: boyut };

  // Katmanlı 3B tabak: zemin, yemek ve gölge farklı derinlikte eğilir/kayar.
  const tabak3B = useAnimatedStyle(() => ({
    transform: [{ perspective: 800 }, { rotateX: `${-fare.fy.value * 14}deg` }, { rotateY: `${fare.fx.value * 14}deg` }],
  }));
  const yemekKatmani = useAnimatedStyle(() => ({ transform: [{ translateX: fare.fx.value * 10 }, { translateY: fare.fy.value * 8 }, { scale: 1.02 }] }));
  const golgeKatmani = useAnimatedStyle(() => ({ opacity: tabakG.value * 0.9, transform: [{ translateX: fare.fx.value * -14 + 10 }, { translateY: fare.fy.value * -10 + 14 }] }));

  return (
    <View ref={kap} collapsable={false} style={{ width: boyut, height: boyut }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Katman derinlik={-0.5} fare={fare} stil={{ left: b(0.02), top: b(0.0), width: b(0.82), height: b(0.82) }}>
        <Animated.View style={leke1St}><Leke boyut={b(0.82)} renk={leke1 ?? zemin} d={LEKE_1} /></Animated.View>
      </Katman>
      <Katman derinlik={-0.9} fare={fare} stil={{ left: b(0.3), top: b(0.3), width: b(0.7), height: b(0.7) }}>
        <Animated.View style={leke2St}><Leke boyut={b(0.7)} renk={leke2 ?? zemin} d={LEKE_2} /></Animated.View>
      </Katman>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: boyut, height: boyut }, halkaSt]}>
        <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
          <Circle cx="50" cy="50" r="48" stroke={cizgi} strokeWidth={0.25} strokeDasharray="0.6 2.2" fill="none" />
          <Circle cx="98" cy="50" r="1" fill={cizgi} />
          <Circle cx="2" cy="50" r="0.7" fill={cizgi} />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: b(0.15), top: b(0.13), width: b(0.64), height: b(0.64), borderRadius: b(0.32), backgroundColor: '#1A120A', opacity: 0.12 }, golgeKatmani]} />
      <Animated.View style={[{ position: 'absolute', left: b(0.15), top: b(0.13), width: b(0.64), height: b(0.64) }, tabakSt]}>
        <Animated.View style={tabak3B}>
          <Tabak boyut={b(0.64)} tur="anaYemek" koyu={koyu} katman="zemin" />
          <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, yemekKatmani]}>
            <Tabak boyut={b(0.64)} tur="anaYemek" koyu={koyu} katman="icerik" />
          </Animated.View>
        </Animated.View>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: b(0.6), top: b(0.6), width: b(0.33), height: b(0.33) }, kaseSt]}>
        <Tabak boyut={b(0.33)} tur="corba" koyu={koyu} />
      </Animated.View>
      <Buhar x={42} y={16} boyut={b(0.07)} renk={buharRenk} gecikme={0} />
      <Buhar x={50} y={12} boyut={b(0.08)} renk={buharRenk} gecikme={1100} />
      <Buhar x={57} y={18} boyut={b(0.065)} renk={buharRenk} gecikme={2200} />
      <Buhar x={76} y={56} boyut={b(0.05)} renk={buharRenk} gecikme={600} />

      <Suzen imlec={imlec} x={12} y={18} boyut={b(0.17)} derinlik={1.2} fare={fare} sure={5200} gecikme={0}><MalzemeGlif id="M001" boyut={b(0.17)} /></Suzen>
      <Suzen imlec={imlec} x={86} y={16} boyut={b(0.15)} derinlik={1.5} fare={fare} sure={6100} aci={16} gecikme={120}><Yaprak boyut={b(0.15)} /></Suzen>
      <Suzen imlec={imlec} x={92} y={44} boyut={b(0.14)} derinlik={0.9} fare={fare} sure={5600} aci={20} gecikme={240}><MalzemeGlif id="M024" boyut={b(0.14)} /></Suzen>
      <Suzen imlec={imlec} x={10} y={66} boyut={b(0.17)} derinlik={1.7} fare={fare} sure={4800} aci={14} gecikme={360}><MalzemeGlif id="M019" boyut={b(0.17)} /></Suzen>
      {!kucuk ? <Suzen imlec={imlec} x={42} y={93} boyut={b(0.12)} derinlik={1.0} fare={fare} sure={5900} gecikme={480}><MalzemeGlif id="M014" boyut={b(0.12)} /></Suzen> : null}
      {!kucuk ? <Suzen imlec={imlec} x={26} y={88} boyut={b(0.1)} derinlik={2.0} fare={fare} sure={4400} aci={30} gecikme={600}><Karabiber boyut={b(0.1)} /></Suzen> : null}
      {!kucuk ? <Suzen imlec={imlec} x={56} y={2} boyut={b(0.09)} derinlik={2.1} fare={fare} sure={6600} aci={18} gecikme={720}><MalzemeGlif id="M008" boyut={b(0.09)} /></Suzen> : null}
      {!kucuk ? <Suzen imlec={imlec} x={3} y={42} boyut={b(0.08)} derinlik={2.3} fare={fare} sure={5000} aci={26} gecikme={840}><Yaprak boyut={b(0.08)} renk1="#9DBB6E" renk2="#4E7A38" /></Suzen> : null}
      {!kucuk ? <Suzen imlec={imlec} x={96} y={80} boyut={b(0.1)} derinlik={1.8} fare={fare} sure={5400} aci={22} gecikme={960}><MalzemeGlif id="M023" boyut={b(0.1)} /></Suzen> : null}
    </View>
  );
}


// ── Tarif oluşturma sahnesi ─────────────────────────────────────────────────────
// Tek bir ana döngü (t: 0→1) üzerinde: malzemeler sarmal çizerek merkeze akar (0–0.55), birleşme ışıması (0.5–0.65),
// tabak ve yemek katmanları belirir (0.55–0.8), buhar yükselir, döngü sonunda sahne yumuşakça sıfırlanır.
const DONGU_MS = 3600;

function BirlesenParca({ t, i, toplam, yaricap, boyut, children }: { t: SharedValue<number>; i: number; toplam: number; yaricap: number; boyut: number; children: ReactNode }) {
  const a0 = (i / Math.max(1, toplam)) * Math.PI * 2;
  const bas = (i / Math.max(1, toplam)) * 0.12;
  const st = useAnimatedStyle(() => {
    const p = Math.min(1, Math.max(0, (t.value - bas) / 0.45));
    const e = p * p * (3 - 2 * p);
    const aci = a0 + e * Math.PI * 1.5;
    const r = yaricap * (1 - e);
    return {
      opacity: interpolate(t.value, [0, 0.06, bas + 0.4, bas + 0.47], [0, 1, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: Math.cos(aci) * r },
        { translateY: Math.sin(aci) * r * 0.85 },
        { rotate: `${e * 260}deg` },
        { scale: interpolate(e, [0, 0.7, 1], [1, 0.75, 0.25]) },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: '50%', top: '50%', marginLeft: -boyut / 2, marginTop: -boyut / 2, width: boyut, height: boyut }, st]}>
      {children}
    </Animated.View>
  );
}

/** Seçilen malzemeler sarmal çizerek birleşir ve bir yemek tabağına dönüşür. İlerleme yüzdesi göstermez. */
export function PisirmeSahnesi({ malzemeler, boyut, koyu, tur = 'anaYemek' }: { malzemeler: { id: string; kategori?: string }[]; boyut: number; koyu: boolean; tur?: TabakTuru }) {
  const azalt = useHareketAzalt();
  const t = useDongu(DONGU_MS);
  const secili = malzemeler.slice(0, 8);
  const gb = Math.round(boyut * 0.16);
  const tb = Math.round(boyut * 0.62);
  const hedefSt = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.5, 0.6, 1], [0.9, 0.9, 0.2, 0.9]), transform: [{ rotate: `${t.value * 120}deg` }] }));
  const isimaSt = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.42, 0.55, 0.72], [0, 0.85, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(t.value, [0.42, 0.6, 0.72], [0.2, 1.1, 1.5], Extrapolation.CLAMP) }],
  }));
  const tabakSt = useAnimatedStyle(() => ({
    opacity: azalt ? 1 : interpolate(t.value, [0.5, 0.62, 0.92, 1], [0, 1, 1, 0], Extrapolation.CLAMP),
    transform: [{ scale: azalt ? 1 : interpolate(t.value, [0.5, 0.66, 1], [0.6, 1, 1.03], Extrapolation.CLAMP) }, { rotate: `${interpolate(t.value, [0.5, 0.7], [-30, 0], Extrapolation.CLAMP)}deg` }],
  }));
  const yemekSt = useAnimatedStyle(() => ({
    opacity: azalt ? 1 : interpolate(t.value, [0.58, 0.72, 0.92, 1], [0, 1, 1, 0], Extrapolation.CLAMP),
    transform: [{ scale: azalt ? 1 : interpolate(t.value, [0.58, 0.76], [0.4, 1], Extrapolation.CLAMP) }, { rotate: `${interpolate(t.value, [0.58, 0.8], [60, 0], Extrapolation.CLAMP)}deg` }],
  }));
  const buharSt = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0.68, 0.76, 0.92, 1], [0, 1, 1, 0], Extrapolation.CLAMP) }));
  const buharRenk = koyu ? '#E9E1D0' : '#BFB197';
  const ofset = (boyut - tb) / 2;

  return (
    <View style={{ width: boyut, height: boyut }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ position: 'absolute', left: ofset - 8, top: ofset - 8, width: tb + 16, height: tb + 16 }, hedefSt]}>
        <Svg width={tb + 16} height={tb + 16} viewBox="0 0 100 100">
          <Circle cx="50" cy="50" r="48" stroke={koyu ? '#5A544A' : '#C9B998'} strokeWidth={0.7} strokeDasharray="2 3" fill="none" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: boyut / 2 - tb * 0.35, top: boyut / 2 - tb * 0.35, width: tb * 0.7, height: tb * 0.7, borderRadius: tb, backgroundColor: '#F7B733' }, isimaSt]} />
      <Animated.View style={[{ position: 'absolute', left: ofset, top: ofset }, tabakSt]}>
        <Tabak boyut={tb} tur={tur} koyu={koyu} katman="zemin" />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: ofset, top: ofset }, yemekSt]}>
        <Tabak boyut={tb} tur={tur} koyu={koyu} katman="icerik" />
      </Animated.View>
      {azalt
        ? null
        : secili.map((m, i) => (
            <BirlesenParca key={m.id} t={t} i={i} toplam={secili.length} yaricap={boyut * 0.44} boyut={gb}>
              <MalzemeGlif id={m.id} kategori={m.kategori} boyut={gb} />
            </BirlesenParca>
          ))}
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: boyut, height: boyut }, buharSt]}>
        <Buhar x={44} y={12} boyut={boyut * 0.08} renk={buharRenk} gecikme={0} sure={2200} />
        <Buhar x={56} y={8} boyut={boyut * 0.09} renk={buharRenk} gecikme={700} sure={2200} />
      </Animated.View>
    </View>
  );
}

// ── "Nasıl çalışır" sahneleri ───────────────────────────────────────────────────
/** 1: Malzemeler sırayla belirip bir araya toplanır. */
export function AdimMalzeme({ boyut }: { boyut: number }) {
  const parca = [
    { id: 'M001', x: 26, y: 34 },
    { id: 'M014', x: 70, y: 30 },
    { id: 'M019', x: 48, y: 64 },
    { id: 'M024', x: 78, y: 70 },
  ];
  return (
    <View style={{ width: boyut, height: boyut }} pointerEvents="none">
      {parca.map((p, i) => (
        <Zipla key={p.id} x={p.x} y={p.y} boyut={boyut * 0.3} gecikme={i * 380}>
          <MalzemeGlif id={p.id} boyut={boyut * 0.3} />
        </Zipla>
      ))}
    </View>
  );
}

function Zipla({ x, y, boyut, gecikme, children }: { x: number; y: number; boyut: number; gecikme: number; children: ReactNode }) {
  const t = useDongu(3200, gecikme);
  const st = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.12, 0.8, 1], [0, 1, 1, 0]),
    transform: [{ translateY: interpolate(t.value, [0, 0.15, 0.25, 1], [18, -6, 0, 0]) }, { scale: interpolate(t.value, [0, 0.15, 0.25, 0.85, 1], [0.4, 1.08, 1, 1, 0.7]) }],
  }));
  return <Animated.View style={[{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -boyut / 2, marginTop: -boyut / 2 }, st]}>{children}</Animated.View>;
}

/** 3: Servise hazır tabak ve buhar. */
export function AdimServis({ boyut, koyu }: { boyut: number; koyu: boolean }) {
  const s = useSuzulme(5000);
  const st = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(s.value, [0, 1], [-6, 6])}deg` }] }));
  return (
    <View style={{ width: boyut, height: boyut }} pointerEvents="none">
      <Animated.View style={[{ position: 'absolute', left: boyut * 0.1, top: boyut * 0.14 }, st]}>
        <Tabak boyut={boyut * 0.8} tur="corba" koyu={koyu} />
      </Animated.View>
      <Buhar x={42} y={10} boyut={boyut * 0.1} renk={koyu ? '#E9E1D0' : '#BFB197'} gecikme={0} />
      <Buhar x={56} y={6} boyut={boyut * 0.11} renk={koyu ? '#E9E1D0' : '#BFB197'} gecikme={1200} />
    </View>
  );
}

// ── Tarif görseli (fotoğraf ↔ illüstrasyon) ─────────────────────────────────────
function karma(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return h;
}

/** Tarif için görsel: kayit.ts'de fotoğraf varsa fotoğraf, yoksa kategoriye özgü tabak illüstrasyonu. */
export function TarifGorseli({ tarifId, kategori, yukseklik, koyu, zemin, buhar = false }: {
  tarifId: string; kategori: string; yukseklik: number; koyu: boolean; zemin?: string; buhar?: boolean;
}) {
  const foto = TARIF_FOTOGRAFLARI[tarifId];
  if (foto) {
    return <Image source={foto} style={{ width: '100%', height: yukseklik }} resizeMode="cover" accessibilityIgnoresInvertColors />;
  }
  const tabak = Math.round(yukseklik * 0.86);
  const tur = kategoriTuru(kategori);
  // Tarife özel kompozisyon: kategori tabağı + tarifin en baskın malzemeleri tabağın çevresinde.
  // Malzeme seti ve yerleşim tarif kimliğinden türetildiği için her tarifin görseli farklıdır.
  const tarif = tarifBul(tarifId);
  const ana = tarif ? anaMalzemeler(tarif, 4).filter((id) => MALZEME_CIZIMLERI[id]) : [];
  const tohum = karma(tarifId);
  const glif = Math.round(yukseklik * 0.27);
  return (
    <View
      style={{ width: '100%', height: yukseklik, backgroundColor: zemin ?? (koyu ? '#1E2720' : KATEGORI_RENK_ACIK[kategori] ?? '#EAE2D3'), alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={{ transform: [{ rotate: `${tohum % 60 - 30}deg` }] }}>
        <Tabak boyut={tabak} tur={tur} koyu={koyu} />
      </View>
      {ana.map((id, i) => {
        // Tabağın sağ/sol kenarlarına yarım taşan yerleşim; açı tarif kimliğine göre kayar.
        const aci = ((tohum % 90) + i * (360 / Math.max(ana.length, 1)) + 20) * (Math.PI / 180);
        const yaricap = tabak * 0.5;
        const Cizim = MALZEME_CIZIMLERI[id];
        return (
          <View
            key={id}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              marginLeft: Math.cos(aci) * yaricap * 1.08 - glif / 2,
              marginTop: Math.sin(aci) * yaricap * 0.86 - glif / 2,
              transform: [{ rotate: `${(tohum * (i + 3)) % 40 - 20}deg` }],
              opacity: koyu ? 0.92 : 1,
            }}
          >
            <Cizim b={glif} />
          </View>
        );
      })}
      {buhar && (tur === 'corba' || tur === 'anaYemek') ? (
        <>
          <Buhar x={46} y={14} boyut={yukseklik * 0.12} renk={koyu ? '#E9E1D0' : '#FFFFFF'} />
          <Buhar x={56} y={10} boyut={yukseklik * 0.13} renk={koyu ? '#E9E1D0' : '#FFFFFF'} gecikme={1400} />
        </>
      ) : null}
    </View>
  );
}
