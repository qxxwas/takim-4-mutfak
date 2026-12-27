// Tarif stüdyosunun sonuçları. Bekleme animasyonu stüdyodaki kasede oynar (gerçek istek durumuna bağlı);
// bu bölüm yalnızca yanıt geldikten sonra görünür.
// Sonuç kartlarındaki her bilgi kayıtlı tarif verisinden veya kodla hesaplanmış maliyetten gelir.
import type { UretimOlcumu } from '../../lib/sinema';
import { memo, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Animated, { Easing, FadeIn, FadeInDown, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { Link } from 'expo-router';
import { Ionicons } from '../../lib/ikon';
import { GENIS_ALAN, GOLGE, YARICAP, YAZI } from '../../lib/tema';
import { KATEGORI_BY_ID, TARIFLER, useUygulama } from '../../lib/uygulama';
import { tl } from '../../lib/bicim';
import { KelimeKelime, useHareketAzalt, useKartDerinlik, useYayBasma } from '../../lib/hareket';
import { HataBandi, Ust } from '../../lib/ui';
import { Image } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MalzemeGlif, TarifGorseli } from '../../gorsel/sahneler';
import { V2_TARIF_FOTOGRAFLARI } from '../../gorsel/kayit-v2';
import type { TarifMaliyet } from '../../lib/fiyatMotoru';
import type { Gerekce } from '../../ai/asistan';
import { useTarifDetay } from '../../lib/tarifDetay';
import { malzemeUyumu } from '../../lib/uyum';

type Tarif = (typeof TARIFLER)[number];

/** Stüdyodaki isteğe bağlı seçimler (null = fark etmez). Sunucuya kesin filtre olarak gider. */
export interface StudyoSecenek {
  porsiyon: number | null;
  azamiSure: number | null;
  kategori: string | null;
  /** Eksik malzemeler için en fazla harcanacak tutar (TL) */
  butce: number | null;
}
export const BOS_SECENEK: StudyoSecenek = { porsiyon: null, azamiSure: null, kategori: null, butce: null };

export type Uretim =
  | { durum: 'bos' }
  | { durum: 'yukleniyor'; malzemeler: string[]; secenek: StudyoSecenek; baslangic: number; olcum: UretimOlcumu }
  | {
      durum: 'tamam';
      malzemeler: string[];
      secenek: StudyoSecenek;
      cevap: string | null;
      /** 'algoritma': yapay zekâya ulaşılamadı, öneriler kodla sıralandı */
      kaynak: 'model' | 'kod' | 'kod-yedek' | 'algoritma' | null;
      aiIdleri: string[];
      gerekceler: Record<string, Gerekce>;
      hata: string | null;
      /** Gerçek ölçülen aşama süreleri (arşiv taraması, istek, doğrulama) */
      olcum: UretimOlcumu;
    };

/** Seçimlere (süre/tür) uyan tarif mi? */
export function secenegeUygun(t: Tarif, s: StudyoSecenek): boolean {
  return (!s.kategori || t.kategori === s.kategori) && (!s.azamiSure || t.hazirlamaSuresi <= s.azamiSure);
}

export interface Kapsama {
  tarif: Tarif;
  /** Seçilen malzemelerle uyum puanı (0–100, src/lib/uyum.ts) */
  kapsama: number;
  eslesen: string[];
  eksik: string[];
}

/** Seçilen malzemelere göre kayıtlı tarifleri sıralar (yalnızca kimlik eşleşmesi; tahmin yok). */
export function kapsamaSirala(secili: string[]): Kapsama[] {
  // Yerel öneri ve yapay zekâ adaylarıyla aynı uyum ölçüsü (src/lib/uyum.ts): seçili malzemelerden hiçbirini
  // kullanmayan tarif listeye girmez; sıralama önce uyuma, eşitse daha az eksik malzemeye göredir.
  const set = new Set(secili);
  return TARIFLER.map((t) => {
    const ids = t.malzemeler.map((m) => m.malzemeId);
    const u = malzemeUyumu(t.malzemeler, set);
    return { tarif: t, kapsama: u.puan, eslesen: u.eslesen, eksik: ids.filter((id) => !set.has(id)) };
  })
    .filter((k) => k.kapsama > 0)
    .sort((a, b) => b.kapsama - a.kapsama || a.eksik.length - b.eksik.length || a.tarif.id.localeCompare(b.tarif.id));
}

/** Kayıtlı tarif metninin hazırlanış kısmını cümlelere ayırır (metin değiştirilmez, yalnızca bölünür). */
export function hazirlanisAdimlari(metin: string): string[] {
  const govde = metin.split(/Malzeme:/i)[0];
  return govde
    .split(/(?:\.\s+|,\s+|;\s+)/)
    .map((x) => x.replace(/\.$/, '').trim())
    .filter((x) => x.length > 2)
    .map((x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1));
}

/**
 * Sonuç kartları tabaktan "dökülür": yukarıdan (tabağın olduğu yönden) küçük ve yatık gelir, yaylanarak açılır.
 * Her kart sırasına göre gecikir; animasyon yalnızca sonuçlar gerçekten geldiğinde, kartlar bağlandığında oynar.
 */
function SonucKarti({ k, sira, maliyet, aiSecimi, porsiyon, gerekce, etiket, ana }: { ana?: boolean; k: Kapsama; sira: number; maliyet?: TarifMaliyet; aiSecimi: boolean; porsiyon: number | null; gerekce?: Gerekce; etiket?: string }) {
  const { R, koyu, favoriler, favoriDegistir } = useUygulama();
  const [acik, setAcik] = useState(false);
  const { stil, basIni, basSon } = useYayBasma(0.985);
  const derinlik = useKartDerinlik(3.2);
  const azalt = useHareketAzalt();
  // Açılış: yalnızca paylaşılan değerle (Reanimated 'entering' + 'layout' birlikte web'de elemanı absolute'ta takılı bırakıyordu).
  const giris = useSharedValue(azalt ? 1 : 0);
  useEffect(() => {
    if (azalt) {
      giris.value = 1;
      return;
    }
    giris.value = withDelay(sira * 150, withTiming(1, { duration: 680, easing: Easing.out(Easing.back(1.15)) }));
  }, []);
  const girisSt = useAnimatedStyle(() => {
    const v = giris.value;
    return {
      opacity: Math.min(1, v * 1.8),
      transform: [{ perspective: 900 }, { translateY: (1 - v) * -90 }, { scale: 0.55 + 0.45 * v }, { rotateX: `${(1 - v) * 38}deg` }, { rotate: `${(1 - v) * (sira % 2 ? 5 : -5)}deg` }],
    };
  });
  const t = k.tarif;
  const favori = favoriler.includes(t.id);
  // Açıklama ve hazırlanış özet indekste yoktur; sonuç kartları az sayıda olduğu için ayrıntı hemen istenir (parça önbellekte paylaşılır).
  const detay = useTarifDetay(t.id);
  const adimlar = detay.detay?.adimlar ?? [];
  const p = maliyet?.porsiyonBasi ?? null;

  return (
    <Animated.View layout={LinearTransition.springify().damping(20)} style={{ flexGrow: 1, flexBasis: ana ? 620 : 320, maxWidth: '100%' }}>
     <Animated.View style={girisSt}>
     <Animated.View {...derinlik.handlers} style={derinlik.stil}>
      <Animated.View
        style={[
          { backgroundColor: R.yuzey, overflow: 'hidden', borderWidth: 1, borderColor: R.tan, ...GOLGE.orta },
          sira % 2 === 0
            ? { borderTopLeftRadius: 56, borderTopRightRadius: 14, borderBottomLeftRadius: 14, borderBottomRightRadius: 56 }
            : { borderTopLeftRadius: 14, borderTopRightRadius: 56, borderBottomLeftRadius: 56, borderBottomRightRadius: 14 },
          stil,
        ]}
      >
        <View>
          <TarifGorseli tarifId={t.id} kategori={t.kategori} yukseklik={ana ? 250 : 190} koyu={koyu} buhar />
          {V2_TARIF_FOTOGRAFLARI[t.id] ? (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: ana ? 250 : 190, alignItems: 'center', justifyContent: 'center' }}>
              <Image source={V2_TARIF_FOTOGRAFLARI[t.id]} resizeMode="contain" accessibilityIgnoresInvertColors style={{ width: ana ? 232 : 176, height: ana ? 232 : 176, marginTop: 14 }} />
            </View>
          ) : null}
          <UyumHalkasi yuzde={gerekce?.malzemeEslesmeYuzde ?? Math.round(k.kapsama)} sira={sira} ana={!!ana} />
          <View style={{ position: 'absolute', top: 16, left: sira % 2 === 0 ? 34 : 16, right: 64, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {etiket && !aiSecimi ? (
              <View style={{ backgroundColor: R.yuzey, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: R.olive, fontFamily: YAZI.govde }}>{etiket}</Text>
              </View>
            ) : null}
            {aiSecimi ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: R.olive, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Ionicons name="sparkles" size={12} color={R.ters} />
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: R.ters, fontFamily: YAZI.govde }}>Yapay zekâ seçimi</Text>
              </View>
            ) : null}
            <View style={{ backgroundColor: R.yuzey, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: R.terracotta, fontFamily: YAZI.govde }}>%{gerekce?.malzemeEslesmeYuzde ?? Math.round(k.kapsama)} malzeme uyumu</Text>
            </View>
          </View>
          <Pressable onPress={() => favoriDegistir(t.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={favori ? 'Favorilerden çıkar' : 'Favorilere ekle'} style={{ position: 'absolute', top: 14, right: sira % 2 === 0 ? 16 : 34, width: 38, height: 38, borderRadius: 19, backgroundColor: R.yuzey, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={favori ? 'heart' : 'heart-outline'} size={18} color={favori ? R.terracotta : R.soluk} />
          </Pressable>
        </View>

        <View style={{ padding: 20, gap: 14 }}>
          <View style={{ gap: 4 }}>
            <Ust renk={R.soluk}>{t.kategori}</Ust>
            <Text style={{ fontFamily: YAZI.baslik, fontSize: 26, fontWeight: '700', color: R.murekkep, letterSpacing: -0.5 }}>{t.ad}</Text>
            {detay.detay?.aciklama ? <Text style={{ fontSize: 14, color: R.soluk, lineHeight: 20, fontFamily: YAZI.govde }}>{detay.detay.aciklama}</Text> : null}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            <Meta ikon="time-outline" metin={`Toplam ${t.hazirlamaSuresi} dk`} />
            <Meta ikon="people-outline" metin={`${porsiyon ?? t.porsiyonSayisi} porsiyon`} />
            <Meta ikon="pricetag-outline" metin={p === null ? 'Fiyat bilgisi alınamadı' : `${tl(p)} / porsiyon`} uyari={p === null} />
            {maliyet ? <Meta ikon="cube-outline" metin={`Stok uyumu %${Math.round(gerekce?.stokUyumYuzde ?? maliyet.stokUyumYuzde)}`} /> : null}
          </View>
          {gerekce?.alternatifler.length ? (
            <View style={{ gap: 4 }}>
              {gerekce.alternatifler.map((a) => (
                <Text key={a.eksik} style={{ fontSize: 12, color: R.metin, fontFamily: YAZI.govde }}>
                  <Text style={{ fontWeight: '800' }}>{a.eksik}</Text> yoksa: {a.yerine}
                  {a.stokta ? ' (stoğunda var)' : ''}
                </Text>
              ))}
            </View>
          ) : null}

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: R.soluk, letterSpacing: 1, fontFamily: YAZI.govde }}>MALZEMELER</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {t.malzemeler.map((m) => {
                const var_ = k.eslesen.includes(m.malzemeId);
                return (
                  <View key={m.malzemeId} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 5, paddingRight: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: var_ ? R.basariBg : R.yuzey2 }}>
                    <MalzemeGlif id={m.malzemeId} kategori={KATEGORI_BY_ID[m.malzemeId]} boyut={20} />
                    {var_ ? <Ionicons name="checkmark" size={12} color={R.basari} /> : null}
                    <Text style={{ fontSize: 12, fontWeight: '600', color: var_ ? R.basari : R.soluk, fontFamily: YAZI.govde }}>
                      {m.ad} · {m.gram} g
                    </Text>
                  </View>
                );
              })}
            </View>
            {t.alerjenler.length ? <Text style={{ fontSize: 12, color: R.uyariMetin, fontFamily: YAZI.govde }}>Alerjenler: {t.alerjenler.join(', ')}</Text> : null}
          </View>

          {acik ? (
            <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(150)} style={{ gap: 10, borderTopWidth: 1, borderTopColor: R.tan, paddingTop: 14 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: R.soluk, letterSpacing: 1, fontFamily: YAZI.govde }}>HAZIRLANIŞ</Text>
              {detay.yukleniyor && acik ? <Text style={{ fontSize: 13, color: R.soluk, fontFamily: YAZI.govde }}>Hazırlanış yükleniyor…</Text> : null}
              {detay.hata && acik ? <HataBandi metin={detay.hata} eylemMetin="Tekrar dene" eylem={detay.yeniden} /> : null}
              {adimlar.map((a, i) => (
                <Animated.View key={i} entering={FadeInDown.delay(i * 70).springify().damping(18)} style={{ flexDirection: 'row', gap: 12 }}>
                  <Text style={{ fontFamily: YAZI.baslik, fontSize: 20, color: R.terracotta, width: 26 }}>{i + 1}</Text>
                  <Text style={{ flex: 1, fontSize: 14, lineHeight: 21, color: R.metin, fontFamily: YAZI.govde }}>{a}</Text>
                </Animated.View>
              ))}
            </Animated.View>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <Pressable onPress={() => setAcik((v) => !v)} onPressIn={basIni} onPressOut={basSon} accessibilityRole="button" accessibilityState={{ expanded: acik }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: R.olive, fontFamily: YAZI.govde }}>{acik ? 'Hazırlanışı gizle' : 'Hazırlanışı göster'}</Text>
              <Ionicons name={acik ? 'chevron-up' : 'chevron-down'} size={16} color={R.olive} />
            </Pressable>
            <Link href={`/tarif/${t.id}`} asChild>
              <Pressable accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: R.terracotta, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#FFFFFF', fontFamily: YAZI.govde }}>Tarif detayı</Text>
                <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
              </Pressable>
            </Link>
          </View>
        </View>
      </Animated.View>
     </Animated.View>
     </Animated.View>
    </Animated.View>
  );
}

/** Malzeme uyumu halkası: yüzde gerçek veriden (yapay zekâ gerekçesi ya da kod hesabı); halka yayla dolar. Sıra numarası büyük serif rakamla. */
function UyumHalkasi({ yuzde, sira, ana }: { yuzde: number; sira: number; ana: boolean }) {
  const { R } = useUygulama();
  const boyut = ana ? 74 : 62;
  const r = (boyut - 10) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, yuzde));
  return (
    <>
      <Text style={{ position: 'absolute', pointerEvents: 'none', left: 18, bottom: 6, fontFamily: YAZI.gosteri, fontSize: ana ? 64 : 48, lineHeight: ana ? 70 : 54, color: R.murekkep, opacity: 0.16 }}>
        {String(sira + 1).padStart(2, '0')}
      </Text>
      <View accessibilityLabel={`Malzeme uyumu yüzde ${Math.round(v)}`} style={{ position: 'absolute', right: 14, bottom: 12, width: boyut, height: boyut, borderRadius: boyut / 2, backgroundColor: R.yuzey, alignItems: 'center', justifyContent: 'center', ...GOLGE.kucuk }}>
        <Svg width={boyut} height={boyut} style={{ position: 'absolute' }}>
          <Circle cx={boyut / 2} cy={boyut / 2} r={r} stroke={R.tan} strokeWidth={5} fill="none" />
          <Circle cx={boyut / 2} cy={boyut / 2} r={r} stroke={v >= 70 ? R.basari : R.terracotta} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${(c * v) / 100} ${c}`} transform={`rotate(-90 ${boyut / 2} ${boyut / 2})`} />
        </Svg>
        <Text style={{ fontFamily: YAZI.gosteri, fontSize: ana ? 22 : 19, lineHeight: ana ? 24 : 21, color: R.murekkep }}>%{Math.round(v)}</Text>
        <Text style={{ fontSize: 8, fontWeight: '800', letterSpacing: 0.6, color: R.soluk, fontFamily: YAZI.govde }}>UYUM</Text>
      </View>
    </>
  );
}

function Meta({ ikon, metin, uyari }: { ikon: React.ComponentProps<typeof Ionicons>['name']; metin: string; uyari?: boolean }) {
  const { R } = useUygulama();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={ikon} size={15} color={uyari ? R.uyariMetin : R.olive} />
      <Text style={{ fontSize: 13, fontWeight: '700', color: uyari ? R.uyariMetin : R.metin, fontFamily: YAZI.govde }}>{metin}</Text>
    </View>
  );
}

/** Sonuç listesi: önce yapay zekâ seçimleri, sonra seçimlere uyan ve malzemelerle en çok örtüşenler. */
export function sonucListesi(uretim: Extract<Uretim, { durum: 'tamam' }>, maliyetler?: Record<string, TarifMaliyet>): { ai: Kapsama[]; digerleri: Kapsama[] } {
  const b = uretim.secenek.butce;
  const butceUygun = (id: string) => {
    const m = maliyetler?.[id];
    if (b === null || !m) return true;
    const alis = m.eksikMalzemeler.length ? m.odenecekToplam : 0;
    return alis === null || alis <= b; // fiyatı bilinmeyen tarif bütçe yüzünden elenmez (doğrulanamaz)
  };
  const tumu = kapsamaSirala(uretim.malzemeler).filter((k) => secenegeUygun(k.tarif, uretim.secenek) && butceUygun(k.tarif.id));
  const ai = uretim.aiIdleri
    .map((id) => {
      const bulunan = tumu.find((k) => k.tarif.id === id);
      if (bulunan) return bulunan;
      const t = TARIFLER.find((x) => x.id === id);
      return t ? { tarif: t, kapsama: 0, eslesen: [], eksik: t.malzemeler.map((m) => m.malzemeId) } : null;
    })
    .filter((k): k is Kapsama => !!k);
  const digerleri = tumu.filter((k) => !uretim.aiIdleri.includes(k.tarif.id)).slice(0, ai.length ? 3 : 6);
  return { ai, digerleri };
}

function TarifSonuclariIc({ uretim, maliyetler, tekrar, duzenle }: { uretim: Uretim; maliyetler: Record<string, TarifMaliyet>; tekrar: () => void; duzenle: () => void }) {
  const { width } = useWindowDimensions();
  const genis = width >= 900;
  if (uretim.durum !== 'tamam') return null;

  return (
    <View style={{ paddingHorizontal: genis ? 32 : 16, paddingVertical: genis ? 40 : 24 }}>
      <View style={{ width: '100%', maxWidth: GENIS_ALAN, alignSelf: 'center', gap: 24 }}>
        <Sonuc uretim={uretim} maliyetler={maliyetler} tekrar={tekrar} duzenle={duzenle} genis={genis} />
      </View>
    </View>
  );
}
/** Yalnızca üretim sonucu ya da maliyetler değişince yeniden çizilir. */
export const TarifSonuclari = memo(TarifSonuclariIc);

function Sonuc({ uretim, maliyetler, tekrar, duzenle, genis }: { uretim: Extract<Uretim, { durum: 'tamam' }>; maliyetler: Record<string, TarifMaliyet>; tekrar: () => void; duzenle: () => void; genis: boolean }) {
  const { R } = useUygulama();
  const { ai, digerleri } = sonucListesi(uretim, maliyetler);
  const sec = uretim.secenek;
  const secimOzeti = [sec.porsiyon ? `${sec.porsiyon} kişilik` : null, sec.azamiSure ? `en fazla ${sec.azamiSure} dk` : null, sec.kategori, sec.butce !== null ? `alışveriş bütçesi ${tl(sec.butce)}` : null].filter(Boolean).join(' · ');
  const kaynakEtiketi = uretim.kaynak === 'model' ? 'Yapay zekâ yorumu' : uretim.kaynak === 'kod' ? 'Kodla hesaplandı' : 'Kayıtlı kartlardan';
  const algoritma = uretim.kaynak === 'algoritma';

  return (
    <Animated.View entering={FadeIn.duration(500)} style={{ gap: 26 }}>
      <View style={{ flexDirection: genis ? 'row' : 'column', alignItems: genis ? 'flex-end' : 'flex-start', justifyContent: 'space-between', gap: 14 }}>
        <View style={{ gap: 10, flex: 1 }}>
          <Ust>Sonuçlar</Ust>
          <KelimeKelime metin={ai.length || digerleri.length ? 'Mutfağın için seçtiklerimiz.' : 'Bu kez eşleşme çıkmadı.'} hemen stil={{ fontFamily: YAZI.baslik, fontSize: genis ? 48 : 34, lineHeight: genis ? 54 : 40, fontWeight: '700', color: R.murekkep, letterSpacing: -1.2 }} />
          {secimOzeti ? <Text style={{ fontSize: 13, color: R.soluk, fontFamily: YAZI.govde }}>Seçimlerin: {secimOzeti}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={duzenle} accessibilityRole="button" style={{ flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, borderWidth: 1, borderColor: R.tan }}>
            <Ionicons name="create-outline" size={15} color={R.olive} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: R.olive, fontFamily: YAZI.govde }}>Malzemeleri düzenle</Text>
          </Pressable>
          <Pressable onPress={tekrar} accessibilityRole="button" style={{ flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: R.yuzey2 }}>
            <Ionicons name="refresh" size={15} color={R.olive} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: R.olive, fontFamily: YAZI.govde }}>Tekrar sor</Text>
          </Pressable>
        </View>
      </View>

      {uretim.hata ? (
        <HataBandi
          tur="hata"
          metin={
            ai.length || digerleri.length
              ? `Yapay zekâya ulaşılamadı: ${uretim.hata} Aşağıdaki tarifler yapay zekâ yorumu olmadan; malzeme uyumu, stok, son kullanma tarihi ve seçimlerine göre algoritmik olarak sıralandı.`
              : `Yapay zekâya ulaşılamadı: ${uretim.hata} Yerel öneri sistemi de seçtiğin malzemelerle eşleşen bir tarif bulamadı.`
          }
          eylem={tekrar}
        />
      ) : null}

      {uretim.cevap ? (
        <Animated.View entering={FadeInDown.springify().damping(18)} style={{ flexDirection: 'row', gap: 16, backgroundColor: R.olive, borderRadius: YARICAP.xl, padding: genis ? 28 : 20 }}>
          <Text style={{ fontFamily: YAZI.vurgu, fontSize: 80, lineHeight: 80, color: R.terracottaAcik, marginTop: -8 }}>“</Text>
          <View style={{ flex: 1, gap: 10 }}>
            <Text style={{ fontFamily: YAZI.govde, fontSize: genis ? 20 : 17, lineHeight: genis ? 31 : 26, fontWeight: '500', color: R.ters }}>{uretim.cevap}</Text>
            <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.6, color: R.oliveSoluk, opacity: 0.85, fontFamily: YAZI.govde }}>{kaynakEtiketi.toLocaleUpperCase('tr')}</Text>
          </View>
        </Animated.View>
      ) : null}

      {ai.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {ai.map((k, i) => (
            <SonucKarti key={k.tarif.id} ana={i === 0 && genis && ai.length > 1} k={k} sira={i} maliyet={maliyetler[k.tarif.id]} aiSecimi={uretim.kaynak === 'model'} porsiyon={sec.porsiyon} gerekce={uretim.gerekceler[k.tarif.id]} etiket={algoritma ? 'Algoritmik öneri' : undefined} />
          ))}
        </View>
      ) : null}

      {digerleri.length ? (
        <View style={{ gap: 16 }}>
          <Text style={{ fontFamily: YAZI.baslik, fontSize: 24, color: R.murekkep }}>{ai.length ? 'Seçtiklerinle örtüşen diğer tarifler' : 'Seçtiklerinle en çok örtüşen tarifler'}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
            {digerleri.map((k, i) => (
              <SonucKarti key={k.tarif.id} k={k} sira={ai.length + i} maliyet={maliyetler[k.tarif.id]} aiSecimi={false} porsiyon={sec.porsiyon} />
            ))}
          </View>
        </View>
      ) : null}

      {!ai.length && !digerleri.length ? (
        <Text style={{ fontSize: 15, color: R.soluk, fontFamily: YAZI.govde, lineHeight: 22 }}>
          {secimOzeti ? 'Seçtiğin malzemeler ve seçimlerinle (süre/tür) eşleşen kayıtlı tarif yok. Seçimleri gevşetmeyi ya da başka malzeme eklemeyi dene.' : 'Seçtiğin malzemeleri kullanan kayıtlı tarif yok. Farklı ya da daha fazla malzeme ekleyip tekrar dene.'}
        </Text>
      ) : null}
    </Animated.View>
  );
}

