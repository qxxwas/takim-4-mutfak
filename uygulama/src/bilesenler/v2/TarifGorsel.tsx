/**
 * V2 tarif görseli. Fotoğraf yalnızca kayıtlı gerçek görseli olan tariflerde (V2_TARIF_FOTOGRAFLARI) gösterilir;
 * diğer tariflerde (tarif verisine bağlı üretilmiş) vektör sahne çizimi kullanılır ve fotoğrafmış gibi sunulmaz.
 */
import { Image, Text, View } from 'react-native';
import { TarifGorseli } from '../../gorsel/sahneler';
import { V2_TARIF_FOTOGRAFLARI } from '../../gorsel/kayit-v2';
import { YAZI } from '../../lib/tema';

export const tarifFotografiVar = (id: string) => !!V2_TARIF_FOTOGRAFLARI[id];

export function TarifGorsel({ tarifId, kategori, yukseklik, koyu, buhar, etiket }: { tarifId: string; kategori: string; yukseklik: number; koyu: boolean; buhar?: boolean; etiket?: boolean }) {
  const foto = V2_TARIF_FOTOGRAFLARI[tarifId];
  return (
    <View style={{ height: yukseklik }}>
      <TarifGorseli tarifId={tarifId} kategori={kategori} yukseklik={yukseklik} koyu={koyu} buhar={buhar} />
      {foto ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: yukseklik, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={foto} resizeMode="contain" accessibilityIgnoresInvertColors style={{ width: yukseklik * 0.92, height: yukseklik * 0.92, marginTop: yukseklik * 0.05 }} />
        </View>
      ) : null}
      {etiket ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, bottom: 10, backgroundColor: 'rgba(0,0,0,0.38)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>
          <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#FFFFFF', fontFamily: YAZI.govde }}>{foto ? 'Yapay zekâ ile üretilmiş temsilî görsel' : 'Çizim · bu tarif için fotoğraf yok'}</Text>
        </View>
      ) : null}
    </View>
  );
}
