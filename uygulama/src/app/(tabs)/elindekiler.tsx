import { useMemo, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '../../lib/ikon';
import { MAX_GENISLIK, YARICAP, YAZI, type Renkler } from '../../lib/tema';
import { Sahne } from '../../lib/gezinme';
import { KategoriTabagi } from '../../gorsel/parcalar';
import { useBasmaAnim } from '../../lib/animasyon';
import { TARIFLER, useUygulama } from '../../lib/uygulama';
import { useTumEslesmeler } from '../../lib/eslesmeler';
import { sirala, type EslesmeSonucu, type SiralamaAnahtari } from '../../lib/eslestirme';
import { gramYaz, tl, yuzde } from '../../lib/bicim';
import { BosDurum, Cip, HataBandi, SayfaBasligi, useStil } from '../../lib/ui';
import { Image } from 'react-native';
import { V2_TARIF_FOTOGRAFLARI } from '../../gorsel/kayit-v2';
import { Belir } from '../../lib/hareket';

const SIRALAMALAR: { k: SiralamaAnahtari; e: string }[] = [
  { k: 'uyum', e: 'Uyum' }, { k: 'eksik', e: 'En az eksik' }, { k: 'maliyet', e: 'Maliyet' }, { k: 'sure', e: 'Süre' }, { k: 'karlilik', e: 'Kârlılık' },
];

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { paddingHorizontal: 16, gap: 14, maxWidth: MAX_GENISLIK, alignSelf: 'center' as const, width: '100%' as const },
  ozetSatir: { flexDirection: 'row' as const, gap: 12 },
  ozetKutu: { flex: 1, borderRadius: YARICAP.l, padding: 18, gap: 2 },
  baslik: { fontSize: 24, fontWeight: '700' as const, color: R.murekkep, fontFamily: YAZI.baslik, letterSpacing: -0.4, marginTop: 14 },
  kart: { backgroundColor: R.yuzey, borderRadius: YARICAP.l, padding: 18, gap: 8, borderWidth: 1, borderColor: R.tan },
  ad: { fontSize: 21, color: R.murekkep, flex: 1, fontFamily: YAZI.gosteri, lineHeight: 25 },
  alt: { fontSize: 13, color: R.soluk, lineHeight: 19, fontFamily: YAZI.govde },
  satir: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 10 },
  cubukDis: { height: 6, backgroundColor: R.yuzey2, borderRadius: 3, overflow: 'hidden' as const },
});

function Kart({ e }: { e: EslesmeSonucu }) {
  const s = useStil(stiller);
  const { R, koyu } = useUygulama();
  const { skala, basIni, basSon } = useBasmaAnim();
  const t = e.tarif;
  return (
    <Link href={`/tarif/${t.id}`} asChild>
      <Pressable onPressIn={basIni} onPressOut={basSon} accessibilityRole="link" accessibilityLabel={`${t.ad}, uyum ${yuzde(e.uyum, 0)}`}>
        <Animated.View style={[s.kart, { transform: [{ scale: skala }] }]}>
          <View style={s.satir}>
            {V2_TARIF_FOTOGRAFLARI[t.id] ? <Image source={V2_TARIF_FOTOGRAFLARI[t.id]} resizeMode="contain" accessibilityIgnoresInvertColors style={{ width: 52, height: 52 }} /> : <KategoriTabagi kategori={t.kategori} boyut={40} koyu={koyu} />}
            <Text style={s.ad}>{t.ad}</Text>
            <Text style={{ fontSize: 13, fontWeight: '800', color: e.hazir ? R.basari : R.uyariMetin }}>{yuzde(e.uyum, 0)}</Text>
          </View>
          <View style={s.cubukDis}>
            <View style={{ height: '100%', width: `${Math.min(100, Math.max(2, e.uyum))}%`, backgroundColor: e.hazir ? R.basari : R.terracotta }} />
          </View>
          <Text style={s.alt}>
            {t.hazirlamaSuresi} dk · {t.porsiyonSayisi} porsiyon ·{' '}
            {e.maliyet.porsiyonBasi === null ? 'Fiyat bilgisi alınamadı' : `${tl(e.maliyet.porsiyonBasi)} / porsiyon`}
          </Text>
          {e.yetersiz.length > 0 ? (
            <Text style={[s.alt, { color: R.uyariMetin }]}>Yetersiz: {e.yetersiz.map((x) => `${x.ad} (${gramYaz(x.eksikGram)} eksik)`).join(', ')}</Text>
          ) : null}
          {e.yok.length > 0 ? (
            <Text style={[s.alt, { color: R.hataMetin }]}>Stokta yok: {e.yok.map((x) => `${x.ad} (${gramYaz(x.gram)})`).join(', ')}</Text>
          ) : null}
          {e.alternatifler.map((a) => (
            <Text key={a.ad} style={s.alt}>{a.ad} yerine stoktaki aynı kategoriden: {a.oneriler.join(', ')} (tarife uygunluğunu siz değerlendirin)</Text>
          ))}
          {!e.hazir ? (
            <Text style={[s.alt, { fontWeight: '700', color: R.metin }]}>
              Eksikleri tamamlama maliyeti: {e.eksikMaliyeti === null ? 'Fiyat bilgisi alınamadı' : tl(e.eksikMaliyeti)}
            </Text>
          ) : (
            <Text style={[s.alt, { color: R.basari, fontWeight: '700' }]}>Tüm malzemeler stokta yeterli</Text>
          )}
        </Animated.View>
      </Pressable>
    </Link>
  );
}

export default function ElindekilerEkrani() {
  const s = useStil(stiller);
  const { R, stok, fiyatDurum, fiyatYenile } = useUygulama();
  const [sirala_, setSirala] = useState<SiralamaAnahtari>('uyum');
  const tumu = useTumEslesmeler();
  const sirali = useMemo(() => sirala(tumu, sirala_), [tumu, sirala_]);
  const hazirlar = sirali.filter((e) => e.hazir);
  const azEksik = sirali.filter((e) => !e.hazir && e.uyum >= 60);
  const digerleri = sirali.filter((e) => !e.hazir && e.uyum < 60);
  const [digerAcik, setDigerAcik] = useState(false);

  if (stok.every((x) => x.miktar_kg <= 0)) {
    return <View style={s.kok}><BosDurum baslik="Stokta malzeme yok" aciklama="Elinizdekilerle ne yapabileceğinizi görmek için Stok sekmesinden malzeme ekleyin." /></View>;
  }

  return (
    <View style={s.kok}>
      <Sahne contentContainerStyle={s.icerik}>
        <SayfaBasligi tema="elde" ust="Stoğuna göre" baslik="Elimdekiler." aciklama="Stoğundaki miktarlarla hangi tarifleri hemen yapabileceğini ve eksikleri tamamlamanın maliyetini gör." />
        <Belir tur="olcek">
        <View style={s.ozetSatir}>
          <View style={[s.ozetKutu, { backgroundColor: R.basariBg }]}>
            <Text style={{ fontSize: 40, fontWeight: '700', color: R.basari, fontFamily: YAZI.baslik }}>{hazirlar.length}</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: R.basari }}>Hemen Hazır</Text>
          </View>
          <View style={[s.ozetKutu, { backgroundColor: R.uyariBg }]}>
            <Text style={{ fontSize: 40, fontWeight: '700', color: R.uyariMetin, fontFamily: YAZI.baslik }}>{azEksik.length}</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: R.uyariMetin }}>Az Eksik (%60+)</Text>
          </View>
        </View>
        </Belir>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text style={s.alt}>Sırala:</Text>
          {SIRALAMALAR.map((x) => <Cip key={x.k} etiket={x.e} aktif={sirala_ === x.k} onPress={() => setSirala(x.k)} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={15} color={R.olive} />
          <Text style={[s.alt, { flex: 1 }]}>Uyum, her malzemenin stoktaki miktarının tarifin gerektirdiği miktara oranının ortalamasıdır; yalnızca "var/yok" değil, miktar da hesaba katılır.</Text>
        </View>
        {fiyatDurum.hata ? <HataBandi metin={fiyatDurum.hata} eylem={fiyatYenile} /> : null}

        <Text style={s.baslik}>Hemen Yapabilirsiniz</Text>
        {hazirlar.length === 0 ? <BosDurum tabak="salata" baslik="Tam malzemeli tarif yok" aciklama="Aşağıdaki az eksikli tarifler için alışveriş listesi oluşturabilirsiniz." /> : hazirlar.map((e) => <Kart key={e.tarif.id} e={e} />)}

        {azEksik.length > 0 && (
          <>
            <Text style={s.baslik}>Az Malzeme Eksik</Text>
            {azEksik.map((e) => <Kart key={e.tarif.id} e={e} />)}
          </>
        )}
        {digerleri.length > 0 && (
          <>
            <Pressable onPress={() => setDigerAcik((v) => !v)} accessibilityRole="button">
              <Text style={[s.baslik, { color: R.terracotta }]}>{digerAcik ? 'Diğer tarifleri gizle' : `Diğer tarifler (${digerleri.length})`}</Text>
            </Pressable>
            {digerAcik ? digerleri.map((e) => <Kart key={e.tarif.id} e={e} />) : null}
          </>
        )}
      </Sahne>
    </View>
  );
}
