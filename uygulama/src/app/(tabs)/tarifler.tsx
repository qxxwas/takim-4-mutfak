import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Reanimated, { FadeInDown } from 'react-native-reanimated';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '../../lib/ikon';
import { GENIS_ALAN, MAX_GENISLIK, KATEGORI_RENK_ACIK, YARICAP, YAZI, type Renkler } from '../../lib/tema';
import { useBasmaAnim } from '../../lib/animasyon';
import { useKartDerinlik } from '../../lib/hareket';
import { Animated } from 'react-native';
import { TARIFLER, useUygulama } from '../../lib/uygulama';
import { useTumEslesmeler } from '../../lib/eslesmeler';
import { sirala, type EslesmeSonucu, type SiralamaAnahtari } from '../../lib/eslestirme';
import { tl, yuzde } from '../../lib/bicim';
import { AramaKutusu, BosDurum, Cip, HataBandi, Iskelet, SayfaBasligi, useStil } from '../../lib/ui';
import { SayfaGecisi, useSahneBosluk, useSahneKaydirma } from '../../lib/gezinme';
import { KategoriTabagi } from '../../gorsel/parcalar';
import { Image } from 'react-native';
import { V2_TARIF_FOTOGRAFLARI } from '../../gorsel/kayit-v2';
import { MalzemeGlif } from '../../gorsel/sahneler';
import { DUNYALAR, DUNYA_BY_ID, dunyaKimligiMi, dunyaUygun, type DunyaKimligi } from '../../lib/dunyalar';
import { KATEGORILER as TARIF_KATEGORILERI, MUTFAK_GRUPLARI, mutfakUygun, aramaBicimi, tarifAramaUygun, SURE_DILIMLERI, ZORLUKLAR, sureUygun, type SureDilimi, type Zorluk } from '../../lib/tarifVeri';

const KATEGORILER = ['Tümü', ...TARIF_KATEGORILERI];
const ALERJENLER = ['gluten', 'süt ürünleri', 'yumurta', 'sert kabuklu yemiş', 'soya', 'susam', 'balık', 'kabuklu deniz ürünü', 'yer fıstığı'];
const UYUM_ESIKLERI = [0, 50, 80];
const SIRALAMALAR: { k: SiralamaAnahtari; e: string }[] = [
  { k: 'uyum', e: 'Uyum' }, { k: 'maliyet', e: 'En düşük maliyet' }, { k: 'sure', e: 'Süre' }, { k: 'eksik', e: 'Az eksik' }, { k: 'karlilik', e: 'Kârlılık' },
];

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  ust: { paddingBottom: 12, gap: 14, width: '100%' as const },
  liste: { paddingHorizontal: 16, alignSelf: 'center' as const, width: '100%' as const },
  kart: { flex: 1, flexDirection: 'row' as const, backgroundColor: R.yuzey, borderRadius: YARICAP.l, marginBottom: 14, overflow: 'hidden' as const, borderWidth: 1, borderColor: R.tan },
  foto: { width: 96, alignItems: 'center' as const, justifyContent: 'center' as const },
  govde: { flex: 1, padding: 16, gap: 6 },
  ad: { fontSize: 19, fontWeight: '700' as const, color: R.murekkep, fontFamily: YAZI.baslik, letterSpacing: -0.3 },
  alt: { fontSize: 13, color: R.soluk, fontFamily: YAZI.govde },
  satir: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 8 },
  rozet: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
});

export function TarifKarti({ e, favori, favoriDegistir, sira }: { e: EslesmeSonucu; favori: boolean; favoriDegistir: (id: string) => void; sira: number }) {
  const s = useStil(stiller);
  const { R, koyu } = useUygulama();
  const { skala, basIni, basSon } = useBasmaAnim();
  const derinlik = useKartDerinlik();
  const t = e.tarif as (typeof TARIFLER)[number];
  const foto = V2_TARIF_FOTOGRAFLARI[t.id];
  const zemin = koyu ? R.yuzey2 : KATEGORI_RENK_ACIK[t.kategori] ?? R.yuzey2;
  const fiyat = e.maliyet.porsiyonBasi;
  return (
    <Reanimated.View entering={FadeInDown.delay(Math.min(sira, 8) * 60).springify().damping(18)} style={{ flex: 1 }}>
    <Reanimated.View {...derinlik.handlers} style={[{ flex: 1 }, derinlik.stil]}>
    <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', left: 12, right: 12, top: 0, bottom: 0, borderRadius: 24, backgroundColor: '#000000' }, derinlik.golge, { zIndex: -1 }]} />
    <Link href={`/tarif/${t.id}`} asChild>
      <Pressable onPressIn={basIni} onPressOut={basSon} accessibilityRole="link" accessibilityLabel={`${t.ad} tarifi`}>
        <Animated.View style={[s.kart, { transform: [{ scale: skala }] }]}>
          <View style={[s.foto, { backgroundColor: zemin, width: 118 }]}>
            <Reanimated.View style={derinlik.gorsel}>
              {foto ? <Image source={foto} resizeMode="contain" accessibilityIgnoresInvertColors style={{ width: 108, height: 108 }} /> : <KategoriTabagi kategori={t.kategori} boyut={84} koyu={koyu} />}
            </Reanimated.View>
          </View>
          <View style={s.govde}>
            <View style={s.satir}>
              <Text style={{ fontSize: 10.5, fontWeight: '800', letterSpacing: 1.4, color: R.terracotta, fontFamily: YAZI.govde, textTransform: 'uppercase', flex: 1 }} numberOfLines={1}>{t.kategori} · {t.mutfak}</Text>
              <Pressable onPress={() => favoriDegistir(t.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={favori ? 'Favorilerden çıkar' : 'Favorilere ekle'}>
                <Ionicons name={favori ? 'heart' : 'heart-outline'} size={20} color={favori ? R.terracotta : R.soluk} />
              </Pressable>
            </View>
            <Text style={[s.ad, { fontFamily: YAZI.gosteri, fontWeight: '400', fontSize: 21, lineHeight: 25 }]} numberOfLines={2}>{t.ad}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Mini ikon="time-outline" metin={`${t.hazirlamaSuresi} dk`} />
              <Mini ikon="people-outline" metin={`${t.porsiyonSayisi} porsiyon`} />
              <Mini ikon="speedometer-outline" metin={t.zorluk} />
            </View>
            <View style={s.satir}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: fiyat === null ? R.uyariMetin : R.olive, fontFamily: YAZI.govde }}>
                {fiyat === null ? 'Fiyat bilgisi alınamadı' : `${tl(fiyat)} / porsiyon`}
              </Text>
              <View style={[s.rozet, { backgroundColor: e.hazir ? R.basariBg : R.uyariBg }]}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: e.hazir ? R.basari : R.uyariMetin }}>
                  {e.hazir ? 'Hazır' : `${e.eksikSayisi} eksik`} · {yuzde(e.uyum, 0)}
                </Text>
              </View>
            </View>
            <View style={{ height: 4, backgroundColor: R.yuzey2, borderRadius: 2, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${Math.min(100, Math.max(2, e.uyum))}%`, backgroundColor: e.hazir ? R.basari : R.terracotta }} />
            </View>
            {e.maliyet.brutMarjYuzde !== null ? <Text style={s.alt}>Brüt marj {yuzde(e.maliyet.brutMarjYuzde)}</Text> : null}
          </View>
        </Animated.View>
      </Pressable>
    </Link>
    </Reanimated.View>
    </Reanimated.View>
  );
}

function Mini({ ikon, metin }: { ikon: React.ComponentProps<typeof Ionicons>['name']; metin: string }) {
  const { R } = useUygulama();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name={ikon} size={13} color={R.soluk} />
      <Text style={{ fontSize: 12.5, fontWeight: '700', color: R.metin, fontFamily: YAZI.govde }}>{metin}</Text>
    </View>
  );
}

export default function TariflerEkrani() {
  const s = useStil(stiller);
  const { R, koyu, favoriler, favoriDegistir, satisFiyatlari, fiyatDurum, fiyatYenile, hazir } = useUygulama();
  const genis = useWindowDimensions().width >= 900;
  const bosluk = useSahneBosluk();
  const { onScroll } = useSahneKaydirma();
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState('Tümü');
  const [sadeceFavori, setSadeceFavori] = useState(false);
  const [sirala_, setSirala] = useState<SiralamaAnahtari>('uyum');
  const [mutfak, setMutfak] = useState('Tümü');
  const [sure, setSure] = useState<SureDilimi>('hepsi');
  const [zorluk, setZorluk] = useState<Zorluk | 'Tümü'>('Tümü');
  const [uyumMin, setUyumMin] = useState(0);
  const [eksiksiz, setEksiksiz] = useState(false);
  const [alerjenYok, setAlerjenYok] = useState<string[]>([]);
  const [filtreAcik, setFiltreAcik] = useState(false);
  // Ana sayfa vitrininden gelen "dünya" filtresi (?dunya=italyan). Bilinmeyen değer yok sayılır.
  const params = useLocalSearchParams<{ dunya?: string }>();
  const router = useRouter();
  // İlk değer null: statik (sunucu) çizimle istemci çizimi aynı kalsın (hydration uyumsuzluğu olmasın); parametre efektte uygulanır.
  const [dunya, setDunya] = useState<DunyaKimligi | null>(null);
  useEffect(() => {
    setDunya(dunyaKimligiMi(params.dunya) ? params.dunya : null);
  }, [params.dunya]);
  const dunyaKaldir = () => {
    setDunya(null);
    router.setParams({ dunya: undefined } as never);
  };
  const ekFiltreSayisi = (mutfak !== 'Tümü' ? 1 : 0) + (sure !== 'hepsi' ? 1 : 0) + (zorluk !== 'Tümü' ? 1 : 0) + (uyumMin > 0 ? 1 : 0) + (eksiksiz ? 1 : 0) + (alerjenYok.length ? 1 : 0);
  const filtreleriTemizle = () => {
    setArama(''); dunyaKaldir(); setKategori('Tümü'); setSadeceFavori(false); setMutfak('Tümü'); setSure('hepsi'); setZorluk('Tümü'); setUyumMin(0); setEksiksiz(false); setAlerjenYok([]);
  };

  const tumu = useTumEslesmeler();
  // Yazarken liste her tuşta yeniden süzülmesin: sorgu ertelenir (React öncelikli güncellemeyi bitirince uygular).
  const ertelenenArama = useDeferredValue(arama);
  const gorunen = useMemo(() => {
    const q = aramaBicimi(ertelenenArama);
    const f = tumu.filter((e) => {
      const t = e.tarif as (typeof TARIFLER)[number];
      if (kategori !== 'Tümü' && t.kategori !== kategori) return false;
      if (!dunyaUygun(t, dunya)) return false;
      if (!mutfakUygun(t, mutfak)) return false;
      if (zorluk !== 'Tümü' && t.zorluk !== zorluk) return false;
      if (!sureUygun(t.hazirlamaSuresi, sure)) return false;
      if (uyumMin > 0 && e.uyum < uyumMin) return false;
      if (eksiksiz && !e.hazir) return false;
      if (alerjenYok.length && alerjenYok.some((a) => t.alerjenler.includes(a))) return false;
      if (sadeceFavori && !favoriler.includes(t.id)) return false;
      return tarifAramaUygun(t, q);
    });
    return sirala(f, sirala_);
  }, [tumu, ertelenenArama, kategori, mutfak, zorluk, sure, uyumMin, eksiksiz, alerjenYok, sadeceFavori, favoriler, sirala_, dunya]);

  return (
    <View style={s.kok}>
      <SayfaGecisi>
      <Reanimated.FlatList
        key={genis ? 'iki' : 'tek'}
        data={gorunen}
        numColumns={genis ? 2 : 1}
        columnWrapperStyle={genis ? { gap: 14 } : undefined}
        keyExtractor={(e: EslesmeSonucu) => e.tarif.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        contentContainerStyle={[s.liste, { paddingTop: bosluk.ust, paddingBottom: bosluk.alt, maxWidth: genis ? GENIS_ALAN : MAX_GENISLIK }]}
        ListHeaderComponent={
          <View style={s.ust}>
            <SayfaBasligi tema="tarif" ust="Tarif arşivi" baslik="Tarifler." aciklama="Maliyetler gerçek fiyatlarla, uyum stoğundaki miktarlarla hesaplanır." ozet={[{ etiket: 'kayıtlı tarif', deger: String(TARIFLER.length) }, { etiket: 'gösterilen', deger: String(gorunen.length) }, { etiket: 'favori', deger: String(favoriler.length) }]} />
            <AramaKutusu deger={arama} degistir={setArama} placeholder="Tarif veya malzeme ara…" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
              {DUNYALAR.map((d) => {
                const aktif = dunya === d.id;
                const pal = koyu ? d.koyu : d.acik;
                return (
                  <Pressable key={d.id} onPress={() => (aktif ? dunyaKaldir() : setDunya(d.id))} accessibilityRole="button" accessibilityState={{ selected: aktif }} accessibilityLabel={`${d.ad} dünyası`} style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: aktif ? pal.zemin : R.yuzey, borderWidth: 1, borderColor: aktif ? pal.vurgu : R.tan }}>
                    <Text style={{ fontFamily: YAZI.gosteri, fontSize: 16, color: aktif ? pal.metin : R.murekkep }}>{d.ad}</Text>
                  </Pressable>
                );
              })}
              <Link href={"/favoriler" as never} asChild>
                <Pressable accessibilityRole="link" accessibilityLabel="Favorilerim" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: R.terracottaBg }}>
                  <Ionicons name="heart" size={14} color={R.terracotta} />
                  <Text style={{ fontSize: 13, fontWeight: '800', color: R.terracotta, fontFamily: YAZI.govde }}>Favorilerim</Text>
                </Pressable>
              </Link>
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              <Cip etiket="Favoriler" aktif={sadeceFavori} onPress={() => setSadeceFavori((v) => !v)} />
              {KATEGORILER.map((k) => <Cip key={k} etiket={k} aktif={kategori === k} onPress={() => setKategori(k)} />)}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
              <Cip etiket={ekFiltreSayisi ? `Filtreler (${ekFiltreSayisi})` : 'Filtreler'} aktif={filtreAcik} onPress={() => setFiltreAcik((v) => !v)} />
              <Cip etiket="Eksiksiz" aktif={eksiksiz} onPress={() => setEksiksiz((v) => !v)} />
              {UYUM_ESIKLERI.slice(1).map((u) => <Cip key={u} etiket={`Uyum ≥ %${u}`} aktif={uyumMin === u} onPress={() => setUyumMin((v) => (v === u ? 0 : u))} />)}
            </ScrollView>
            {filtreAcik ? (
              <View style={{ gap: 8 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
                  <Text style={s.alt}>Mutfak:</Text>
                  {['Tümü', ...MUTFAK_GRUPLARI].map((m) => <Cip key={m} etiket={m} aktif={mutfak === m} onPress={() => setMutfak(m)} />)}
                </ScrollView>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
                  <Text style={s.alt}>Süre:</Text>
                  {SURE_DILIMLERI.map((d) => <Cip key={d.id} etiket={d.etiket} aktif={sure === d.id} onPress={() => setSure(d.id)} />)}
                </ScrollView>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
                  <Text style={s.alt}>İçermesin:</Text>
                  {ALERJENLER.map((a) => <Cip key={a} etiket={a} aktif={alerjenYok.includes(a)} onPress={() => setAlerjenYok((l) => (l.includes(a) ? l.filter((x) => x !== a) : [...l, a]))} />)}
                </ScrollView>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
                  <Text style={s.alt}>Zorluk:</Text>
                  {(['Tümü', ...ZORLUKLAR] as const).map((z) => <Cip key={z} etiket={z} aktif={zorluk === z} onPress={() => setZorluk(z)} />)}
                </ScrollView>
              </View>
            ) : null}
            <View style={[s.satir, { justifyContent: 'flex-start' }]}>
              <Text style={s.alt} accessibilityLiveRegion="polite">{gorunen.length} / {TARIFLER.length} tarif gösteriliyor</Text>
              {gorunen.length !== TARIFLER.length ? (
                <Pressable onPress={filtreleriTemizle} hitSlop={8} accessibilityRole="button">
                  <Text style={{ fontSize: 13, fontWeight: '700', color: R.terracotta, fontFamily: YAZI.govde }}>Filtreleri temizle</Text>
                </Pressable>
              ) : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
              <Text style={s.alt}>Sırala:</Text>
              {SIRALAMALAR.map((x) => <Cip key={x.k} etiket={x.e} aktif={sirala_ === x.k} onPress={() => setSirala(x.k)} />)}
            </ScrollView>
            {sirala_ === 'karlilik' && Object.keys(satisFiyatlari).length === 0 ? (
              <HataBandi metin="Kârlılık sıralaması için tarif detayında porsiyon satış fiyatı girin. Fiyatı girilmeyen tarifler sona alınır." />
            ) : null}
            {fiyatDurum.hata ? <HataBandi metin={fiyatDurum.hata} eylem={fiyatYenile} /> : null}
          </View>
        }
        ListEmptyComponent={
          !hazir ? (
            <View style={{ gap: 10 }}><Iskelet yukseklik={96} /><Iskelet yukseklik={96} /><Iskelet yukseklik={96} /></View>
          ) : (
            <BosDurum baslik="Tarif bulunamadı" aciklama={sadeceFavori ? 'Henüz favori tarifiniz yok. Kalp simgesiyle ekleyebilirsiniz.' : 'Aramanızı veya filtrenizi değiştirmeyi deneyin.'} eylem={<Pressable onPress={filtreleriTemizle} accessibilityRole="button"><Text style={{ fontWeight: '700', color: R.terracotta }}>Filtreleri temizle</Text></Pressable>} />
          )
        }
        renderItem={({ item, index }: { item: EslesmeSonucu; index: number }) => <TarifKarti e={item} sira={index} favori={favoriler.includes(item.tarif.id)} favoriDegistir={favoriDegistir} />}
      />
      </SayfaGecisi>
    </View>
  );
}
