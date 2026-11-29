import { useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MAX_KARAKTER = 2000;

export default function SorEkrani() {
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [hata, setHata] = useState('');
  const [bekliyor, setBekliyor] = useState(false);

  async function gonder() {
    if (bekliyor) return;

    const temizSoru = soru.trim();
    if (!temizSoru) {
      setHata('Lütfen boş olmayan bir soru yazın.');
      setCevap('');
      return;
    }

    if (temizSoru.length > MAX_KARAKTER) {
      setHata(`Sorunuz ${MAX_KARAKTER} karakter sınırını aşıyor (${temizSoru.length} karakter).`);
      setCevap('');
      return;
    }

    setBekliyor(true);
    setHata('');
    setCevap('');

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 22000);

      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: temizSoru }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      let veri: { cevap?: string; hata?: string } = {};
      try {
        veri = await res.json();
      } catch {
        setHata('Sunucudan okunabilir bir yanıt alınamadı.');
        setBekliyor(false);
        return;
      }

      if (!res.ok || veri.hata) {
        setHata(veri.hata || 'Model yanıtı alınamadı.');
      } else if (veri.cevap) {
        setCevap(veri.cevap);
      } else {
        setHata('Modelden boş yanıt döndü. Lütfen tekrar deneyin.');
      }
    } catch (err: unknown) {
      const mesaj = err instanceof Error ? err.message : '';
      if (mesaj.includes('AbortError') || mesaj.includes('aborted')) {
        setHata('Bağlantı zaman aşımına uğradı. Lütfen tekrar deneyin.');
      } else {
        setHata('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.');
      }
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.icerik}>
      <View style={styles.bilgiKart}>
        <Ionicons name="information-circle-outline" size={18} color="#4338CA" />
        <Text style={styles.bilgiMetin}>
          Asistan yalnızca uygulamadaki temel 30 tarif ve varsayılan 40 stok kaydını kullanır. Cihazınızda düzenlediğiniz stok listesi gizlilik nedeniyle sunucuya otomatik gönderilmez.
        </Text>
      </View>

      <Text style={styles.etiket}>Sorunuz (en fazla {MAX_KARAKTER} karakter)</Text>
      <TextInput
        value={soru}
        onChangeText={setSoru}
        placeholder="Örn: Domates ve peynirle ne yapabilirim?"
        multiline
        numberOfLines={4}
        style={styles.input}
        editable={!bekliyor}
      />
      <Text style={[styles.sayac, soru.length > MAX_KARAKTER && { color: '#DC2626' }]}>
        {soru.length} / {MAX_KARAKTER}
      </Text>

      <Pressable
        onPress={gonder}
        disabled={bekliyor}
        style={[styles.gonderBtn, bekliyor && styles.gonderBtnPasif]}
      >
        {bekliyor ? (
          <View style={styles.yukleniyor}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.gonderBtnMetin}>Yanıt bekleniyor…</Text>
          </View>
        ) : (
          <Text style={styles.gonderBtnMetin}>Gönder</Text>
        )}
      </Pressable>

      {hata ? (
        <View style={styles.hataKutu}>
          <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
          <Text style={styles.hataMetin}>{hata}</Text>
        </View>
      ) : null}

      {cevap ? (
        <View style={styles.cevapKutu}>
          <Text style={styles.cevapBaslik}>Asistan Yanıtı</Text>
          <Text style={styles.cevapMetin}>{cevap}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  icerik: { padding: 16, paddingBottom: 40, gap: 10 },
  bilgiKart: {
    flexDirection: 'row',
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    padding: 12,
    gap: 8,
    alignItems: 'flex-start',
  },
  bilgiMetin: { flex: 1, fontSize: 12, color: '#3730A3', lineHeight: 18 },
  etiket: { fontSize: 14, fontWeight: '600', color: '#1A1A1A', marginTop: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    minHeight: 100,
    textAlignVertical: 'top',
    color: '#1A1A1A',
  },
  sayac: { fontSize: 12, color: '#6B7280', textAlign: 'right' },
  gonderBtn: {
    backgroundColor: '#F97316',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  gonderBtnPasif: { backgroundColor: '#FDBA74' },
  yukleniyor: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gonderBtnMetin: { color: '#fff', fontSize: 15, fontWeight: '700' },
  hataKutu: {
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 12,
    gap: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
  },
  hataMetin: { flex: 1, fontSize: 13, color: '#991B1B', lineHeight: 19 },
  cevapKutu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cevapBaslik: { fontSize: 13, fontWeight: '700', color: '#065F46' },
  cevapMetin: { fontSize: 15, color: '#1A1A1A', lineHeight: 22 },
});
