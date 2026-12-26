// Kompakt giriş: başlık + kısa açıklama + gerçek verilerden üç sayı. Hemen altında tarif stüdyosu başlar,
// bu yüzden dikey boşluk bilerek az tutulur. Arka planda fareyi izleyen yumuşak ışık lekeleri.
import { memo } from 'react';
import { Platform, Text, View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { GENIS_ALAN, YAZI } from '../../lib/tema';
import { useUygulama } from '../../lib/uygulama';
import { Belir, KelimeKelime, useFareKonumu } from '../../lib/hareket';
import { CanliNokta } from '../../lib/ui';

export interface HeroOzet {
  tarif: number;
  fiyatli: number;
  malzeme: number;
  hazir: number;
  yukleniyor: boolean;
}

function HeroIc({ ozet }: { ozet: HeroOzet }) {
  const { R } = useUygulama();
  const { width } = useWindowDimensions();
  const fare = useFareKonumu();
  const genis = width >= 980;
  // Sunucu çıktısında genişlik 0'dır: negatif yazı boyutu/ölçü üretmemek için alt sınır.
  const icerik = Math.max(320, Math.min(width - (genis ? 64 : 24), GENIS_ALAN));
  // Başlık sol sütuna (%62) iki satırda sığacak biçimde ölçeklenir.
  const baslikBoy = genis ? Math.floor(Math.min(64, (icerik * 0.62) / (19 * 0.56))) : Math.floor(Math.min(40, (icerik - 8) / (17 * 0.6)));

  const isik = useAnimatedStyle(() => ({ transform: [{ translateX: fare.fx.value * 200 }, { translateY: fare.fy.value * 90 }] }));
  const isik2 = useAnimatedStyle(() => ({ transform: [{ translateX: fare.fx.value * -140 }, { translateY: fare.fy.value * -60 }] }));
  const bulanik = Platform.OS === 'web' && genis ? ({ filter: 'blur(70px)' } as object) : { opacity: 0.45 };

  return (
    <View style={{ paddingHorizontal: genis ? 32 : 12, paddingTop: genis ? 8 : 4, paddingBottom: genis ? 22 : 14 }}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', right: genis ? '10%' : -140, top: -120, width: 460, height: 360, borderRadius: 230, backgroundColor: R.safranBg }, bulanik, isik]} />
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: '-4%', top: -40, width: 380, height: 300, borderRadius: 190, backgroundColor: R.terracottaBg }, bulanik, isik2]} />

      <View style={{ width: '100%', maxWidth: GENIS_ALAN, alignSelf: 'center', flexDirection: genis ? 'row' : 'column', alignItems: genis ? 'flex-end' : 'flex-start', gap: genis ? 32 : 10 }}>
        <View style={{ flex: genis ? 62 : undefined, minWidth: 0, gap: genis ? 12 : 8 }}>
          <Belir tur="yandan" gecikme={60}>
            <View style={{ flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: R.yuzey, borderWidth: 1, borderColor: R.tan }}>
              <CanliNokta renk={R.adacayi} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: R.metin, fontFamily: YAZI.govde }}>Yapay zekâ tarif stüdyosu</Text>
              <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>· gerçek Migros fiyatları</Text>
            </View>
          </Belir>
          <KelimeKelime
            metin="Mutfağındakilerle harikalar yarat."
            hemen
            gecikme={120}
            aralik={80}
            vurgu={['harikalar']}
            vurguStil={{ fontFamily: YAZI.vurgu, fontStyle: 'italic', fontWeight: '400', color: R.terracotta, letterSpacing: -baslikBoy * 0.01 }}
            stil={{ fontFamily: YAZI.baslik, fontSize: baslikBoy, lineHeight: baslikBoy * 1.02, fontWeight: '800', color: R.murekkep, letterSpacing: -baslikBoy * 0.045 }}
          />
        </View>
        <Belir tur="maske" gecikme={420} stil={genis ? { flex: 38, minWidth: 0 } : undefined}>
          <View style={{ gap: genis ? 14 : 10, paddingBottom: genis ? 6 : 0, maxWidth: genis ? 440 : undefined }}>
            <Text style={{ fontSize: genis ? 16 : 15, lineHeight: genis ? 24 : 22, color: R.soluk, fontFamily: YAZI.govde }}>
              Malzemelerini kaseye at, isteğe bağlı süre, porsiyon ve yemek türü seç; yapay zekâ arşivden sana uygun tarifleri bulsun.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: genis ? 22 : 16 }}>
              <Olgu sayi={String(ozet.tarif)} etiket="tarif" renk={R.terracotta} />
              <Olgu sayi={ozet.yukleniyor ? '…' : `${ozet.fiyatli}/${ozet.malzeme}`} etiket="Migros fiyatı" renk={R.adacayi} />
              <Olgu sayi={ozet.yukleniyor ? '…' : String(ozet.hazir)} etiket="stoğunla hazır" renk={R.erik} />
            </View>
          </View>
        </Belir>
      </View>
    </View>
  );
}
/** Yalnızca özet sayıları değişince yeniden çizilir. */
export const Hero = memo(HeroIc);

function Olgu({ sayi, etiket, renk }: { sayi: string; etiket: string; renk: string }) {
  const { R } = useUygulama();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
      <Text style={{ fontFamily: YAZI.baslik, fontSize: 22, fontWeight: '800', color: renk, letterSpacing: -0.6 }}>{sayi}</Text>
      <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>{etiket}</Text>
    </View>
  );
}
