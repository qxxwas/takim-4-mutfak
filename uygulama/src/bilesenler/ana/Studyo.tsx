// Yapay zekâ tarif stüdyosu: kiler (arama, kategoriler, 68 malzemenin özgün çizimleri) + tezgâh (katmanlı kase,
// seçilenler, stoktan ekleme, isteğe bağlı seçimler ve "Yapay zekâ ile tarif oluştur").
// Masaüstünde %65 / %35; mobilde kiler üstte, tezgâh altta, ayrıca ekranın altında sabit kase çubuğu.
// Kasedeki karıştırma yalnızca istek sürdüğü sürece döner; tabak, yanıt geldikten sonra oluşur (sahte ilerleme yok).
import { forwardRef, memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ActivityIndicator, PanResponder, Pressable, ScrollView, Text, TextInput, View, type NativeSyntheticEvent, type TextInputKeyPressEventData } from 'react-native';
import * as Haptics from 'expo-haptics';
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
import { olc, useSurukle, useUcus } from './Ucus';
import { asamaListesi } from '../../lib/sinema';
import { PisirmeKatmani, TezgahZemin } from './TezgahSahnesi';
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
  const { geriUc } = useUcus();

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
      // Geri dönüş animasyonu: malzeme kasenin ağzından kilerdeki karosuna uçar (karo ekranda değilse yalnızca çıkar).
      void olc({ current: KARO_GLIF.get(id)?.current ?? null }).then((kutu) => geriUc(id, kutu));
      setSecili((s) => s.filter((x) => x !== id));
    },
    [setSecili, yeniGelenler, geriUc]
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

  // Sürükle-bırak ile kaseye bırakılan malzeme: zaten kasedeyse yok sayılır; uçuş yok, kasedeki parça kendi düşüşünü oynar.
  const birakKabul = useCallback(
    (id: string) => {
      if (!seciliRef.current.has(id)) ekle(id, false);
    },
    [ekle]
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
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="hand-left-outline" size={13} color={R.terracotta} />
        <Text style={{ flex: 1, fontSize: 11.5, color: R.soluk, fontFamily: YAZI.govde }}>Dokun: kaseye ekle · Basılı tutup sürükle: kaseye bırak</Text>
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
              birak={birakKabul}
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

/** Tarif oluşturma aşamaları: tamamlanan işlemde ölçülen süre, süren işlemde dönen gösterge. */
function UretimAsamalari({ satirlar, acikRenk }: { satirlar: ReturnType<typeof asamaListesi>; acikRenk: boolean }) {
  const { R } = useUygulama();
  const ana = acikRenk ? '#FBEBD3' : R.metin;
  const soluk = acikRenk ? 'rgba(251,235,211,0.7)' : R.soluk;
  return (
    <View accessibilityRole="list" style={{ gap: 6, alignSelf: 'stretch', paddingHorizontal: 4 }}>
      {satirlar.map((x) => (
        <Animated.View key={x.ad} accessibilityRole="text" layout={LinearTransition.duration(200)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: x.durum === 'bekliyor' ? 0.5 : 1 }}>
          {x.durum === 'bitti' ? (
            <Ionicons name="checkmark-circle" size={16} color={acikRenk ? '#F4C35A' : R.basari} />
          ) : x.durum === 'suruyor' ? (
            <ActivityIndicator size="small" color={acikRenk ? '#F4C35A' : R.terracotta} style={{ width: 16, height: 16, transform: [{ scale: 0.7 }] }} />
          ) : (
            <Ionicons name="ellipse-outline" size={16} color={soluk} />
          )}
          <Text style={{ flex: 1, fontSize: 12.5, fontWeight: x.durum === 'suruyor' ? '800' : '600', color: ana, fontFamily: YAZI.govde }}>{x.etiket}</Text>
          {x.ayrinti ? <Text style={{ fontSize: 12, fontWeight: '700', color: soluk, fontFamily: YAZI.govde }}>{x.ayrinti}</Text> : null}
        </Animated.View>
      ))}
    </View>
  );
}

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
  birak,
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
  birak: (id: string) => void;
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
              onBirak={birak}
            />
          ))
        : null}
    </View>
  );
});


type DokunOlayi = { nativeEvent: { pageX?: number; pageY?: number; touches?: ArrayLike<{ pageX: number; pageY: number }>; changedTouches?: ArrayLike<{ pageX: number; pageY: number }> } };
/** Web'de dokunma olayları pageX/pageY'yi touches[0] içinde taşır; yerel platformda doğrudan nativeEvent'te. */
const nokta = (e: DokunOlayi) => {
  const n = e.nativeEvent;
  const t = n.touches?.[0] ?? n.changedTouches?.[0];
  return { x: t?.pageX ?? n.pageX ?? 0, y: t?.pageY ?? n.pageY ?? 0 };
};
const SECILEMEZ = { userSelect: 'none', WebkitTouchCallout: 'none', WebkitUserSelect: 'none' } as object;

/**
 * Karodan kaseye sürükleme. Fare (web): ~6 px sürükleyince havalanır. Dokunmatik: ~0,2 sn basılı tutunca havalanır
 * (kısa dokunuş ve kaydırma etkilenmez). Havalanan parça tüm ekranın üstünde parmağı izler; kaseye bırakılırsa eklenir,
 * dışına bırakılırsa karoya geri döner. Dokunma/klavye yolu (karoya basıp uçuşla ekleme) hep açıktır; sürükleme ek bir yoldur.
 */
function useKaroSurukle(id: string, glif: RefObject<View>, devreDisi: boolean, onBirak: (id: string) => void) {
  const { basla, tasi, birak, iptal } = useSurukle();
  const [kaldirildi, setKaldirildi] = useState(false);
  const kal = useRef(false);
  const zaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bas0 = useRef({ x: 0, y: 0 });
  const dur = useRef(devreDisi);
  dur.current = devreDisi;
  const sonKonum = useRef({ x: 0, y: 0 });
  const engel = useRef<((e: Event) => void) | null>(null);

  const temizle = useCallback(() => {
    if (zaman.current) clearTimeout(zaman.current);
    zaman.current = null;
    if (WEB && engel.current && typeof window !== 'undefined') window.removeEventListener('touchmove', engel.current as EventListener);
    engel.current = null;
  }, []);
  const bitir = useCallback(() => {
    temizle();
    kal.current = false;
    setKaldirildi(false);
  }, [temizle]);
  useEffect(() => temizle, [temizle]);

  const kaldir = useCallback(
    async (px: number, py: number, dokunmatik: boolean) => {
      if (kal.current || dur.current) return;
      kal.current = true;
      setKaldirildi(true);
      sonKonum.current = { x: px, y: py };
      if (dokunmatik) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        // Havalandıktan sonra tarayıcının sayfayı kaydırmasını engelle (yalnızca bu hareket boyunca).
        if (WEB && typeof window !== 'undefined') {
          const durdur = (e: Event) => e.cancelable && e.preventDefault();
          engel.current = durdur;
          window.addEventListener('touchmove', durdur, { passive: false });
        }
      }
      const k = await olc(glif);
      if (!k || !kal.current) return bitir();
      basla(id, k, sonKonum.current.x, sonKonum.current.y);
    },
    [basla, bitir, glif, id]
  );

  const ince = () => WEB && typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: fine)')?.matches;
  const tutacaklar = useMemo(() => {
    const pr = PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: () => kal.current,
      onMoveShouldSetPanResponderCapture: (e, g) => {
        if (kal.current) return true;
        // Fare: kısa bir sürükleme havalandırır (dokunmatikte bekleme süresi geçerlidir; erken hareket = kaydırma)
        if (!dur.current && ince() && Math.hypot(g.dx, g.dy) > 6) {
          kaldir(e.nativeEvent.pageX, e.nativeEvent.pageY, false);
          return true;
        }
        return false;
      },
      onPanResponderTerminationRequest: () => !kal.current,
      onPanResponderMove: (_, g) => {
        sonKonum.current = { x: g.moveX, y: g.moveY };
        if (kal.current) tasi(g.moveX, g.moveY);
      },
      onPanResponderRelease: (_, g) => {
        if (kal.current) birak(g.moveX || sonKonum.current.x, g.moveY || sonKonum.current.y, onBirak);
        bitir();
      },
      onPanResponderTerminate: () => {
        if (kal.current) iptal();
        bitir();
      },
    });
    return {
      ...pr.panHandlers,
      onTouchStart: (e: DokunOlayi) => {
        if (dur.current) return;
        bas0.current = nokta(e);
        sonKonum.current = nokta(e);
        if (ince()) return; // fare: sürükleyince havalanır
        temizle();
        zaman.current = setTimeout(() => {
          const d = Math.hypot(sonKonum.current.x - bas0.current.x, sonKonum.current.y - bas0.current.y);
          if (d < 10) kaldir(sonKonum.current.x, sonKonum.current.y, true);
        }, 200);
      },
      onTouchMove: (e: DokunOlayi) => {
        sonKonum.current = nokta(e);
        if (!kal.current && zaman.current && Math.hypot(sonKonum.current.x - bas0.current.x, sonKonum.current.y - bas0.current.y) > 10) temizle(); // kaydırıyor
      },
      onTouchEnd: () => {
        if (zaman.current) temizle();
      },
    };
  }, [basla, tasi, birak, iptal, kaldir, bitir, temizle, onBirak]);

  /** Karoya basıldığında (onPress): sürüklemeden bırakılan uzun basış dokunma sayılır. */
  const tiklama = useCallback(() => {
    if (kal.current) {
      iptal();
      bitir();
    }
  }, [iptal, bitir]);

  return { tutacaklar, kaldirildi, tiklama };
}

/** Tek malzeme karosu. memo: yalnızca kendi seçimi/stok durumu/boyutu değişince yeniden çizilir. */
/** Kilerdeki karoların malzeme çizimi referansları (kaseden çıkarılan malzemenin geri uçuş hedefi). */
const KARO_GLIF = new Map<string, RefObject<View>>();

const Karo = memo(function Karo({
  m,
  boyut,
  secili,
  stokta,
  sktYakin,
  kilitli,
  onPress,
  onBirak,
  sira,
}: {
  m: Malzeme;
  boyut: number;
  secili: boolean;
  stokta: boolean;
  sktYakin: boolean;
  kilitli: boolean;
  onPress: (id: string, glif: RefObject<View>) => void;
  onBirak: (id: string) => void;
  sira: number;
}) {
  const { R } = useUygulama();
  const glif = useRef<View>(null);
  const tut = useKaroSurukle(m.id, glif, kilitli || secili, onBirak);
  const h = useSharedValue(0);
  const s = useSharedValue(1);
  const [odak, setOdak] = useState(false);
  const [giris] = useState(() => !GIRISI_OYNADI.has(m.id));
  useEffect(() => {
    GIRISI_OYNADI.add(m.id);
  }, [m.id]);
  useEffect(() => {
    KARO_GLIF.set(m.id, glif);
    return () => {
      if (KARO_GLIF.get(m.id) === glif) KARO_GLIF.delete(m.id);
    };
  }, [m.id]);
  const kalk = useAnimatedStyle(() => ({ transform: [{ translateY: -h.value * 4 }, { scale: s.value }] }));
  const salla = useAnimatedStyle(() => ({ transform: [{ rotate: `${h.value * -9}deg` }, { scale: 1 + h.value * 0.1 }] }));
  const ic = boyut - 16;
  const zemin = R[KAT_RENK[m.kategori] ?? 'yuzey2'] as string;
  return (
    <Animated.View entering={giris ? FadeIn.delay(Math.min(sira % (BLOK_SATIR * 8), 24) * 14).duration(260) : undefined} {...tut.tutacaklar} style={SECILEMEZ}>
      <Pressable
        onPress={() => {
          if (kilitli) return;
          tut.tiklama(); // basılı tutup sürüklemeden bırakıldıysa dokunma gibi davran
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
              opacity: tut.kaldirildi ? 0.4 : 1,
              backgroundColor: secili ? R.murekkep : zemin,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: odak ? 2.5 : 1,
              borderColor: odak ? R.terracotta : secili ? R.murekkep : R.tan,
            },
            kilitli && !secili ? { opacity: 0.55 } : null,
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
  const { birakKaydet, ustunde, tasiniyor } = useSurukle();
  const stokta = useStoktakiler();
  const agiz = useRef<View>(null);
  const birakAlani = useRef<View>(null);
  const cta = useRef<View>(null);
  const egim = useEgim(5);
  const [kaseyeDon, setKaseyeDon] = useState(false);
  const [gecen, setGecen] = useState(0);

  useEffect(() => hedefKaydet(agiz, 2), [hedefKaydet]);
  useEffect(() => birakKaydet(birakAlani, 2), [birakKaydet]);
  const halkaSt = useAnimatedStyle(() => ({ opacity: tasiniyor.value * (0.35 + ustunde.value * 0.65), transform: [{ scale: 0.96 + ustunde.value * 0.05 }] }));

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
    <View style={{ backgroundColor: R.yuzey, borderRadius: 34, borderWidth: 1, borderColor: R.tan, padding: genis ? 20 : 14, gap: 14, overflow: 'hidden', ...GOLGE.orta }}>
      <TezgahZemin koyu={koyu} pisiyor={yukleniyor} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 2, color: yukleniyor ? '#F7D9B0' : R.terracotta, fontFamily: YAZI.govde }}>TEZGÂH</Text>
        {secili.length && !yukleniyor ? (
          <Pressable onPress={() => setSecili(() => [])} accessibilityRole="button" accessibilityLabel="Kaseyi boşalt" hitSlop={8}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: R.soluk, fontFamily: YAZI.govde, textDecorationLine: 'underline' }}>Kaseyi boşalt</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Kase */}
      <View ref={egim.ref} collapsable={false} style={{ alignItems: 'center' }}>
        {/* Bırakma bölgesi: sürükleme sırasında altın halka parlar */}
        <View ref={birakAlani} collapsable={false} pointerEvents="none" style={{ position: 'absolute', top: kaseBoyut * 0.02, width: kaseBoyut * 0.98, height: kaseBoyut * 0.9 }}>
          <Animated.View style={[{ flex: 1, borderRadius: kaseBoyut, borderWidth: 2, borderStyle: 'dashed', borderColor: '#F4C35A', backgroundColor: 'rgba(244,195,90,0.14)' }, halkaSt]} />
        </View>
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

      {yukleniyor ? <PisirmeKatmani boyut={kaseBoyut} /> : null}

      {/* Gerçek aşamalar: her satır gerçekten ölçülen bir işlemdir (süreler uydurma değildir) */}
      {(yukleniyor || asama === 'tabak' || asama === 'hata') && uretim.durum !== 'bos' ? (
        <UretimAsamalari satirlar={asamaListesi(uretim.olcum, !yukleniyor)} acikRenk={yukleniyor} />
      ) : null}

      {/* Durum (ekran okuyucular için canlı bölge) */}
      <View style={{ alignItems: 'center', gap: 8, marginTop: -6 }}>
        <Animated.Text key={asama} entering={FadeInDown.duration(260)} accessibilityLiveRegion="polite" style={{ textAlign: 'center', fontFamily: asama === 'tabak' ? YAZI.vurgu : YAZI.govde, fontStyle: asama === 'tabak' ? 'italic' : 'normal', fontSize: asama === 'tabak' ? 22 : 13, fontWeight: asama === 'tabak' ? '400' : '700', color: asama === 'hata' ? R.uyariMetin : asama === 'tabak' ? R.murekkep : asama === 'karistiriliyor' ? '#FBEBD3' : R.soluk }}>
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
  const p = secenek.porsiyon;
  return (
    <View style={{ backgroundColor: R.yuzey, opacity: 1, borderRadius: 24, borderWidth: 1, borderColor: R.tan, padding: 14, gap: 16 }}>
      {/* Porsiyon: büyük sayaç + kişi simgeleri */}
      <View style={{ gap: 8 }}>
        <SecimBaslik ikon="people-outline" etiket="Kaç kişilik" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <AdimDugme ikon="remove" etiket="Porsiyonu azalt" kapali={p === null || yukleniyor} onPress={() => setSecenek((s) => ({ ...s, porsiyon: s.porsiyon && s.porsiyon > 1 ? s.porsiyon - 1 : null }))} />
          <View style={{ flex: 1, alignItems: 'center', minHeight: 56, justifyContent: 'center' }}>
            <Text accessibilityLiveRegion="polite" style={{ fontFamily: YAZI.gosteri, fontSize: p ? 34 : 17, lineHeight: p ? 38 : 24, color: p ? R.murekkep : R.soluk }}>
              {p ? p : 'Tarifteki kadar'}
              {p ? <Text style={{ fontFamily: YAZI.govde, fontSize: 13, fontWeight: '700', color: R.soluk }}> kişi</Text> : null}
            </Text>
            <View style={{ flexDirection: 'row', gap: 3, height: 14, marginTop: 2 }}>
              {Array.from({ length: PORSIYON_UST }, (_, i) => (
                <Animated.View key={i} style={{ width: 8, height: 8, borderRadius: 4, marginTop: 3, backgroundColor: p && i < p ? R.terracotta : R.tan, opacity: p && i < p ? 1 : 0.55 }} layout={LinearTransition.springify().damping(16)} />
              ))}
            </View>
          </View>
          <AdimDugme ikon="add" etiket="Porsiyonu artır" kapali={(p ?? 0) >= PORSIYON_UST || yukleniyor} onPress={() => setSecenek((s) => ({ ...s, porsiyon: Math.min(PORSIYON_UST, (s.porsiyon ?? 1) + 1) }))} />
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <SecimBaslik ikon="time-outline" etiket="En fazla süre" />
        <Segment
          kapali={yukleniyor}
          secenekler={[{ ad: 'Fark etmez', deger: null }, ...SURELER.map((d) => ({ ad: `${d} dk`, deger: d }))]}
          deger={secenek.azamiSure}
          sec={(v) => setSecenek((s) => ({ ...s, azamiSure: v as number | null }))}
        />
      </View>

      <View style={{ gap: 8 }}>
        <SecimBaslik ikon="wallet-outline" etiket="Alışveriş bütçesi" />
        <Segment
          kapali={yukleniyor}
          secenekler={[{ ad: 'Fark etmez', deger: null }, { ad: 'Alışveriş yok', deger: 0 }, ...BUTCELER.map((b) => ({ ad: `≤ ${b} TL`, deger: b }))]}
          deger={secenek.butce}
          sec={(v) => setSecenek((s) => ({ ...s, butce: v as number | null }))}
        />
      </View>

      <View style={{ gap: 8 }}>
        <SecimBaslik ikon="restaurant-outline" etiket="Yemek türü" />
        {/* Sarılan dizilim: dar sütunda da hiçbir tür kesilmez */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <MiniCip etiket="Fark etmez" aktif={secenek.kategori === null} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, kategori: null }))} />
          {TARIF_KATEGORILERI.map((k) => (
            <MiniCip key={k} etiket={k} aktif={secenek.kategori === k} kapali={yukleniyor} onPress={() => setSecenek((s) => ({ ...s, kategori: k }))} />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: uygunSayi ? R.adacayiBg : R.uyariBg, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 }}>
        <Text style={{ fontFamily: YAZI.gosteri, fontSize: 24, lineHeight: 28, color: uygunSayi ? R.adacayi : R.uyariMetin }}>{uygunSayi}</Text>
        <Text style={{ flex: 1, fontSize: 11.5, lineHeight: 16, color: uygunSayi ? R.metin : R.uyariMetin, fontFamily: YAZI.govde }}>
          {uygunSayi === TARIFLER.length ? `tarifin tamamı aday.` : uygunSayi ? `tarif bu seçimlerle aday.` : 'Bu seçimlere uyan tarif yok; süre ya da türü gevşet.'}
          {secenek.butce !== null ? ' Bütçe, eksik malzemelerin alışveriş tutarına uygulanır; fiyatı alınamayan tarifler doğrulanamadan sıralanır.' : ''}
        </Text>
      </View>
    </View>
  );
});

function SecimBaslik({ ikon, etiket }: { ikon: 'people-outline' | 'time-outline' | 'wallet-outline' | 'restaurant-outline'; etiket: string }) {
  const { R } = useUygulama();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={ikon} size={14} color={R.terracotta} />
      <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.4, textTransform: 'uppercase', color: R.soluk, fontFamily: YAZI.govde }}>{etiket}</Text>
    </View>
  );
}

/** Kayan göstergeli segment kontrol: seçili hap yay animasyonuyla bir sonraki seçeneğe kayar. */
function Segment({ secenekler, deger, sec, kapali }: { secenekler: { ad: string; deger: number | null }[]; deger: number | null; sec: (v: number | null) => void; kapali?: boolean }) {
  const { R } = useUygulama();
  const azalt = useHareketAzalt();
  const [w, setW] = useState(0);
  const n = secenekler.length;
  const idx = Math.max(0, secenekler.findIndex((o) => o.deger === deger));
  const parca = w > 0 ? (w - 8) / n : 0;
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = azalt ? idx * parca : withSpring(idx * parca, { damping: 17, stiffness: 190, mass: 0.8 });
  }, [idx, parca, azalt]);
  const hapSt = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="radiogroup" style={{ flexDirection: 'row', backgroundColor: R.yuzey2, borderRadius: 16, padding: 4, opacity: kapali ? 0.6 : 1 }}>
      {parca > 0 ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 4, top: 4, bottom: 4, width: parca, borderRadius: 12, backgroundColor: R.murekkep, ...GOLGE.kucuk }, hapSt]} /> : null}
      {secenekler.map((o, i) => {
        const aktif = i === idx;
        return (
          <Pressable key={o.ad} onPress={() => sec(o.deger)} disabled={kapali} accessibilityRole="radio" accessibilityState={{ checked: aktif, disabled: kapali }} style={{ flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, borderRadius: 12, backgroundColor: parca === 0 && aktif ? R.murekkep : 'transparent' }}>
            <Text style={{ textAlign: 'center', fontSize: 11.5, lineHeight: 14, fontWeight: aktif ? '800' : '700', color: aktif ? R.ters : R.metin, fontFamily: YAZI.govde }}>{o.ad}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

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
    <Pressable onPress={onPress} disabled={kapali} accessibilityRole="button" accessibilityLabel={etiket} accessibilityState={{ disabled: kapali }} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.yuzey2, borderWidth: 1, borderColor: R.tan, opacity: kapali ? 0.4 : 1 }}>
      <Ionicons name={ikon} size={20} color={R.murekkep} />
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
  // Kase ekranda değilken sürüklenen malzemenin bırakılacağı büyük hedef (yalnızca sürüklerken görünür)
  const { birakKaydet, ustunde, tasiniyor } = useSurukle();
  const birakHedef = useRef<View>(null);
  useEffect(() => birakKaydet(birakHedef, 1), [birakKaydet]);
  const birakSt = useAnimatedStyle(() => ({ opacity: tasiniyor.value, transform: [{ translateY: (1 - tasiniyor.value) * 30 }, { scale: 1 + ustunde.value * 0.06 }], backgroundColor: ustunde.value > 0.5 ? '#F4C35A' : R.murekkep }));
  if (width >= 980 || gizli) return null;
  const sabit = (
    <Animated.View ref={birakHedef as never} collapsable={false} pointerEvents="none" style={[{ position: 'absolute', alignSelf: 'center', bottom: 66 + bottom + 96, zIndex: 41, minWidth: 220, height: 64, borderRadius: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, ...GOLGE.derin }, birakSt]}>
      <Ionicons name="download-outline" size={22} color="#FFFFFF" />
      <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF', fontFamily: YAZI.govde }}>Kaseye bırak</Text>
    </Animated.View>
  );
  if (!secili.length) return sabit;
  return (
    <>
    {sabit}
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
    </>
  );
}

