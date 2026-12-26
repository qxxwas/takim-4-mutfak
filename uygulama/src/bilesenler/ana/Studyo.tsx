// Yapay zekâ tarif stüdyosu: kiler (arama, kategoriler, 68 malzemenin özgün çizimleri) + tezgâh (katmanlı kase,
// seçilenler, stoktan ekleme, isteğe bağlı seçimler ve "Yapay zekâ ile tarif oluştur").
// Masaüstünde %65 / %35; mobilde kiler üstte, tezgâh altta, ayrıca ekranın altında sabit kase çubuğu.
// Kasedeki karıştırma yalnızca istek sürdüğü sürece döner; tabak, yanıt geldikten sonra oluşur (sahte ilerleme yok).
import { forwardRef, memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type NativeSyntheticEvent, type TextInputKeyPressEventData } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  ZoomIn,
  ZoomOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '../../lib/ikon';
import { GENIS_ALAN, GOLGE, YAZI } from '../../lib/tema';
import { KATEGORI_BY_ID, MALZEME_ADLARI, TARIFLER, useUygulama } from '../../lib/uygulama';
import { KATEGORILER as TARIF_KATEGORILERI } from '../../lib/tarifVeri';
import { AnimatedPressable, YAY, useEgim, useHareketAzalt, useMiknatis, useYayBasma, WEB } from '../../lib/hareket';
import { MalzemeGlif } from '../../gorsel/sahneler';
import { Kase, KASE_KAPASITE, type KaseAsamasi, type KaseRenk } from '../../gorsel/Kase';
import { kategoriTuru } from '../../gorsel/parcalar';
import { KAT_RENK, MALZEME_KATEGORILERI, TUM_MALZEMELER, norm, useSktYaklasan, useStoktakiler, type Ayarla, type Malzeme } from './MalzemeSecici';
import { olc, useUcus } from './Ucus';
import { secenegeUygun, type StudyoSecenek, type Uretim } from './TarifSonuclari';

const SURELER = [15, 30, 45, 60];
const BUTCELER = [100, 250, 500];
const PORSIYON_UST = 12;
type Tarif = (typeof TARIFLER)[number];

/** Web'de bir öğeyi görünür alana kaydırır (hareketi azalt açıksa animasyonsuz). */
export function gorunumeKaydir(ref: RefObject<View>, azalt: boolean, blok: 'center' | 'start' = 'center') {
  if (!WEB) return;
  (ref.current as unknown as { scrollIntoView?: (o: object) => void } | null)?.scrollIntoView?.({ behavior: azalt ? 'auto' : 'smooth', block: blok });
}

function ayniKume(a: string[], b: string[]) {
  return a.length === b.length && a.every((x) => b.includes(x));
}

export interface StudyoProps {
  secili: string[];
  setSecili: Ayarla;
  secenek: StudyoSecenek;
  setSecenek: (f: (s: StudyoSecenek) => StudyoSecenek) => void;
  uretim: Uretim;
  /** Tabak için öne çıkan tarif (yanıt geldikten sonra) */
  ilkTarif: Tarif | null;
  olustur: () => void;
  /** Tabak animasyonu bitince (sonuçlara kaydırmak için) */
  tabakHazir: () => void;
  sonuclaraGit: () => void;
  /** Tezgâhtaki oluştur düğmesi görünür mü (mobil alt çubuk için) */
  ctaGorunur: (g: boolean) => void;
  tezgahRef: RefObject<View>;
}

export const TarifStudyosu = memo(forwardRef<TextInput, StudyoProps>(function TarifStudyosu(p, aramaRef) {
  const { width, height } = useWindowDimensions();
  const genis = width >= 980;
  const [yeniGelenler] = useState(() => new Set<string>());
  const yukleniyor = p.uretim.durum === 'yukleniyor';
  const yukleniyorRef = useRef(yukleniyor);
  yukleniyorRef.current = yukleniyor;
  const { setSecili } = p;

  // Kararlı işlevler: kilerdeki karolar memo'ludur; işlev kimliği değişmezse yalnızca seçimi değişen karo yeniden çizilir.
  const ekle = useCallback(
    (id: string, ucusla: boolean) => {
      if (yukleniyorRef.current) return;
      if (ucusla) yeniGelenler.add(id);
      else yeniGelenler.delete(id);
      setSecili((s) => (s.includes(id) ? s : [...s, id]));
    },
    [setSecili, yeniGelenler]
  );
  const cikar = useCallback(
    (id: string) => {
      if (yukleniyorRef.current) return;
      yeniGelenler.delete(id);
      setSecili((s) => s.filter((x) => x !== id));
    },
    [setSecili, yeniGelenler]
  );

  const panelYukseklik = Math.max(600, Math.min(720, height - 150));

  return (
    <View style={{ paddingHorizontal: genis ? 32 : 12, paddingBottom: genis ? 40 : 20 }}>
      <View
        style={{
          width: '100%',
          maxWidth: GENIS_ALAN,
          alignSelf: 'center',
          flexDirection: genis ? 'row' : 'column',
          gap: genis ? 18 : 14,
          minHeight: genis ? panelYukseklik : undefined,
        }}
      >
        <View style={genis ? { flex: 65, minWidth: 0, position: 'relative' } : undefined}>
          {/* Masaüstünde kiler, tezgâhın yüksekliğine sabitlenir ve kendi içinde kayar. */}
          <View style={genis ? { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } : undefined}>
            <Kiler ref={aramaRef} genis={genis} secili={p.secili} ekle={ekle} cikar={cikar} kilitli={yukleniyor} />
          </View>
        </View>
        <View ref={p.tezgahRef} collapsable={false} style={genis ? { flex: 35, minWidth: 0 } : undefined}>
          <Tezgah {...p} genis={genis} cikar={cikar} ekle={ekle} yeniGelenler={yeniGelenler} />
        </View>
      </View>
    </View>
  );
}));

// ── Kiler ──────────────────────────────────────────────────────────────────────
const Kiler = memo(forwardRef<TextInput, { genis: boolean; secili: string[]; ekle: (id: string, ucusla: boolean) => void; cikar: (id: string) => void; kilitli: boolean }>(function Kiler(
  { genis, secili, ekle, cikar, kilitli },
  aramaRef
) {
  const { R } = useUygulama();
  const { uc } = useUcus();
  const { width } = useWindowDimensions();
  const stokta = useStoktakiler();
  const sktYakin = useSktYaklasan();
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState<string>('Tümü');
  const [hepsi, setHepsi] = useState(false);
  const [izgaraGenislik, setIzgaraGenislik] = useState(0);
  const [odakta, setOdakta] = useState(false);

  const stokSet = useMemo(() => new Set(stokta), [stokta]);
  const seciliSet = useMemo(() => new Set(secili), [secili]);
  const q = norm(arama);
  // Arama metinleri bir kez hazırlanır (her tuşta ve her seçimde yeniden normalize edilmez).
  const filtreli = useMemo(
    () =>
      TUM_MALZEMELER.filter((m) => (kategori === 'Tümü' ? true : kategori === 'Stokta' ? stokSet.has(m.id) : m.kategori === kategori)).filter(
        (m) => !q || aramaMetni(m).ad.includes(q) || aramaMetni(m).kategori.includes(q)
      ),
    [kategori, q, stokSet]
  );
  const siralanmis = useMemo(
    () => (q ? [...filtreli].sort((a, b) => Number(!aramaMetni(b).ad.startsWith(q)) - Number(!aramaMetni(a).ad.startsWith(q))) : filtreli),
    [filtreli, q]
  );
  // 117 malzemelik katalogda ilk açılışta tüm SVG karoları çizmemek için (özellikle mobilde) ilk bölüm gösterilir.
  const mobilSinir = genis ? 40 : 15;
  const kisitli = !hepsi && !q && kategori === 'Tümü';
  const gorunen = useMemo(() => (kisitli ? siralanmis.slice(0, mobilSinir) : siralanmis), [kisitli, siralanmis, mobilSinir]);

  const hedefKaro = genis ? 96 : width < 380 ? 76 : 84;
  const sutun = Math.max(3, Math.floor((izgaraGenislik || width - 40) / hedefKaro));
  // İlk (statik) çizimde genişlik 0 gelebilir: negatif karo boyutu SVG hatası üretiyordu (alt sınır).
  const karo = Math.max(56, Math.floor(((izgaraGenislik || width - 40) - (sutun - 1) * 6) / sutun));
  // Izgara, BLOK_SATIR satırlık bloklara bölünür; web'de yalnızca görünür alana yakın blokların karoları çizilir.
  const bloklar = useMemo(() => {
    const n = sutun * BLOK_SATIR;
    const b: { ilk: number; ogeler: Malzeme[] }[] = [];
    for (let i = 0; i < gorunen.length; i += n) b.push({ ilk: i, ogeler: gorunen.slice(i, i + n) });
    return b;
  }, [gorunen, sutun]);

  // Satır yüksekliği ilk bloğun gerçek ölçüsünden alınır (görünmeyen blokların yer tutucuları için).
  const [satirYuk, setSatirYuk] = useState<number | null>(null);
  useEffect(() => setSatirYuk(null), [karo]);
  const satirOlc = useCallback((h: number) => setSatirYuk((o) => (o !== null && Math.abs(o - h) < 0.5 ? o : h)), []);

  // Karoya basma: güncel seçim ref'ten okunur, böylece işlev kimliği sabit kalır.
  const seciliRef = useRef(seciliSet);
  seciliRef.current = seciliSet;
  const karoBas = useCallback(
    async (id: string, glif: RefObject<View>) => {
      if (seciliRef.current.has(id)) return cikar(id);
      const k = await olc(glif);
      uc(id, k);
      ekle(id, !!k);
    },
    [cikar, ekle, uc]
  );

  const tus = (e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (e.nativeEvent.key === 'Escape') setArama('');
  };
  const gonder = () => {
    const ilk = siralanmis.find((m) => !secili.includes(m.id));
    if (q && ilk) {
      ekle(ilk.id, false);
      setArama('');
    }
  };
  const katSecili = (k: string) => (k === 'Tümü' ? secili.length : k === 'Stokta' ? secili.filter((id) => stokSet.has(id)).length : secili.filter((id) => KATEGORI_BY_ID[id] === k).length);

  return (
    <View
      style={{
        flex: genis ? 1 : undefined,
        backgroundColor: R.yuzey,
        borderRadius: 34,
        borderWidth: 1,
        borderColor: R.tan,
        padding: genis ? 22 : 14,
        gap: 12,
        ...GOLGE.orta,
      }}
    >
      {/* Başlık */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ gap: 2, flexShrink: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 2, color: R.terracotta, fontFamily: YAZI.govde }}>KİLER</Text>
          <Text style={{ fontFamily: YAZI.baslik, fontSize: genis ? 28 : 23, fontWeight: '800', color: R.murekkep, letterSpacing: -0.8 }}>
            Malzemeni <Text style={{ fontFamily: YAZI.vurgu, fontStyle: 'italic', fontWeight: '400', color: R.terracotta }}>seç</Text>, kaseye at.
          </Text>
        </View>
        <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde, textAlign: 'right' }}>
          {TUM_MALZEMELER.length} malzeme · {TARIFLER.length} tarif
        </Text>
      </View>

      {/* Arama */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: R.yuzey2, borderRadius: 999, paddingHorizontal: 16, borderWidth: 1.5, borderColor: odakta ? R.murekkep : 'transparent' }}>
        <Ionicons name="search" size={18} color={R.soluk} />
        <TextInput
          ref={aramaRef}
          value={arama}
          onChangeText={setArama}
          onFocus={() => setOdakta(true)}
          onBlur={() => setOdakta(false)}
          onKeyPress={tus}
          onSubmitEditing={gonder}
          blurOnSubmit={false}
          placeholder="Malzeme ara: domates, bulgur, süt…"
          placeholderTextColor={R.soluk}
          accessibilityLabel="Malzeme ara"
          accessibilityHint="Yazdıkça liste süzülür. Enter ilk eşleşmeyi kaseye ekler, Escape aramayı temizler."
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="done"
          style={{ flex: 1, minWidth: 0, paddingVertical: 12, fontSize: 16, color: R.metin, fontFamily: YAZI.govde, fontWeight: '600', outlineStyle: 'none' } as object}
        />
        {arama ? (
          <Pressable onPress={() => setArama('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Aramayı temizle">
            <Ionicons name="close-circle" size={18} color={R.soluk} />
          </Pressable>
        ) : null}
      </View>

      {/* Kategoriler */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 4, paddingRight: 8 }} style={{ flexGrow: 0 }}>
        {['Tümü', 'Stokta', ...MALZEME_KATEGORILERI].map((k) => {
          const n = katSecili(k);
          const aktif = kategori === k;
          const etiket = k === 'Stokta' ? `Stokta · ${stokta.length}` : k;
          return (
            <Pressable
              key={k}
              onPress={() => setKategori(k)}
              accessibilityRole="button"
              accessibilityState={{ selected: aktif }}
              accessibilityLabel={n ? `${etiket}, ${n} seçili` : etiket}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: aktif ? R.murekkep : R.tan, backgroundColor: aktif ? R.murekkep : 'transparent' }}
            >
              {k === 'Stokta' ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: R.adacayi }} /> : null}
              <Text style={{ fontSize: 13, fontWeight: '700', color: aktif ? R.ters : R.metin, fontFamily: YAZI.govde }}>{etiket}</Text>
              {n ? (
                <Animated.View key={n} entering={ZoomIn.springify()} style={{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: R.terracotta, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFFFFF' }}>{n}</Text>
                </Animated.View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <Lejant renk={R.adacayi} metin="stokta" />
        <Lejant renk={R.safran} metin="SKT'si yaklaşıyor" />
        <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde, marginLeft: 'auto' }} accessibilityLiveRegion="polite">
          {siralanmis.length} malzeme
        </Text>
      </View>

      {/* Izgara */}
      <ScrollView
        style={genis ? { flex: 1, marginHorizontal: -6 } : undefined}
        contentContainerStyle={{ paddingHorizontal: genis ? 6 : 0, paddingBottom: 6 }}
        scrollEnabled={genis}
        showsVerticalScrollIndicator={genis}
        keyboardShouldPersistTaps="handled"
      >
        <View onLayout={(e) => setIzgaraGenislik(Math.floor(e.nativeEvent.layout.width))} style={{ gap: 6 }}>
          {bloklar.map((b, bi) => (
            <KilerBlogu
              key={bi}
              ogeler={b.ogeler}
              ilkSira={b.ilk}
              yukseklik={Math.ceil(b.ogeler.length / sutun) * ((satirYuk ?? karoYuksekligi(karo)) + 6) - 6}
              satirOlc={bi === 0 ? satirOlc : undefined}
              satirSayisi={Math.ceil(b.ogeler.length / sutun)}
              karo={karo}
              seciliSet={seciliSet}
              stokSet={stokSet}
              sktYakin={sktYakin}
              kilitli={kilitli}
              bas={karoBas}
              hemenCiz={bi < 2}
            />
          ))}
        </View>
        {!siralanmis.length ? (
          <View style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
            <Ionicons name="leaf-outline" size={22} color={R.soluk} />
            <Text style={{ fontSize: 14, color: R.soluk, fontFamily: YAZI.govde, textAlign: 'center' }}>
              {q ? `“${arama.trim()}” kayıtlı malzemeler arasında yok.` : kategori === 'Stokta' ? 'Stokta kullanılabilir malzeme yok.' : 'Bu kategoride malzeme yok.'}
            </Text>
          </View>
        ) : null}
        {kisitli && siralanmis.length > mobilSinir ? (
          <Pressable onPress={() => setHepsi(true)} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: R.tan }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: R.murekkep, fontFamily: YAZI.govde }}>Tümünü göster ({siralanmis.length})</Text>
            <Ionicons name="chevron-down" size={14} color={R.murekkep} />
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}));

function Lejant({ renk, metin }: { renk: string; metin: string }) {
  const { R } = useUygulama();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: renk }} />
      <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>{metin}</Text>
    </View>
  );
}

// ── Kiler ızgarası: bloklar ve karolar ─────────────────────────────────────────
/** Bir blokta kaç satır karo bulunur (web'de görünürlük blok blok izlenir). */
const BLOK_SATIR = 4;
/** Karo yüksekliği tahmini (ilk blok çizilip ölçülene kadar yer tutucular için). Gerçek değer ölçülerek güncellenir. */
export const karoYuksekligi = (boyut: number) => boyut - 16 + 4 + 4 + 3 + 15;

/** Arama için normalize edilmiş adlar bir kez hesaplanıp saklanır. */
const ARAMA_ONBELLEK = new Map<string, { ad: string; kategori: string }>();
function aramaMetni(m: Malzeme) {
  let v = ARAMA_ONBELLEK.get(m.id);
  if (!v) {
    v = { ad: norm(m.ad), kategori: norm(m.kategori) };
    ARAMA_ONBELLEK.set(m.id, v);
  }
  return v;
}

/** Oturumda bir kez giriş animasyonu oynamış karolar (blok yeniden göründüğünde tekrar oynamaz). */
const GIRISI_OYNADI = new Set<string>();

/** En yakın kaydırılabilir üst öğe (web): görünürlük o kaba göre ve önden yükleme payıyla ölçülür. */
function kaydirmaKabi(el: Element | null): Element | null {
  for (let e = el?.parentElement ?? null; e; e = e.parentElement) {
    const o = getComputedStyle(e).overflowY;
    if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight) return e;
  }
  return null;
}

/**
 * Bloğun ekrana yakın olup olmadığını izler. Web: IntersectionObserver (± 700 px pay); uzaklaşan blokların karoları
 * kaldırılır, yerine aynı yükseklikte boş alan kalır. Mobil (yerel): her zaman çizilir (kiler zaten ilk 15 malzemeyle açılır).
 */
function useYakinda(ref: RefObject<View>, baslangic: boolean): boolean {
  const [yakin, setYakin] = useState(baslangic || !WEB);
  useEffect(() => {
    if (!WEB) return;
    const el = ref.current as unknown as Element | null;
    const IO = typeof window !== 'undefined' ? (window as any).IntersectionObserver : undefined;
    if (!el || !IO) return setYakin(true);
    const g = new IO((x: { isIntersecting: boolean }[]) => setYakin(x.some((y) => y.isIntersecting)), { root: kaydirmaKabi(el), rootMargin: '700px 0px 700px 0px' });
    g.observe(el);
    return () => g.disconnect();
  }, []);
  return yakin;
}

const KilerBlogu = memo(function KilerBlogu({
  ogeler,
  ilkSira,
  yukseklik,
  karo,
  seciliSet,
  stokSet,
  sktYakin,
  kilitli,
  bas,
  hemenCiz,
  satirOlc,
  satirSayisi,
}: {
  satirOlc?: (h: number) => void;
  satirSayisi: number;
  ogeler: Malzeme[];
  ilkSira: number;
  yukseklik: number;
  karo: number;
  seciliSet: Set<string>;
  stokSet: Set<string>;
  sktYakin: Set<string>;
  kilitli: boolean;
  bas: (id: string, glif: RefObject<View>) => void;
  hemenCiz: boolean;
}) {
  const ref = useRef<View>(null);
  const yakin = useYakinda(ref, hemenCiz);
  return (
    <View
      ref={ref}
      collapsable={false}
      onLayout={yakin && satirOlc && satirSayisi > 0 ? (e) => satirOlc((e.nativeEvent.layout.height + 6) / satirSayisi - 6) : undefined}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, height: yakin ? undefined : yukseklik }}
    >
      {yakin
        ? ogeler.map((m, i) => (
            <Karo
              key={m.id}
              m={m}
              boyut={karo}
              sira={ilkSira + i}
              secili={seciliSet.has(m.id)}
              stokta={stokSet.has(m.id)}
              sktYakin={sktYakin.has(m.id)}
              kilitli={kilitli}
              onPress={bas}
            />
          ))
        : null}
    </View>
  );
});

/** Tek malzeme karosu. memo: yalnızca kendi seçimi/stok durumu/boyutu değişince yeniden çizilir. */
const Karo = memo(function Karo({
  m,
  boyut,
  secili,
  stokta,
  sktYakin,
  kilitli,
  onPress,
  sira,
}: {
  m: Malzeme;
  boyut: number;
  secili: boolean;
  stokta: boolean;
  sktYakin: boolean;
  kilitli: boolean;
  onPress: (id: string, glif: RefObject<View>) => void;
  sira: number;
}) {
  const { R } = useUygulama();
  const glif = useRef<View>(null);
  const h = useSharedValue(0);
  const s = useSharedValue(1);
  const [odak, setOdak] = useState(false);
  const [giris] = useState(() => !GIRISI_OYNADI.has(m.id));
  useEffect(() => {
    GIRISI_OYNADI.add(m.id);
  }, [m.id]);
  const kalk = useAnimatedStyle(() => ({ transform: [{ translateY: -h.value * 4 }, { scale: s.value }] }));
  const salla = useAnimatedStyle(() => ({ transform: [{ rotate: `${h.value * -9}deg` }, { scale: 1 + h.value * 0.1 }] }));
  const ic = boyut - 16;
  const zemin = R[KAT_RENK[m.kategori] ?? 'yuzey2'] as string;
  return (
    <Animated.View entering={giris ? FadeIn.delay(Math.min(sira % (BLOK_SATIR * 8), 24) * 14).duration(260) : undefined}>
      <Pressable
        onPress={() => {
          if (kilitli) return;
          s.value = withSequence(withTiming(0.88, { duration: 90 }), withSpring(1, { ...YAY, damping: 9 }));
          onPress(m.id, glif);
        }}
        onHoverIn={() => (h.value = withSpring(1, YAY))}
        onHoverOut={() => (h.value = withSpring(0, YAY))}
        onFocus={() => setOdak(true)}
        onBlur={() => setOdak(false)}
        disabled={kilitli}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: secili, disabled: kilitli }}
        accessibilityLabel={`${m.ad}${stokta ? ', stokta' : ''}${sktYakin ? ', son kullanma tarihi yaklaşıyor' : ''}`}
        accessibilityHint={secili ? 'Kaseden çıkarır' : 'Kaseye ekler'}
        style={{ width: boyut, alignItems: 'center', paddingVertical: 4, gap: 3, outlineStyle: 'none' } as object}
      >
        <Animated.View
          style={[
            {
              width: ic,
              height: ic,
              borderRadius: ic * 0.34,
              backgroundColor: secili ? R.murekkep : zemin,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: odak ? 2.5 : 1,
              borderColor: odak ? R.terracotta : secili ? R.murekkep : R.tan,
              opacity: kilitli && !secili ? 0.55 : 1,
            },
            kalk,
          ]}
        >
          <Animated.View style={salla}>
            <View ref={glif} collapsable={false}>
              <MalzemeGlif id={m.id} kategori={m.kategori} boyut={ic * 0.68} />
            </View>
          </Animated.View>
          {stokta ? <View style={{ position: 'absolute', top: 7, left: 7, width: 8, height: 8, borderRadius: 4, backgroundColor: sktYakin ? R.safran : R.adacayi, borderWidth: 1.5, borderColor: secili ? R.murekkep : R.yuzey }} /> : null}
          {secili ? (
            <Animated.View entering={ZoomIn.springify()} exiting={ZoomOut.duration(150)} style={{ position: 'absolute', top: -4, right: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: R.terracotta, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: R.yuzey }}>
              <Ionicons name="checkmark" size={12} color="#FFFFFF" />
            </Animated.View>
          ) : null}
        </Animated.View>
        <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: secili ? '800' : '600', color: secili ? R.murekkep : R.metin, fontFamily: YAZI.govde, maxWidth: boyut - 2 }}>
          {m.ad}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

// ── Tezgâh: kase + seçilenler + seçimler + oluştur ────────────────────────────
function Tezgah({
  secili,
  setSecili,
  secenek,
  setSecenek,
  uretim,
  ilkTarif,
  olustur,
  tabakHazir,
  sonuclaraGit,
  ctaGorunur,
  genis,
  cikar,
  yeniGelenler,
}: StudyoProps & { genis: boolean; cikar: (id: string) => void; ekle: (id: string, u: boolean) => void; yeniGelenler: Set<string> }) {
  const { R, koyu, bildir } = useUygulama();
  const { width } = useWindowDimensions();
  const { hedefKaydet } = useUcus();
  const stokta = useStoktakiler();
  const agiz = useRef<View>(null);
  const cta = useRef<View>(null);
  const egim = useEgim(5);
  const [kaseyeDon, setKaseyeDon] = useState(false);
  const [gecen, setGecen] = useState(0);

  useEffect(() => hedefKaydet(agiz, 2), [hedefKaydet]);

  const yukleniyor = uretim.durum === 'yukleniyor';
  const ayni = uretim.durum !== 'bos' && ayniKume(uretim.malzemeler, secili);
  useEffect(() => setKaseyeDon(false), [uretim]);

  // Gerçek geçen süre (yalnızca bilgi; ilerleme yüzdesi değildir)
  useEffect(() => {
    if (uretim.durum !== 'yukleniyor') return;
    setGecen(0);
    const t = setInterval(() => setGecen(Math.floor((Date.now() - uretim.baslangic) / 1000)), 1000);
    return () => clearInterval(t);
  }, [uretim]);

  const asama: KaseAsamasi = yukleniyor
    ? 'karistiriliyor'
    : uretim.durum === 'tamam' && ayni && !kaseyeDon
      ? ilkTarif
        ? 'tabak'
        : 'hata'
      : 'bekliyor';

  // Mobil alt çubuk için: oluştur düğmesi ekranda mı?
  useEffect(() => {
    if (!WEB) return ctaGorunur(false);
    const el = cta.current as unknown as Element | null;
    const IO = typeof window !== 'undefined' ? (window as any).IntersectionObserver : undefined;
    if (!el || !IO) return;
    const g = new IO((x: { isIntersecting: boolean }[]) => ctaGorunur(x.some((y) => y.isIntersecting)), { threshold: 0.4 });
    g.observe(el);
    return () => g.disconnect();
  }, []);

  const eklenebilir = stokta.filter((id) => !secili.includes(id));
  const stoktanEkle = () => {
    if (yukleniyor) return;
    if (!eklenebilir.length) return bildir(stokta.length ? 'Stoktaki kullanılabilir malzemelerin hepsi zaten kasede.' : 'Stokta kullanılabilir malzeme yok.');
    eklenebilir.forEach((id) => yeniGelenler.delete(id));
    setSecili((s) => [...s, ...eklenebilir]);
    bildir(`Stoktan ${eklenebilir.length} malzeme eklendi (SKT'si geçenler hariç).`, 'basari');
  };

  const kaseBoyut = genis ? Math.min(330, Math.max(240, ((Math.min(width, GENIS_ALAN + 64) - 64 - 18) * 0.35) - 44)) : Math.max(180, Math.min(width - 72, 330)); // statik çizimde width 0 olabilir
  // Renk nesnesi temaya bağlı olarak bir kez kurulur (kasenin statik katmanları her seçimde yeniden çizilmesin).
  const kaseRenk: KaseRenk = useMemo(
    () =>
      koyu
        ? { govde: '#B9643A', govdeKoyu: '#7A3A1C', ic: '#EFE3CE', icKoyu: '#C9B494', serit: '#F2C46B', aura: R.terracottaBg, buhar: '#E9E1D0' }
        : { govde: '#C96A3F', govdeKoyu: '#8E4122', ic: '#FBF3E4', icKoyu: '#E3CFAE', serit: '#F4C35A', aura: R.safranBg, buhar: '#BFB197' },
    [koyu, R.terracottaBg, R.safranBg]
  );
  const tabakTuru = kategoriTuru(ilkTarif?.kategori ?? secenek.kategori ?? 'Ana Yemek');

  const durumMetni =
    asama === 'karistiriliyor'
      ? `Yapay zekâ ${TARIFLER.length} tarifi seçimlerine göre değerlendiriyor · ${gecen} sn`
      : asama === 'tabak' && ilkTarif
        ? `Hazır: ${ilkTarif.ad}`
        : asama === 'hata'
          ? 'Bu malzeme ve seçimlerle eşleşen tarif çıkmadı.'
          : secili.length
            ? `Kasede ${secili.length} malzeme`
            : 'Kase boş. Kilerden malzeme seç ya da stoğundan ekle.';

  return (
    <View style={{ backgroundColor: R.yuzey, borderRadius: 34, borderWidth: 1, borderColor: R.tan, padding: genis ? 20 : 14, gap: 14, ...GOLGE.orta }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 2, color: R.terracotta, fontFamily: YAZI.govde }}>TEZGÂH</Text>
        {secili.length && !yukleniyor ? (
          <Pressable onPress={() => setSecili(() => [])} accessibilityRole="button" accessibilityLabel="Kaseyi boşalt" hitSlop={8}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: R.soluk, fontFamily: YAZI.govde, textDecorationLine: 'underline' }}>Kaseyi boşalt</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Kase */}
      <View ref={egim.ref} collapsable={false} style={{ alignItems: 'center' }}>
        <Pressable onHoverIn={egim.onHoverIn} onHoverOut={egim.onHoverOut} accessible={false} focusable={false} style={{ outlineStyle: 'none' } as object}>
          <Animated.View style={egim.stil}>
            <Kase
              boyut={kaseBoyut}
              malzemeler={secili}
              asama={asama}
              tabakTuru={tabakTuru}
              renk={kaseRenk}
              koyu={koyu}
              hedefRef={agiz}
              yeniGelenler={yeniGelenler}
              onTabakHazir={tabakHazir}
            />
          </Animated.View>
        </Pressable>
      </View>

      {/* Durum (ekran okuyucular için canlı bölge) */}
      <View style={{ alignItems: 'center', gap: 8, marginTop: -6 }}>
        <Animated.Text key={asama} entering={FadeInDown.duration(260)} accessibilityLiveRegion="polite" style={{ textAlign: 'center', fontFamily: asama === 'tabak' ? YAZI.vurgu : YAZI.govde, fontStyle: asama === 'tabak' ? 'italic' : 'normal', fontSize: asama === 'tabak' ? 22 : 13, fontWeight: asama === 'tabak' ? '400' : '700', color: asama === 'hata' ? R.uyariMetin : asama === 'tabak' ? R.murekkep : R.soluk }}>
          {durumMetni}
        </Animated.Text>
        {asama === 'tabak' || asama === 'hata' ? (
          <Animated.View entering={FadeIn.delay(200)} style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {asama === 'tabak' ? (
              <Pressable onPress={sonuclaraGit} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: R.terracotta }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#FFFFFF', fontFamily: YAZI.govde }}>Tarifleri gör</Text>
                <Ionicons name="arrow-down" size={14} color="#FFFFFF" />
              </Pressable>
            ) : null}
            <Pressable onPress={() => setKaseyeDon(true)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: R.tan }}>
              <Ionicons name="refresh" size={14} color={R.murekkep} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: R.murekkep, fontFamily: YAZI.govde }}>Kaseye dön</Text>
            </Pressable>
          </Animated.View>
        ) : null}
      </View>

      {/* Seçilenler */}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: '800', color: R.murekkep, fontFamily: YAZI.govde }}>
            Kasede {secili.length} malzeme{secili.length > KASE_KAPASITE ? ` (${KASE_KAPASITE} tanesi görünüyor)` : ''}
          </Text>
          <Pressable
            onPress={stoktanEkle}
            disabled={yukleniyor}
            accessibilityRole="button"
            accessibilityLabel={eklenebilir.length ? `Stoktaki ${eklenebilir.length} kullanılabilir malzemeyi ekle` : 'Stoktan eklenecek malzeme yok'}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, backgroundColor: R.adacayiBg, opacity: eklenebilir.length && !yukleniyor ? 1 : 0.55 }}
          >
            <Ionicons name="basket-outline" size={14} color={R.adacayi} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: R.adacayi, fontFamily: YAZI.govde }}>Stoğumdan ekle{eklenebilir.length ? ` · ${eklenebilir.length}` : ''}</Text>
          </Pressable>
        </View>
        {secili.length ? (
          <ScrollView style={{ maxHeight: genis ? 92 : 130 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} nestedScrollEnabled>
            {secili.map((id) => (
              <Animated.View key={id} entering={ZoomIn.springify().damping(14)} exiting={ZoomOut.duration(160)} layout={LinearTransition.springify().damping(18)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: R.yuzey2, borderRadius: 999, padding: 3, paddingRight: 4 }}>
                  <MalzemeGlif id={id} kategori={KATEGORI_BY_ID[id]} boyut={22} />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: R.metin, fontFamily: YAZI.govde }}>{MALZEME_ADLARI[id]}</Text>
                  <Pressable onPress={() => cikar(id)} disabled={yukleniyor} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${MALZEME_ADLARI[id]} kaseden çıkar`} style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: R.yuzey }}>
                    <Ionicons name="close" size={12} color={R.soluk} />
                  </Pressable>
                </View>
              </Animated.View>
            ))}
          </ScrollView>
        ) : (
          <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>Seçtiğin malzemeler burada listelenir; çarpıyla çıkarabilirsin.</Text>
        )}
      </View>

      {/* İsteğe bağlı seçimler */}
      <Secimler secenek={secenek} setSecenek={setSecenek} yukleniyor={yukleniyor} />

      {/* Oluştur */}
      <View ref={cta} collapsable={false}>
        <OlusturButonu sayi={secili.length} yukleniyor={yukleniyor} onPress={olustur} gecen={gecen} />
      </View>
    </View>
  );
}

/** İsteğe bağlı seçimler (porsiyon, süre, tür, bütçe). Malzeme seçimi bu paneli yeniden çizdirmez. */
const Secimler = memo(function Secimler({ secenek, setSecenek, yukleniyor }: { secenek: StudyoSecenek; setSecenek: StudyoProps['setSecenek']; yukleniyor: boolean }) {
  const { R } = useUygulama();
  // Tüm arşivde tarama yalnızca seçimler değişince yapılır (malzeme seçiminde değil).
  const uygunSayi = useMemo(() => TARIFLER.filter((t) => secenegeUygun(t, secenek)).length, [secenek]);
  return (
    <View style={{ backgroundColor: R.yuzey2, borderRadius: 22, padding: 12, gap: 10 }}>
      <SecimSatiri etiket="Kaç kişilik">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <AdimDugme ikon="remove" etiket="Porsiyonu azalt" kapali={secenek.porsiyon === null || yukleniyor} onPress={() => setSecenek((s) => ({ ...s, porsiyon: s.porsiyon && s.porsiyon > 1 ? s.porsiyon - 1 : null }))} />
          <Text style={{ minWidth: 92, textAlign: 'center', fontSize: 13, fontWeight: '800', color: secenek.porsiyon ? R.murekkep : R.soluk, fontFamily: YAZI.govde }} accessibilityLiveRegion="polite">
            {secenek.porsiyon ? `${secenek.porsiyon} kişi` : 'Tarifteki kadar'}
          </Text>
          <AdimDugme ikon="add" etiket="Porsiyonu artır" kapali={(secenek.porsiyon ?? 0) >= PORSIYON_UST || yukleniyor} onPress={() => setSecenek((s) => ({ ...s, porsiyon: Math.min(PORSIYON_UST, (s.porsiyon ?? 1) + 1) }))} />
        </View>
      </SecimSatiri>
      <SecimSatiri etiket="En fazla">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          <MiniCip etiket="Fark etmez" aktif={secenek.azamiSure === null} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, azamiSure: null }))} />
          {SURELER.map((d) => (
            <MiniCip key={d} etiket={`${d} dk`} aktif={secenek.azamiSure === d} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, azamiSure: d }))} />
          ))}
        </View>
      </SecimSatiri>
      <SecimSatiri etiket="Yemek türü">
        {/* Sarılan dizilim: dar sütunda da hiçbir tür kesilmez */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          <MiniCip etiket="Fark etmez" aktif={secenek.kategori === null} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, kategori: null }))} />
          {TARIF_KATEGORILERI.map((k) => (
            <MiniCip key={k} etiket={k} aktif={secenek.kategori === k} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, kategori: k }))} />
          ))}
        </View>
      </SecimSatiri>
      <SecimSatiri etiket="Bütçe">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          <MiniCip etiket="Fark etmez" aktif={secenek.butce === null} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, butce: null }))} />
          <MiniCip etiket="Alışveriş yok" aktif={secenek.butce === 0} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, butce: 0 }))} />
          {BUTCELER.map((b) => (
            <MiniCip key={b} etiket={`≤ ${b} TL`} aktif={secenek.butce === b} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, butce: b }))} />
          ))}
        </View>
      </SecimSatiri>
      <Text style={{ fontSize: 11, color: uygunSayi ? R.soluk : R.uyariMetin, fontFamily: YAZI.govde }}>
        {uygunSayi === TARIFLER.length ? `Tüm ${TARIFLER.length} tarif aday.` : uygunSayi ? `Bu seçimlerle ${uygunSayi} tarif aday.` : 'Bu seçimlere uyan tarif yok; süre ya da türü gevşet.'}
        {secenek.butce !== null ? ' Bütçe, eksik malzemelerin alışveriş tutarına uygulanır; fiyatı alınamayan tarifler doğrulanamadan sıralanır.' : ''}
      </Text>
    </View>
  );
});

function SecimSatiri({ etiket, children }: { etiket: string; children: ReactNode }) {
  const { R } = useUygulama();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <Text style={{ width: 76, paddingTop: 6, fontSize: 12, fontWeight: '800', color: R.soluk, fontFamily: YAZI.govde }}>{etiket}</Text>
      <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
    </View>
  );
}

function MiniCip({ etiket, aktif, onPress, kapali }: { etiket: string; aktif: boolean; onPress: () => void; kapali?: boolean }) {
  const { R } = useUygulama();
  return (
    <Pressable
      onPress={onPress}
      disabled={kapali}
      accessibilityRole="radio"
      accessibilityState={{ checked: aktif, disabled: kapali }}
      style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: aktif ? R.murekkep : R.yuzey, borderWidth: 1, borderColor: aktif ? R.murekkep : R.tan }}
    >
      <Text style={{ fontSize: 12, fontWeight: '700', color: aktif ? R.ters : R.metin, fontFamily: YAZI.govde }}>{etiket}</Text>
    </Pressable>
  );
}

function AdimDugme({ ikon, etiket, onPress, kapali }: { ikon: 'add' | 'remove'; etiket: string; onPress: () => void; kapali: boolean }) {
  const { R } = useUygulama();
  return (
    <Pressable onPress={onPress} disabled={kapali} accessibilityRole="button" accessibilityLabel={etiket} accessibilityState={{ disabled: kapali }} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: R.yuzey, borderWidth: 1, borderColor: R.tan, opacity: kapali ? 0.45 : 1 }}>
      <Ionicons name={ikon} size={15} color={R.murekkep} />
    </Pressable>
  );
}

/** Belirgin, animasyonlu "Yapay zekâ ile tarif oluştur" düğmesi: ışık süpürmesi, mıknatıs, yay basma. */
export function OlusturButonu({ sayi, yukleniyor, onPress, gecen, kompakt }: { sayi: number; yukleniyor: boolean; onPress: () => void; gecen?: number; kompakt?: boolean }) {
  const { R } = useUygulama();
  const azalt = useHareketAzalt();
  const m = useMiknatis(0.18);
  const { stil, basIni, basSon } = useYayBasma(0.96);
  const [gen, setGen] = useState(0);
  const supur = useSharedValue(0);
  const yildiz = useSharedValue(0);
  const kapali = !sayi || yukleniyor;

  useEffect(() => {
    if (azalt || !sayi) {
      supur.value = 0;
      return;
    }
    const sure = yukleniyor ? 1100 : 2600;
    supur.value = 0;
    supur.value = withRepeat(withDelay(yukleniyor ? 0 : 900, withTiming(1, { duration: sure, easing: Easing.inOut(Easing.cubic) })), -1, false);
    yildiz.value = withRepeat(withTiming(1, { duration: yukleniyor ? 1400 : 6000, easing: Easing.linear }), -1, false);
  }, [azalt, sayi > 0, yukleniyor]);

  const supurSt = useAnimatedStyle(() => ({ transform: [{ translateX: -gen * 0.5 + supur.value * gen * 1.5 }, { skewX: '-18deg' }] }));
  const yildizSt = useAnimatedStyle(() => ({ transform: [{ rotate: `${yildiz.value * 360}deg` }] }));
  const yukseklik = kompakt ? 50 : 62;

  return (
    <View ref={m.ref} collapsable={false}>
      <Animated.View style={m.stil}>
        <AnimatedPressable
          onPress={onPress}
          disabled={kapali}
          onPressIn={basIni}
          onPressOut={basSon}
          onHoverIn={m.onHoverIn}
          onHoverOut={m.onHoverOut}
          onLayout={(e) => setGen(e.nativeEvent.layout.width)}
          accessibilityRole="button"
          accessibilityLabel={yukleniyor ? 'Tarifler hazırlanıyor' : sayi ? `Yapay zekâ ile ${sayi} malzemeden tarif oluştur` : 'Tarif oluşturmak için kaseye malzeme ekleyin'}
          accessibilityState={{ disabled: kapali, busy: yukleniyor }}
          style={[
            {
              height: yukseklik,
              borderRadius: yukseklik / 2,
              backgroundColor: sayi ? R.murekkep : R.yuzey2,
              flexDirection: 'row',
              alignItems: 'center',
              paddingLeft: 8,
              paddingRight: 8,
              gap: 10,
              overflow: 'hidden',
              borderWidth: sayi ? 0 : 1,
              borderColor: R.tan,
            },
            sayi ? GOLGE.derin : null,
            stil,
          ]}
        >
          {sayi && !azalt ? (
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, width: Math.max(80, gen * 0.35) }, supurSt]}>
              <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10">
                <Defs>
                  <LinearGradient id="supurme" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
                    <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.22} />
                    <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="10" height="10" fill="url(#supurme)" />
              </Svg>
            </Animated.View>
          ) : null}
          <View style={{ width: yukseklik - 16, height: yukseklik - 16, borderRadius: yukseklik, backgroundColor: sayi ? R.terracotta : R.tan, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={yildizSt}>
              <Ionicons name="sparkles" size={kompakt ? 16 : 20} color={sayi ? '#FFFFFF' : R.soluk} />
            </Animated.View>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={{ fontSize: kompakt ? 14 : 16, fontWeight: '800', color: sayi ? R.ters : R.soluk, fontFamily: YAZI.govde, letterSpacing: -0.2 }}>
              {yukleniyor ? 'Tarifler hazırlanıyor…' : kompakt ? 'Tarif oluştur' : 'Yapay zekâ ile tarif oluştur'}
            </Text>
            {!kompakt ? (
              <Text numberOfLines={1} style={{ fontSize: 11, color: sayi ? R.ters : R.soluk, opacity: 0.7, fontFamily: YAZI.govde }}>
                {yukleniyor ? `${gecen ?? 0} sn · yanıt bekleniyor` : sayi ? `${sayi} malzeme · ${TARIFLER.length} tariflik arşiv` : 'Önce kaseye malzeme ekle'}
              </Text>
            ) : null}
          </View>
          {sayi ? (
            <Animated.View key={sayi} entering={ZoomIn.springify().damping(12)} style={{ minWidth: yukseklik - 22, height: yukseklik - 22, borderRadius: yukseklik, backgroundColor: R.yuzey, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
              {yukleniyor ? <Ionicons name="hourglass-outline" size={16} color={R.murekkep} /> : <Text style={{ fontSize: 15, fontWeight: '800', color: R.murekkep, fontFamily: YAZI.govde }}>{sayi}</Text>}
            </Animated.View>
          ) : null}
        </AnimatedPressable>
      </Animated.View>
    </View>
  );
}

// ── Mobil kase çubuğu: ekranın altında sabit; tezgâhtaki düğme görünürken gizlenir ──
export function MobilKaseCubugu({ secili, yukleniyor, olustur, kaseyeGit, gizli }: { secili: string[]; yukleniyor: boolean; olustur: () => void; kaseyeGit: () => void; gizli: boolean }) {
  const { R } = useUygulama();
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const { hedefKaydet } = useUcus();
  const hedef = useRef<View>(null);
  useEffect(() => hedefKaydet(hedef, 1), [hedefKaydet]);
  if (width >= 980 || !secili.length || gizli) return null;
  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18)}
      exiting={FadeOut.duration(160)}
      style={{ position: 'absolute', left: 10, right: 10, bottom: 66 + bottom + 10, zIndex: 40, backgroundColor: R.yuzey, borderRadius: 30, borderWidth: 1, borderColor: R.tan, padding: 6, flexDirection: 'row', alignItems: 'center', gap: 8, ...GOLGE.derin }}
    >
      <Pressable onPress={kaseyeGit} accessibilityRole="button" accessibilityLabel={`Kasede ${secili.length} malzeme. Kaseye git`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 6, flexShrink: 1 }}>
        <View ref={hedef} collapsable={false} style={{ flexDirection: 'row' }}>
          {secili.slice(-3).map((id, i) => (
            <View key={id} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: R.yuzey2, alignItems: 'center', justifyContent: 'center', marginLeft: i ? -10 : 0, borderWidth: 1.5, borderColor: R.yuzey }}>
              <MalzemeGlif id={id} kategori={KATEGORI_BY_ID[id]} boyut={22} />
            </View>
          ))}
        </View>
        <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: R.murekkep, fontFamily: YAZI.govde }}>{secili.length} malzeme</Text>
      </Pressable>
      <View style={{ flex: 1, minWidth: 150 }}>
        <OlusturButonu sayi={secili.length} yukleniyor={yukleniyor} onPress={olustur} kompakt />
      </View>
    </Animated.View>
  );
}

