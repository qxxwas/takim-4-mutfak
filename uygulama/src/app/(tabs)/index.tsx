import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function AnaEkran() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.icerik}>
      <View style={styles.baslik}>
        <Text style={styles.emoji}>🍳</Text>
        <Text style={styles.baslikMetin}>Mutfakta Ne Var?</Text>
        <Text style={styles.altyazi}>
          Alanya'daki küçük restoranlar için tarif, stok ve maliyet asistanı
        </Text>
      </View>

      <Text style={styles.bolumBaslik}>Ne yapmak istersiniz?</Text>

      <Link href="/tarifler" asChild>
        <Pressable style={{ ...styles.kart, borderLeftColor: '#F97316' }}>
          <Ionicons name="restaurant-outline" size={28} color="#F97316" />
          <View style={styles.kartMetin}>
            <Text style={styles.kartBaslik}>Tariflere Bak</Text>
            <Text style={styles.kartAlt}>30 tarif kartı, malzeme ve maliyet</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </Pressable>
      </Link>

      <Link href="/elindekiler" asChild>
        <Pressable style={{ ...styles.kart, borderLeftColor: '#10B981' }}>
          <Ionicons name="checkmark-circle-outline" size={28} color="#10B981" />
          <View style={styles.kartMetin}>
            <Text style={styles.kartBaslik}>Elimdekilerle Ne Yapabilirim?</Text>
            <Text style={styles.kartAlt}>Stoktaki malzemelere göre tarif bul</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </Pressable>
      </Link>

      <Link href="/stok" asChild>
        <Pressable style={{ ...styles.kart, borderLeftColor: '#6366F1' }}>
          <Ionicons name="cube-outline" size={28} color="#6366F1" />
          <View style={styles.kartMetin}>
            <Text style={styles.kartBaslik}>Stok Yönetimi</Text>
            <Text style={styles.kartAlt}>Malzeme ekle, güncelle, sil</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </Pressable>
      </Link>

      <Link href="/sor" asChild>
        <Pressable style={{ ...styles.kart, borderLeftColor: '#EC4899' }}>
          <Ionicons name="chatbubble-outline" size={28} color="#EC4899" />
          <View style={styles.kartMetin}>
            <Text style={styles.kartBaslik}>AI Asistanına Sor</Text>
            <Text style={styles.kartAlt}>Tarif, stok veya maliyet sorun</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </Pressable>
      </Link>

      <View style={styles.bilgi}>
        <Text style={styles.bilgiMetin}>
          Tüm veriler sentetiktir. Stok yalnızca bu cihazda saklanır.
        </Text>
        <Text style={styles.bilgiMetin}>
          Takım 4 · Alanya Üniversitesi Yapay Zekâ Dersi 2026
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  icerik: { padding: 20, paddingBottom: 40 },
  baslik: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 16,
  },
  emoji: { fontSize: 56, marginBottom: 8 },
  baslikMetin: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  altyazi: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  bolumBaslik: {
    fontSize: 15,
    fontWeight: '600',
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  kartMetin: { flex: 1 },
  kartBaslik: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 2 },
  kartAlt: { fontSize: 13, color: '#888' },
  bilgi: {
    marginTop: 32,
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    gap: 4,
  },
  bilgiMetin: { fontSize: 12, color: '#999', textAlign: 'center' },
});
