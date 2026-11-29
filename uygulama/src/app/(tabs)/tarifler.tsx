import { useState, useMemo } from 'react';
import {
  View, Text, FlatList, Pressable,
  TextInput, StyleSheet, ScrollView
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import veriJson from '../../data/veri.json';

const KATEGORILER = ['Tümü', 'Çorba', 'Ana Yemek', 'Salata', 'Meze', 'Pilav', 'Kahvaltı'];

export default function TariflerEkrani() {
  const [arama, setArama] = useState('');
  const [seciliKategori, setSeciliKategori] = useState('Tümü');

  const filtrelenmis = useMemo(() => {
    return veriJson.tarifler.filter((t) => {
      const aramaTutu =
        t.ad.toLowerCase().includes(arama.toLowerCase()) ||
        t.etiketler.some((e: string) => e.toLowerCase().includes(arama.toLowerCase()));
      const kategoriTutu =
        seciliKategori === 'Tümü' || t.kategori === seciliKategori;
      return aramaTutu && kategoriTutu;
    });
  }, [arama, seciliKategori]);

  return (
    <View style={styles.container}>
      <View style={styles.aramaKutusu}>
        <Ionicons name="search-outline" size={18} color="#999" />
        <TextInput
          style={styles.aramaInput}
          placeholder="Tarif veya etiket ara…"
          value={arama}
          onChangeText={setArama}
          clearButtonMode="while-editing"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.kategoriler}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}
      >
        {KATEGORILER.map((k) => (
          <Pressable
            key={k}
            style={[
              styles.kategoriKart,
              seciliKategori === k && styles.kategoriAktif,
            ]}
            onPress={() => setSeciliKategori(k)}
          >
            <Text
              style={[
                styles.kategoriMetin,
                seciliKategori === k && styles.kategoriMetinAktif,
              ]}
            >
              {k}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtrelenmis}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        renderItem={({ item }) => (
          <Link href={`/tarif/${item.id}`} asChild>
            <Pressable style={styles.tarifKart}>
              <View style={styles.tarifUst}>
                <Text style={styles.tarifAd}>{item.ad}</Text>
                <View style={styles.rozet}>
                  <Text style={styles.rozetMetin}>{item.kategori}</Text>
                </View>
              </View>
              <Text style={styles.tarifAciklama} numberOfLines={2}>
                {item.aciklama}
              </Text>
              <View style={styles.tarifAlt}>
                <View style={styles.bilgiItem}>
                  <Ionicons name="time-outline" size={13} color="#888" />
                  <Text style={styles.bilgiMetin}>{item.hazirlamaSuresi} dk</Text>
                </View>
                <View style={styles.bilgiItem}>
                  <Ionicons name="people-outline" size={13} color="#888" />
                  <Text style={styles.bilgiMetin}>{item.porsiyonSayisi} kişilik</Text>
                </View>
                {item.alerjenler.length > 0 && (
                  <View style={styles.bilgiItem}>
                    <Ionicons name="warning-outline" size={13} color="#F59E0B" />
                    <Text style={[styles.bilgiMetin, { color: '#F59E0B' }]}>
                      {item.alerjenler.length} alerjen
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          <Text style={styles.bos}>Tarif bulunamadı.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  aramaKutusu: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
    gap: 8,
  },
  aramaInput: { flex: 1, fontSize: 15, color: '#1A1A1A' },
  kategoriler: { flexGrow: 0, flexShrink: 0, minHeight: 46, marginBottom: 8 },
  kategoriKart: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  kategoriAktif: { backgroundColor: '#F97316' },
  kategoriMetin: { fontSize: 13, fontWeight: '500', color: '#555' },
  kategoriMetinAktif: { color: '#fff' },
  tarifKart: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tarifUst: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, gap: 8 },
  tarifAd: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', flex: 1 },
  rozet: {
    backgroundColor: '#FFF7ED',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  rozetMetin: { fontSize: 11, color: '#F97316', fontWeight: '600' },
  tarifAciklama: { fontSize: 13, color: '#666', marginBottom: 8, lineHeight: 18 },
  tarifAlt: { flexDirection: 'row', gap: 12 },
  bilgiItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  bilgiMetin: { fontSize: 12, color: '#888' },
  bos: { textAlign: 'center', marginTop: 48, color: '#999', fontSize: 15 },
});
