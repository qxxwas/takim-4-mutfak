import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, Pressable,
  StyleSheet, TextInput, Alert, Platform,
  Modal, ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import veriJson from '../../data/veri.json';

const STOK_ANAHTAR = 'mutfak_stok_v1';

type StokKaydi = {
  malzeme: string;
  miktar_kg: number;
  son_kullanma: string;
  kg_fiyat: number;
  malzemeId: string;
  kategori: string;
  alerjenler: string[];
};

function onayIste(mesaj: string, onay: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(mesaj)) onay();
    return;
  }
  Alert.alert('Onay', mesaj, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', onPress: onay, style: 'destructive' },
  ]);
}

export default function StokEkrani() {
  const [stok, setStok] = useState<StokKaydi[]>([]);
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenleIndex, setDuzenleIndex] = useState<number | null>(null);
  const [form, setForm] = useState<Partial<StokKaydi>>({});
  const [arama, setArama] = useState('');

  useFocusEffect(
    useCallback(() => {
      yukleStok();
    }, [])
  );

  async function yukleStok() {
    const kayitli = await AsyncStorage.getItem(STOK_ANAHTAR);
    if (kayitli) {
      setStok(JSON.parse(kayitli));
    } else {
      const varsayilan = veriJson.stok as StokKaydi[];
      setStok(varsayilan);
      await AsyncStorage.setItem(STOK_ANAHTAR, JSON.stringify(varsayilan));
    }
  }

  async function kaydetStok(yeniStok: StokKaydi[]) {
    setStok(yeniStok);
    await AsyncStorage.setItem(STOK_ANAHTAR, JSON.stringify(yeniStok));
  }

  function yeniEkle() {
    setForm({ malzeme: '', miktar_kg: 0, son_kullanma: '', kg_fiyat: 0, kategori: 'Diğer', alerjenler: [], malzemeId: `M${Date.now()}` });
    setDuzenleIndex(null);
    setModalAcik(true);
  }

  function duzenle(malzemeId: string) {
    const idx = stok.findIndex((s) => s.malzemeId === malzemeId);
    if (idx === -1) return;
    setForm({ ...stok[idx] });
    setDuzenleIndex(idx);
    setModalAcik(true);
  }

  async function kaydet() {
    if (!form.malzeme || form.malzeme.trim() === '') {
      Alert.alert('Hata', 'Malzeme adı boş olamaz.');
      return;
    }
    const yeni = { ...form } as StokKaydi;
    if (duzenleIndex !== null) {
      const kopyala = [...stok];
      kopyala[duzenleIndex] = yeni;
      await kaydetStok(kopyala);
    } else {
      await kaydetStok([...stok, yeni]);
    }
    setModalAcik(false);
    setForm({});
  }

  async function sil(malzemeId: string) {
    const hedef = stok.find((s) => s.malzemeId === malzemeId);
    if (!hedef) return;
    onayIste(`"${hedef.malzeme}" stoktaki bu malzemeyi silmek istiyor musunuz?`, async () => {
      const yeni = stok.filter((s) => s.malzemeId !== malzemeId);
      await kaydetStok(yeni);
    });
  }

  const filtrelenmis = stok.filter((s) =>
    s.malzeme.toLowerCase().includes(arama.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.ust}>
        <View style={styles.aramaKutu}>
          <Ionicons name="search-outline" size={16} color="#999" />
          <TextInput
            style={styles.aramaInput}
            placeholder="Malzeme ara…"
            value={arama}
            onChangeText={setArama}
          />
        </View>
        <Pressable style={styles.ekleBtn} onPress={yeniEkle}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.ekleBtnMetin}>Ekle</Text>
        </Pressable>
      </View>

      <FlatList
        data={filtrelenmis}
        keyExtractor={(item) => item.malzemeId}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        renderItem={({ item }) => (
          <View style={styles.stokSatir}>
            <View style={styles.stokBilgi}>
              <Text style={styles.stokAd}>{item.malzeme}</Text>
              <Text style={styles.stokAlt}>
                {item.miktar_kg >= 1
                  ? `${item.miktar_kg} kg`
                  : `${(item.miktar_kg * 1000).toFixed(0)} g`}
                {item.kg_fiyat > 0 ? ` · ₺${item.kg_fiyat}/kg` : ''}
                {item.son_kullanma ? ` · SKT: ${item.son_kullanma}` : ''}
              </Text>
              {item.alerjenler && item.alerjenler.length > 0 && (
                <Text style={styles.alerjen}>
                  ⚠️ {item.alerjenler.join(', ')}
                </Text>
              )}
            </View>
            <View style={styles.islemler}>
              <Pressable onPress={() => duzenle(item.malzemeId)} style={styles.islemBtn}>
                <Ionicons name="pencil-outline" size={18} color="#6366F1" />
              </Pressable>
              <Pressable onPress={() => sil(item.malzemeId)} style={styles.islemBtn}>
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.bos}>Stok boş. Malzeme eklemek için + Ekle'ye basın.</Text>
        }
      />

      <Modal visible={modalAcik} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalUst}>
            <Text style={styles.modalBaslik}>
              {duzenleIndex !== null ? 'Malzemeyi Düzenle' : 'Yeni Malzeme'}
            </Text>
            <Pressable onPress={() => setModalAcik(false)}>
              <Ionicons name="close" size={24} color="#555" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
            <View style={styles.alanGrubu}>
              <Text style={styles.etiket}>Malzeme adı *</Text>
              <TextInput
                style={styles.input}
                value={form.malzeme || ''}
                onChangeText={(v) => setForm((f) => ({ ...f, malzeme: v }))}
                placeholder="örn. domates"
              />
            </View>
            <View style={styles.alanGrubu}>
              <Text style={styles.etiket}>Miktar (kg)</Text>
              <TextInput
                style={styles.input}
                value={form.miktar_kg?.toString() || ''}
                onChangeText={(v) => setForm((f) => ({ ...f, miktar_kg: parseFloat(v) || 0 }))}
                keyboardType="decimal-pad"
                placeholder="örn. 1.5"
              />
            </View>
            <View style={styles.alanGrubu}>
              <Text style={styles.etiket}>Fiyat (₺/kg)</Text>
              <TextInput
                style={styles.input}
                value={form.kg_fiyat?.toString() || ''}
                onChangeText={(v) => setForm((f) => ({ ...f, kg_fiyat: parseFloat(v) || 0 }))}
                keyboardType="decimal-pad"
                placeholder="örn. 25"
              />
            </View>
            <View style={styles.alanGrubu}>
              <Text style={styles.etiket}>Son kullanma tarihi</Text>
              <TextInput
                style={styles.input}
                value={form.son_kullanma || ''}
                onChangeText={(v) => setForm((f) => ({ ...f, son_kullanma: v }))}
                placeholder="YYYY-AA-GG"
              />
            </View>
            <View style={styles.alanGrubu}>
              <Text style={styles.etiket}>Kategori</Text>
              <TextInput
                style={styles.input}
                value={form.kategori || ''}
                onChangeText={(v) => setForm((f) => ({ ...f, kategori: v }))}
                placeholder="örn. Sebze"
              />
            </View>
            <Pressable style={styles.kaydetBtn} onPress={kaydet}>
              <Text style={styles.kaydetBtnMetin}>Kaydet</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  ust: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
    alignItems: 'center',
  },
  aramaKutu: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
    gap: 6,
  },
  aramaInput: { flex: 1, fontSize: 14, color: '#1A1A1A' },
  ekleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F97316',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  ekleBtnMetin: { color: '#fff', fontWeight: '600', fontSize: 14 },
  stokSatir: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  stokBilgi: { flex: 1 },
  stokAd: { fontSize: 15, fontWeight: '600', color: '#1A1A1A', marginBottom: 2 },
  stokAlt: { fontSize: 12, color: '#777' },
  alerjen: { fontSize: 11, color: '#F59E0B', marginTop: 2 },
  islemler: { flexDirection: 'row', gap: 4 },
  islemBtn: { padding: 8 },
  bos: { textAlign: 'center', marginTop: 48, color: '#999', fontSize: 15 },
  modal: { flex: 1, backgroundColor: '#FAFAFA' },
  modalUst: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalBaslik: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  alanGrubu: { gap: 4 },
  etiket: { fontSize: 13, fontWeight: '600', color: '#555' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: '#1A1A1A',
  },
  kaydetBtn: {
    backgroundColor: '#F97316',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  kaydetBtnMetin: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
