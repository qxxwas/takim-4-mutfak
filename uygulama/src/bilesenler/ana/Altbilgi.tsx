// Alt bilgi: büyük marka yazısı, yalnızca çalışan uygulama bağlantıları, tema seçimi ve veri notu.
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import { Link } from 'expo-router';
import { GENIS_ALAN, YAZI } from '../../lib/tema';
import { useUygulama, type TemaTercihi } from '../../lib/uygulama';
import { Belir } from '../../lib/hareket';
import { LogoIsareti, useSahneBosluk } from '../../lib/gezinme';

const BAGLANTILAR: { href: string; ad: string }[] = [
  { href: '/tarifler', ad: 'Tarifler' },
  { href: '/elindekiler', ad: 'Elimdekiler' },
  { href: '/alisveris', ad: 'Alışveriş' },
  { href: '/stok', ad: 'Stok' },
  { href: '/favoriler', ad: 'Favoriler' },
  { href: '/fiyatlar', ad: 'Fiyatlar' },
  { href: '/paralel', ad: 'Paralel pişirme' },
  { href: '/zaman-makinesi', ad: 'Zaman makinesi' },
  { href: '/sor', ad: 'Asistana sor' },
];

function AltbilgiIc() {
  const { R, temaTercihi, temaDegistir } = useUygulama();
  const { width } = useWindowDimensions();
  const genis = width >= 900;
  const bosluk = useSahneBosluk();
  return (
    <View style={{ backgroundColor: R.baslikBar, paddingHorizontal: genis ? 32 : 20, paddingTop: genis ? 72 : 48, paddingBottom: genis ? 28 : bosluk.alt }}>
      <View style={{ width: '100%', maxWidth: GENIS_ALAN, alignSelf: 'center', gap: 36 }}>
        <View style={{ flexDirection: genis ? 'row' : 'column', justifyContent: 'space-between', gap: 28 }}>
          <Belir tur="maske" stil={{ flex: 1 }}>
            <View style={{ gap: 14 }}>
              <LogoIsareti boyut={40} renk="#F7F1E7" vurgu="#F07A4E" />
              <Text style={{ fontFamily: YAZI.baslik, fontSize: genis ? 64 : 40, lineHeight: genis ? 66 : 44, color: '#F7F1E7', letterSpacing: -2.4, fontWeight: '800' }}>
                Mutfakta{'\n'}
                <Text style={{ fontFamily: YAZI.vurgu, fontStyle: 'italic', fontWeight: '400', color: '#F07A4E' }}>Ne Var?</Text>
              </Text>
            </View>
          </Belir>
          <View style={{ gap: 18, flex: genis ? 0.8 : undefined }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 10 }}>
              {BAGLANTILAR.map((b) => (
                <Link key={b.href} href={b.href as never} asChild>
                  <Pressable accessibilityRole="link">
                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#F3EDE2', fontFamily: YAZI.govde }}>{b.ad}</Text>
                  </Pressable>
                </Link>
              ))}
            </View>
            <Text style={{ fontSize: 13, lineHeight: 20, color: 'rgba(243,237,226,0.62)', fontFamily: YAZI.govde }}>
              Stok, hareketler ve manuel fiyatlar yalnızca bu cihazda saklanır. Fiyatlar Migros ürün sayfalarından okunur; okunamayan fiyat gösterilmez, tahmin edilmez.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Text style={{ fontSize: 12, fontWeight: '800', letterSpacing: 1.6, color: 'rgba(243,237,226,0.62)', fontFamily: YAZI.govde }}>TEMA</Text>
              {([['sistem', 'Sistem'], ['acik', 'Açık'], ['koyu', 'Koyu']] as [TemaTercihi, string][]).map(([k, e]) => {
                const aktif = temaTercihi === k;
                return (
                  <Pressable
                    key={k}
                    onPress={() => temaDegistir(k)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: aktif }}
                    style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: aktif ? '#E97A43' : 'rgba(243,237,226,0.22)', backgroundColor: aktif ? '#E97A43' : 'transparent' }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: aktif ? '#FFFFFF' : 'rgba(243,237,226,0.8)', fontFamily: YAZI.govde }}>{e}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: 'rgba(243,237,226,0.14)' }} />
        <Text style={{ fontSize: 12, color: 'rgba(243,237,226,0.5)', fontFamily: YAZI.govde }}>Takım 4 · Alanya Üniversitesi Yapay Zekâ Dersi · 2026</Text>
      </View>
    </View>
  );
}
/** Prop almaz; ana sayfadaki seçimlerde yeniden çizilmez. */
export const Altbilgi = memo(AltbilgiIc);
