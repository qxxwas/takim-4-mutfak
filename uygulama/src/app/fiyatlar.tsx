// Malzeme fiyatları: Migros durumu, son güncelleme, fiyat geçmişi ve manuel fiyat girişi (yedek).
import { onayIste } from '../lib/onay';
import { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, TextInput, Linking } from 'react-native';
import { MAX_GENISLIK, GOLGE, type Renkler } from '../lib/tema';
import { MALZEME_ADLARI, useUygulama } from '../lib/uygulama';
import { kayitSec, manuelNormalize, type FiyatKaydi, type ManuelBirim, type ManuelFiyat } from '../lib/fiyatMotoru';
import { KATALOG_BY_ID } from '../lib/tarifVeri';
import { kgFiyati } from '../lib/fiyatYardim';
import { sayiOku, sayiTR, tarihSaatTR, tl } from '../lib/bicim';
import { AramaKutusu, BosDurum, Cip, CubukGrafik, Dugme, FiyatRozeti, HataBandi, Iskelet, useStil } from '../lib/ui';

const API = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { padding: 16, gap: 10, maxWidth: MAX_GENISLIK, alignSelf: 'center' as const, width: '100%' as const, paddingBottom: 48 },
  satir: { backgroundColor: R.yuzey, borderRadius: 14, padding: 14, gap: 5, ...GOLGE.kucuk },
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

  const migrosSayi = Object.keys(MALZEME_ADLARI).filter((id) => { const k = kayitSec(fiyatlar[id]); return k && (k.kaynak ?? 'migros') === 'migros'; }).length;

  return (
    <View style={s.kok}>
      <FlatList
        data={satirlar}
        keyExtractor={(x) => x.id}
        contentContainerStyle={s.icerik}
        ListHeaderComponent={
          <View style={{ gap: 10, marginBottom: 6 }}>
            <View style={s.satir}>
              <Text style={s.ad}>Fiyat durumu</Text>
              <Text style={s.alt}>Migros fiyatı olan malzeme: {migrosSayi} / {Object.keys(MALZEME_ADLARI).length}</Text>
              <Text style={s.alt}>Son başarılı güncelleme: {tarihSaatTR(fiyatDurum.sonGuncelleme)}</Text>
              <Text style={s.alt}>Fiyatlar sunucuda önbelleklenir ve saatte bir yenilenir. Migros'ta fiyat bölgeye ve teslimat yöntemine göre değişir; Migros fiyatı herkese açık ürün sayfasında göstermiyorsa otomatik okunamaz. Bu durumda gördüğün fiyatı bölgesiyle birlikte elle girebilirsin; her yerde "Manuel giriş" olarak işaretlenir.</Text>
              <Dugme metin={fiyatDurum.yukleniyor ? 'Yenileniyor…' : 'Fiyatları yeniden oku'} ikon="refresh" tur="ikincil" devreDisi={fiyatDurum.yukleniyor} onPress={fiyatYenile} />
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
      <Text style={s.ad}>{ad}</Text>
      <FiyatRozeti kaynak={kaynak} durum={kayit?.durum ?? null} guncellendi={kayit?.guncellendi} />
      {kayit ? (
        <Text style={s.alt}>
          {birimFiyatYazi(kayit)}
          {kaynak === 'migros' ? ` · paket ${tl(kayit.paketFiyat)}${kayit.kampanyaFiyat ? ` · kampanya ${tl(kayit.kampanyaFiyat)}` : ''}` : ''}
        </Text>
      ) : null}
      {kayit ? <Text style={s.alt} numberOfLines={2}>{kayit.urunAdi} · {tarihSaatTR(kayit.guncellendi)}</Text> : null}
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
