import { useMemo, useState } from 'react';
import { Image } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import { MalzemeGlif } from '../../gorsel/sahneler';
import { KategoriTabagi } from '../../gorsel/parcalar';
import { V2_TARIF_FOTOGRAFLARI } from '../../gorsel/kayit-v2';
import { View, Text, Pressable, Modal, FlatList, Linking } from 'react-native';
import { Ionicons } from '../../lib/ikon';
import { GENIS_ALAN, MAX_GENISLIK, YARICAP, YAZI, type Renkler } from '../../lib/tema';
import { Sahne } from '../../lib/gezinme';
import { KATEGORI_BY_ID, TARIFLER, useUygulama } from '../../lib/uygulama';
import { alisverisListesiOlustur, csvOlustur, yazdirHtml, type AlisverisKalemi } from '../../lib/alisveris';
import { stokDegistir, type Hareket, type StokKaydi } from '../../lib/stokIslem';
import { gramYaz, tarihSaatTR, tl } from '../../lib/bicim';
import { dosyaKaydet, yazdir } from '../../lib/disaAktar';
import { onayIste } from '../../lib/onay';
import { AramaKutusu, BosDurum, Dugme, FiyatRozeti, HataBandi, OzetKutu, SayfaBasligi, useStil } from '../../lib/ui';

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { paddingHorizontal: 16, gap: 14, alignSelf: 'center' as const, width: '100%' as const },
  kart: { backgroundColor: R.yuzey, borderRadius: YARICAP.l, padding: 18, gap: 6, borderWidth: 1.5, borderColor: R.tan },
  ad: { fontSize: 17, fontWeight: '700' as const, color: R.murekkep, fontFamily: YAZI.baslik },
  alt: { fontSize: 13, color: R.soluk, lineHeight: 19, fontFamily: YAZI.govde },
  link: { fontSize: 13, color: R.terracotta, fontWeight: '700' as const, fontFamily: YAZI.govde },
  satir: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, gap: 8 },
  baslik: { fontSize: 24, fontWeight: '700' as const, color: R.murekkep, fontFamily: YAZI.baslik, letterSpacing: -0.4, marginTop: 12 },
  adim: { width: 32, height: 32, borderRadius: 16, backgroundColor: R.oliveSoluk, alignItems: 'center' as const, justifyContent: 'center' as const },
});

function Kalem({ k, alindi, degistir }: { k: AlisverisKalemi; alindi: boolean; degistir: () => void }) {
  const s = useStil(stiller);
  const { R } = useUygulama();
  return (
    <View style={[s.kart, { opacity: alindi ? 0.55 : 1, borderColor: alindi ? R.basari : R.tan }]}>
      <View style={s.satir}>
        <Pressable onPress={degistir} accessibilityRole="checkbox" accessibilityState={{ checked: alindi }} accessibilityLabel={`${k.ad} sepete alındı`} hitSlop={6} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: alindi ? R.basari : R.tan, backgroundColor: alindi ? R.basari : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {alindi ? <Ionicons name="checkmark" size={18} color="#FFFFFF" /> : null}
        </Pressable>
        <MalzemeGlif id={k.malzemeId} kategori={KATEGORI_BY_ID[k.malzemeId]} boyut={34} />
        <Text style={[s.ad, { flex: 1, textDecorationLine: alindi ? 'line-through' : 'none' }]}>{k.ad}</Text>
        <Text style={{ fontSize: 14, fontWeight: '800', color: k.tutar === null ? R.uyariMetin : R.olive }}>{k.tutar === null ? 'Fiyat bilgisi alınamadı' : tl(k.tutar)}</Text>
      </View>
      <Text style={s.alt}>Gerekli {gramYaz(k.gerekliGram)} · stokta {gramYaz(k.stoktanGram)} · alınacak {gramYaz(k.eksikGram)}</Text>
      {k.paketler.map((p) => (
        <View key={p.url + p.urunAdi} style={{ gap: 2 }}>
          <Text style={s.alt}>{p.adet} × {p.urunAdi} ({tl(p.paketFiyat)})</Text>
          {p.url ? <Pressable onPress={() => Linking.openURL(p.url).catch(() => {})} accessibilityRole="link"><Text style={s.link}>Migros ürün sayfası ↗</Text></Pressable> : null}
        </View>
      ))}
      <FiyatRozeti kaynak={k.kaynak} durum={k.durum} guncellendi={k.guncellendi} />
      {k.tutar === null ? <Text style={s.alt}>Fiyatlar ekranından manuel fiyat girebilirsiniz; bu kalem toplama dahil edilmedi.</Text> : null}
      {k.varsayim ? <Text style={[s.alt, { fontStyle: 'italic' }]}>{k.varsayim}</Text> : null}
    </View>
  );
}

export default function AlisverisEkrani() {
  const s = useStil(stiller);
  const { R, koyu, stok, fiyatlar, secimler, secimlerKaydet, stokKaydet, bildir, fiyatDurum, fiyatYenile } = useUygulama();
  const [secici, setSecici] = useState(false);
  const [arama, setArama] = useState('');
  const [alinanlar, setAlinanlar] = useState<string[]>([]);
  const genis = useWindowDimensions().width >= 900;

  const liste = useMemo(() => alisverisListesiOlustur(secimler, TARIFLER, stok, fiyatlar), [secimler, stok, fiyatlar]);

  const porsiyonDegistir = (id: string, d: number) =>
    secimlerKaydet(secimler.map((x) => (x.tarifId === id ? { ...x, porsiyon: Math.min(500, Math.max(1, x.porsiyon + d)) } : x)));
  const cikar = (id: string) => secimlerKaydet(secimler.filter((x) => x.tarifId !== id));

  const csvIndir = async () => {
    if (!liste.kalemler.length) return bildir('Dışa aktarılacak kalem yok.', 'uyari');
    const r = await dosyaKaydet('alisveris-listesi.csv', csvOlustur(liste));
    if (r !== 'iptal') bildir(r === 'indirildi' ? 'CSV dosyası indirildi.' : 'CSV paylaşıldı.', 'basari');
  };
  const pdfAl = () => {
    if (!liste.kalemler.length) return bildir('Yazdırılacak kalem yok.', 'uyari');
    const ok = yazdir(yazdirHtml(liste, tarihSaatTR(new Date().toISOString())));
    if (!ok) bildir('PDF/yazdırma yalnızca web sürümünde desteklenir (tarayıcı izin vermediyse açılır pencere engelini kaldırın). Mobilde CSV paylaşabilirsiniz.', 'uyari');
  };

  const satinAldim = () => {
    const alinabilir = liste.kalemler.filter((k) => k.tutar !== null && k.alinanGram !== null);
    const atlanan = liste.kalemler.filter((k) => !(k.tutar !== null && k.alinanGram !== null));
    if (!alinabilir.length) return bildir('Stoğa eklenebilecek, fiyatı ve paket miktarı bilinen kalem yok.', 'uyari');
    onayIste(
      `${alinabilir.length} kalem satın alındı olarak stoğa eklensin mi?${atlanan.length ? `\n\nEklenmeyecek (fiyat/paket bilgisi eksik): ${atlanan.map((k) => k.ad).join(', ')}` : ''}`,
      async () => {
        let guncel: StokKaydi[] = stok;
        const hareketler: Hareket[] = [];
        for (const k of alinabilir) {
          const kg = (k.alinanGram as number) / 1000;
          if (!guncel.some((x) => x.malzemeId === k.malzemeId)) {
            guncel = [...guncel, { malzemeId: k.malzemeId, malzeme: k.ad, miktar_kg: 0, son_kullanma: '', kategori: KATEGORI_BY_ID[k.malzemeId] ?? 'Diğer', alerjenler: [] }];
          }
          const r = stokDegistir(guncel, k.malzemeId, kg, 'satin_alma', 'Alışveriş listesinden');
          guncel = r.stok;
          if (r.hareket) hareketler.push(r.hareket);
        }
        await stokKaydet(guncel, hareketler);
        bildir(`${alinabilir.length} kalem stoğa eklendi.`, 'basari');
      }
    );
  };

  const secilebilir = TARIFLER.filter((t) => !secimler.some((x) => x.tarifId === t.id)).filter((t) => t.ad.toLocaleLowerCase('tr').includes(arama.trim().toLocaleLowerCase('tr')));

  return (
    <View style={s.kok}>
      <Sahne contentContainerStyle={[s.icerik, { maxWidth: genis ? GENIS_ALAN : MAX_GENISLIK }]}>
        <SayfaBasligi tema="alisveris" ust="Alışveriş" baslik="Alışveriş listesi." aciklama="Tarif ekle; aynı malzemeler birleştirilir, stoktakiler düşülür ve en ucuz Migros paket kombinasyonu seçilir." ozet={[{ etiket: 'seçili tarif', deger: String(secimler.length) }, { etiket: 'alınacak kalem', deger: String(liste.kalemler.length) }, { etiket: 'tahmini tutar', deger: secimler.length && !(liste.toplam === 0 && liste.fiyatsizSayisi > 0) ? tl(liste.toplam) + (liste.fiyatsizSayisi ? '+' : '') : '—' }]} />
        <View style={s.satir}>
          <Text style={[s.baslik, { marginTop: 0 }]}>Seçili tarifler ({secimler.length})</Text>
          <Dugme metin="Tarif ekle" ikon="add" onPress={() => setSecici(true)} />
        </View>

        {secimler.length === 0 ? (
          <BosDurum baslik="Alışveriş listesi boş" aciklama="Tarif ekleyin; aynı malzemeler birleştirilir, stoktakiler düşülür ve en ucuz paket kombinasyonu seçilir." />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {secimler.map((x) => {
              const t = TARIFLER.find((y) => y.id === x.tarifId);
              if (!t) return null;
              const foto = V2_TARIF_FOTOGRAFLARI[t.id];
              return (
                <View key={x.tarifId} style={[s.kart, { flexDirection: 'row', alignItems: 'center', gap: 12, flexGrow: 1, flexBasis: genis ? '47%' : '100%' }]}>
                  <View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: R.yuzey2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {foto ? <Image source={foto} resizeMode="contain" accessibilityIgnoresInvertColors style={{ width: 60, height: 60 }} /> : <KategoriTabagi kategori={t.kategori} boyut={52} koyu={koyu} />}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.ad, { fontFamily: YAZI.gosteri, fontWeight: '400', fontSize: 19 }]} numberOfLines={2}>{t.ad}</Text>
                    <Text style={s.alt}>{t.kategori} · {t.hazirlamaSuresi} dk</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <Pressable style={s.adim} onPress={() => porsiyonDegistir(x.tarifId, -1)} accessibilityRole="button" accessibilityLabel="Porsiyonu azalt"><Ionicons name="remove" size={18} color={R.olive} /></Pressable>
                      <Text style={{ fontWeight: '800', color: R.olive, minWidth: 52, textAlign: 'center', fontFamily: YAZI.govde }}>{x.porsiyon} kişi</Text>
                      <Pressable style={s.adim} onPress={() => porsiyonDegistir(x.tarifId, 1)} accessibilityRole="button" accessibilityLabel="Porsiyonu artır"><Ionicons name="add" size={18} color={R.olive} /></Pressable>
                    </View>
                  </View>
                  <Pressable onPress={() => cikar(x.tarifId)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`${t.ad} listeden çıkar`}><Ionicons name="close-circle" size={24} color={R.soluk} /></Pressable>
                </View>
              );
            })}
          </View>
        )}

        {secimler.length > 0 ? (
          <>
            {fiyatDurum.hata ? <HataBandi metin={fiyatDurum.hata} eylem={fiyatYenile} /> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <OzetKutu etiket="TOPLAM (FİYATI BİLİNENLER)" deger={tl(liste.toplam)} alt={liste.fiyatsizSayisi ? `${liste.fiyatsizSayisi} kalemin fiyatı yok, dahil değil` : 'Tüm kalemlerin fiyatı var'} />
              <OzetKutu etiket="ALINACAK KALEM" deger={String(liste.kalemler.length)} alt={`${liste.stoktaYeterliSayisi} malzeme stokta yeterli`} />
            </View>

            {liste.kalemler.length === 0 ? (
              <BosDurum tabak="anaYemek" baslik="Alınacak bir şey yok" aciklama="Seçili tariflerin tüm malzemeleri stokta yeterli." />
            ) : (
              <>
                <View style={s.satir}>
                  <Text style={s.baslik}>Alınacaklar</Text>
                  <Text style={[s.alt, { marginTop: 12, fontWeight: '800' }]} accessibilityLiveRegion="polite">{liste.kalemler.filter((k) => alinanlar.includes(k.malzemeId)).length} / {liste.kalemler.length} sepette</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                  {liste.kalemler.map((k) => (
                    <View key={k.malzemeId} style={{ flexGrow: 1, flexBasis: genis ? '47%' : '100%' }}>
                      <Kalem k={k} alindi={alinanlar.includes(k.malzemeId)} degistir={() => setAlinanlar((l) => (l.includes(k.malzemeId) ? l.filter((x) => x !== k.malzemeId) : [...l, k.malzemeId]))} />
                    </View>
                  ))}
                </View>
                <View style={{ gap: 8, marginTop: 4 }}>
                  <Dugme metin="Satın aldım, stoğa ekle" ikon="checkmark-circle-outline" onPress={satinAldim} />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={{ flex: 1 }}><Dugme metin="CSV" ikon="document-text-outline" tur="ikincil" onPress={csvIndir} /></View>
                    <View style={{ flex: 1 }}><Dugme metin="PDF / Yazdır" ikon="print-outline" tur="ikincil" onPress={pdfAl} /></View>
                  </View>
                </View>
              </>
            )}
          </>
        ) : null}
      </Sahne>

      <Modal visible={secici} animationType="slide" onRequestClose={() => setSecici(false)}>
        <View style={s.kok}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: R.yuzey, borderBottomWidth: 1, borderBottomColor: R.tan }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: R.olive }}>Tarif seç</Text>
            <Pressable onPress={() => setSecici(false)} hitSlop={8} accessibilityLabel="Kapat"><Ionicons name="close-circle-outline" size={26} color={R.soluk} /></Pressable>
          </View>
          <View style={{ padding: 16, paddingBottom: 6 }}><AramaKutusu deger={arama} degistir={setArama} placeholder="Tarif ara…" /></View>
          <FlatList
            data={secilebilir}
            keyExtractor={(t) => t.id}
            contentContainerStyle={{ padding: 16, gap: 8 }}
            ListEmptyComponent={<BosDurum baslik="Eklenecek tarif kalmadı" />}
            renderItem={({ item }) => (
              <Pressable
                style={s.kart}
                accessibilityRole="button"
                onPress={async () => {
                  await secimlerKaydet([...secimler, { tarifId: item.id, porsiyon: item.porsiyonSayisi }]);
                  setSecici(false);
                  setArama('');
                  bildir(`${item.ad} listeye eklendi.`, 'basari');
                }}
              >
                <Text style={s.ad}>{item.ad}</Text>
                <Text style={s.alt}>{item.kategori} · {item.porsiyonSayisi} porsiyon</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}
