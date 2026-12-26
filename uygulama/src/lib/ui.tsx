// Ortak arayüz parçaları (tema duyarlı, yeni tasarım dili).
import { useEffect, useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, FadeOut, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, Easing } from 'react-native-reanimated';
import { Ionicons } from './ikon';
import { YARICAP, YAZI, type Renkler } from './tema';
import { useRenkler, useUygulama } from './uygulama';
import { tarihSaatTR, tl } from './bicim';
import { AnimatedPressable, Belir, KelimeKelime, YAY, useGorununce, useHareketAzalt, useYayBasma } from './hareket';
import { Tabak, type TabakTuru } from '../gorsel/parcalar';

export function useStil<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(fabrika: (R: Renkler) => T): T {
  const R = useRenkler();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => StyleSheet.create(fabrika(R)) as T, [R]);
}

/** Stil fabrikası zaten StyleSheet.create döndürüyorsa: yalnızca tema değişince yeniden üretir. */
export function useFab<T>(fabrika: (R: Renkler) => T): T {
  const R = useRenkler();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => fabrika(R), [R]);
}

/** Küçük, harf aralıklı bölüm etiketi. */
export function Ust({ children, renk }: { children: string; renk?: string }) {
  const R = useRenkler();
  return <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 2, color: renk ?? R.terracotta, fontFamily: YAZI.govde, textTransform: 'uppercase' }}>{children}</Text>;
}

/** Ekran temaları: her ekranın kendine özgü vurgu rengi ve simgesi (V2). */
export type EkranTemasi = 'tarif' | 'stok' | 'alisveris' | 'fiyat' | 'asistan' | 'favori' | 'elde' | 'plan';
const TEMALAR: Record<EkranTemasi, { renk: 'terracotta' | 'adacayi' | 'safran' | 'deniz' | 'erik'; bg: 'terracottaBg' | 'adacayiBg' | 'safranBg' | 'denizBg' | 'erikBg'; ikon: React.ComponentProps<typeof Ionicons>['name'] }> = {
  tarif: { renk: 'terracotta', bg: 'terracottaBg', ikon: 'restaurant-outline' },
  stok: { renk: 'adacayi', bg: 'adacayiBg', ikon: 'cube-outline' },
  alisveris: { renk: 'safran', bg: 'safranBg', ikon: 'cart-outline' },
  fiyat: { renk: 'deniz', bg: 'denizBg', ikon: 'pricetags-outline' },
  asistan: { renk: 'erik', bg: 'erikBg', ikon: 'sparkles-outline' },
  favori: { renk: 'terracotta', bg: 'terracottaBg', ikon: 'heart-outline' },
  elde: { renk: 'adacayi', bg: 'adacayiBg', ikon: 'checkmark-circle-outline' },
  plan: { renk: 'deniz', bg: 'denizBg', ikon: 'time-outline' },
};

/** Sekme ekranlarının büyük başlığı: ekrana özgü renkli kuşak, dev silik simge, Fraunces gösterim yazısı. */
export function SayfaBasligi({ ust, baslik, aciklama, sag, tema = 'tarif', ozet }: { ust: string; baslik: string; aciklama?: string; sag?: ReactNode; tema?: EkranTemasi; ozet?: { etiket: string; deger: string }[] }) {
  const R = useRenkler();
  const t = TEMALAR[tema];
  const vurgu = R[t.renk];
  return (
    <View style={{ borderRadius: YARICAP.xl, backgroundColor: R[t.bg], overflow: 'hidden', padding: 22, paddingBottom: ozet?.length ? 18 : 22, gap: 12, marginTop: 6, marginBottom: 4 }}>
      <View pointerEvents="none" style={{ position: 'absolute', right: -18, top: -24, opacity: 0.13 }}>
        <Ionicons name={t.ikon} size={170} color={vurgu} />
      </View>
      <Belir tur="yandan"><Ust renk={vurgu}>{ust}</Ust></Belir>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <View style={{ flex: 1, minWidth: 220 }}>
          <KelimeKelime metin={baslik} hemen stil={{ fontFamily: YAZI.gosteri, fontSize: 40, lineHeight: 46, color: R.murekkep, letterSpacing: -1 }} />
        </View>
        {sag}
      </View>
      {aciklama ? (
        <Belir gecikme={250}>
          <Text style={{ fontSize: 15, lineHeight: 22, color: R.metin, opacity: 0.8, fontFamily: YAZI.govde, maxWidth: 560 }}>{aciklama}</Text>
        </Belir>
      ) : null}
      {ozet?.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
          {ozet.map((o) => (
            <View key={o.etiket} style={{ backgroundColor: R.yuzey, borderRadius: YARICAP.m, paddingHorizontal: 14, paddingVertical: 8, minWidth: 92 }}>
              <Text style={{ fontFamily: YAZI.gosteri, fontSize: 24, lineHeight: 28, color: vurgu }}>{o.deger}</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: R.soluk, fontFamily: YAZI.govde }}>{o.etiket}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Yükleniyor iskeleti (soldan sağa ışık geçen) */
export function Iskelet({ yukseklik = 16, genislik = '100%', stil }: { yukseklik?: number; genislik?: number | `${number}%`; stil?: ViewStyle }) {
  const R = useRenkler();
  const azalt = useHareketAzalt();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!azalt) t.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.quad) }), -1, false);
  }, [azalt]);
  const isik = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(t.value, [0, 1], [-220, 520]) }] }));
  return (
    <View style={[{ height: yukseklik, width: genislik, borderRadius: YARICAP.s, backgroundColor: R.yuzey2, overflow: 'hidden' }, stil]} accessibilityLabel="Yükleniyor">
      <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, width: 160, backgroundColor: R.yuzey, opacity: 0.55 }, isik]} />
    </View>
  );
}

/** Boş durum: emoji yerine özgün tabak illüstrasyonu. ("emoji" alanı eski çağrılarla uyum için tutulur.) */
export function BosDurum({ baslik, aciklama, eylem, tabak = 'bos' }: { emoji?: string; baslik: string; aciklama?: string; eylem?: ReactNode; tabak?: TabakTuru }) {
  const { R, koyu } = useUygulama();
  return (
    <Belir tur="olcek">
      <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 20, gap: 10 }}>
        <Tabak boyut={96} tur={tabak} koyu={koyu} />
        <Text style={{ fontSize: 20, fontWeight: '700', color: R.murekkep, textAlign: 'center', fontFamily: YAZI.baslik }}>{baslik}</Text>
        {aciklama ? <Text style={{ fontSize: 14, color: R.soluk, textAlign: 'center', maxWidth: 360, lineHeight: 20, fontFamily: YAZI.govde }}>{aciklama}</Text> : null}
        {eylem}
      </View>
    </Belir>
  );
}

export function HataBandi({ metin, eylemMetin, eylem, tur = 'uyari' }: { metin: string; eylemMetin?: string; eylem?: () => void; tur?: 'uyari' | 'hata' | 'bilgi' }) {
  const R = useRenkler();
  const bg = tur === 'hata' ? R.hataBg : tur === 'bilgi' ? R.yuzey2 : R.uyariBg;
  const fg = tur === 'hata' ? R.hataMetin : tur === 'bilgi' ? R.olive : R.uyariMetin;
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOut} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: bg, borderRadius: YARICAP.m, paddingVertical: 12, paddingHorizontal: 14 }} accessibilityRole="alert">
      <Ionicons name={tur === 'bilgi' ? 'information-circle-outline' : 'alert-circle-outline'} size={18} color={fg} />
      <Text style={{ flex: 1, fontSize: 13, color: fg, lineHeight: 18, fontFamily: YAZI.govde }}>{metin}</Text>
      {eylem ? (
        <Pressable onPress={eylem} hitSlop={8} accessibilityRole="button">
          <Text style={{ fontSize: 13, fontWeight: '800', color: R.terracotta, fontFamily: YAZI.govde }}>{eylemMetin ?? 'Tekrar dene'}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

export function AramaKutusu({ deger, degistir, placeholder }: { deger: string; degistir: (v: string) => void; placeholder: string }) {
  const R = useRenkler();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: R.yuzey, borderRadius: YARICAP.tam, paddingHorizontal: 16, paddingVertical: 12, gap: 10, borderWidth: 1, borderColor: R.tan }}>
      <Ionicons name="search-outline" size={17} color={R.soluk} />
      <TextInput
        style={{ flex: 1, fontSize: 15, color: R.metin, padding: 0, fontFamily: YAZI.govde, outlineStyle: 'none' } as object}
        placeholder={placeholder}
        placeholderTextColor={R.soluk}
        value={deger}
        onChangeText={degistir}
        accessibilityLabel={placeholder}
      />
      {deger.length > 0 && (
        <Pressable onPress={() => degistir('')} hitSlop={8} accessibilityLabel="Aramayı temizle">
          <Ionicons name="close-circle" size={17} color={R.soluk} />
        </Pressable>
      )}
    </View>
  );
}

export function Cip({ etiket, aktif, onPress }: { etiket: string; aktif: boolean; onPress: () => void }) {
  const R = useRenkler();
  const { stil, basIni, basSon } = useYayBasma(0.93);
  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={basIni}
      onPressOut={basSon}
      accessibilityRole="button"
      accessibilityState={{ selected: aktif }}
      style={[
        { paddingHorizontal: 14, paddingVertical: 8, borderRadius: YARICAP.tam, borderWidth: 1, backgroundColor: aktif ? R.olive : 'transparent', borderColor: aktif ? R.olive : R.tan },
        stil,
      ]}
    >
      <Text style={{ fontSize: 13, fontWeight: '700', color: aktif ? R.ters : R.soluk, fontFamily: YAZI.govde }}>{etiket}</Text>
    </AnimatedPressable>
  );
}

/** Fiyatın kaynağını ve tazeliğini gösterir: Migros / Manuel giriş / Eski / Alınamadı */
export function FiyatRozeti({ kaynak, durum, guncellendi }: { kaynak: 'migros' | 'manuel' | null; durum: 'guncel' | 'eski' | 'alinamadi' | null; guncellendi?: string | null }) {
  const R = useRenkler();
  if (!kaynak) {
    return <Text style={{ fontSize: 11, color: R.hataMetin, fontWeight: '700', fontFamily: YAZI.govde }}>Fiyat bilgisi alınamadı</Text>;
  }
  const etiket = kaynak === 'manuel' ? 'Manuel giriş' : durum === 'guncel' ? 'Migros' : 'Migros · eski fiyat';
  const renk = kaynak === 'manuel' ? R.terracotta : durum === 'guncel' ? R.basari : R.uyariMetin;
  return (
    <Text style={{ fontSize: 11, color: renk, fontWeight: '700', fontFamily: YAZI.govde }}>
      {etiket}
      {guncellendi ? ` · ${tarihSaatTR(guncellendi)}` : ''}
    </Text>
  );
}

/** Anahtar-değer özet kutusu */
export function OzetKutu({ etiket, deger, alt, renk }: { etiket: string; deger: string; alt?: string; renk?: string }) {
  const R = useRenkler();
  return (
    <View style={{ flex: 1, minWidth: 150, backgroundColor: R.yuzey, borderRadius: YARICAP.m, padding: 16, gap: 4, borderWidth: 1, borderColor: R.tan }}>
      <Ust renk={R.soluk}>{etiket}</Ust>
      <Text style={{ fontSize: 26, fontWeight: '700', color: renk ?? R.murekkep, fontFamily: YAZI.baslik, letterSpacing: -0.5 }}>{deger}</Text>
      {alt ? <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>{alt}</Text> : null}
    </View>
  );
}

function Cubuk({ oran, renk, gecikme, goster }: { oran: number; renk: string; gecikme: number; goster: boolean }) {
  const R = useRenkler();
  const azalt = useHareketAzalt();
  const w = useSharedValue(azalt ? oran : 0);
  useEffect(() => {
    if (azalt) w.value = oran;
    else if (goster) w.value = withDelay(gecikme, withSpring(oran, { damping: 20, stiffness: 90 }));
  }, [oran, goster, azalt]);
  const st = useAnimatedStyle(() => ({ width: `${Math.max(1.5, w.value)}%` as `${number}%` }));
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: R.yuzey2, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: renk, borderRadius: 4 }, st]} />
    </View>
  );
}

/** Yatay çubuk grafik: yalnızca verilen gerçek değerleri çizer; görünür olunca büyür. */
export function CubukGrafik({ satirlar, bicim = tl, bos }: { satirlar: { etiket: string; deger: number; renk?: string }[]; bicim?: (n: number) => string; bos?: string }) {
  const R = useRenkler();
  const { ref, gorundu, olcum } = useGorununce(0.2);
  const max = Math.max(0, ...satirlar.map((s) => s.deger));
  if (!satirlar.length || max <= 0) {
    return <Text style={{ fontSize: 13, color: R.soluk, fontFamily: YAZI.govde, lineHeight: 19 }}>{bos ?? 'Gösterilecek veri yok.'}</Text>;
  }
  return (
    <View ref={ref} onLayout={olcum} collapsable={false} style={{ gap: 10 }}>
      {satirlar.map((s, i) => (
        <View key={s.etiket} accessible accessibilityLabel={`${s.etiket}: ${bicim(s.deger)}`} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <Text style={{ fontSize: 13, color: R.metin, flexShrink: 1, fontFamily: YAZI.govde }} numberOfLines={1}>{s.etiket}</Text>
            <Text style={{ fontSize: 13, fontWeight: '800', color: R.olive, fontFamily: YAZI.govde }}>{bicim(s.deger)}</Text>
          </View>
          <Cubuk oran={(s.deger / max) * 100} renk={s.renk ?? R.terracotta} gecikme={i * 80} goster={gorundu} />
        </View>
      ))}
    </View>
  );
}

export function Bolum({ baslik, children, sag, stil }: { baslik: string; children: ReactNode; sag?: ReactNode; stil?: StyleProp<ViewStyle> }) {
  const R = useRenkler();
  return (
    <View style={[{ backgroundColor: R.yuzey, borderRadius: YARICAP.l, padding: 20, gap: 14, borderWidth: 1, borderColor: R.tan }, stil]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 19, fontWeight: '700', color: R.murekkep, fontFamily: YAZI.baslik, letterSpacing: -0.3, flexShrink: 1 }}>{baslik}</Text>
        {sag}
      </View>
      {children}
    </View>
  );
}

export function Dugme({ metin, onPress, ikon, tur = 'birincil', devreDisi }: { metin: string; onPress: () => void; ikon?: React.ComponentProps<typeof Ionicons>['name']; tur?: 'birincil' | 'ikincil' | 'tehlike'; devreDisi?: boolean }) {
  const R = useRenkler();
  const { stil, basIni, basSon } = useYayBasma(0.95);
  const bg = tur === 'birincil' ? R.terracotta : tur === 'tehlike' ? R.hataBg : 'transparent';
  const fg = tur === 'birincil' ? '#FFFFFF' : tur === 'tehlike' ? R.hataMetin : R.olive;
  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={basIni}
      onPressOut={basSon}
      disabled={devreDisi}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!devreDisi }}
      style={[
        {
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 12,
          borderRadius: YARICAP.tam, backgroundColor: bg, opacity: devreDisi ? 0.45 : 1, borderWidth: tur === 'ikincil' ? 1 : 0, borderColor: R.tan,
        },
        stil,
      ]}
    >
      {ikon ? <Ionicons name={ikon} size={16} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '800', fontSize: 14, fontFamily: YAZI.govde }}>{metin}</Text>
    </AnimatedPressable>
  );
}

/** Kısa bir "pulse" ile dikkat çeken nokta (canlı veri göstergesi). */
export function CanliNokta({ renk }: { renk: string }) {
  const azalt = useHareketAzalt();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!azalt) t.value = withRepeat(withSequence(withTiming(1, { duration: 1400 }), withTiming(0, { duration: 0 })), -1, false);
  }, [azalt]);
  const halka = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.6, 0]), transform: [{ scale: interpolate(t.value, [0, 1], [1, 2.6]) }] }));
  return (
    <View style={{ width: 8, height: 8 }}>
      <Animated.View style={[{ position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: renk }, halka]} />
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} />
    </View>
  );
}

export { YAY };
