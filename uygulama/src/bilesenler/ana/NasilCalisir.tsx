// "Nasıl çalışır?": üç sahne, aralarında kaydırınca çizilen kesikli yol, her adımda farklı açılış.
import { memo } from 'react';
import { Text, View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Svg, { Path } from 'react-native-svg';
import { GENIS_ALAN, YAZI } from '../../lib/tema';
import { useUygulama } from '../../lib/uygulama';
import { Belir, KelimeKelime, type BelirTuru } from '../../lib/hareket';
import { Ust } from '../../lib/ui';
import { AdimMalzeme, AdimServis, PisirmeSahnesi } from '../../gorsel/sahneler';

const ADIMLAR: { no: string; baslik: string; metin: string; tur: BelirTuru }[] = [
  { no: '01', baslik: 'Malzemelerini ekle.', metin: 'Yaz ya da dokun; seçtiklerin etiketlere dönüşür. İstersen stoğundakileri tek dokunuşla ekle.', tur: 'yukari' },
  { no: '02', baslik: 'Yapay zekâ tarifini oluştursun.', metin: 'Kayıtlı tarifler arasından malzemelerine en uygun olanları seçer, nedenini anlatır; maliyeti kod gerçek fiyatlarla hesaplar.', tur: 'olcek' },
  { no: '03', baslik: 'Mutfağında uygulamaya başla.', metin: 'Adımları izle, eksikleri alışveriş listesine ekle; “Pişirdim” dediğinde stok kendiliğinden düşsün.', tur: 'yandan' },
];

function NasilCalisirIc() {
  const { R, koyu } = useUygulama();
  const { width } = useWindowDimensions();
  const genis = width >= 900;
  const sahne = genis ? 180 : 150;

  return (
    <View style={{ paddingHorizontal: genis ? 32 : 16, paddingVertical: genis ? 96 : 52 }}>
      <View style={{ width: '100%', maxWidth: GENIS_ALAN, alignSelf: 'center', gap: genis ? 56 : 32 }}>
        <View style={{ gap: 12, alignItems: genis ? 'center' : 'flex-start' }}>
          <Belir tur="yandan"><Ust>Nasıl çalışır?</Ust></Belir>
          <KelimeKelime metin="Üç adımda tabağına." vurgu={['tabağına']} vurguStil={{ fontFamily: YAZI.vurgu, fontStyle: 'italic', fontWeight: '400', color: R.erik }} stil={{ fontFamily: YAZI.baslik, fontSize: genis ? 56 : 38, lineHeight: genis ? 60 : 42, fontWeight: '700', color: R.murekkep, letterSpacing: -1.5, textAlign: genis ? 'center' : 'left' }} />
        </View>

        <View>
          {genis ? (
            <Belir tur="perde" perdeRengi={R.arkaplan} stil={{ position: 'absolute', top: sahne / 2, left: '16%', right: '16%' }}>
              <Svg width="100%" height={40} viewBox="0 0 600 40" preserveAspectRatio="none">
                <Path d="M0 20 C100 -6 200 46 300 20 C400 -6 500 46 600 20" stroke={R.terracotta} strokeWidth={1.6} strokeDasharray="6 8" fill="none" />
              </Svg>
            </Belir>
          ) : null}
          <View style={{ flexDirection: genis ? 'row' : 'column', gap: genis ? 24 : 36 }}>
            {ADIMLAR.map((a, i) => (
              <Belir key={a.no} tur={a.tur} gecikme={i * 180} stil={{ flex: genis ? 1 : undefined }}>
                <View style={{ alignItems: genis ? 'center' : 'flex-start', flexDirection: genis ? 'column' : 'row', gap: genis ? 18 : 16 }}>
                  <View style={{ width: sahne, height: sahne, borderRadius: sahne, backgroundColor: R.yuzey, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: R.tan }}>
                    {i === 0 ? <AdimMalzeme boyut={sahne * 0.86} /> : i === 1 ? <PisirmeSahnesi boyut={sahne * 0.9} koyu={koyu} malzemeler={[{ id: 'M001' }, { id: 'M014' }, { id: 'M024' }]} /> : <AdimServis boyut={sahne * 0.86} koyu={koyu} />}
                  </View>
                  <View style={{ gap: 8, alignItems: genis ? 'center' : 'flex-start', flex: genis ? undefined : 1, maxWidth: 320 }}>
                    <Text style={{ fontFamily: YAZI.vurgu, fontSize: 15, color: R.terracotta, fontStyle: 'italic' }}>{a.no}</Text>
                    <Text style={{ fontFamily: YAZI.baslik, fontSize: genis ? 26 : 22, lineHeight: genis ? 30 : 27, color: R.murekkep, textAlign: genis ? 'center' : 'left', letterSpacing: -0.4 }}>{a.baslik}</Text>
                    <Text style={{ fontSize: 14, lineHeight: 21, color: R.soluk, textAlign: genis ? 'center' : 'left', fontFamily: YAZI.govde }}>{a.metin}</Text>
                  </View>
                </View>
              </Belir>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
/** Prop almaz; ana sayfadaki seçimlerde yeniden çizilmez. */
export const NasilCalisir = memo(NasilCalisirIc);
