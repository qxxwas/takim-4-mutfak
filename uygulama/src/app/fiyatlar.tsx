// Malzeme fiyatları: Migros durumu, son güncelleme, fiyat geçmişi ve manuel fiyat girişi (yedek).
import { onayIste } from '../lib/onay';
import { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, TextInput, Linking } from 'react-native';
import { GENIS_ALAN, MAX_GENISLIK, GOLGE, YAZI, type Renkler } from '../lib/tema';
import { useWindowDimensions } from '../lib/pencere';
import { MALZEME_ADLARI, useUygulama } from '../lib/uygulama';
import { kayitSec, manuelNormalize, type FiyatKaydi, type ManuelBirim, type ManuelFiyat } from '../lib/fiyatMotoru';
import { KATALOG_BY_ID } from '../lib/tarifVeri';
import { kgFiyati } from '../lib/fiyatYardim';
import { sayiOku, sayiTR, tarihSaatTR, tl } from '../lib/bicim';
import { AramaKutusu, BosDurum, Cip, CubukGrafik, Dugme, FiyatRozeti, HataBandi, Iskelet, SayfaBasligi, useStil } from '../lib/ui';
import { MalzemeGlif } from '../gorsel/sahneler';
import { KATEGORI_BY_ID } from '../lib/uygulama';

const API = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { padding: 16, gap: 12, alignSelf: 'center' as const, width: '100%' as const, paddingBottom: 48 },
  satir: { flex: 1, backgroundColor: R.yuzey, borderRadius: 20, padding: 16, gap: 6, borderWidth: 1, borderColor: R.tan, marginBottom: 2 },
  ad: { fontSize: 15, fontWeight: '700' as const, color: R.metin },
  alt: { fontSize: 12, color: R.soluk },
  link: { fontSize: 12, color: R.terracotta, fontWeight: '600' as const },
  input: { flex: 1, backgroundColor: R.arkaplan, borderRadius: 10, padding: 10, fontSize: 15, borderWidth: 1, borderColor: R.tan, color: R.metin },
  yatay: { flexDirection: 'row' as const, gap: 8, alignItems: 'center' as const },
});

type Filtre = 'tumu' | 'migros' | 'manuel' | 'fiyatsiz';

export default function FiyatlarEkrani() {
  const s = useStil(stiller);
  const { R, fiyatlar, manuel, manuelKaydet, manuelSil, fiyatDurum, fiyatYenile, bildir, hazir } = useUygulama();
  const [arama, setArama] = useState('');
  const [filtre, setFiltre] = useState<Filtre>('tumu');
  const [uc, setUc] = useState<'pahali' | 'ucuz'>('pahali');
  const genis = useWindowDimensions().width >= 900;

  const satirlar = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase('tr');
    return Object.entries(MALZEME_ADLARI)
      .map(([id, ad]) => {
        const kayit = kayitSec(fiyatlar[id]);
        return { id, ad, kayit, kaynak: kayit ? (kayit.kaynak ?? 'migros') : null };
      })
      .filter((x) => (q ? x.ad.toLocaleLowerCase('tr').includes(q) : true))
      .filter((x) => filtre === 'tumu' || (filtre === 'fiyatsiz' ? !x.kayit : x.kaynak === filtre))
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  }, [fiyatlar, arama, filtre]);

  // Karşılaştırma: seçilen en uygun kaydın kg fiyatı (yalnızca kg'a çevrilebilen kalemler; uydurma yok)
  const kgListe = useMemo(
    () =>
      Object.entries(MALZEME_ADLARI)
        .map(([id, ad]) => {
          const k = kayitSec(fiyatlar[id]);
          const kg = k ? kgFiyati(k) : null;
          return kg !== null && kg > 0 ? { etiket: ad, deger: kg } : null;
        })
        .filter((x): x is { etiket: string; deger: number } => !!x)
        .sort((a, b) => (uc === 'pahali' ? b.deger - a.deger : a.deger - b.deger))
        .slice(0, 8),
    [fiyatlar, uc]
  );
  const toplamMalzeme = Object.keys(MALZEME_ADLARI).length;
  const manuelSayi = Object.keys(MALZEME_ADLARI).filter((id) => { const k = kayitSec(fiyatlar[id]); return k && k.kaynak === 'manuel'; }).length;
  const migrosSayi = Object.keys(MALZEME_ADLARI).filter((id) => { const k = kayitSec(fiyatlar[id]); return k && (k.kaynak ?? 'migros') === 'migros'; }).length;

  return (
    <View style={s.kok}>
      <FlatList
        key={genis ? 'iki' : 'tek'}
        numColumns={genis ? 2 : 1}
        columnWrapperStyle={genis ? { gap: 12 } : undefined}
        data={satirlar}
        keyExtractor={(x) => x.id}
        contentContainerStyle={[s.icerik, { maxWidth: genis ? GENIS_ALAN : MAX_GENISLIK }]}
        ListHeaderComponent={
          <View style={{ gap: 10, marginBottom: 6 }}>
            <SayfaBasligi tema="fiyat" ust="Market fiyatları" baslik="Fiyatlar." aciklama="Migros paket fiyatları ve elle girilen fiyatlar. Tarif maliyetleri ve alışveriş listesi bu fiyatlarla hesaplanır." ozet={[{ etiket: 'Migros fiyatı', deger: `${migrosSayi}/${toplamMalzeme}` }, { etiket: 'manuel', deger: String(manuelSayi) }, { etiket: 'fiyatsız', deger: String(toplamMalzeme - migrosSayi - manuelSayi) }]} />
            <View style={{ backgroundColor: R.yuzey, borderRadius: 22, borderWidth: 1, borderColor: R.tan, padding: 16, gap: 8 }}>
              <Text style={s.ad}>Fiyat durumu</Text>
              <Text style={s.alt}>Son başarılı güncelleme: {tarihSaatTR(fiyatDurum.sonGuncelleme)}</Text>
              <Text style={s.alt}>Fiyatlar sunucuda önbelleklenir ve saatte bir yenilenir. Migros'ta fiyat bölgeye ve teslimat yöntemine göre değişir; Migros fiyatı herkese açık ürün sayfasında göstermiyorsa otomatik okunamaz. Bu durumda gördüğün fiyatı bölgesiyle birlikte elle girebilirsin; her yerde "Manuel giriş" olarak işaretlenir.</Text>
              <Dugme metin={fiyatDurum.yukleniyor ? 'Yenileniyor…' : 'Fiyatları yeniden oku'} ikon="refresh" tur="ikincil" devreDisi={fiyatDurum.yukleniyor} onPress={fiyatYenile} />
            </View>
            <View style={{ backgroundColor: R.yuzey, borderRadius: 22, borderWidth: 1, borderColor: R.tan, padding: 16, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Text style={[s.ad, { flex: 1, minWidth: 180 }]}>Kilogram fiyatı karşılaştırması</Text>
                <Cip etiket="En pahalı 8" aktif={uc === 'pahali'} onPress={() => setUc('pahali')} />
                <Cip etiket="En uygun 8" aktif={uc === 'ucuz'} onPress={() => setUc('ucuz')} />
              </View>
              <CubukGrafik satirlar={kgListe} bicim={(n) => `${tl(n)} / kg`} bos="Karşılaştırılacak kg fiyatı yok." />
              <Text style={s.alt}>Her malzemede birden çok ürün varsa en düşük birim fiyatlı kayıt kullanılır; ürün karşılaştırması aşağıdaki kartlarda.</Text>
            </View>
            {fiyatDurum.hata ? <HataBandi metin={fiyatDurum.hata} eylem={fiyatYenile} /> : null}
            {!fiyatDurum.hata && fiyatDurum.mesaj ? <HataBandi tur="uyari" metin={fiyatDurum.mesaj} /> : null}
            <AramaKutusu deger={arama} degistir={setArama} placeholder="Malzeme ara…" />
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {(['tumu', 'migros', 'manuel', 'fiyatsiz'] as Filtre[]).map((f) => (
                <Cip key={f} etiket={{ tumu: 'Tümü', migros: 'Migros', manuel: 'Manuel', fiyatsiz: 'Fiyatsız' }[f]} aktif={filtre === f} onPress={() => setFiltre(f)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          !hazir || fiyatDurum.yukleniyor ? (
            <View style={{ gap: 10 }}><Iskelet yukseklik={70} /><Iskelet yukseklik={70} /><Iskelet yukseklik={70} /></View>
          ) : (
            <BosDurum baslik="Sonuç yok" aciklama="Aramanızla veya filtrenizle eşleşen malzeme bulunamadı." />
          )
        }
        renderItem={({ item }) => <FiyatSatiri id={item.id} ad={item.ad} manuelKayit={manuel.find((m) => m.malzemeId === item.id)} manuelKaydet={manuelKaydet} manuelSil={manuelSil} bildir={bildir} />}
      />
    </View>
  );
}

const BIRIMLER: ManuelBirim[] = ['kg', 'g', 'l', 'ml', 'adet'];
const BIRIM_ETIKET: Record<ManuelBirim, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', adet: 'adet' };

/** Kaydın birim fiyatını okunur biçimde yazar: TL/kg, TL/L veya TL/adet (+ dönüştürülebiliyorsa TL/kg). */
function birimFiyatYazi(k: FiyatKaydi): string {
  const temel = k.paketDeger > 0 ? k.paketFiyat / k.paketDeger : null;
  if (temel === null) return 'Birim fiyat hesaplanamadı';
  if (k.paketTur === 'kütle') return `${tl(temel * 1000)} / kg`;
  const kg = kgFiyati(k);
  if (k.paketTur === 'hacim') return `${tl(temel * 1000)} / L${kg !== null && k.yogunluk ? ` (≈ ${tl(kg)} / kg)` : ''}`;
  return `${tl(temel)} / adet${kg !== null ? ` (≈ ${tl(kg)} / kg)` : ''}`;
}

function FiyatSatiri({ id, ad, manuelKayit, manuelKaydet, manuelSil, bildir }: {
  id: string; ad: string; manuelKayit?: ManuelFiyat;
  manuelKaydet: (id: string, k: Omit<ManuelFiyat, 'malzemeId' | 'girildi' | 'kgFiyat'>) => Promise<void>; manuelSil: (id: string) => Promise<void>; bildir: (m: string, t?: any) => void;
}) {
  const s = useStil(stiller);
  const { R, fiyatlar, migrosFiyatlar } = useUygulama();
  const kayit = kayitSec(fiyatlar[id]);
  const migrosVar = !!kayitSec(migrosFiyatlar[id]);
  const kaynak = kayit ? (kayit.kaynak ?? 'migros') : null;
  const kat = KATALOG_BY_ID[id];
  const varsayilanBirim: ManuelBirim = kat?.birim === 'ml' ? 'l' : kat?.birim === 'adet' ? 'adet' : 'kg';
  const n = manuelKayit ? manuelNormalize(manuelKayit) : null;
  const [fiyatMetin, setFiyatMetin] = useState(n ? sayiTR(n.fiyat, 2) : '');
  const [miktarMetin, setMiktarMetin] = useState(n ? sayiTR(n.miktar, 3) : '1');
  const [birim, setBirim] = useState<ManuelBirim>(n?.birim ?? varsayilanBirim);
  const [bolge, setBolge] = useState(manuelKayit?.bolge ?? '');
  const [url, setUrl] = useState(manuelKayit?.kaynakUrl ?? '');
  const [gecmis, setGecmis] = useState<{ t: string; fiyat: number }[] | null>(null);
  const [gecmisHata, setGecmisHata] = useState<string | null>(null);

  const gecmisAc = async () => {
    if (gecmis) { setGecmis(null); return; }
    try {
      const r = await fetch(`${API}/api/fiyat?gecmis=${encodeURIComponent(id)}`);
      if (!r.ok) throw new Error();
      const j = await r.json();
      setGecmis(Array.isArray(j.noktalar) ? j.noktalar : []);
      setGecmisHata(null);
    } catch {
      setGecmisHata('Fiyat geçmişi alınamadı.');
    }
  };

  const kaydet = async () => {
    const f = sayiOku(fiyatMetin);
    const m = sayiOku(miktarMetin);
    if (f === null || f <= 0 || f > 1_000_000) { bildir('Geçerli bir fiyat girin (ör. 85,50).', 'hata'); return; }
    if (m === null || m <= 0 || m > 100_000) { bildir('Fiyatın karşılık geldiği miktarı girin (ör. 1 kg, 500 g, 1 L).', 'hata'); return; }
    const u = url.trim();
    if (u && !/^https:\/\/(www\.)?migros\.com\.tr\/.+-p-[a-z0-9]+\/?$/i.test(u)) { bildir('Kaynak bağlantısı bir Migros ürün sayfası olmalı (…-p-kod).', 'hata'); return; }
    await manuelKaydet(id, { fiyat: Math.round(f * 100) / 100, miktar: m, birim, ...(bolge.trim() ? { bolge: bolge.trim().slice(0, 60) } : {}), ...(u ? { kaynakUrl: u } : {}) });
    bildir(`${ad}: manuel fiyat kaydedildi.`, 'basari');
  };

  return (
    <View style={s.satir}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <MalzemeGlif id={id} kategori={KATEGORI_BY_ID[id]} boyut={38} />
        <Text style={[s.ad, { flex: 1 }]}>{ad}</Text>
      </View>
      <FiyatRozeti kaynak={kaynak} durum={kayit?.durum ?? null} guncellendi={kayit?.guncellendi} />
      {kayit ? (
        <Text style={s.alt}>
          {birimFiyatYazi(kayit)}
          {kaynak === 'migros' ? ` · paket ${tl(kayit.paketFiyat)}${kayit.kampanyaFiyat ? ` · kampanya ${tl(kayit.kampanyaFiyat)}` : ''}` : ''}
        </Text>
      ) : null}
      {kayit ? <Text style={s.alt} numberOfLines={2}>{kayit.urunAdi} · {tarihSaatTR(kayit.guncellendi)}</Text> : null}
      {(fiyatlar[id]?.length ?? 0) > 1 ? (
        <View style={{ gap: 4, backgroundColor: R.yuzey2, borderRadius: 14, padding: 10 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.2, color: R.soluk, fontFamily: YAZI.govde }}>ÜRÜN KARŞILAŞTIRMASI · BİRİM FİYATA GÖRE</Text>
          {[...fiyatlar[id]].filter((x) => x.paketFiyat > 0 && x.paketDeger > 0).sort((a, b) => a.paketFiyat / a.paketDeger - b.paketFiyat / b.paketDeger).map((x) => (
            <View key={x.url + x.urunAdi} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[s.alt, { flex: 1, fontWeight: x === kayit ? '800' : '500', color: x === kayit ? R.basari : R.soluk }]} numberOfLines={2}>{x === kayit ? 'En uygun · ' : ''}{x.urunAdi}</Text>
              <Text style={[s.alt, { fontWeight: '800', color: R.metin }]}>{birimFiyatYazi(x)}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {kayit?.hata ? <Text style={[s.alt, { color: R.uyariMetin }]}>Son okuma başarısız ({kayit.hata}); son doğrulanan fiyat tarihiyle gösteriliyor.</Text> : null}
      {kayit?.url ? (
        <Pressable onPress={() => Linking.openURL(kayit.url).catch(() => {})} accessibilityRole="link"><Text style={s.link}>{kaynak === 'migros' ? 'Migros ürün sayfası ↗' : 'Fiyatın görüldüğü sayfa ↗'}</Text></Pressable>
      ) : null}

      {migrosVar ? (
        <Text style={s.alt}>Migros fiyatı olduğu için manuel fiyat kullanılmaz.</Text>
      ) : (
        <View style={{ gap: 6 }}>
          <View style={s.yatay}>
            <TextInput style={s.input} value={fiyatMetin} onChangeText={setFiyatMetin} placeholder="Fiyat (TL)" placeholderTextColor={R.soluk} keyboardType="decimal-pad" accessibilityLabel={`${ad} manuel fiyat, TL`} />
            <Text style={s.alt}>TL /</Text>
            <TextInput style={[s.input, { flex: 0.6 }]} value={miktarMetin} onChangeText={setMiktarMetin} placeholder="Miktar" placeholderTextColor={R.soluk} keyboardType="decimal-pad" accessibilityLabel={`${ad} fiyatın karşılık geldiği miktar`} />
          </View>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            {BIRIMLER.map((b) => <Cip key={b} etiket={BIRIM_ETIKET[b]} aktif={birim === b} onPress={() => setBirim(b)} />)}
          </View>
          <View style={s.yatay}>
            <TextInput style={s.input} value={bolge} onChangeText={setBolge} placeholder="Bölge / mağaza (isteğe bağlı)" placeholderTextColor={R.soluk} accessibilityLabel={`${ad} fiyatın geçerli olduğu bölge`} />
          </View>
          <View style={s.yatay}>
            <TextInput style={s.input} value={url} onChangeText={setUrl} placeholder="Migros ürün bağlantısı (isteğe bağlı)" placeholderTextColor={R.soluk} autoCapitalize="none" autoCorrect={false} accessibilityLabel={`${ad} fiyatın görüldüğü Migros sayfası`} />
          </View>
          <View style={s.yatay}>
            <Dugme metin="Kaydet" onPress={kaydet} />
            {manuelKayit ? <Dugme metin="Sil" tur="tehlike" onPress={() => onayIste(`${ad} için girdiğiniz manuel fiyat silinsin mi?`, async () => { await manuelSil(id); setFiyatMetin(''); bildir('Manuel fiyat silindi.'); })} /> : null}
          </View>
          <Text style={s.alt}>Migros fiyatı alınamayan malzemeler için elle girilir; kg, g, L, ml veya adet üzerinden normalize edilir ve her yerde "Manuel giriş" olarak, tarihi ve bölgesiyle gösterilir.</Text>
        </View>
      )}

      {migrosVar ? (
        <View style={{ gap: 6 }}>
          <Pressable onPress={gecmisAc} accessibilityRole="button"><Text style={s.link}>{gecmis ? 'Fiyat geçmişini gizle' : 'Fiyat geçmişini göster'}</Text></Pressable>
          {gecmisHata ? <Text style={[s.alt, { color: R.hataMetin }]}>{gecmisHata}</Text> : null}
          {gecmis ? (
            <CubukGrafik
              bos="Henüz kayıtlı fiyat geçmişi yok."
              satirlar={gecmis.slice(-8).map((n) => ({ etiket: tarihSaatTR(n.t), deger: n.fiyat }))}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
