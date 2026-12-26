// V2 sinematik vitrin: altı yemek dünyası arasında geçiş yapan, tam ekran hissi veren sahne.
// Her geçişte zemin ve ışık değişir, tabak sinematik bir dönüşle yer değiştirir, vitrin tarifinin GERÇEK
// malzemeleri bağımsız derinliklerde süzülür, başlık ve metinler sırayla akar. Fare paralaksı (web),
// parmakla kaydırma (dokunmatik), klavye okları ve otomatik oynatma (hareketi azalt açıkken kapalı) desteklenir.
// Tabak ve malzemeler özgün vektör çizimlerdir; gorsel/kayit.ts'ye tarif fotoğrafı eklenirse tabak yerine o kullanılır.
import { forwardRef, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, interpolate, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { DUNYALAR, dunyaOzeti, type DunyaOzeti, type DunyaPalet } from '../../lib/dunyalar';
import { KATALOG_BY_ID } from '../../lib/tarifVeri';
import { useUygulama } from '../../lib/uygulama';
import { GENIS_ALAN, YAZI } from '../../lib/tema';
import { KaydirmaCtx, useFareKonumu, useHareketAzalt, useSuzulme } from '../../lib/hareket';
import { useSahneBosluk } from '../../lib/gezinme';
import { MALZEME_CIZIMLERI } from '../../gorsel/malzemeler';
import { TARIF_FOTOGRAFLARI } from '../../gorsel/kayit';
import { Tabak, kategoriTuru } from '../../gorsel/parcalar';
import { VitrinTabagi, vitrinTabagiVar } from '../../gorsel/vitrinTabaklari';

const OTOMATIK_MS = 8000;
const GECIS_MS = 1150;
const WEB = Platform.OS === 'web';
type Fare = { fx: SharedValue<number>; fy: SharedValue<number> };

// Süzülen malzemelerin tabağa göre yerleşimi: açı (derece), uzaklık (tabak yarıçapı katı), boyut katı, derinlik.
const YUVALAR: { a: number; r: number; b: number; d: number }[] = [
  { a: -150, r: 1.18, b: 0.3, d: 1.6 },
  { a: -60, r: 1.12, b: 0.24, d: 0.8 },
  { a: -8, r: 1.22, b: 0.34, d: 1.9 },
  { a: 48, r: 1.08, b: 0.22, d: 0.7 },
  { a: 118, r: 1.2, b: 0.32, d: 1.4 },
  { a: 168, r: 1.06, b: 0.2, d: 0.6 },
  { a: -105, r: 1.36, b: 0.18, d: 2.3 },
];

const OZETLER: DunyaOzeti[] = DUNYALAR.map((d) => dunyaOzeti(d, (id) => !!MALZEME_CIZIMLERI[id]));

export function Vitrin() {
  const { koyu } = useUygulama();
  const { width, height } = useWindowDimensions();
  const azalt = useHareketAzalt();
  const bosluk = useSahneBosluk();
  const kaydirma = useContext(KaydirmaCtx);
  const fare = useFareKonumu();
  const genis = width >= 900;
  const kenar = genis ? 16 : 8;
  // İlk (statik) çizimde genişlik 0 gelebilir: negatif ölçü üretmemek için alt sınır.
  const sahneG = Math.max(320, width - kenar * 2);
  const sahneYGenis = Math.max(600, Math.min(880, height - bosluk.ust - 14));
  // Dar ekranda sahne yüksekliği içeriğe göre ölçülür (metin akışta, tabak üst alanda).
  const [olcuY, setOlcuY] = useState(760);
  const sahneY = genis ? sahneYGenis : olcuY;

  const [aktif, setAktif] = useState(0);
  const [onceki, setOnceki] = useState<number | null>(null);
  const [yon, setYon] = useState(1);
  const [yaziIndeks, setYaziIndeks] = useState(0);
  const [otomatik, setOtomatik] = useState(!azalt);
  const [duraklat, setDuraklat] = useState(false);
  const gecis = useSharedValue(1);
  const yazi = useSharedValue(1);
  const ilerleme = useSharedValue(0);
  const aktifRef = useRef(0);

  const bitti = useCallback(() => setOnceki(null), []);
  const yaziDegis = useCallback((i: number) => setYaziIndeks(i), []);

  const git = useCallback(
    (hedef: number, kullanici = true) => {
      const n = OZETLER.length;
      const yeni = ((hedef % n) + n) % n;
      const eski = aktifRef.current;
      if (yeni === eski) return;
      if (kullanici) setOtomatik(false);
      const d = (yeni - eski + n) % n <= n / 2 ? 1 : -1;
      aktifRef.current = yeni;
      setYon(d);
      setOnceki(eski);
      setAktif(yeni);
      if (azalt) {
        gecis.value = 1;
        setOnceki(null);
        setYaziIndeks(yeni);
        return;
      }
      gecis.value = 0;
      gecis.value = withTiming(1, { duration: GECIS_MS, easing: Easing.bezier(0.65, 0, 0.2, 1) }, (ok) => {
        if (ok) runOnJS(bitti)();
      });
      // Metin önce çıkar, içerik ortada değişir, sonra satır satır girer.
      yazi.value = withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }, (ok) => {
        if (!ok) return;
        runOnJS(yaziDegis)(yeni);
        yazi.value = withDelay(80, withTiming(1, { duration: 900, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }));
      });
    },
    [azalt, bitti, yaziDegis]
  );
  const ileri = useCallback(() => git(aktifRef.current + 1), [git]);
  const geri = useCallback(() => git(aktifRef.current - 1), [git]);

  // Otomatik oynatma: hareketi azalt, kullanıcı etkileşimi, imleç sahnedeyken veya sahne ekrandan çıkınca durur.
  const [gorunur, setGorunur] = useState(true);
  useAnimatedReaction(
    () => (kaydirma ? kaydirma.scrollY.value < sahneY * 0.6 : true),
    (g, o) => {
      if (g !== o) runOnJS(setGorunur)(g);
    },
    [sahneY]
  );
  const oynuyor = otomatik && !azalt && !duraklat && gorunur;
  useEffect(() => {
    if (!oynuyor) {
      cancelAnimation(ilerleme);
      return;
    }
    const kalan = (1 - ilerleme.value) * OTOMATIK_MS;
    ilerleme.value = withTiming(1, { duration: kalan, easing: Easing.linear }, (ok) => {
      if (ok) runOnJS(otomatikIleri)();
    });
    return () => cancelAnimation(ilerleme);
  }, [oynuyor, aktif]);
  function otomatikIleri() {
    ilerleme.value = 0;
    git(aktifRef.current + 1, false);
  }
  useEffect(() => {
    ilerleme.value = 0;
  }, [aktif]);
  useEffect(() => {
    if (azalt) setOtomatik(false);
  }, [azalt]);

  // Klavye: sahne görünürken ← / → (yazı alanındayken devre dışı).
  useEffect(() => {
    if (!WEB || typeof window === 'undefined') return;
    const tus = (e: KeyboardEvent) => {
      const h = e.target as HTMLElement | null;
      if (h && (h.tagName === 'INPUT' || h.tagName === 'TEXTAREA' || h.isContentEditable)) return;
      if (!gorunur || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); ileri(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); geri(); }
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [gorunur, ileri, geri]);

  // Parmakla yatay kaydırma (dikey kaydırmayı engellemez).
  const surukle = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 16 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
        onPanResponderTerminationRequest: () => true,
        onPanResponderRelease: (_, g) => {
          if (g.dx < -50 || g.vx < -0.5) ileri();
          else if (g.dx > 50 || g.vx > 0.5) geri();
        },
      }),
    [ileri, geri]
  );

  const o = OZETLER[aktif];
  const p = koyu ? o.dunya.koyu : o.dunya.acik;
  const yo = OZETLER[yaziIndeks];
  const yp = koyu ? yo.dunya.koyu : yo.dunya.acik;
  const ustAlan = genis ? 0 : Math.round(Math.min(sahneG * 0.92, 440));
  const tabakCap = genis ? Math.min(sahneY * 0.7, sahneG * 0.4, 620) : Math.min(sahneG * 0.66, 340);
  const tabakX = genis ? sahneG * 0.69 : sahneG / 2;
  const tabakY = genis ? sahneY * 0.47 : ustAlan * 0.52 + 6;

  return (
    <View style={{ paddingHorizontal: kenar, marginTop: genis ? -4 : 0, marginBottom: genis ? 28 : 18, zIndex: 2 }}>
      <View
        {...surukle.panHandlers}
        onPointerEnter={(e) => e.nativeEvent.pointerType === 'mouse' && setDuraklat(true)}
        onPointerLeave={() => setDuraklat(false)}
        role="region"
        accessibilityLabel="Yemek dünyaları vitrini"
        onLayout={genis ? undefined : (e) => { const h = Math.round(e.nativeEvent.layout.height); if (Math.abs(h - olcuY) > 2) setOlcuY(h); }}
        style={{ height: genis ? sahneY : undefined, minHeight: genis ? undefined : ustAlan + 300, borderRadius: genis ? 34 : 26, overflow: 'hidden', backgroundColor: p.zemin }}
      >
        {onceki !== null ? (
          <SahneKatmani key={`k${onceki}`} ozet={OZETLER[onceki]} palet={koyu ? OZETLER[onceki].dunya.koyu : OZETLER[onceki].dunya.acik} rol="cikis" gecis={gecis} yon={yon} fare={fare} azalt={azalt} g={sahneG} y={sahneY} cap={tabakCap} cx={tabakX} cy={tabakY} koyu={koyu} />
        ) : null}
        <SahneKatmani key={`k${aktif}`} ozet={o} palet={p} rol="giris" gecis={gecis} yon={yon} fare={fare} azalt={azalt} g={sahneG} y={sahneY} cap={tabakCap} cx={tabakX} cy={tabakY} koyu={koyu} />

        <Metinler ozet={yo} palet={yp} yazi={yazi} genis={genis} sahneG={sahneG} sahneY={sahneY} indeks={yaziIndeks} ustAlan={ustAlan} />

        <Secici aktif={aktif} git={git} ileri={ileri} geri={geri} palet={p} genis={genis} ilerleme={ilerleme} oynuyor={oynuyor} otomatik={otomatik} otomatikDegistir={() => setOtomatik((v) => !v)} azalt={azalt} />
      </View>
    </View>
  );
}

/** Bir dünyanın görsel katmanı: zemin, ışık, tabak, süzülen malzemeler. Giriş/çıkış aynı paylaşılan değerle sürülür. */
const SahneKatmani = memo(function SahneKatmani({ ozet, palet, rol, gecis, yon, fare, azalt, g, y, cap, cx, cy, koyu }: {
  ozet: DunyaOzeti; palet: DunyaPalet; rol: 'giris' | 'cikis'; gecis: SharedValue<number>; yon: number; fare: Fare; azalt: boolean;
  g: number; y: number; cap: number; cx: number; cy: number; koyu: boolean;
}) {
  const giris = rol === 'giris';
  const id = `${ozet.dunya.id}-${rol}`;
  const kap = useAnimatedStyle(() => ({
    opacity: giris ? interpolate(gecis.value, [0, 0.55], [0, 1], 'clamp') : interpolate(gecis.value, [0.25, 0.9], [1, 0], 'clamp'),
  }));
  // Tabak: giren tabak yandan dönerek ve büyüyerek gelir; çıkan karşı yöne döner ve kayar.
  const tabak = useAnimatedStyle(() => {
    const t = gecis.value;
    const k = giris ? 1 - t : t; // 0 = yerinde
    const isaret = giris ? yon : -yon;
    return {
      opacity: giris ? interpolate(t, [0.15, 0.6], [0, 1], 'clamp') : interpolate(t, [0, 0.55], [1, 0], 'clamp'),
      transform: [
        { translateX: isaret * k * cap * 0.55 + fare.fx.value * 10 },
        { translateY: k * cap * 0.06 + fare.fy.value * 8 },
        { rotate: `${isaret * k * 70}deg` },
        { scale: 1 - k * (giris ? 0.22 : 0.12) },
      ],
    };
  });
  const isik = useAnimatedStyle(() => ({ transform: [{ translateX: fare.fx.value * -26 }, { translateY: fare.fy.value * -18 }, { scale: giris ? interpolate(gecis.value, [0, 1], [0.8, 1]) : 1 }] }));
  // Tabağın kendi ekseninde çok yavaş dönüşü (canlılık); hareketi azalt açıkken yok.
  const don = useSharedValue(0);
  useEffect(() => {
    if (azalt) return;
    don.value = withRepeat(withTiming(360, { duration: 140000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(don);
  }, [azalt]);
  const donus = useAnimatedStyle(() => ({ transform: [{ rotate: `${don.value}deg` }] }));
  const foto = TARIF_FOTOGRAFLARI[ozet.vitrin.id];

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: g, height: y }, kap]}>
      {/* Zemin: iki tonlu derinlik + köşe gölgesi */}
      <Svg width={g} height={y} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id={`z-${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={palet.zemin} />
            <Stop offset="1" stopColor={palet.zemin2} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={g} height={y} fill={`url(#z-${id})`} />
      </Svg>
      {/* Sahne ışığı: tabağın arkasında, fareye ters yönde kayar */}
      <Animated.View style={[{ position: 'absolute', left: cx - cap * 1.1, top: cy - cap * 1.1, width: cap * 2.2, height: cap * 2.2 }, isik]}>
        <Svg width={cap * 2.2} height={cap * 2.2}>
          <Defs>
            <RadialGradient id={`i-${id}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={palet.isik} stopOpacity={koyu ? 0.75 : 0.6} />
              <Stop offset="0.45" stopColor={palet.isik} stopOpacity={koyu ? 0.28 : 0.22} />
              <Stop offset="1" stopColor={palet.isik} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width={cap * 2.2} height={cap * 2.2} fill={`url(#i-${id})`} />
        </Svg>
      </Animated.View>
      {/* Tabak gölgesi + tabak */}
      <Animated.View style={[{ position: 'absolute', left: cx - cap / 2, top: cy - cap / 2, width: cap, height: cap }, tabak]}>
        <Svg width={cap * 1.2} height={cap * 1.2} style={{ position: 'absolute', left: -cap * 0.06, top: cap * 0.02 }}>
          <Defs>
            <RadialGradient id={`g-${id}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0.6" stopColor="#000000" stopOpacity={koyu ? 0.55 : 0.28} />
              <Stop offset="1" stopColor="#000000" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={cap * 0.62} cy={cap * 0.66} rx={cap * 0.56} ry={cap * 0.54} fill={`url(#g-${id})`} />
        </Svg>
        <Animated.View style={donus}>
          {foto ? (
            <Image source={foto} style={{ width: cap, height: cap, borderRadius: cap / 2 }} resizeMode="cover" accessibilityIgnoresInvertColors />
          ) : vitrinTabagiVar(ozet.dunya.id) ? (
            <VitrinTabagi dunya={ozet.dunya.id} boyut={cap} />
          ) : (
            <Tabak boyut={cap} tur={kategoriTuru(ozet.vitrin.kategori)} koyu={koyu} />
          )}
        </Animated.View>
      </Animated.View>
      {/* Süzülen gerçek malzemeler */}
      {ozet.malzemeler.map((mid, i) => (
        <Suzen key={mid} mid={mid} i={i} giris={giris} gecis={gecis} fare={fare} cap={cap} cx={cx} cy={cy} g={g} />
      ))}
    </Animated.View>
  );
});

/** Tek bir malzeme: kendi derinliğinde süzülür, fareye derinliğiyle orantılı tepki verir, geçişte uçarak girer/çıkar. */
function Suzen({ mid, i, giris, gecis, fare, cap, cx, cy, g }: { mid: string; i: number; giris: boolean; gecis: SharedValue<number>; fare: Fare; cap: number; cx: number; cy: number; g: number }) {
  const yuva = YUVALAR[i % YUVALAR.length];
  const s = useSuzulme(3600 + i * 520, i * 260);
  const boyut = Math.round(cap * yuva.b);
  const aci = (yuva.a * Math.PI) / 180;
  const R = (cap / 2) * yuva.r;
  // Sahne kenarlarından taşmasın (yukarıda üst gezinme, altta seçici var).
  const x = Math.max(boyut * 0.55, Math.min(g - boyut * 0.55, cx + Math.cos(aci) * R));
  const yk = Math.max(boyut * 0.6 + 8, cy + Math.sin(aci) * R * 0.92);
  const disX = Math.cos(aci);
  const disY = Math.sin(aci);
  const st = useAnimatedStyle(() => {
    const t = gecis.value;
    // Giriş: dışarıdan, sıralı gecikmeyle; çıkış: dışarıya savrulur.
    const bas = 0.12 + i * 0.05;
    const k = giris ? 1 - interpolate(t, [bas, Math.min(1, bas + 0.55)], [0, 1], 'clamp') : interpolate(t, [0, 0.7], [0, 1], 'clamp');
    const uzak = cap * 0.9 * k;
    return {
      opacity: 1 - k,
      transform: [
        { translateX: disX * uzak + fare.fx.value * yuva.d * 22 },
        { translateY: disY * uzak + fare.fy.value * yuva.d * 16 + interpolate(s.value, [0, 1], [-10, 10]) * yuva.d },
        { rotate: `${interpolate(s.value, [0, 1], [-12, 12]) + k * (giris ? -120 : 120)}deg` },
        { scale: 1 - k * 0.4 },
      ],
    };
  });
  const Cizim = MALZEME_CIZIMLERI[mid];
  if (!Cizim) return null;
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x - boyut / 2, top: yk - boyut / 2, width: boyut, height: boyut }, st]}
      accessibilityLabel={KATALOG_BY_ID[mid]?.ad}
    >
      <Cizim b={boyut} />
    </Animated.View>
  );
}

/** Başlık, açıklama, vitrin tarifi ve bağlantılar. Satırlar sırayla akar. */
function Metinler({ ozet, palet, yazi, genis, sahneG, sahneY, indeks, ustAlan }: { ozet: DunyaOzeti; palet: DunyaPalet; yazi: SharedValue<number>; genis: boolean; sahneG: number; sahneY: number; indeks: number; ustAlan: number }) {
  const d = ozet.dunya;
  const t = ozet.vitrin;
  const satir = (n: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useAnimatedStyle(() => {
      const v = interpolate(yazi.value, [n * 0.08, Math.min(1, n * 0.08 + 0.6)], [0, 1], 'clamp');
      return { opacity: v, transform: [{ translateY: (1 - v) * 26 }] };
    });
  const s0 = satir(0), s1 = satir(1), s2 = satir(2), s3 = satir(3), s4 = satir(4);
  const baslikBoy = genis ? Math.round(Math.min(150, sahneG * 0.085, sahneY * 0.17)) : Math.round(Math.min(68, sahneG * 0.16));
  const alanG = genis ? Math.min(sahneG * 0.46, 600) : sahneG - 40;
  const numara = String(indeks + 1).padStart(2, '0');
  return (
    <View
      pointerEvents="box-none"
      style={
        genis
          ? { position: 'absolute', left: Math.max(40, (sahneG - GENIS_ALAN) / 2 + 40), width: alanG, top: sahneY * 0.13, gap: 18 }
          : { paddingTop: ustAlan, paddingHorizontal: 20, gap: 12 }
      }
    >
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, s0]}>
        <Text style={{ fontFamily: YAZI.govde, fontSize: 12, letterSpacing: 2.4, fontWeight: '700', color: palet.vurgu }}>{numara} / 06</Text>
        <View style={{ width: genis ? 36 : 20, height: 1, backgroundColor: palet.soluk, opacity: 0.6 }} />
        <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: YAZI.govde, fontSize: genis ? 12 : 11, letterSpacing: genis ? 2.4 : 1.6, fontWeight: '700', color: palet.soluk, textTransform: 'uppercase' }}>{ozet.tarifSayisi} tarif · ort. {ozet.ortalamaSure} dk</Text>
      </Animated.View>
      <Animated.View style={s1} accessibilityRole="header" accessibilityLiveRegion="polite">
        <Text style={{ fontFamily: YAZI.gosteri, fontSize: baslikBoy, lineHeight: baslikBoy * 0.98, fontWeight: '500', color: palet.metin, letterSpacing: -baslikBoy * 0.035 }}>{d.baslik[0]}</Text>
        <Text style={{ fontFamily: YAZI.gosteri, fontStyle: 'italic', fontSize: baslikBoy * 0.62, lineHeight: baslikBoy * 0.72, fontWeight: '300', color: palet.vurgu, letterSpacing: -baslikBoy * 0.01, marginLeft: baslikBoy * 0.06 }}>{d.baslik[1]}</Text>
      </Animated.View>
      <Animated.View style={s2}>
        <Text style={{ fontFamily: YAZI.govde, fontSize: genis ? 17 : 15, lineHeight: genis ? 27 : 22, color: palet.soluk, maxWidth: 440 }}>{d.aciklama}</Text>
      </Animated.View>
      <Animated.View style={[{ gap: 6 }, s3]}>
        {genis ? <Text style={{ fontFamily: YAZI.govde, fontSize: 11, letterSpacing: 2, fontWeight: '700', color: palet.soluk, textTransform: 'uppercase' }}>Vitrindeki tarif</Text> : null}
        <Text style={{ fontFamily: YAZI.gosteri, fontSize: genis ? 28 : 22, fontWeight: '500', color: palet.metin, letterSpacing: -0.5 }}>{t.ad}</Text>
        <Text style={{ fontFamily: YAZI.govde, fontSize: 13, color: palet.soluk }}>{t.hazirlamaSuresi} dk · {t.porsiyonSayisi} porsiyon · {t.zorluk} · {t.malzemeler.length} malzeme</Text>
      </Animated.View>
      <Animated.View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: genis ? 18 : 12 }, s4]}>
        <Link href={`/tarif/${t.id}`} asChild>
          <Dugme etiket="Tarifi incele" erisim={`${t.ad} tarifini incele`} palet={palet} genis={genis} />
        </Link>
        <Link href={{ pathname: '/tarifler', params: { dunya: d.id } } as never} asChild>
          <MetinBaglanti etiket={`${ozet.tarifSayisi} tarifin tümü`} erisim={`${d.ad} dünyasındaki ${ozet.tarifSayisi} tarifin tümü`} palet={palet} />
        </Link>
      </Animated.View>
      {genis ? (
        <Animated.View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 4 }, s4]}>
          <Text style={{ fontFamily: YAZI.govde, fontSize: 12, color: palet.soluk }}>Ayrıca:</Text>
          {ozet.digerleri.map((x, i) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Link href={`/tarif/${x.id}`} asChild>
                <MetinBaglanti etiket={x.ad} erisim={`${x.ad} tarifi`} palet={palet} kucuk />
              </Link>
              {i < ozet.digerleri.length - 1 ? <Text style={{ color: palet.soluk, fontSize: 12 }}>·</Text> : null}
            </View>
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

type BaglantiProps = { onPress?: () => void; href?: string; etiket: string; erisim: string; palet: DunyaPalet };

/** Birincil düğme (Link asChild ile bağlantıya dönüşür; onPress/href Link'ten gelir). */
const Dugme = forwardRef<View, BaglantiProps & { genis: boolean }>(function Dugme({ etiket, erisim, palet, genis, ...rest }, ref) {
  const [ustunde, setUstunde] = useState(false);
  const [basili, setBasili] = useState(false);
  return (
    <Pressable
      ref={ref}
      {...rest}
      onHoverIn={() => setUstunde(true)}
      onHoverOut={() => setUstunde(false)}
      onPressIn={() => setBasili(true)}
      onPressOut={() => setBasili(false)}
      accessibilityRole="link"
      accessibilityLabel={erisim}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: genis ? 52 : 46, paddingHorizontal: genis ? 26 : 20, borderRadius: 999, backgroundColor: palet.dugmeZemin, transform: [{ scale: basili ? 0.97 : ustunde ? 1.03 : 1 }] }}
    >
      <Text style={{ fontFamily: YAZI.govde, fontSize: 15, fontWeight: '800', color: palet.dugmeMetin }}>{etiket}</Text>
      <Ionicons name="arrow-forward" size={17} color={palet.dugmeMetin} />
    </Pressable>
  );
});

/** Alt çizgili metin bağlantısı. */
const MetinBaglanti = forwardRef<View, BaglantiProps & { kucuk?: boolean }>(function MetinBaglanti({ etiket, erisim, palet, kucuk, ...rest }, ref) {
  const [ustunde, setUstunde] = useState(false);
  return (
    <Pressable ref={ref} {...rest} onHoverIn={() => setUstunde(true)} onHoverOut={() => setUstunde(false)} accessibilityRole="link" accessibilityLabel={erisim} style={{ paddingVertical: kucuk ? 2 : 8, borderBottomWidth: 1, borderBottomColor: ustunde ? palet.metin : kucuk ? 'transparent' : palet.soluk }}>
      <Text style={{ fontFamily: YAZI.govde, fontSize: kucuk ? 12 : 14, fontWeight: '700', color: palet.metin }}>{etiket}</Text>
    </Pressable>
  );
});

/** Dünya seçici: numaralı sekmeler + otomatik oynatma ilerlemesi + oklar. */
function Secici({ aktif, git, ileri, geri, palet, genis, ilerleme, oynuyor, otomatik, otomatikDegistir, azalt }: {
  aktif: number; git: (i: number) => void; ileri: () => void; geri: () => void; palet: DunyaPalet; genis: boolean;
  ilerleme: SharedValue<number>; oynuyor: boolean; otomatik: boolean; otomatikDegistir: () => void; azalt: boolean;
}) {
  const cubuk = useAnimatedStyle(() => ({ transform: [{ scaleX: ilerleme.value }] }));
  const Ok = ({ yon }: { yon: 1 | -1 }) => (
    <Pressable
      onPress={yon === 1 ? ileri : geri}
      accessibilityRole="button"
      accessibilityLabel={yon === 1 ? 'Sonraki yemek dünyası' : 'Önceki yemek dünyası'}
      style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => ({ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: palet.soluk, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? palet.metin : 'transparent', transform: [{ scale: pressed ? 0.94 : 1 }] })}
    >
      {({ hovered }: { hovered?: boolean }) => <Ionicons name={yon === 1 ? 'arrow-forward' : 'arrow-back'} size={18} color={hovered ? palet.zemin : palet.metin} />}
    </Pressable>
  );
  return (
    <View pointerEvents="box-none" style={genis ? { position: 'absolute', left: 40, right: 40, bottom: 28, flexDirection: 'row', alignItems: 'center', gap: 22 } : { marginTop: 22, marginHorizontal: 16, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row', gap: genis ? 6 : 4 }}>
        {DUNYALAR.map((d, i) => {
          const on = i === aktif;
          return (
            <Pressable
              key={d.id}
              onPress={() => git(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              aria-selected={on}
              accessibilityLabel={`${d.ad} dünyası`}
              style={({ hovered }: { hovered?: boolean }) => ({ flex: 1, paddingTop: 12, paddingBottom: 4, opacity: on ? 1 : hovered ? 0.9 : 0.62 })}
            >
              <View style={{ height: 2, backgroundColor: palet.soluk, opacity: 0.35, borderRadius: 1, overflow: 'hidden' }} />
              {on ? (
                <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 12, height: 2, backgroundColor: palet.metin, borderRadius: 1, transformOrigin: 'left' } as object, otomatik && !azalt ? cubuk : null]} />
              ) : null}
              {genis ? (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'baseline' }}>
                  <Text style={{ fontFamily: YAZI.govde, fontSize: 11, fontWeight: '700', color: palet.soluk }}>{String(i + 1).padStart(2, '0')}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: YAZI.govde, fontSize: 13, fontWeight: on ? '800' : '600', color: palet.metin }}>{d.ad}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      {!azalt ? (
        <Pressable onPress={otomatikDegistir} accessibilityRole="button" accessibilityLabel={oynuyor ? 'Otomatik geçişi durdur' : 'Otomatik geçişi başlat'} hitSlop={8} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={otomatik ? 'pause' : 'play'} size={16} color={palet.metin} />
        </Pressable>
      ) : null}
      <Ok yon={-1} />
      <Ok yon={1} />
    </View>
  );
}
