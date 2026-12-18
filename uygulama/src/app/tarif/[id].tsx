import { useMemo, useRef, useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Animated, Linking, TextInput } from 'react-native';
import { useLocalSearchParams, Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import benzerlerJson from '../../data/benzerler.json';
import { GOLGE, MAX_GENISLIK, KATEGORI_RENK, ND, YARICAP, YAZI } from '../../lib/tema';
import { KategoriTabagi } from '../../gorsel/parcalar';
import { TarifGorseli } from '../../gorsel/sahneler';
import { olcuYaz, tarifBul, TARIF_LISTESI } from '../../lib/tarifVeri';
import { detayliTarif, useTarifDetay } from '../../lib/tarifDetay';
import { KelimeKelime } from '../../lib/hareket';
import { useBasmaAnim, useReduceMotion } from '../../lib/animasyon';
import { TARIFLER, useUygulama } from '../../lib/uygulama';
import { tarifMaliyetiHesapla, kayitSec, type KalemMaliyet } from '../../lib/fiyatMotoru';
import { gramYaz, sayiOku, sayiTR, tarihSaatTR, tl, yuzde } from '../../lib/bicim';
import { onayIste } from '../../lib/onay';
import { Bolum, Dugme, FiyatRozeti, HataBandi, Iskelet, useStil } from '../../lib/ui';
import type { Renkler } from '../../lib/tema';

export function generateStaticParams() {
  return TARIF_LISTESI.map((t) => ({ id: t.id }));
}

const stiller = (R: Renkler) => ({
  konteyner: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { paddingBottom: 48 },
  sarici: { padding: 16, gap: 12, maxWidth: MAX_GENISLIK, alignSelf: 'center' as const, width: '100%' as const },
  hero: { maxWidth: MAX_GENISLIK, width: '100%' as const, alignSelf: 'center' as const, paddingHorizontal: 16, paddingTop: 8 },
  kart: { backgroundColor: R.yuzey, borderRadius: YARICAP.l, padding: 18, gap: 12, borderWidth: 1, borderColor: R.tan },
  satir: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
  rozet: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  baslik: { fontSize: 34, lineHeight: 40, fontWeight: '700' as const, color: R.murekkep, letterSpacing: -1, fontFamily: YAZI.baslik },
  aciklama: { fontSize: 15, color: R.soluk, lineHeight: 22, fontFamily: YAZI.govde },
  kucuk: { fontSize: 12, color: R.soluk, fontFamily: YAZI.govde },
  maliyetKart: { flexDirection: 'row' as const, backgroundColor: R.olive, borderRadius: YARICAP.l, padding: 20, ...GOLGE.orta },
  mEtiket: { fontSize: 10, fontWeight: '700' as const, color: R.oliveSoluk, letterSpacing: 0.3, marginBottom: 4, textAlign: 'center' as const },
  mDeger: { fontSize: 28, fontWeight: '700' as const, color: R.ters, textAlign: 'center' as const, fontFamily: YAZI.baslik },
  mAlt: { fontSize: 11, color: R.oliveSoluk, marginTop: 2, textAlign: 'center' as const },
  ayrac: { width: 1, backgroundColor: 'rgba(128,128,128,0.35)', marginHorizontal: 12 },
  porsiyonKutu: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 18 },
  porsiyonBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: R.oliveSoluk, alignItems: 'center' as const, justifyContent: 'center' as const },
  porsiyonSayi: { fontSize: 24, fontWeight: '700' as const, color: R.murekkep, minWidth: 90, textAlign: 'center' as const, fontFamily: YAZI.baslik },
  malzemeSatir: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: R.tan, gap: 3 },
  malzemeAd: { fontSize: 15, fontWeight: '600' as const, color: R.metin, fontFamily: YAZI.govde },
  malzemeAlt: { fontSize: 12, color: R.soluk, fontFamily: YAZI.govde },
  kalemFiyat: { fontSize: 14, fontWeight: '700' as const, color: R.olive },
  link: { fontSize: 12, color: R.terracotta, fontWeight: '600' as const },
  alerjenKart: { flexDirection: 'row' as const, backgroundColor: R.uyariBg, borderRadius: YARICAP.m, padding: 16, gap: 10 },
  alerjenPil: { backgroundColor: R.uyariMetin, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  input: { backgroundColor: R.arkaplan, borderRadius: 10, padding: 10, fontSize: 15, borderWidth: 1, borderColor: R.tan, color: R.metin, minWidth: 110, textAlign: 'right' as const },
  ozetSatir: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, paddingVertical: 4 },
  ozetEtiket: { fontSize: 13, color: R.soluk, flex: 1 },
  ozetDeger: { fontSize: 13, fontWeight: '700' as const, color: R.metin },
  benzerSatir: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: R.tan, gap: 10 },
  bosKutu: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, padding: 24, gap: 12 },
});

function linkAc(url: string) {
  Linking.openURL(url).catch(() => {});
}

export default function TarifDetayEkrani() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStil(stiller);
  const router = useRouter();
  const {
    R, koyu, stok, fiyatlar, fiyatDurum, favoriler, favoriDegistir, satisFiyatlari, satisKaydet,
    secimler, secimlerKaydet, tarifPisirOnayla, bildir, hazir,
  } = useUygulama();
  const skip = useReduceMotion();
  const opa = useRef(new Animated.Value(skip ? 1 : 0)).current;
  useEffect(() => {
    if (!skip) Animated.timing(opa, { toValue: 1, duration: 260, useNativeDriver: ND }).start();
  }, [skip, opa]);

  const ozet = useMemo(() => (typeof id === 'string' ? tarifBul(id) : undefined), [id]);
  // Uzun metinler (adımlar, püf noktaları…) ihtiyaç anında yüklenir; özet alanlar hemen gösterilir.
  const detayDurum = useTarifDetay(ozet?.id);
  const tarif = useMemo(() => (ozet ? detayliTarif(ozet, detayDurum.detay) : undefined), [ozet, detayDurum.detay]);
  const [porsiyon, setPorsiyon] = useState<number | null>(null);
  const hedef = porsiyon ?? tarif?.porsiyonSayisi ?? 1;
  const [satisMetin, setSatisMetin] = useState<string | null>(null);
  const satis = tarif ? satisFiyatlari[tarif.id] : undefined;

  const m = useMemo(
    () => (tarif ? tarifMaliyetiHesapla(tarif, hedef, fiyatlar, stok, { satisFiyatiPorsiyon: satis }) : null),
    [tarif, hedef, fiyatlar, stok, satis]
  );
  const benzerler = useMemo(() => {
    if (!tarif) return [];
    const ids: string[] = (benzerlerJson as Record<string, string[]>)[tarif.id] ?? [];
    return ids.map((b) => tarifBul(b)).filter((t): t is (typeof TARIFLER)[number] => !!t);
  }, [tarif]);

  if (!tarif || !m) {
    return (
      <View style={s.bosKutu}>
        <KategoriTabagi kategori="" boyut={96} />
        <Text style={{ fontSize: 24, fontWeight: '700', color: R.murekkep, fontFamily: YAZI.baslik }}>Tarif bulunamadı</Text>
        <Link href="/tarifler" style={{ fontSize: 15, color: R.terracotta, fontWeight: '600' }}>← Tarif listesine dön</Link>
      </View>
    );
  }

  const renk = KATEGORI_RENK[tarif.kategori] ?? '#A0785A';
  const favori = favoriler.includes(tarif.id);
  const listede = secimler.some((x) => x.tarifId === tarif.id);
  const fiyatsizlar = m.eksikFiyatMalzemeler;

  const pisir = () =>
    onayIste(`"${tarif.ad}" (${hedef} porsiyon) pişirildi olarak işaretlensin ve gereken malzemeler stoktan düşülsün mü?`, async () => {
      const r = await tarifPisirOnayla(tarif.id, hedef);
      if (!r) return;
      if (r.yetmeyen.length) bildir(`Stoktan düşüldü. Yetmeyen: ${r.yetmeyen.map((x) => x.ad).join(', ')}`, 'uyari');
      else bildir('Malzemeler stoktan düşüldü.', 'basari');
    });

  const listeyeEkle = async () => {
    if (listede) {
      await secimlerKaydet(secimler.filter((x) => x.tarifId !== tarif.id));
      bildir('Tarif alışveriş listesinden çıkarıldı.');
    } else {
      await secimlerKaydet([...secimler, { tarifId: tarif.id, porsiyon: hedef }]);
      bildir('Alışveriş listesine eklendi.', 'basari');
    }
  };

  const satisKaydetTikla = async () => {
    const n = satisMetin === null ? null : sayiOku(satisMetin);
    if (satisMetin !== null && satisMetin.trim() !== '' && (n === null || n <= 0)) {
      bildir('Geçerli bir satış fiyatı girin (ör. 120,00).', 'hata');
      return;
    }
    await satisKaydet(tarif.id, n);
    setSatisMetin(null);
    bildir(n ? 'Satış fiyatı kaydedildi.' : 'Satış fiyatı kaldırıldı.', 'basari');
  };

  return (
    <ScrollView style={s.konteyner} contentContainerStyle={s.icerik}>
      <View style={s.hero}>
        <View style={{ borderRadius: YARICAP.xl, overflow: 'hidden' }}>
          <TarifGorseli tarifId={tarif.id} kategori={tarif.kategori} yukseklik={260} koyu={koyu} buhar />
        </View>
      </View>

      <Animated.View style={[s.sarici, { opacity: opa }]}>
        <View style={s.kart}>
          <View style={s.satir}>
            <View style={[s.rozet, { backgroundColor: renk + '22' }]}><Text style={{ fontSize: 12, fontWeight: '700', color: renk }}>{tarif.kategori}</Text></View>
            <Text style={s.kucuk}>{tarif.mutfak} · {tarif.zorluk} · {tarif.porsiyonSayisi} porsiyonluk tarif</Text>
          </View>
          <View style={s.satir}>
            <View style={{ flex: 1 }}><KelimeKelime metin={tarif.ad} hemen stil={s.baslik} /></View>
            <Pressable onPress={() => favoriDegistir(tarif.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={favori ? 'Favorilerden çıkar' : 'Favorilere ekle'}>
              <Ionicons name={favori ? 'heart' : 'heart-outline'} size={26} color={favori ? R.terracotta : R.soluk} />
            </Pressable>
          </View>
          {tarif.aciklama ? <Text style={s.aciklama}>{tarif.aciklama}</Text> : detayDurum.yukleniyor ? <Iskelet yukseklik={18} genislik="70%" /> : null}
          <Text style={s.kucuk}>Hazırlık {tarif.hazirlikSuresi} dk · Pişirme {tarif.pisirmeSuresi} dk · Toplam {tarif.hazirlamaSuresi} dk</Text>
          {tarif.kaynak ? <Text style={s.kucuk}>Kaynak: {tarif.kaynak}</Text> : null}
        </View>

        {/* Hazırlanış: tarifin kayıtlı adımları (eski kayıtlarda metinden cümlelere bölünür) */}
        <Bolum baslik="Hazırlanış">
          {detayDurum.hata ? <HataBandi metin={detayDurum.hata} eylemMetin="Tekrar dene" eylem={detayDurum.yeniden} /> : null}
          {!tarif.adimlar?.length && detayDurum.yukleniyor ? [0, 1, 2].map((i) => <Iskelet key={i} yukseklik={20} />) : null}
          {(tarif.adimlar ?? []).map((a, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 14 }}>
              <Text style={{ fontFamily: YAZI.baslik, fontSize: 22, color: R.terracotta, width: 28 }}>{i + 1}</Text>
              <Text style={{ flex: 1, fontSize: 15, lineHeight: 22, color: R.metin, fontFamily: YAZI.govde }}>{a}</Text>
            </View>
          ))}
        </Bolum>

        {tarif.pufNoktalari?.length || tarif.alternatifler?.length ? (
          <Bolum baslik="Püf Noktaları ve Alternatifler">
            {(tarif.pufNoktalari ?? []).map((p, i) => (
              <View key={`p${i}`} style={{ flexDirection: 'row', gap: 10 }}>
                <Ionicons name="bulb-outline" size={18} color={R.safran} style={{ marginTop: 2 }} />
                <Text style={{ flex: 1, fontSize: 14, lineHeight: 21, color: R.metin, fontFamily: YAZI.govde }}>{p}</Text>
              </View>
            ))}
            {(tarif.alternatifler ?? []).map((a, i) => (
              <View key={`a${i}`} style={{ flexDirection: 'row', gap: 10 }}>
                <Ionicons name="swap-horizontal-outline" size={18} color={R.adacayi} style={{ marginTop: 2 }} />
                <Text style={{ flex: 1, fontSize: 14, lineHeight: 21, color: R.metin, fontFamily: YAZI.govde }}>{a}</Text>
              </View>
            ))}
          </Bolum>
        ) : null}

        {tarif.saklama ? (
          <Bolum baslik="Saklama">
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Ionicons name="snow-outline" size={18} color={R.deniz} style={{ marginTop: 2 }} />
              <Text style={{ flex: 1, fontSize: 14, lineHeight: 21, color: R.metin, fontFamily: YAZI.govde }}>{tarif.saklama}</Text>
            </View>
          </Bolum>
        ) : null}

        {/* Porsiyon */}
        <View style={s.kart}>
          <Text style={[s.kucuk, { textAlign: 'center', fontWeight: '700' }]}>PORSİYON SAYISI</Text>
          <View style={s.porsiyonKutu}>
            <Pressable style={s.porsiyonBtn} onPress={() => setPorsiyon(Math.max(1, hedef - 1))} accessibilityRole="button" accessibilityLabel="Porsiyonu azalt">
              <Ionicons name="remove" size={20} color={R.olive} />
            </Pressable>
            <Text style={s.porsiyonSayi}>{hedef} kişilik</Text>
            <Pressable style={s.porsiyonBtn} onPress={() => setPorsiyon(Math.min(500, hedef + 1))} accessibilityRole="button" accessibilityLabel="Porsiyonu artır">
              <Ionicons name="add" size={20} color={R.olive} />
            </Pressable>
          </View>
          {hedef !== tarif.porsiyonSayisi ? (
            <Pressable onPress={() => setPorsiyon(null)}><Text style={[s.link, { textAlign: 'center' }]}>Varsayılana dön ({tarif.porsiyonSayisi})</Text></Pressable>
          ) : null}
        </View>

        {/* Maliyet */}
        {!hazir || fiyatDurum.yukleniyor ? (
          <View style={s.kart}><Iskelet yukseklik={20} genislik="50%" /><Iskelet yukseklik={34} /></View>
        ) : m.toplamMaliyet !== null && m.porsiyonBasi !== null ? (
          <View style={s.maliyetKart}>
            <View style={{ flex: 1 }}>
              <Text style={s.mEtiket}>PORSİYON BAŞI{'\n'}MALİYET</Text>
              <Text style={s.mDeger}>{tl(m.porsiyonBasi)}</Text>
              <Text style={s.mAlt}>1 porsiyon</Text>
            </View>
            <View style={s.ayrac} />
            <View style={{ flex: 1 }}>
              <Text style={s.mEtiket}>TOPLAM{'\n'}MALİYET</Text>
              <Text style={s.mDeger}>{tl(m.toplamMaliyet)}</Text>
              <Text style={s.mAlt}>{hedef} porsiyon</Text>
            </View>
          </View>
        ) : (
          <View style={s.kart}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <Ionicons name="alert-circle-outline" size={18} color={R.uyariMetin} />
              <Text style={{ flex: 1, fontSize: 13, color: R.uyariMetin, lineHeight: 19 }}>
                Fiyat bilgisi alınamadı: {fiyatsizlar.join(', ')}. Kesin maliyet, eksik fiyat 0 TL sayılmadığı için hesaplanamıyor.
                Fiyatı bilinen kalemlerin toplamı: {tl(m.kismiToplam)}.
              </Text>
            </View>
            <Dugme metin="Manuel fiyat gir" ikon="create-outline" tur="ikincil" onPress={() => router.push('/fiyatlar' as never)} />
          </View>
        )}
        {fiyatDurum.hata ? <HataBandi metin={fiyatDurum.hata} /> : null}

        {/* Özet */}
        <Bolum baslik="Maliyet Özeti">
          <View style={s.ozetSatir}><Text style={s.ozetEtiket}>Stoktan karşılanan değer</Text><Text style={s.ozetDeger}>{tl(m.stoktanKarsilanan)}</Text></View>
          <View style={s.ozetSatir}><Text style={s.ozetEtiket}>Eksik malzemelerin maliyeti (kullanılan miktar)</Text><Text style={s.ozetDeger}>{m.eksiklerinMaliyeti === null ? 'Fiyat bilgisi alınamadı' : tl(m.eksiklerinMaliyeti)}</Text></View>
          <View style={s.ozetSatir}><Text style={s.ozetEtiket}>Eksikler için ödenecek (paket bazlı)</Text><Text style={s.ozetDeger}>{m.odenecekToplam === null ? 'Fiyat bilgisi alınamadı' : tl(m.odenecekToplam)}</Text></View>
          <Text style={s.kucuk}>Paket maliyeti, tarifte kullanılan miktarın maliyetinden ayrıdır: market paketinin tamamını almanız gerekir.</Text>
          <Text style={s.kucuk}>Stok uyumu: {yuzde(m.stokUyumYuzde)}</Text>
        </Bolum>

        {/* Satış fiyatı / kâr */}
        <Bolum baslik="Satış Fiyatı ve Kâr">
          <View style={[s.satir, { gap: 10 }]}>
            <Text style={[s.ozetEtiket]}>Porsiyon satış fiyatı (TL)</Text>
            <TextInput
              style={s.input}
              value={satisMetin ?? (satis ? sayiTR(satis, 2) : '')}
              onChangeText={setSatisMetin}
              placeholder="örn. 120,00"
              placeholderTextColor={R.soluk}
              keyboardType="decimal-pad"
              accessibilityLabel="Porsiyon satış fiyatı"
            />
          </View>
          {satisMetin !== null ? <Dugme metin="Kaydet" ikon="checkmark" onPress={satisKaydetTikla} /> : null}
          {m.brutKar !== null && m.brutMarjYuzde !== null ? (
            <>
              <View style={s.ozetSatir}><Text style={s.ozetEtiket}>Toplam satış ({hedef} porsiyon)</Text><Text style={s.ozetDeger}>{tl(m.satisFiyatiToplam)}</Text></View>
              <View style={s.ozetSatir}><Text style={s.ozetEtiket}>Brüt kâr</Text><Text style={[s.ozetDeger, { color: m.brutKar >= 0 ? R.basari : R.hataMetin }]}>{tl(m.brutKar)}</Text></View>
              <View style={s.ozetSatir}><Text style={s.ozetEtiket}>Brüt kâr marjı</Text><Text style={[s.ozetDeger, { color: m.brutKar >= 0 ? R.basari : R.hataMetin }]}>{yuzde(m.brutMarjYuzde)}</Text></View>
            </>
          ) : (
            <Text style={s.kucuk}>{satis ? 'Kâr hesabı için tüm malzeme fiyatları gerekli.' : 'Satış fiyatı girilirse brüt kâr ve marj hesaplanır. İsteğe bağlıdır.'}</Text>
          )}
        </Bolum>

        {tarif.alerjenler.length > 0 && (
          <View style={s.alerjenKart}>
            <Ionicons name="warning" size={20} color={R.uyariMetin} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: R.uyariMetin }}>Alerjen Uyarısı</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {tarif.alerjenler.map((a) => (
                  <View key={a} style={s.alerjenPil}><Text style={{ fontSize: 11, color: R.uyariBg, fontWeight: '600' }}>{a}</Text></View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Malzemeler */}
        <Bolum baslik={`Malzemeler (${hedef} porsiyon)`}>
          {m.kalemler.map((k) => (
            <KalemSatiri key={k.malzemeId} kalem={k} stil={s} />
          ))}
          <Text style={s.kucuk}>Hesap: kullanılan miktarın birim fiyatı × gram. Birim fiyat, Migros paket fiyatının paket miktarına bölünmesiyle bulunur.</Text>
        </Bolum>

        <View style={{ gap: 8 }}>
          <Dugme metin="Pişirdim, stoktan düş" ikon="flame-outline" onPress={pisir} />
          <Dugme metin={listede ? 'Alışveriş listesinden çıkar' : 'Alışveriş listesine ekle'} ikon={listede ? 'remove-circle-outline' : 'cart-outline'} tur="ikincil" onPress={listeyeEkle} />
        </View>

        {benzerler.length > 0 && (
          <Bolum baslik="Benzer Tarifler">
            {benzerler.map((b) => (
              <Link key={b.id} href={`/tarif/${b.id}`} asChild>
                <Pressable style={s.benzerSatir}>
                  <KategoriTabagi kategori={b.kategori} boyut={40} koyu={koyu} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.malzemeAd}>{b.ad}</Text>
                    <Text style={s.malzemeAlt}>{b.kategori} · {b.hazirlamaSuresi} dk</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={R.tan} />
                </Pressable>
              </Link>
            ))}
          </Bolum>
        )}
      </Animated.View>
    </ScrollView>
  );
}

function KalemSatiri({ kalem: k, stil: s }: { kalem: KalemMaliyet; stil: Record<string, any> }) {
  const { R, fiyatlar } = useUygulama();
  const kayit = kayitSec(fiyatlar[k.malzemeId]);
  const yeterli = k.eksikGram <= 0.5;
  return (
    <View style={s.malzemeSatir}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text style={[s.malzemeAd, { flex: 1 }]}>{k.ad} · {olcuYaz(k.malzemeId, k.gram)}</Text>
        <Text style={s.kalemFiyat}>{k.kullanilanMaliyet !== null ? tl(k.kullanilanMaliyet) : 'Fiyat bilgisi alınamadı'}</Text>
      </View>
      <Text style={[s.malzemeAlt, { color: yeterli ? R.basari : R.hataMetin }]}>
        {yeterli ? 'Stokta yeterli' : k.stoktanGram > 0 ? `Stokta ${gramYaz(k.stoktanGram)} var, ${gramYaz(k.eksikGram)} eksik` : `Stokta yok, ${gramYaz(k.eksikGram)} gerekli`}
      </Text>
      <FiyatRozeti kaynak={kayit ? (kayit.kaynak ?? 'migros') : null} durum={kayit?.durum ?? null} guncellendi={kayit?.guncellendi} />
      {kayit && kayit.kaynak !== 'manuel' ? (
        <>
          <Text style={s.malzemeAlt} numberOfLines={2}>
            {kayit.urunAdi} · paket {tl(kayit.paketFiyat)}
            {kayit.kampanyaFiyat ? ` · kampanya ${tl(kayit.kampanyaFiyat)}` : ''}
          </Text>
          {k.eksikGram > 0.5 && k.satinAlmaMaliyeti ? <Text style={s.malzemeAlt}>Eksik için: {k.paketSayisi} paket = {tl(k.satinAlmaMaliyeti)}</Text> : null}
          {kayit.url ? (
            <Pressable onPress={() => linkAc(kayit.url)} accessibilityRole="link" accessibilityLabel={`${k.ad} ürün sayfasını aç`}>
              <Text style={s.link}>Migros ürün sayfası ↗</Text>
            </Pressable>
          ) : null}
        </>
      ) : null}
      {k.varsayim ? <Text style={[s.malzemeAlt, { fontStyle: 'italic' }]}>{k.varsayim}</Text> : null}
    </View>
  );
}
