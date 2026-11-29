import { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, Link, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import veriJson from '../../data/veri.json';
import benzerlerJson from '../../data/benzerler.json';
import { porsiyonMaliyetiHesapla, type StokItem } from '../../lib/maliyet';

const STOK_ANAHTAR = 'mutfak_stok_v1';

export default function TarifDetayEkrani() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [stok, setStok] = useState<StokItem[]>(veriJson.stok as StokItem[]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(STOK_ANAHTAR).then((v) => {
        if (v) setStok(JSON.parse(v));
        else setStok(veriJson.stok as StokItem[]);
      });
    }, [])
  );

  const tarif = useMemo(
    () => veriJson.tarifler.find((t) => t.id === id),
    [id]
  );

  const maliyetSonuc = useMemo(() => {
    if (!tarif) return null;
    return porsiyonMaliyetiHesapla(tarif.malzemeler, tarif.porsiyonSayisi, stok);
  }, [tarif, stok]);

  const benzerTarifler = useMemo(() => {
    if (!tarif) return [];
    const benzerIdler: string[] = (benzerlerJson as Record<string, string[]>)[tarif.id] ?? [];
    return benzerIdler
      .map((bid) => veriJson.tarifler.find((t) => t.id === bid))
      .filter((t): t is (typeof veriJson.tarifler)[number] => t !== undefined);
  }, [tarif]);

  if (!tarif || !maliyetSonuc) {
    return (
      <View style={styles.bosKutu}>
        <Text style={styles.bosBaslik}>Tarif bulunamadı</Text>
        <Link href="/tarifler" style={styles.geriLink}>
          Tarif listesine dön
        </Link>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.icerik}>
      <View style={styles.ustKart}>
        <View style={styles.rozetSatir}>
          <View style={styles.rozet}>
            <Text style={styles.rozetMetin}>{tarif.kategori}</Text>
          </View>
          <Text style={styles.meta}>
            {tarif.hazirlamaSuresi} dk · {tarif.porsiyonSayisi} porsiyon
          </Text>
        </View>
        <Text style={styles.baslik}>{tarif.ad}</Text>
        <Text style={styles.aciklama}>{tarif.aciklama}</Text>
        <Text style={styles.kaynak}>Kaynak: {tarif.kaynak}</Text>
      </View>

      {tarif.alerjenler.length > 0 && (
        <View style={styles.alerjenKutu}>
          <Ionicons name="warning-outline" size={20} color="#B45309" />
          <View style={{ flex: 1 }}>
            <Text style={styles.alerjenBaslik}>Alerjen Uyarısı</Text>
            <Text style={styles.alerjenMetin}>{tarif.alerjenler.join(', ')}</Text>
          </View>
        </View>
      )}

      <View style={styles.kart}>
        <Text style={styles.bolumBaslik}>Porsiyon Maliyeti (Kod Hesabı)</Text>
        {maliyetSonuc.porsiyonBasiMaliyet !== null ? (
          <View style={styles.maliyetSatir}>
            <View>
              <Text style={styles.maliyetDeger}>
                ₺{maliyetSonuc.porsiyonBasiMaliyet.toFixed(2)}
              </Text>
              <Text style={styles.maliyetAlt}>1 porsiyon maliyeti</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.toplamDeger}>
                ₺{maliyetSonuc.toplamMaliyet?.toFixed(2)}
              </Text>
              <Text style={styles.maliyetAlt}>
                Toplam ({tarif.porsiyonSayisi} porsiyon)
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.uyariMetin}>{maliyetSonuc.uyari}</Text>
        )}
        <Text style={styles.formulNot}>
          Formül: (gram / 1000 × kg fiyatı) ÷ {tarif.porsiyonSayisi} porsiyon
        </Text>
      </View>

      <View style={styles.kart}>
        <Text style={styles.bolumBaslik}>Malzemeler ve Gramaj</Text>
        {maliyetSonuc.detaylar.map((d, idx) => (
          <View key={idx} style={styles.malzemeSatir}>
            <View style={{ flex: 1 }}>
              <Text style={styles.malzemeAd}>{d.ad}</Text>
              <Text style={styles.malzemeAlt}>
                {d.gram} g
                {d.kgFiyat !== null ? ` · ₺${d.kgFiyat}/kg` : ' · Fiyat eksik'}
                {d.eksikStok ? ` · Stokta ${d.eksikGram} g eksik` : ' · Stokta var'}
              </Text>
            </View>
            <Text style={[styles.kalemFiyat, d.eksikStok && { color: '#DC2626' }]}>
              {d.maliyet !== null ? `₺${d.maliyet.toFixed(2)}` : '—'}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.kart}>
        <Text style={styles.bolumBaslik}>Benzer Öneriler (EmbeddingGemma 2)</Text>
        {benzerTarifler.length > 0 ? (
          benzerTarifler.map((b) => (
            <Link key={b.id} href={`/tarif/${b.id}`} asChild>
              <Pressable style={styles.benzerSatir}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.benzerAd}>{b.ad}</Text>
                  <Text style={styles.benzerAlt}>
                    {b.kategori} · {b.hazirlamaSuresi} dk
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#999" />
              </Pressable>
            </Link>
          ))
        ) : (
          <Text style={styles.bosBenzer}>
            Benzer tarif önerileri henüz oluşturulmadı. EmbeddingGemma 2 not defteri çalıştırıldığında burada en yakın 3 tarif görünür.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  icerik: { padding: 16, paddingBottom: 40, gap: 12 },
  bosKutu: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  bosBaslik: { fontSize: 18, fontWeight: '600', color: '#1A1A1A' },
  geriLink: { fontSize: 15, color: '#F97316', fontWeight: '600' },
  ustKart: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  rozetSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rozet: { backgroundColor: '#FFF7ED', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  rozetMetin: { fontSize: 12, color: '#F97316', fontWeight: '600' },
  meta: { fontSize: 12, color: '#666' },
  baslik: { fontSize: 22, fontWeight: '700', color: '#1A1A1A' },
  aciklama: { fontSize: 14, color: '#444', lineHeight: 20 },
  kaynak: { fontSize: 11, color: '#888' },
  alerjenKutu: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 12,
    gap: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  alerjenBaslik: { fontSize: 13, fontWeight: '700', color: '#92400E' },
  alerjenMetin: { fontSize: 13, color: '#B45309' },
  kart: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  bolumBaslik: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  maliyetSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  maliyetDeger: { fontSize: 26, fontWeight: '700', color: '#10B981' },
  toplamDeger: { fontSize: 18, fontWeight: '600', color: '#374151' },
  maliyetAlt: { fontSize: 12, color: '#666' },
  formulNot: { fontSize: 11, color: '#888' },
  uyariMetin: { fontSize: 13, color: '#B45309' },
  malzemeSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  malzemeAd: { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  malzemeAlt: { fontSize: 12, color: '#666' },
  kalemFiyat: { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  benzerSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  benzerAd: { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  benzerAlt: { fontSize: 12, color: '#666' },
  bosBenzer: { fontSize: 13, color: '#666', lineHeight: 19 },
});
