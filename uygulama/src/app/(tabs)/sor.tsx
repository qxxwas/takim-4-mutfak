import { onayIste } from '../../lib/onay';
import { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  StyleSheet, Animated, Platform, KeyboardAvoidingView,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '../../lib/ikon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUygulama, useRenkler } from '../../lib/uygulama';
import { useFab } from '../../lib/ui';
import type { Renkler } from '../../lib/tema';
import { tarifBul } from '../../lib/tarifVeri';
import { GOLGE, MAX_GENISLIK, KATEGORI_RENK_ACIK, ND, YARICAP, YAZI } from '../../lib/tema';
import { kullanilabilirStok } from '../../lib/stokIslem';
import { API_TABANI, BICIMSIZ_YANIT, sorYanitiGecerli, sunucuHataMesaji } from '../../lib/apiIstemci';
import { algoritmikYanit } from '../../ai/asistan';
import { V2_TARIF_FOTOGRAFLARI } from '../../gorsel/kayit-v2';
import { Image } from 'react-native';
import { LogoIsareti, SayfaGecisi, useSahneBosluk } from '../../lib/gezinme';
import { KategoriTabagi } from '../../gorsel/parcalar';
import { KelimeKelime } from '../../lib/hareket';
import { useReduceMotion, useBasmaAnim } from '../../lib/animasyon';

const MAX_KARAKTER = 2000;
const KAPSAM_DISI_NOTU = 'Yerel öneri sistemi bu soruyu tarif, stok, alerjen veya maliyet sorusu olarak anlayamadı; alakasız tarif gösterilmedi. Malzeme ya da yemek türü yazarak tekrar deneyebilirsin.';

const HAZIR_SORULAR = [
  { ikon: 'cash-outline' as const, metin: 'En ucuz 5 yemek', kisalt: 'En ucuz 5 yemek hangisi?' },
  { ikon: 'wallet-outline' as const, metin: '5000 TL bütçeyle ne yapılır?', kisalt: '5000 TL bütçem var, hangi yemekleri yapabilirim?' },
  { ikon: 'people-outline' as const, metin: '20 kişilik mercimek çorbası', kisalt: '20 kişilik mercimek çorbası için ne kadar malzeme gerekir?' },
  { ikon: 'alert-circle-outline' as const, metin: 'Eksik malzemeler', kisalt: 'Stoğumdaki eksik malzemeler neler?' },
  { ikon: 'hourglass-outline' as const, metin: 'SKT yaklaşanlar', kisalt: 'Son kullanma tarihi yaklaşan malzemelerle ne pişirebilirim?' },
  { ikon: 'trending-up-outline' as const, metin: 'En kârlı yemek', kisalt: 'En kârlı yemek hangisi?' },
  { ikon: 'calendar-outline' as const, metin: 'Haftalık menü', kisalt: 'Stoğuma göre haftalık menü önerir misin?' },
  { ikon: 'trending-down-outline' as const, metin: 'Maliyeti nasıl düşürürüm?', kisalt: 'Menü maliyetini nasıl düşürebilirim?' },
];

type Mesaj = {
  id: string;
  tur: 'kullanici' | 'asistan';
  metin: string;
  tarifIdleri?: string[];
};

type ApiYanit = { cevap?: string; hata?: string; tarifIdleri?: string[]; kaynak?: string; yzHatasi?: string | null; kapsamDisi?: boolean };

const ALGORITMA_NOTU = 'Aşağıdaki tarifler yalnızca stok, son kullanma tarihi, süre ve maliyete göre algoritmik olarak sıralandı (yapay zekâ yorumu değildir).';

// ── 3-nokta yükleniyor animasyonu ──────────────────────────────────────────

function YukleniyorNoktalari({ skip }: { skip: boolean }) {
  const styles = useFab(stilFab);
  const RENKLER = useRenkler();
  const d1 = useRef(new Animated.Value(0)).current;
  const d2 = useRef(new Animated.Value(0)).current;
  const d3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (skip) return;
    const anim = (d: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(d, { toValue: -5, duration: 260, useNativeDriver: ND }),
          Animated.timing(d, { toValue: 0, duration: 260, useNativeDriver: ND }),
          Animated.delay(Math.max(0, 700 - delay)),
        ])
      );
    const a1 = anim(d1, 0); a1.start();
    const a2 = anim(d2, 150); a2.start();
    const a3 = anim(d3, 300); a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [skip]);

  return (
    <View style={[styles.asistanBalon, { paddingVertical: 16 }]}>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {[d1, d2, d3].map((d, i) => (
          <Animated.View
            key={i}
            style={{
              width: 8, height: 8, borderRadius: 4,
              backgroundColor: RENKLER.soluk,
              transform: [{ translateY: d }],
            }}
          />
        ))}
      </View>
    </View>
  );
}

// ── Mini tarif kartı (sohbette açılabilir) ──────────────────────────────────

function MiniTarifKarti({ tarifId }: { tarifId: string }) {
  const miniStyles = useFab(miniFab);
  const RENKLER = useRenkler();
  const { koyu } = useUygulama();
  const { skala, basIni, basSon } = useBasmaAnim();
  const tarif = tarifBul(tarifId);
  if (!tarif) return null;

  return (
    <Link href={`/tarif/${tarifId}`} asChild>
      <Pressable onPressIn={basIni} onPressOut={basSon}>
        <Animated.View style={[miniStyles.kart, { transform: [{ scale: skala }] }]}>
          <View style={[miniStyles.ikon, { backgroundColor: koyu ? RENKLER.yuzey2 : KATEGORI_RENK_ACIK[tarif.kategori] ?? RENKLER.yuzey2 }]}>
            {V2_TARIF_FOTOGRAFLARI[tarif.id] ? <Image source={V2_TARIF_FOTOGRAFLARI[tarif.id]} resizeMode="contain" accessibilityIgnoresInvertColors style={{ width: 42, height: 42 }} /> : <KategoriTabagi kategori={tarif.kategori} boyut={34} koyu={koyu} />}
          </View>
          <View style={miniStyles.bilgi}>
            <Text style={miniStyles.ad} numberOfLines={1}>{tarif.ad}</Text>
            <Text style={miniStyles.alt}>{tarif.kategori} · {tarif.hazirlamaSuresi} dk</Text>
          </View>
          <Ionicons name="arrow-forward-circle-outline" size={18} color={RENKLER.terracotta} />
        </Animated.View>
      </Pressable>
    </Link>
  );
}
const miniFab = (RENKLER: Renkler) => StyleSheet.create({
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RENKLER.yuzey,
    borderRadius: YARICAP.m,
    padding: 10,
    gap: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: RENKLER.tan,
  },
  ikon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  bilgi: { flex: 1 },
  ad: { fontSize: 15, fontWeight: '700', color: RENKLER.murekkep, fontFamily: YAZI.baslik },
  alt: { fontSize: 12, color: RENKLER.soluk, fontFamily: YAZI.govde },
});

// ── Mesaj balonu ──────────────────────────────────────────────────────────────

function MesajBalonu({ mesaj, skip }: { mesaj: Mesaj; skip: boolean }) {
  const styles = useFab(stilFab);
  const RENKLER = useRenkler();
  const opacity = useRef(new Animated.Value(skip ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(skip ? 0 : 12)).current;

  useEffect(() => {
    if (skip) return;
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 240, useNativeDriver: ND }),
      Animated.timing(translateY, { toValue: 0, duration: 240, useNativeDriver: ND }),
    ]).start();
  }, []);

  const kullanici = mesaj.tur === 'kullanici';

  return (
    <Animated.View style={[styles.mesajSatir, kullanici ? styles.mesajSatirSag : styles.mesajSatirSol, { opacity, transform: [{ translateY }] }]}>
      {!kullanici && (
        <View style={styles.asistanIkon}>
          <LogoIsareti boyut={18} renk={RENKLER.ters} vurgu={RENKLER.terracottaAcik} />
        </View>
      )}
      <View style={kullanici ? styles.kullaniciGovde : styles.asistanGovde}>
        <View style={kullanici ? styles.kullaniciBalon : styles.asistanBalon}>
          <Text style={kullanici ? styles.kullaniciMetin : styles.asistanMetin}>
            {mesaj.metin}
          </Text>
        </View>
        {/* Mini tarif kartları */}
        {!kullanici && mesaj.tarifIdleri && mesaj.tarifIdleri.length > 0 && (
          <View style={styles.miniKartlar}>
            {mesaj.tarifIdleri.map((tid) => (
              <MiniTarifKarti key={tid} tarifId={tid} />
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ── Ana ekran ─────────────────────────────────────────────────────────────────

export default function SorEkrani() {
  const styles = useFab(stilFab);
  const RENKLER = useRenkler();
  const { stok: uygStok, manuel, satisFiyatlari, bildir, fiyatlar } = useUygulama();
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [soru, setSoru] = useState('');
  const [bekliyor, setBekliyor] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const yuklendi = useRef(false);
  const skip = useReduceMotion();
  const bosluk = useSahneBosluk();


  useEffect(() => {
    AsyncStorage.getItem('mutfak_sohbet_v1')
      .then((v) => {
        if (v) {
          try {
            const a = JSON.parse(v);
            if (Array.isArray(a)) setMesajlar(a.slice(-50));
          } catch { /* bozuk kayıt yok sayılır */ }
        }
      })
      .finally(() => { yuklendi.current = true; });
  }, []);
  useEffect(() => {
    if (yuklendi.current) AsyncStorage.setItem('mutfak_sohbet_v1', JSON.stringify(mesajlar.slice(-50))).catch(() => {});
  }, [mesajlar]);

  useEffect(() => {
    // Boş karşılama ekranında en üste kalır; yalnızca sohbet varken sona kayar.
    if (mesajlar.length === 0 && !bekliyor) return;
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: !skip }), 80);
  }, [mesajlar, bekliyor]);

  async function gonder(metin?: string) {
    const temiz = (metin ?? soru).trim();
    if (!temiz || bekliyor) return;

    const kullaniciMesaji: Mesaj = { id: Date.now().toString(), tur: 'kullanici', metin: temiz };
    setMesajlar((m) => [...m, kullaniciMesaji]);
    setSoru('');
    setBekliyor(true);

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 95000);

      // Gerçek stok, elle girilen fiyatlar ve satış fiyatları asistana bağlam olarak gönderilir; asistan fiyat/maliyet uydurmaz.
      const stok = kullanilabilirStok(uygStok).map((x) => ({ malzemeId: x.malzemeId, malzeme: x.malzeme, miktar_kg: x.miktar_kg, son_kullanma: x.son_kullanma }));

      const res = await fetch(`${API_TABANI}/api/sor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: temiz, stok, manuel, satis: satisFiyatlari }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      let veri: ApiYanit = {};
      try { veri = await res.json(); } catch { /* JSON değil: aşağıda durum koduna göre */ }
      // Girdi hatası (400) kullanıcıya olduğu gibi gösterilir. Diğer tüm sunucu/yapay zekâ hatalarında (404, 429, 5xx,
      // biçimsiz yanıt) öneriler cihazda aynı yerel algoritmayla sıralanır ve bu açıkça belirtilir.
      const sunucuHatasi = !res.ok ? sunucuHataMesaji(res.status, veri.hata) : !sorYanitiGecerli(veri) ? BICIMSIZ_YANIT : null;
      if (sunucuHatasi && res.status !== 400) {
        const yerel = algoritmikYanit({ soru: temiz, fiyatlar, stok, satisFiyatlari });
        veri = { kaynak: 'algoritma', yzHatasi: sunucuHatasi, tarifIdleri: yerel.tarifIdleri, cevap: '', kapsamDisi: yerel.kapsamDisi };
      } else if (sunucuHatasi) {
        veri = { hata: sunucuHatasi };
      }

      const yanit: Mesaj = {
        id: (Date.now() + 1).toString(),
        tur: 'asistan',
        metin: veri.hata
          ? veri.hata
          : veri.kaynak === 'algoritma'
            ? veri.tarifIdleri?.length
              ? `Yapay zekâya şu an ulaşılamadı${veri.yzHatasi ? ` (${veri.yzHatasi})` : ''}. ${ALGORITMA_NOTU}`
              : `Yapay zekâya şu an ulaşılamadı${veri.yzHatasi ? ` (${veri.yzHatasi})` : ''}. ${veri.kapsamDisi ? KAPSAM_DISI_NOTU : 'Yerel öneri sistemi de sorunla eşleşen kayıtlı tarif bulamadı.'}`
            : (veri.cevap ?? 'Modelden boş yanıt döndü.'),
        tarifIdleri: veri.tarifIdleri,
      };
      setMesajlar((m) => [...m, yanit]);
    } catch (err: unknown) {
      const mesaj = err instanceof Error ? err.message : '';
      const hata = mesaj.includes('abort') || mesaj.includes('Abort')
        ? 'Bağlantı zaman aşımına uğradı.'
        : 'Sunucuya bağlanılamadı.';
      // Bağlantı yoksa öneriler cihazda, aynı algoritmayla sıralanır (yapay zekâ yorumu üretilmez).
      const yerel = algoritmikYanit({ soru: temiz, fiyatlar, stok: kullanilabilirStok(uygStok).map((x) => ({ malzemeId: x.malzemeId, malzeme: x.malzeme, miktar_kg: x.miktar_kg, son_kullanma: x.son_kullanma })) });
      setMesajlar((m) => [...m, { id: (Date.now() + 1).toString(), tur: 'asistan', metin: yerel.tarifIdleri?.length ? `${hata} ${ALGORITMA_NOTU}` : `${hata} ${yerel.kapsamDisi ? KAPSAM_DISI_NOTU : 'Lütfen bağlantını kontrol edip tekrar dene.'}`, tarifIdleri: yerel.tarifIdleri }]);
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <SayfaGecisi>
    <KeyboardAvoidingView
      style={styles.konteyner}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={[styles.icerikAlani, { paddingTop: bosluk.ust, paddingBottom: bosluk.alt - 20 }]}>

        {/* Sohbet alanı */}
        <ScrollView
          ref={scrollRef}
          style={styles.sohbet}
          contentContainerStyle={styles.sohbetIcerik}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Boş durum: hazır sorular */}
          {mesajlar.length === 0 && !bekliyor && (
            <View style={styles.bosBaslangic}>
              <View style={{ width: '100%', borderRadius: YARICAP.xl, backgroundColor: RENKLER.erikBg, padding: 24, gap: 10, overflow: 'hidden' }}>
                <View pointerEvents="none" style={{ position: 'absolute', right: -14, top: -20, opacity: 0.14 }}>
                  <Ionicons name="sparkles-outline" size={170} color={RENKLER.erik} />
                </View>
                <LogoIsareti boyut={44} renk={RENKLER.olive} vurgu={RENKLER.terracotta} />
                <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 2, color: RENKLER.erik, fontFamily: YAZI.govde }}>MUTFAK ASİSTANI</Text>
                <KelimeKelime metin="Ne pişirsek?" hemen stil={{ fontFamily: YAZI.gosteri, fontSize: 42, lineHeight: 48, color: RENKLER.murekkep, letterSpacing: -1 }} />
                <Text style={{ fontSize: 15, lineHeight: 22, color: RENKLER.metin, opacity: 0.8, fontFamily: YAZI.govde, maxWidth: 520 }}>Stoğundaki malzemelere, tarif arşivine ve gerçek fiyatlara bakarak cevap verir. Tarif, stok veya maliyet hakkında sor.</Text>
              </View>
              <View style={styles.hazirlar}>
                {HAZIR_SORULAR.map((s, i) => (
                  <Pressable key={s.kisalt} style={styles.hazirPil} onPress={() => gonder(s.kisalt)} accessibilityRole="button">
                    <Ionicons name={s.ikon} size={20} color={RENKLER.erik} />
                    <Text style={styles.hazirPilMetin}>{s.metin}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Mesajlar */}
          {mesajlar.map((m) => (
            <MesajBalonu key={m.id} mesaj={m} skip={skip} />
          ))}

          {/* Yükleniyor */}
          {bekliyor && (
            <View style={[styles.mesajSatir, styles.mesajSatirSol]}>
              <View style={styles.asistanIkon}>
                <LogoIsareti boyut={18} renk={RENKLER.ters} vurgu={RENKLER.terracottaAcik} />
              </View>
              <YukleniyorNoktalari skip={skip} />
            </View>
          )}
        </ScrollView>

        {/* Hazır sorular (sohbet devam ederken) */}
        {mesajlar.length > 0 && !bekliyor && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.oncekiHazirlar}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}
          >
            <Pressable style={styles.kucukPil} onPress={() => onayIste('Sohbet geçmişi silinsin mi?', () => { setMesajlar([]); bildir('Sohbet temizlendi.'); })} accessibilityRole="button">
              <Text style={styles.kucukPilMetin}>Sohbeti temizle</Text>
            </Pressable>
            {HAZIR_SORULAR.map((s) => (
              <Pressable key={s.kisalt} style={styles.kucukPil} onPress={() => gonder(s.kisalt)}>
                <Text style={styles.kucukPilMetin}>{s.metin}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Giriş alanı */}
        <View style={styles.girisKutu}>
          <TextInput
            style={styles.girisInput}
            value={soru}
            onChangeText={setSoru}
            placeholder="Bir soru yazın…"
            placeholderTextColor={RENKLER.soluk}
            multiline
            maxLength={MAX_KARAKTER}
            editable={!bekliyor}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={() => { if (!soru.trim().includes('\n')) gonder(); }}
          />
          <Pressable
            onPress={() => gonder()}
            disabled={bekliyor || !soru.trim()}
            style={[styles.gonderBtn, (bekliyor || !soru.trim()) && styles.gonderBtnPasif]}
          >
            <Ionicons name="send" size={18} color={RENKLER.beyaz} />
          </Pressable>
        </View>

        {soru.length > MAX_KARAKTER * 0.8 && (
          <Text style={styles.sayac}>
            {soru.length} / {MAX_KARAKTER}
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
    </SayfaGecisi>
  );
}

const stilFab = (RENKLER: Renkler) => StyleSheet.create({
  konteyner: { flex: 1, backgroundColor: RENKLER.arkaplan },
  icerikAlani: {
    flex: 1,
    maxWidth: 860,
    alignSelf: 'center' as const,
    width: '100%',
  },

  sohbet: { flex: 1 },
  sohbetIcerik: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },

  // Boş durum
  bosBaslangic: { alignItems: 'center', paddingTop: 24, gap: 12 },
  bosBaslik: { fontSize: 36, lineHeight: 42, fontWeight: '700', color: RENKLER.murekkep, fontFamily: YAZI.baslik, letterSpacing: -1 },
  bosAlt: { fontSize: 15, color: RENKLER.soluk, textAlign: 'center', fontFamily: YAZI.govde },
  hazirlar: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 8 },
  hazirPil: {
    flexGrow: 1,
    flexBasis: 240,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: RENKLER.yuzey,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: RENKLER.tan,
  },
  hazirPilMetin: { fontSize: 14, color: RENKLER.metin, fontWeight: '600', fontFamily: YAZI.govde },

  // Mesaj satırları
  mesajSatir: { flexDirection: 'row', marginBottom: 12, gap: 8 },
  mesajSatirSol: { justifyContent: 'flex-start' },
  mesajSatirSag: { justifyContent: 'flex-end' },

  asistanIkon: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: RENKLER.erik,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 2,
  },
  asistanGovde: { flex: 1, maxWidth: '82%' },
  kullaniciGovde: { maxWidth: '82%' },

  // Balonlar
  asistanBalon: {
    backgroundColor: RENKLER.yuzey,
    borderRadius: 22,
    borderTopLeftRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: RENKLER.tan,
  },
  asistanMetin: { fontSize: 15, color: RENKLER.metin, lineHeight: 23, fontFamily: YAZI.govde },

  kullaniciBalon: {
    backgroundColor: RENKLER.olive,
    borderRadius: 22,
    borderTopRightRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  kullaniciMetin: { fontSize: 15, color: RENKLER.ters, lineHeight: 23, fontFamily: YAZI.govde },

  miniKartlar: { gap: 4, marginTop: 4 },

  // Üstteki hazır sorular (sohbet devamında)
  oncekiHazirlar: { flexGrow: 0, flexShrink: 0, paddingVertical: 8 },
  kucukPil: {
    backgroundColor: RENKLER.yuzey,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: RENKLER.tan,
  },
  kucukPilMetin: { fontSize: 13, color: RENKLER.olive, fontWeight: '700', fontFamily: YAZI.govde },

  // Giriş
  girisKutu: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
    marginHorizontal: 12,
    marginBottom: 8,
    backgroundColor: RENKLER.yuzey,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: RENKLER.tan,
    gap: 10,
    ...GOLGE.orta,
  },
  girisInput: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: RENKLER.metin,
    maxHeight: 120,
    fontFamily: YAZI.govde,
  },
  gonderBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: RENKLER.terracotta,
    alignItems: 'center', justifyContent: 'center',
    ...GOLGE.kucuk,
  },
  gonderBtnPasif: { backgroundColor: RENKLER.tan },
  demoBanner: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    backgroundColor: RENKLER.uyariBg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: RENKLER.tan,
  },
  demoBannerMetin: { flex: 1, fontSize: 12, color: RENKLER.uyariMetin, lineHeight: 17 },

  sayac: {
    textAlign: 'right',
    fontSize: 11,
    color: RENKLER.soluk,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
});
