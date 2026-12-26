import { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, Modal, ScrollView, Animated } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { Ionicons } from '../../lib/ikon';
import { GENIS_ALAN, MAX_GENISLIK, YARICAP, YAZI, type Renkler } from '../../lib/tema';
import { SayfaGecisi, useSahneBosluk, useSahneKaydirma } from '../../lib/gezinme';
import { MalzemeGlif } from '../../gorsel/sahneler';
import { useBasmaAnim } from '../../lib/animasyon';
import { KATEGORI_BY_ID, useUygulama } from '../../lib/uygulama';
import { KATALOG } from '../../lib/tarifVeri';
import { Link } from 'expo-router';
import { useWindowDimensions } from '../../lib/pencere';
import { TARIFLER } from '../../lib/uygulama';
import { alisverisListesiOlustur } from '../../lib/alisveris';
import { stokDegeri, stokSeviye, sktDurum, stokDegistir, VARSAYILAN_KRITIK_KG, type StokKaydi } from '../../lib/stokIslem';
import { kgYaz, sayiOku, sayiTR, tarihOku, tarihSaatTR, tarihTR, tl } from '../../lib/bicim';
import { onayIste } from '../../lib/onay';
import { AramaKutusu, BosDurum, Cip, Dugme, Iskelet, OzetKutu, SayfaBasligi, useStil } from '../../lib/ui';

const KATEGORILER = ['Sebze', 'Meyve', 'Et', 'Süt Ürünü', 'Bakliyat', 'Tahıl', 'Baharat', 'Yağ', 'Diğer'];

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  ust: { paddingBottom: 12, gap: 14, width: '100%' as const },
  liste: { paddingHorizontal: 16, alignSelf: 'center' as const, width: '100%' as const },
  satirKart: { flex: 1, flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: 14, backgroundColor: R.yuzey, borderRadius: YARICAP.l, padding: 16, marginBottom: 12, borderWidth: 1.5, borderColor: R.tan },
  ad: { fontSize: 18, fontWeight: '700' as const, color: R.murekkep, fontFamily: YAZI.baslik, letterSpacing: -0.2 },
  alt: { fontSize: 13, color: R.soluk, fontFamily: YAZI.govde },
  rozet: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  btn: { padding: 7 },
  modal: { flex: 1, backgroundColor: R.arkaplan },
  modalUst: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: R.tan, backgroundColor: R.yuzey },
  modalBaslik: { fontSize: 22, fontWeight: '700' as const, color: R.murekkep, fontFamily: YAZI.baslik },
  etiket: { fontSize: 12, fontWeight: '700' as const, color: R.olive, letterSpacing: 0.3 },
  input: { backgroundColor: R.yuzey, borderRadius: YARICAP.s, padding: 14, fontSize: 15, borderWidth: 1, borderColor: R.tan, color: R.metin, fontFamily: YAZI.govde },
  hareketSatir: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: R.tan, gap: 8 },
});

function Satir({ item, onDuzenle, onHareket, onSil, onHizli }: { item: StokKaydi; onDuzenle: () => void; onHareket: () => void; onSil: () => void; onHizli: (kg: number) => void }) {
  const s = useStil(stiller);
  const { R, fiyatlar } = useUygulama();
  const { skala, basIni, basSon } = useBasmaAnim();
  const sv = stokSeviye(item);
  const skt = sktDurum(item.son_kullanma);
  const kritikKg = item.kritik_kg ?? VARSAYILAN_KRITIK_KG;
  const dolu = Math.min(item.miktar_kg / (kritikKg * 10), 1);
  const renk = sv === 'normal' ? R.basari : sv === 'az' ? R.safran : R.hataMetin;
  const deger = useMemo(() => stokDegeri([item], fiyatlar), [item, fiyatlar]);
  return (
    <Pressable onPressIn={basIni} onPressOut={basSon} style={{ flex: 1 }}>
      <Animated.View style={[s.satirKart, { transform: [{ scale: skala }], borderColor: sv === 'tukendi' || sv === 'kritik' ? R.hataMetin : skt.durum === 'gecmis' ? R.hataMetin : skt.durum === 'yakin' || skt.durum === 'bugun' ? R.safran : R.tan }]}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: R.yuzey2, alignItems: 'center', justifyContent: 'center' }}>
          <MalzemeGlif id={item.malzemeId} kategori={item.kategori} boyut={30} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={[s.ad, { flexShrink: 1 }]}>{item.malzeme}</Text>
            {sv === 'tukendi' ? <View style={[s.rozet, { backgroundColor: R.hataBg }]}><Text style={{ fontSize: 10, fontWeight: '700', color: R.hataMetin }}>Tükendi</Text></View> : null}
            {sv === 'kritik' ? <View style={[s.rozet, { backgroundColor: R.hataBg }]}><Text style={{ fontSize: 10, fontWeight: '700', color: R.hataMetin }}>Kritik</Text></View> : null}
            {sv === 'az' ? <View style={[s.rozet, { backgroundColor: R.uyariBg }]}><Text style={{ fontSize: 10, fontWeight: '700', color: R.uyariMetin }}>Az</Text></View> : null}
          </View>
          <Text style={[s.alt, { fontFamily: YAZI.gosteri, fontSize: 24, lineHeight: 28, color: R.murekkep, marginTop: 2 }]}>{kgYaz(item.miktar_kg)}</Text>
          <Text style={s.alt}>{item.kategori}{deger.toplam > 0 ? ` · değer ${tl(deger.toplam)}` : ''}</Text>
          <View style={{ height: 4, backgroundColor: R.yuzey2, borderRadius: 2, marginTop: 8, overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${dolu * 100}%`, backgroundColor: renk }} />
          </View>
          {skt.durum !== 'yok' ? (
            <Text style={[s.alt, { marginTop: 4, color: skt.durum === 'gecmis' ? R.hataMetin : skt.durum === 'bugun' || skt.durum === 'yakin' ? R.uyariMetin : R.soluk }]}>
              SKT: {tarihTR(item.son_kullanma)}
              {skt.durum === 'gecmis' ? ' · süresi geçti' : skt.durum === 'bugun' ? ' · bugün' : skt.durum === 'yakin' ? ` · ${skt.gun} gün kaldı` : ''}
            </Text>
          ) : null}
          {item.alerjenler.length > 0 ? <Text style={[s.alt, { color: R.uyariMetin, marginTop: 2 }]}>Alerjen: {item.alerjenler.join(', ')}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' }}>
            <Pressable onPress={() => onHizli(-0.1)} disabled={item.miktar_kg <= 0} accessibilityRole="button" accessibilityLabel={`${item.malzeme} 100 gram azalt`} style={{ height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: R.yuzey2, alignItems: 'center', justifyContent: 'center', opacity: item.miktar_kg <= 0 ? 0.4 : 1 }}>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: R.metin, fontFamily: YAZI.govde }}>− 100 g</Text>
            </Pressable>
            <Pressable onPress={() => onHizli(0.1)} accessibilityRole="button" accessibilityLabel={`${item.malzeme} 100 gram artır`} style={{ height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: R.adacayiBg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: R.adacayi, fontFamily: YAZI.govde }}>+ 100 g</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <Pressable onPress={onHareket} style={s.btn} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${item.malzeme} giriş veya çıkış`}><Ionicons name="swap-vertical" size={18} color={R.olive} /></Pressable>
          <Pressable onPress={onDuzenle} style={s.btn} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${item.malzeme} düzenle`}><Ionicons name="pencil-outline" size={18} color={R.olive} /></Pressable>
          <Pressable onPress={onSil} style={s.btn} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${item.malzeme} sil`}><Ionicons name="trash-outline" size={18} color={R.hataMetin} /></Pressable>
        </View>
      </Animated.View>
    </Pressable>
  );
}

function KpiKutu({ etiket, deger, alt, renk, onPress, aktif }: { etiket: string; deger: string; alt: string; renk: string; onPress: () => void; aktif?: boolean }) {
  const { R } = useUygulama();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${etiket}: ${deger}`} style={{ flexGrow: 1, flexBasis: 150, backgroundColor: R.yuzey, borderRadius: YARICAP.l, borderWidth: aktif ? 2 : 1, borderColor: aktif ? renk : R.tan, padding: 16, gap: 2 }}>
      <Text style={{ fontSize: 10.5, fontWeight: '800', letterSpacing: 1.4, color: R.soluk, fontFamily: YAZI.govde, textTransform: 'uppercase' }}>{etiket}</Text>
      <Text style={{ fontFamily: YAZI.gosteri, fontSize: 32, lineHeight: 38, color: renk }}>{deger}</Text>
      <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>{alt}</Text>
    </Pressable>
  );
}

function Alan({ etiket, deger, degistir, placeholder, klavye }: { etiket: string; deger: string; degistir: (v: string) => void; placeholder?: string; klavye?: 'default' | 'decimal-pad' }) {
  const s = useStil(stiller);
  const { R } = useUygulama();
  return (
    <View style={{ gap: 5 }}>
      <Text style={s.etiket}>{etiket}</Text>
      <TextInput style={s.input} value={deger} onChangeText={degistir} placeholder={placeholder} placeholderTextColor={R.soluk} keyboardType={klavye ?? 'default'} accessibilityLabel={etiket} />
    </View>
  );
}

type Filtre = 'tumu' | 'kritik' | 'skt';
type Sira = 'ad' | 'skt' | 'az';

export default function StokEkrani() {
  const s = useStil(stiller);
  const { R, hazir, stok, hareketler, fiyatlar, stokKaydet, bildir, secimler } = useUygulama();
  const genis = useWindowDimensions().width >= 900;
  const [sira, setSira] = useState<Sira>('ad');
  const bosluk = useSahneBosluk();
  const { onScroll } = useSahneKaydirma();
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState('Tümü');
  const [filtre, setFiltre] = useState<Filtre>('tumu');
  const [duzen, setDuzen] = useState<null | { yeni: boolean; kayit: StokKaydi; miktarMetin: string; kritikMetin: string; sktMetin: string; alerjenMetin: string }>(null);
  const [hareketHedef, setHareketHedef] = useState<StokKaydi | null>(null);
  const [hMiktar, setHMiktar] = useState('');
  const [hBirim, setHBirim] = useState<'g' | 'kg'>('g');
  const [hTur, setHTur] = useState<'giris' | 'cikis'>('giris');
  const [gecmisAcik, setGecmisAcik] = useState(false);

  const kategoriler = useMemo(() => ['Tümü', ...Array.from(new Set([...KATEGORILER, ...stok.map((x) => x.kategori)]))], [stok]);
  const deger = useMemo(() => stokDegeri(stok, fiyatlar), [stok, fiyatlar]);
  const kritikSayi = stok.filter((x) => ['kritik', 'tukendi'].includes(stokSeviye(x))).length;
  const sktSayi = stok.filter((x) => x.miktar_kg > 0 && ['gecmis', 'bugun', 'yakin'].includes(sktDurum(x.son_kullanma).durum)).length;

  const gorunen = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase('tr');
    return stok
      .filter((x) => (q ? x.malzeme.toLocaleLowerCase('tr').includes(q) : true))
      .filter((x) => kategori === 'Tümü' || x.kategori === kategori)
      .filter((x) => (filtre === 'kritik' ? ['kritik', 'tukendi'].includes(stokSeviye(x)) : filtre === 'skt' ? x.miktar_kg > 0 && ['gecmis', 'bugun', 'yakin'].includes(sktDurum(x.son_kullanma).durum) : true))
      .sort((a, b) => {
        if (sira === 'skt') {
          const ga = sktDurum(a.son_kullanma).gun ?? 1e9;
          const gb = sktDurum(b.son_kullanma).gun ?? 1e9;
          return ga - gb || a.malzeme.localeCompare(b.malzeme, 'tr');
        }
        if (sira === 'az') return a.miktar_kg / (a.kritik_kg ?? VARSAYILAN_KRITIK_KG) - b.miktar_kg / (b.kritik_kg ?? VARSAYILAN_KRITIK_KG) || a.malzeme.localeCompare(b.malzeme, 'tr');
        return a.malzeme.localeCompare(b.malzeme, 'tr');
      });
  }, [stok, arama, kategori, filtre, sira]);

  // Eksik malzeme takibi: alışveriş listesindeki tariflerin stoğu aşan gerçek eksikleri
  const eksikler = useMemo(() => alisverisListesiOlustur(secimler, TARIFLER, stok, fiyatlar), [secimler, stok, fiyatlar]);
  const yaklasan = useMemo(
    () =>
      stok
        .filter((x) => x.miktar_kg > 0 && x.son_kullanma)
        .map((x) => ({ x, d: sktDurum(x.son_kullanma) }))
        .filter((o) => o.d.gun !== null && o.d.gun <= 7)
        .sort((a, b) => (a.d.gun as number) - (b.d.gun as number))
        .slice(0, 4),
    [stok]
  );
  const hizli = async (k: StokKaydi, kg: number) => {
    const d = kg < 0 ? -Math.min(k.miktar_kg, -kg) : kg;
    if (d === 0) return;
    const r = stokDegistir(stok, k.malzemeId, d, d > 0 ? 'giris' : 'cikis', 'Hızlı ayar (±100 g)');
    if (r.hareket) await stokKaydet(r.stok, [r.hareket]);
  };

  const yeniEkle = () =>
    setDuzen({ yeni: true, kayit: { malzemeId: `U${Date.now().toString(36)}`, malzeme: '', miktar_kg: 0, son_kullanma: '', kategori: 'Diğer', alerjenler: [] }, miktarMetin: '', kritikMetin: '', sktMetin: '', alerjenMetin: '' });
  const duzenle = (k: StokKaydi) =>
    setDuzen({ yeni: false, kayit: k, miktarMetin: sayiTR(k.miktar_kg, 3), kritikMetin: k.kritik_kg ? sayiTR(k.kritik_kg, 3) : '', sktMetin: k.son_kullanma ? tarihTR(k.son_kullanma) : '', alerjenMetin: k.alerjenler.join(', ') });

  const kaydet = async () => {
    if (!duzen) return;
    const ad = duzen.kayit.malzeme.trim();
    if (!ad) return bildir('Malzeme adı boş olamaz.', 'hata');
    const miktar = duzen.miktarMetin.trim() === '' ? 0 : sayiOku(duzen.miktarMetin);
    if (miktar === null || miktar < 0 || miktar > 100000) return bildir('Miktar geçerli bir sayı olmalı (kg).', 'hata');
    const kritik = duzen.kritikMetin.trim() === '' ? undefined : sayiOku(duzen.kritikMetin);
    if (kritik === null || (kritik !== undefined && kritik <= 0)) return bildir('Kritik seviye pozitif bir sayı olmalı (kg).', 'hata');
    let skt = '';
    if (duzen.sktMetin.trim() !== '') {
      const t = tarihOku(duzen.sktMetin);
      if (!t) return bildir('Son kullanma tarihi GG.AA.YYYY biçiminde olmalı.', 'hata');
      skt = t;
    }
    if (duzen.yeni && stok.some((x) => x.malzeme.trim().toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'))) return bildir('Bu isimde bir malzeme zaten stokta var; mevcut kaydı düzenleyin.', 'uyari');
    const yeniKayit: StokKaydi = {
      ...duzen.kayit, malzeme: ad, miktar_kg: miktar, son_kullanma: skt,
      alerjenler: duzen.alerjenMetin.split(',').map((x) => x.trim()).filter(Boolean),
      ...(kritik ? { kritik_kg: kritik } : { kritik_kg: undefined }),
    };
    if (!kritik) delete yeniKayit.kritik_kg;
    if (duzen.yeni) {
      // Katalogdaki bir malzeme adı girildiyse tariflerle ve Migros eşleşmesiyle uyumlu olması için katalog kimliği kullanılır.
      const katalog = KATALOG.find((m) => m.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'));
      if (katalog && !stok.some((x) => x.malzemeId === katalog.id)) {
        yeniKayit.malzemeId = katalog.id;
        if (yeniKayit.kategori === 'Diğer') yeniKayit.kategori = katalog.kategori;
        if (!yeniKayit.alerjenler.length) yeniKayit.alerjenler = [...katalog.alerjenler];
      }
      const hareket = miktar > 0 ? [{ id: `h${Date.now().toString(36)}`, tarih: new Date().toISOString(), malzemeId: yeniKayit.malzemeId, malzeme: ad, tur: 'giris' as const, degisimKg: miktar, sonrasiKg: miktar, not: 'İlk kayıt' }] : [];
      await stokKaydet([...stok, yeniKayit], hareket);
    } else {
      const onceki = stok.find((x) => x.malzemeId === yeniKayit.malzemeId);
      const fark = onceki ? miktar - onceki.miktar_kg : 0;
      const hareket = Math.abs(fark) > 1e-9 ? [{ id: `h${Date.now().toString(36)}`, tarih: new Date().toISOString(), malzemeId: yeniKayit.malzemeId, malzeme: ad, tur: 'duzeltme' as const, degisimKg: fark, sonrasiKg: miktar, not: 'Elle düzeltme' }] : [];
      await stokKaydet(stok.map((x) => (x.malzemeId === yeniKayit.malzemeId ? yeniKayit : x)), hareket);
    }
    setDuzen(null);
    bildir('Stok kaydedildi.', 'basari');
  };

  const sil = (k: StokKaydi) =>
    onayIste(`"${k.malzeme}" stoktan kaldırılsın mı? Bu işlem geri alınamaz.`, async () => {
      await stokKaydet(stok.filter((x) => x.malzemeId !== k.malzemeId));
      bildir(`${k.malzeme} stoktan kaldırıldı.`);
    });

  const hareketUygula = async () => {
    if (!hareketHedef) return;
    const n = sayiOku(hMiktar);
    if (n === null || n <= 0) return bildir('Pozitif bir miktar girin.', 'hata');
    const kg = hBirim === 'g' ? n / 1000 : n;
    if (hTur === 'cikis' && kg > hareketHedef.miktar_kg + 1e-9) return bildir(`Stokta yalnızca ${kgYaz(hareketHedef.miktar_kg)} var; fazlası çıkarılamaz.`, 'hata');
    const r = stokDegistir(stok, hareketHedef.malzemeId, hTur === 'giris' ? kg : -kg, hTur, hTur === 'giris' ? 'Elle giriş' : 'Elle çıkış');
    if (r.hareket) await stokKaydet(r.stok, [r.hareket]);
    setHareketHedef(null);
    setHMiktar('');
    bildir(hTur === 'giris' ? 'Stok girişi yapıldı.' : 'Stok çıkışı yapıldı.', 'basari');
  };

  return (
    <View style={s.kok}>
      <SayfaGecisi>
      <Reanimated.FlatList
        key={genis ? 'iki' : 'tek'}
        numColumns={genis ? 2 : 1}
        columnWrapperStyle={genis ? { gap: 12 } : undefined}
        data={gorunen}
        keyExtractor={(x: StokKaydi) => x.malzemeId}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.liste, { paddingTop: bosluk.ust, paddingBottom: bosluk.alt, maxWidth: genis ? GENIS_ALAN : MAX_GENISLIK }]}
        ListHeaderComponent={
          <View style={s.ust}>
            <SayfaBasligi tema="stok" ust="Envanter" baslik="Stok." aciklama="Miktar, kritik seviye ve son kullanma tarihleri. Pişirdiğin tarifler stoktan otomatik düşer." />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <KpiKutu etiket="Stok değeri" deger={deger.fiyatli === 0 && deger.fiyatsiz.length ? '—' : tl(deger.toplam)} alt={deger.fiyatli === 0 && deger.fiyatsiz.length ? 'Fiyat alınamadı' : deger.fiyatsiz.length ? `${deger.fiyatsiz.length} kalemin fiyatı yok, dahil değil` : 'Tüm kalemler dahil'} renk={R.adacayi} onPress={() => setFiltre('tumu')} />
              <KpiKutu etiket="Kalem" deger={String(stok.length)} alt="Kayıtlı malzeme" renk={R.olive} onPress={() => setFiltre('tumu')} />
              <KpiKutu etiket="Kritik / tükendi" deger={String(kritikSayi)} alt={kritikSayi ? 'Doldurulması gerekenler' : 'Her şey yeterli'} renk={kritikSayi ? R.hataMetin : R.basari} onPress={() => setFiltre('kritik')} aktif={filtre === 'kritik'} />
              <KpiKutu etiket="SKT uyarısı" deger={String(sktSayi)} alt={sktSayi ? 'Geçmiş ya da 3 gün içinde' : 'Yaklaşan yok'} renk={sktSayi ? R.uyariMetin : R.basari} onPress={() => setFiltre('skt')} aktif={filtre === 'skt'} />
            </View>
            {yaklasan.length ? (
              <View style={{ backgroundColor: R.uyariBg, borderRadius: YARICAP.l, padding: 16, gap: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.6, color: R.uyariMetin, fontFamily: YAZI.govde }}>SON KULLANMASI YAKLAŞANLAR · 7 GÜN</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {yaklasan.map(({ x, d }) => (
                    <View key={x.malzemeId} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: R.yuzey, borderRadius: 999, paddingVertical: 5, paddingLeft: 6, paddingRight: 14 }}>
                      <MalzemeGlif id={x.malzemeId} kategori={x.kategori} boyut={26} />
                      <Text style={{ fontSize: 13, fontWeight: '700', color: R.metin, fontFamily: YAZI.govde }}>{x.malzeme}</Text>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: (d.gun as number) < 0 ? R.hataMetin : R.uyariMetin, fontFamily: YAZI.govde }}>{(d.gun as number) < 0 ? 'süresi geçti' : d.gun === 0 ? 'bugün' : `${d.gun} gün`}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
            <View style={{ backgroundColor: R.yuzey, borderRadius: YARICAP.l, borderWidth: 1, borderColor: R.tan, padding: 16, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.6, color: R.soluk, fontFamily: YAZI.govde }}>EKSİK MALZEME TAKİBİ · ALIŞVERİŞ LİSTENE GÖRE</Text>
                <Link href="/alisveris" asChild><Pressable accessibilityRole="link"><Text style={{ fontSize: 13, fontWeight: '800', color: R.terracotta, fontFamily: YAZI.govde }}>Listeye git →</Text></Pressable></Link>
              </View>
              {secimler.length === 0 ? (
                <Text style={s.alt}>Alışveriş listende tarif yok. Tarif ekleyince stoğunun yetmediği malzemeler burada belirir.</Text>
              ) : eksikler.kalemler.length === 0 ? (
                <Text style={[s.alt, { color: R.basari, fontWeight: '700' }]}>Listendeki {secimler.length} tarifin tüm malzemeleri stokta yeterli.</Text>
              ) : (
                <>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {eksikler.kalemler.slice(0, 12).map((k) => (
                      <View key={k.malzemeId} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: R.hataBg, borderRadius: 999, paddingVertical: 4, paddingLeft: 5, paddingRight: 11 }}>
                        <MalzemeGlif id={k.malzemeId} kategori={KATEGORI_BY_ID[k.malzemeId]} boyut={22} />
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: R.hataMetin, fontFamily: YAZI.govde }}>{k.ad} · {k.eksikGram >= 1000 ? `${sayiTR(k.eksikGram / 1000, 2)} kg` : `${Math.round(k.eksikGram)} g`}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={s.alt}>{eksikler.kalemler.length} kalem eksik{eksikler.kalemler.length > 12 ? ' (ilk 12 gösteriliyor)' : ''} · tahmini tutar {tl(eksikler.toplam)}{eksikler.fiyatsizSayisi ? ` (+${eksikler.fiyatsizSayisi} kalemin fiyatı alınamadı)` : ''}</Text>
                </>
              )}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <View style={{ flex: 1 }}><AramaKutusu deger={arama} degistir={setArama} placeholder="Malzeme ara…" /></View>
              <Dugme metin="Ekle" ikon="add" onPress={yeniEkle} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              <Cip etiket="Tüm durumlar" aktif={filtre === 'tumu'} onPress={() => setFiltre('tumu')} />
              <Cip etiket={`Kritik (${kritikSayi})`} aktif={filtre === 'kritik'} onPress={() => setFiltre('kritik')} />
              <Cip etiket={`SKT (${sktSayi})`} aktif={filtre === 'skt'} onPress={() => setFiltre('skt')} />
              {kategoriler.map((k) => <Cip key={k} etiket={k} aktif={kategori === k} onPress={() => setKategori(k)} />)}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
              <Text style={s.alt}>Sırala:</Text>
              <Cip etiket="Ada göre" aktif={sira === 'ad'} onPress={() => setSira('ad')} />
              <Cip etiket="SKT yakın önce" aktif={sira === 'skt'} onPress={() => setSira('skt')} />
              <Cip etiket="En az kalan" aktif={sira === 'az'} onPress={() => setSira('az')} />
            </ScrollView>
          </View>
        }
        renderItem={({ item }: { item: StokKaydi }) => <Satir onHizli={(kg) => hizli(item, kg)} item={item} onDuzenle={() => duzenle(item)} onHareket={() => { setHareketHedef(item); setHTur('giris'); setHMiktar(''); }} onSil={() => sil(item)} />}
        ListEmptyComponent={
          !hazir ? <View style={{ gap: 8 }}><Iskelet yukseklik={80} /><Iskelet yukseklik={80} /></View> : <BosDurum baslik={stok.length ? 'Sonuç yok' : 'Stok boş'} aciklama={stok.length ? 'Aramanızı veya filtrenizi değiştirin.' : 'Malzeme eklemek için Ekle düğmesine basın.'} />
        }
        ListFooterComponent={
          <View style={{ marginTop: 12, gap: 8 }}>
            <Pressable onPress={() => setGecmisAcik((v) => !v)} accessibilityRole="button"><Text style={{ fontSize: 14, fontWeight: '700', color: R.terracotta }}>{gecmisAcik ? 'Stok hareketlerini gizle' : `Stok hareketleri (${hareketler.length})`}</Text></Pressable>
            {gecmisAcik ? (
              hareketler.length === 0 ? <Text style={s.alt}>Henüz stok hareketi yok.</Text> :
              hareketler.slice(0, 40).map((h) => (
                <View key={h.id} style={s.hareketSatir}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, color: R.metin, fontWeight: '600' }}>{h.malzeme}</Text>
                    <Text style={s.alt}>{tarihSaatTR(h.tarih)} · {({ giris: 'Giriş', cikis: 'Çıkış', duzeltme: 'Düzeltme', tuketim: 'Tüketim', satin_alma: 'Satın alma', ilk_kayit: 'İlk kayıt' } as Record<string, string>)[h.tur]}{h.not ? ` · ${h.not}` : ''}</Text>
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: h.degisimKg >= 0 ? R.basari : R.hataMetin }}>{h.degisimKg >= 0 ? '+' : '−'}{kgYaz(Math.abs(h.degisimKg))}</Text>
                </View>
              ))
            ) : null}
          </View>
        }
      />

      {/* Düzenle / ekle */}
      <Modal visible={!!duzen} animationType="slide" onRequestClose={() => setDuzen(null)}>
        <View style={s.modal}>
          <View style={s.modalUst}>
            <Text style={s.modalBaslik}>{duzen?.yeni ? 'Yeni Malzeme' : 'Malzemeyi Düzenle'}</Text>
            <Pressable onPress={() => setDuzen(null)} hitSlop={8} accessibilityLabel="Kapat"><Ionicons name="close-circle-outline" size={26} color={R.soluk} /></Pressable>
          </View>
          {duzen ? (
            <ScrollView contentContainerStyle={{ padding: 20, gap: 16, maxWidth: MAX_GENISLIK, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
              <Alan etiket="Malzeme adı *" deger={duzen.kayit.malzeme} degistir={(v) => setDuzen({ ...duzen, kayit: { ...duzen.kayit, malzeme: v } })} placeholder="örn. domates" />
              <Alan etiket="Miktar (kg)" deger={duzen.miktarMetin} degistir={(v) => setDuzen({ ...duzen, miktarMetin: v })} klavye="decimal-pad" placeholder="örn. 1,5" />
              <Alan etiket={`Kritik seviye (kg) — boşsa ${sayiTR(VARSAYILAN_KRITIK_KG, 2)}`} deger={duzen.kritikMetin} degistir={(v) => setDuzen({ ...duzen, kritikMetin: v })} klavye="decimal-pad" placeholder="örn. 0,5" />
              <Alan etiket="Son kullanma tarihi (GG.AA.YYYY)" deger={duzen.sktMetin} degistir={(v) => setDuzen({ ...duzen, sktMetin: v })} placeholder="örn. 15.12.2026" />
              <View style={{ gap: 6 }}>
                <Text style={s.etiket}>Kategori</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {Array.from(new Set([...KATEGORILER, duzen.kayit.kategori])).map((k) => <Cip key={k} etiket={k} aktif={duzen.kayit.kategori === k} onPress={() => setDuzen({ ...duzen, kayit: { ...duzen.kayit, kategori: k } })} />)}
                </View>
              </View>
              <Alan etiket="Alerjenler (virgülle ayırın)" deger={duzen.alerjenMetin} degistir={(v) => setDuzen({ ...duzen, alerjenMetin: v })} placeholder="örn. gluten, süt ürünleri" />
              <Text style={s.alt}>Birim fiyat stoğa kaydedilmez; fiyatlar Migros'tan veya Fiyatlar ekranındaki manuel girişten gelir.</Text>
              <Dugme metin="Kaydet" ikon="checkmark" onPress={kaydet} />
            </ScrollView>
          ) : null}
        </View>
      </Modal>

      {/* Giriş / çıkış */}
      <Modal visible={!!hareketHedef} animationType="fade" transparent onRequestClose={() => setHareketHedef(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: R.yuzey, borderRadius: 16, padding: 18, gap: 12, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
            <Text style={s.modalBaslik}>{hareketHedef?.malzeme}</Text>
            <Text style={s.alt}>Mevcut: {hareketHedef ? kgYaz(hareketHedef.miktar_kg) : ''}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <Cip etiket="Giriş" aktif={hTur === 'giris'} onPress={() => setHTur('giris')} />
              <Cip etiket="Çıkış" aktif={hTur === 'cikis'} onPress={() => setHTur('cikis')} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput style={[s.input, { flex: 1 }]} value={hMiktar} onChangeText={setHMiktar} placeholder="Miktar" placeholderTextColor={R.soluk} keyboardType="decimal-pad" accessibilityLabel="Miktar" />
              <Cip etiket="g" aktif={hBirim === 'g'} onPress={() => setHBirim('g')} />
              <Cip etiket="kg" aktif={hBirim === 'kg'} onPress={() => setHBirim('kg')} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><Dugme metin="Vazgeç" tur="ikincil" onPress={() => setHareketHedef(null)} /></View>
              <View style={{ flex: 1 }}><Dugme metin="Uygula" ikon="checkmark" onPress={hareketUygula} /></View>
            </View>
          </View>
        </View>
      </Modal>
      </SayfaGecisi>
    </View>
  );
}
