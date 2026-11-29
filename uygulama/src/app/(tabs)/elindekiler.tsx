import { useState, useCallback, useMemo } from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet, ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import veriJson from '../../data/veri.json';

const STOK_ANAHTAR = 'mutfak_stok_v1';

type Tarif = typeof veriJson.tarifler[0];
type StokKaydi = typeof veriJson.stok[0];

export default function ElindekilerEkrani() {
  const [stok, setStok] = useState<StokKaydi[]>([]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(STOK_ANAHTAR).then((v) => {
        if (v) setStok(JSON.parse(v));
        else setStok(veriJson.stok as StokKaydi[]);
      });
    }, [])
  );

  const { stokHarita, stokAdHarita } = useMemo(() => {
    const h = new Map<string, StokKaydi>();
    const adH = new Map<string, StokKaydi>();
    for (const s of stok) {
      h.set(s.malzemeId, s);
      adH.set(s.malzeme.trim().toLowerCase(), s);
    }
    return { stokHarita: h, stokAdHarita: adH };
  }, [stok]);

  const sonuclar = useMemo(() => {
    return veriJson.tarifler.map((tarif) => {
      const eksikler: string[] = [];
      for (const mal of tarif.malzemeler) {
        const stokKaydi =
          stokHarita.get(mal.malzemeId) ??
          stokAdHarita.get(mal.ad.trim().toLowerCase());
        const gerekliKg = mal.gram / 1000;
        if (!stokKaydi || stokKaydi.miktar_kg < gerekliKg) {
          const fark = stokKaydi
            ? (gerekliKg - stokKaydi.miktar_kg).toFixed(2)
            : gerekliKg.toFixed(2);
          eksikler.push(`${mal.ad} (${fark} kg eksik)`);
        }
      }
      return { tarif, eksikler, yapilabilir: eksikler.length === 0 };
    }).sort((a, b) => a.eksikler.length - b.eksikler.length);
  }, [stokHarita, stokAdHarita]);

  const yapilabilirler = sonuclar.filter((s) => s.yapilabilir);
  const eksikli = sonuclar.filter((s) => !s.yapilabilir && s.eksikler.length <= 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={styles.bilgi}>
        <Ionicons name="information-circle-outline" size={16} color="#6366F1" />
        <Text style={styles.bilgiMetin}>
          Stoktaki güncel miktara göre hesaplandı. Stok değiştirince bu sayfa güncellenir.
        </Text>
      </View>

      <Text style={styles.bolumBaslik}>
        ✅ Hemen yapabilirsiniz ({yapilabilirler.length})
      </Text>
      {yapilabilirler.length === 0 && (
        <Text style={styles.bos}>Stokta tam malzemeli tarif yok. Önce malzeme ekleyin.</Text>
      )}
      {yapilabilirler.map(({ tarif }) => (
        <TarifKarti key={tarif.id} tarif={tarif} eksikler={[]} />
      ))}

      {eksikli.length > 0 && (
        <>
          <Text style={[styles.bolumBaslik, { marginTop: 20 }]}>
            🛒 Az malzeme eksik ({eksikli.length})
          </Text>
          {eksikli.map(({ tarif, eksikler }) => (
            <TarifKarti key={tarif.id} tarif={tarif} eksikler={eksikler} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

function TarifKarti({ tarif, eksikler }: { tarif: Tarif; eksikler: string[] }) {
  return (
    <Link href={`/tarif/${tarif.id}`} asChild>
      <Pressable
        style={
          eksikler.length > 0
            ? { ...styles.kart, ...styles.kartEksik }
            : styles.kart
        }
      >
        <View style={styles.kartUst}>
          <Text style={styles.tarifAd}>{tarif.ad}</Text>
          <Text style={styles.sure}>{tarif.hazirlamaSuresi} dk</Text>
        </View>
        <Text style={styles.aciklama} numberOfLines={1}>{tarif.aciklama}</Text>
        {eksikler.length > 0 && (
          <View style={styles.eksikKutu}>
            <Text style={styles.eksikBaslik}>Eksik malzeme:</Text>
            {eksikler.map((e, i) => (
              <Text key={i} style={styles.eksikMalzeme}>• {e}</Text>
            ))}
          </View>
        )}
        {tarif.alerjenler.length > 0 && (
          <Text style={styles.alerjen}>⚠️ {tarif.alerjenler.join(', ')}</Text>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  bilgi: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  bilgiMetin: { flex: 1, fontSize: 13, color: '#6366F1', lineHeight: 18 },
  bolumBaslik: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 10 },
  kart: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  kartEksik: { borderLeftColor: '#F59E0B' },
  kartUst: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  tarifAd: { fontSize: 15, fontWeight: '600', color: '#1A1A1A', flex: 1 },
  sure: { fontSize: 12, color: '#888' },
  aciklama: { fontSize: 13, color: '#666', marginBottom: 6 },
  eksikKutu: { backgroundColor: '#FFFBEB', borderRadius: 8, padding: 8, marginBottom: 6 },
  eksikBaslik: { fontSize: 12, fontWeight: '600', color: '#92400E', marginBottom: 2 },
  eksikMalzeme: { fontSize: 12, color: '#B45309' },
  alerjen: { fontSize: 11, color: '#F59E0B' },
  bos: { textAlign: 'center', color: '#999', fontSize: 14, marginBottom: 16 },
});
