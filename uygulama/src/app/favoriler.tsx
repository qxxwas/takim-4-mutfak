// Favoriler (V2): kalp koyduğun tarifler; stoğa uyumları ve gerçek maliyetleriyle.
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useWindowDimensions } from '../lib/pencere';
import { GENIS_ALAN, MAX_GENISLIK, YAZI, type Renkler } from '../lib/tema';
import { useUygulama } from '../lib/uygulama';
import { useTumEslesmeler } from '../lib/eslesmeler';
import { tl } from '../lib/bicim';
import { BosDurum, Dugme, SayfaBasligi, useStil } from '../lib/ui';
import { TarifKarti } from './(tabs)/tarifler';

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { paddingHorizontal: 16, gap: 14, alignSelf: 'center' as const, width: '100%' as const },
});

export default function FavorilerEkrani() {
  const s = useStil(stiller);
  const { R, favoriler, favoriDegistir, secimler, secimlerKaydet, bildir } = useUygulama();
  const genis = useWindowDimensions().width >= 900;
  const tumu = useTumEslesmeler();
  const liste = useMemo(() => tumu.filter((e) => favoriler.includes(e.tarif.id)), [tumu, favoriler]);
  const hazirSayi = liste.filter((e) => e.hazir).length;
  const fiyatli = liste.map((e) => e.maliyet.porsiyonBasi).filter((x): x is number => x !== null);
  const ort = fiyatli.length ? fiyatli.reduce((a, b) => a + b, 0) / fiyatli.length : null;

  const listeyeEkle = async () => {
    const yeni = liste.filter((e) => !secimler.some((x) => x.tarifId === e.tarif.id)).map((e) => ({ tarifId: e.tarif.id, porsiyon: e.tarif.porsiyonSayisi }));
    if (!yeni.length) return bildir('Favorilerin zaten alışveriş listesinde.');
    await secimlerKaydet([...secimler, ...yeni]);
    bildir(`${yeni.length} favori tarif alışveriş listesine eklendi.`, 'basari');
  };

  return (
    <View style={s.kok}>
      <ScrollView contentContainerStyle={[s.icerik, { maxWidth: genis ? GENIS_ALAN : MAX_GENISLIK, paddingTop: 8, paddingBottom: 56 }]}>
        <SayfaBasligi
          tema="favori"
          ust="Kaydettiklerin"
          baslik="Favoriler."
          aciklama="Kalp koyduğun tarifler burada; stoğuna uyumu ve porsiyon maliyetiyle birlikte."
          ozet={[
            { etiket: 'favori tarif', deger: String(liste.length) },
            { etiket: 'şimdi hazır', deger: String(hazirSayi) },
            { etiket: 'ort. porsiyon maliyeti', deger: ort === null ? '—' : tl(ort) },
          ]}
        />
        {liste.length ? (
          <>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <Dugme metin="Hepsini alışveriş listesine ekle" ikon="cart-outline" tur="ikincil" onPress={listeyeEkle} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
              {liste.map((e, i) => (
                <View key={e.tarif.id} style={{ flexBasis: genis ? '48%' : '100%', flexGrow: 1 }}>
                  <TarifKarti e={e} sira={i} favori favoriDegistir={favoriDegistir} />
                </View>
              ))}
            </View>
          </>
        ) : (
          <BosDurum
            tabak="salata"
            baslik="Henüz favori tarifin yok"
            aciklama="Tarif kartlarındaki kalp simgesine dokunarak beğendiklerini buraya topla."
            eylem={
              <Link href="/tarifler" asChild>
                <Pressable accessibilityRole="link"><Text style={{ fontWeight: '800', color: R.terracotta, fontFamily: YAZI.govde }}>Tariflere göz at →</Text></Pressable>
              </Link>
            }
          />
        )}
      </ScrollView>
    </View>
  );
}
