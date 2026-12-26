// Mutfağın durumu: kompakt "nabız" şeridi, farklı biçimli öneri kartları, uyarılar, eşit boyutlu israf ızgarası
// ve editoryal grafik sütunları. Tüm değerler gerçek stok/fiyat/hareket verisinden gelir; hesaplanamayan değer 0 gösterilmez.
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Animated from 'react-native-reanimated';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '../../lib/ikon';
import { GENIS_ALAN, YAZI } from '../../lib/tema';
import { useUygulama } from '../../lib/uygulama';
import { kgYaz, tarihSaatTR, tl, yuzde } from '../../lib/bicim';
import { Belir, KelimeKelime, SayiSayaci, useEgim } from '../../lib/hareket';
import { CanliNokta, CubukGrafik, HataBandi, Iskelet, Ust } from '../../lib/ui';
import { TarifGorseli } from '../../gorsel/sahneler';
import type { EslesmeSonucu } from '../../lib/eslestirme';
import type { IsrafRiski } from '../../lib/stokIslem';

export interface DurumVerisi {
  stokDegeri: number;
  /** Hiçbir stok kaleminin fiyatı bilinmiyorsa true: değer "hesaplanamadı" olarak gösterilir. */
  stokHesaplanamadi: boolean;
  fiyatsizKalem: number;
  hazirSayi: number;
  tarifSayi: number;
  fiyatli: number;
  malzemeSayi: number;
  oneriler: { sonuc: EslesmeSonucu; kurtarilan: string[] }[];
  israf: IsrafRiski[];
  ucuz: { etiket: string; deger: number }[];
  kategoriDeger: { etiket: string; deger: number }[];
  tuketim: { etiket: string; deger: number }[];
  karli: { etiket: string; deger: number }[];
}

// Koyu şerit üzerindeki parlak vurgu renkleri (her iki temada şerit koyudur)
const SERIT = { zemin: '#1F1B16', yazi: '#F7F1E7', soluk: 'rgba(247,241,231,0.6)', cizgi: 'rgba(247,241,231,0.12)', safran: '#F7B733', ot: '#7CCB92', biber: '#F7936C', erik: '#C9A2DD' };

function MutfakDurumuIc({ v }: { v: DurumVerisi }) {
  const { R, hazir, fiyatDurum, fiyatYenile } = useUygulama();
  const { width } = useWindowDimensions();
  const genis = width >= 900;
  const yukleniyor = !hazir || fiyatDurum.yukleniyor;

  return (
    <View style={{ paddingHorizontal: genis ? 32 : 16, paddingTop: genis ? 72 : 40, paddingBottom: genis ? 80 : 44 }}>
      <View style={{ width: '100%', maxWidth: GENIS_ALAN, alignSelf: 'center', gap: genis ? 40 : 28 }}>
        <View style={{ flexDirection: genis ? 'row' : 'column', alignItems: genis ? 'flex-end' : 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <View style={{ gap: 10 }}>
            <Belir tur="yandan"><Ust>Mutfağın bugün</Ust></Belir>
            <KelimeKelime
              metin="Bugün ne pişirsen?"
              vurgu={['pişirsen']}
              vurguStil={{ fontFamily: YAZI.vurgu, fontStyle: 'italic', fontWeight: '400', color: R.adacayi }}
              stil={{ fontFamily: YAZI.baslik, fontSize: genis ? 52 : 36, lineHeight: genis ? 56 : 40, fontWeight: '800', color: R.murekkep, letterSpacing: -1.8 }}
            />
          </View>
          <Text style={{ fontSize: 14, color: R.soluk, fontFamily: YAZI.govde, maxWidth: 380 }}>Stoğuna, son kullanma tarihlerine ve güncel fiyatlara göre hesaplandı. SKT'si geçen malzemeler önerilere katılmaz.</Text>
        </View>

        {fiyatDurum.hata ? <HataBandi metin={fiyatDurum.hata} eylem={fiyatYenile} /> : null}

        {yukleniyor ? (
          <View style={{ gap: 12 }}>
            <Iskelet yukseklik={72} stil={{ borderRadius: 999 }} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Iskelet yukseklik={260} genislik="32%" stil={{ borderRadius: 24 }} />
              <Iskelet yukseklik={260} genislik="32%" stil={{ borderRadius: 24 }} />
              <Iskelet yukseklik={260} genislik="32%" stil={{ borderRadius: 24 }} />
            </View>
          </View>
        ) : (
          <>
            <Nabiz v={v} />
            <Oneriler oneriler={v.oneriler} />
            <UyarilarVeIsraf israf={v.israf} />
            <Analizler v={v} />
          </>
        )}
      </View>
    </View>
  );
}
/** Yalnızca stok/fiyat verisi değişince yeniden çizilir (malzeme seçimi etkilemez). */
export const MutfakDurumu = memo(MutfakDurumuIc);

// ── Kompakt nabız şeridi ────────────────────────────────────────────────────────
function Nabiz({ v }: { v: DurumVerisi }) {
  const { uyarilar, fiyatDurum } = useUygulama();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const dar = width < 720;
  const ogeler = [
    {
      etiket: 'Stok değeri',
      deger: v.stokHesaplanamadi ? null : v.stokDegeri,
      metin: v.stokHesaplanamadi ? 'Hesaplanamadı' : undefined,
      alt: v.stokHesaplanamadi ? 'Fiyat bilgisi alınamadı' : v.fiyatsizKalem ? `${v.fiyatsizKalem} kalem fiyatsız, dahil değil` : 'Tüm kalemler dahil',
      renk: SERIT.safran,
      git: '/stok',
    },
    { etiket: 'Hazır tarif', metin: `${v.hazirSayi}/${v.tarifSayi}`, alt: 'stoktan hemen', renk: SERIT.ot, git: '/elindekiler' },
    { etiket: 'Fiyat kapsamı', metin: `${v.fiyatli}/${v.malzemeSayi}`, alt: `güncelleme ${tarihSaatTR(fiyatDurum.sonGuncelleme)}`, renk: SERIT.biber, git: '/fiyatlar', canli: !!fiyatDurum.sonGuncelleme && !fiyatDurum.bayat },
    { etiket: 'Uyarı', metin: String(uyarilar.length), alt: 'kritik stok + SKT', renk: SERIT.erik, git: '/stok' },
  ];
  return (
    <Belir tur="perde" perdeRengi={SERIT.zemin}>
      <View style={{ backgroundColor: SERIT.zemin, borderRadius: dar ? 28 : 999, paddingVertical: dar ? 8 : 10, paddingHorizontal: dar ? 8 : 14, flexDirection: 'row', flexWrap: 'wrap' }}>
        {ogeler.map((o, i) => (
          <Pressable
            key={o.etiket}
            onPress={() => router.navigate(o.git as never)}
            accessibilityRole="link"
            accessibilityLabel={`${o.etiket}: ${o.metin ?? tl(o.deger ?? 0)}. ${o.alt}`}
            style={{ flexBasis: dar ? '50%' : 0, flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14, borderLeftWidth: !dar && i ? 1 : 0, borderLeftColor: SERIT.cizgi }}
          >
            <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.2, color: SERIT.soluk, fontFamily: YAZI.govde }}>{o.etiket.toLocaleUpperCase('tr')}</Text>
                {o.canli ? <CanliNokta renk={SERIT.ot} /> : null}
              </View>
              {o.deger !== undefined && o.deger !== null ? (
                <SayiSayaci deger={o.deger} bicim={tl} stil={{ fontFamily: YAZI.baslik, fontSize: dar ? 20 : 24, fontWeight: '800', color: o.renk, letterSpacing: -0.6 }} />
              ) : (
                <Text numberOfLines={1} style={{ fontFamily: YAZI.baslik, fontSize: dar ? 20 : 24, fontWeight: '800', color: o.renk, letterSpacing: -0.6 }}>{o.metin}</Text>
              )}
              <Text numberOfLines={1} style={{ fontSize: 11, color: SERIT.soluk, fontFamily: YAZI.govde }}>{o.alt}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Belir>
  );
}

// ── Öneri kartları: kemer, bilet, kaydırılmış gölge ─────────────────────────────
function Oneriler({ oneriler }: { oneriler: DurumVerisi['oneriler'] }) {
  const { R } = useUygulama();
  if (!oneriler.length) {
    return (
      <View style={{ paddingVertical: 20 }}>
        <Text style={{ fontSize: 15, color: R.soluk, fontFamily: YAZI.govde }}>Stoğunla eşleşen tarif yok. Stok sekmesinden malzeme ekleyin ya da yukarıdan malzeme seçip tarif oluşturun.</Text>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
      {oneriler.map((o, i) => (
        <Belir key={o.sonuc.tarif.id} tur={i === 0 ? 'olcek' : i === 1 ? 'yukari' : 'yandan'} gecikme={i * 140} stil={{ flexGrow: 1, flexBasis: 280 }}>
          <OneriKarti o={o} sira={i} />
        </Belir>
      ))}
    </View>
  );
}

function OneriKarti({ o, sira }: { o: DurumVerisi['oneriler'][number]; sira: number }) {
  const { R, koyu } = useUygulama();
  const e = useEgim(6);
  const { sonuc, kurtarilan } = o;
  const bicim = sira % 3;
  const zemin = bicim === 0 ? R.safranBg : bicim === 1 ? R.adacayiBg : R.yuzey;
  const kart = StyleSheet.flatten([
    { backgroundColor: zemin, padding: 22, paddingTop: bicim === 0 ? 30 : 22, gap: 14, minHeight: 330, overflow: 'hidden' as const },
    bicim === 0 ? { borderTopLeftRadius: 400, borderTopRightRadius: 400, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 } : null,
    bicim === 1 ? { borderRadius: 20 } : null,
    bicim === 2 ? { borderRadius: 6, borderWidth: 2, borderColor: R.murekkep } : null,
  ]);
  const p = sonuc.maliyet.porsiyonBasi;
  return (
    <View ref={e.ref} collapsable={false}>
      {bicim === 2 ? <View style={{ position: 'absolute', left: 10, top: 10, right: -10, bottom: -10, borderRadius: 6, backgroundColor: R.terracotta }} /> : null}
      <Animated.View style={e.stil}>
        <Link href={`/tarif/${sonuc.tarif.id}`} asChild>
          <Pressable onHoverIn={e.onHoverIn} onHoverOut={e.onHoverOut} accessibilityRole="link" accessibilityLabel={`${sonuc.tarif.ad}, uyum ${yuzde(sonuc.uyum, 0)}`} style={kart}>
            <View style={{ alignSelf: 'center', width: 150, height: 150, borderRadius: 75, overflow: 'hidden' }}>
              <TarifGorseli tarifId={sonuc.tarif.id} kategori={sonuc.tarif.kategori} yukseklik={150} koyu={koyu} zemin={bicim === 2 ? R.yuzey2 : 'transparent'} buhar />
            </View>
            {bicim === 1 ? <View style={{ height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: R.adacayi, marginHorizontal: -6 }} /> : null}
            {/* Numara ve uyum etiketi görselin altında: kemer/yuvarlak köşelerde kesilmez */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <Text numberOfLines={1} style={{ fontFamily: YAZI.baslik, fontSize: 15, fontWeight: '800', color: R.murekkep, letterSpacing: 0.5 }}>
                {String(sira + 1).padStart(2, '0')}
              </Text>
              <View style={{ flexShrink: 0, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: sonuc.hazir ? R.basari : R.uyariMetin }}>
                <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '800', color: '#FFFFFF', fontFamily: YAZI.govde }}>%{Math.round(sonuc.uyum)} uyum</Text>
              </View>
            </View>
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: YAZI.baslik, fontSize: 24, lineHeight: 27, fontWeight: '800', color: R.murekkep, letterSpacing: -0.8 }}>{sonuc.tarif.ad}</Text>
              <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '700', color: R.metin, fontFamily: YAZI.govde }}>
                {p === null ? 'Fiyat bilgisi alınamadı' : `${tl(p)} / porsiyon`}
              </Text>
              {kurtarilan.length ? (
                <Text style={{ fontSize: 13, color: R.uyariMetin, fontFamily: YAZI.govde }}>SKT'si yaklaşanları değerlendirir: {kurtarilan.join(', ')}</Text>
              ) : (
                <Text style={{ fontSize: 13, color: R.soluk, fontFamily: YAZI.govde }}>{sonuc.tarif.kategori} · {sonuc.tarif.hazirlamaSuresi} dk</Text>
              )}
            </View>
          </Pressable>
        </Link>
      </Animated.View>
      {bicim === 1 ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', left: -12, top: 174, width: 24, height: 24, borderRadius: 12, backgroundColor: R.arkaplan }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: -12, top: 174, width: 24, height: 24, borderRadius: 12, backgroundColor: R.arkaplan }} />
        </>
      ) : null}
    </View>
  );
}

// ── Uyarılar + israf (eşit boyutlu ızgara) ──────────────────────────────────────
function UyarilarVeIsraf({ israf }: { israf: IsrafRiski[] }) {
  const { R, uyarilar } = useUygulama();
  const { width } = useWindowDimensions();
  const genis = width >= 900;
  const sutun = width >= 1100 ? 3 : width >= 640 ? 2 : 1;
  const ogeler = israf.slice(0, 6);
  const satirlar: (IsrafRiski | null)[][] = [];
  for (let i = 0; i < ogeler.length; i += sutun) {
    const s: (IsrafRiski | null)[] = ogeler.slice(i, i + sutun);
    while (s.length < sutun) s.push(null);
    satirlar.push(s);
  }

  return (
    <View style={{ flexDirection: genis ? 'row' : 'column', gap: 20, alignItems: 'stretch' }}>
      <Belir tur="yandan" stil={{ flex: genis ? 0.85 : undefined }}>
        <View style={{ flex: 1, backgroundColor: R.yuzey, borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 28, borderBottomRightRadius: 28, borderLeftWidth: 5, borderLeftColor: uyarilar.length ? R.hataMetin : R.basari, padding: 20, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text numberOfLines={1} style={{ fontFamily: YAZI.baslik, fontSize: 22, fontWeight: '800', color: R.murekkep, letterSpacing: -0.5 }}>
              Uyarılar <Text style={{ color: uyarilar.length ? R.hataMetin : R.basari }}>{uyarilar.length}</Text>
            </Text>
            <Link href="/stok" style={{ fontSize: 13, color: R.terracotta, fontWeight: '800', fontFamily: YAZI.govde }}>Stoğa git →</Link>
          </View>
          {uyarilar.length === 0 ? (
            <Text style={{ fontSize: 14, color: R.soluk, fontFamily: YAZI.govde }}>Kritik stok veya yaklaşan son kullanma tarihi yok.</Text>
          ) : (
            <>
              {uyarilar.slice(0, 6).map((u) => (
                <View key={u.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Ionicons name={u.tur === 'skt' ? 'calendar-outline' : 'alert-circle-outline'} size={16} color={u.seviye === 'hata' ? R.hataMetin : R.uyariMetin} />
                  <Text style={{ flex: 1, fontSize: 13, color: u.seviye === 'hata' ? R.hataMetin : R.uyariMetin, fontWeight: '600', fontFamily: YAZI.govde }}>{u.metin}</Text>
                </View>
              ))}
              {uyarilar.length > 6 ? <Text style={{ fontSize: 12, color: R.soluk, fontFamily: YAZI.govde }}>+{uyarilar.length - 6} uyarı daha</Text> : null}
            </>
          )}
        </View>
      </Belir>

      <Belir tur="yukari" gecikme={120} stil={{ flex: genis ? 1.6 : undefined }}>
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: YAZI.baslik, fontSize: 22, fontWeight: '800', color: R.murekkep, letterSpacing: -0.5 }}>İsraf riski</Text>
            <Text style={{ fontSize: 13, color: R.soluk, fontFamily: YAZI.govde }}>5 gün içinde SKT'si dolanlar</Text>
          </View>
          {ogeler.length === 0 ? (
            <Text style={{ fontSize: 14, color: R.soluk, fontFamily: YAZI.govde }}>Önümüzdeki 5 günde son kullanma tarihi dolan malzeme yok.</Text>
          ) : (
            satirlar.map((satir, si) => (
              <View key={si} style={{ flexDirection: 'row', gap: 12, alignItems: 'stretch' }}>
                {satir.map((r, i) => (r ? <IsrafKarti key={r.malzemeId} r={r} /> : <View key={`bos-${i}`} style={{ flex: 1 }} />))}
              </View>
            ))
          )}
        </View>
      </Belir>
    </View>
  );
}

function IsrafKarti({ r }: { r: IsrafRiski }) {
  const { R } = useUygulama();
  const gecti = r.kalanGun < 0;
  const renk = gecti ? R.hataMetin : r.kalanGun <= 1 ? R.terracotta : R.uyariMetin;
  return (
    <View style={{ flex: 1, minWidth: 0, minHeight: 124, backgroundColor: gecti ? R.hataBg : R.yuzey, borderRadius: 18, padding: 16, justifyContent: 'space-between', gap: 8, borderWidth: 1, borderColor: gecti ? 'transparent' : R.tan }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text numberOfLines={1} style={{ flex: 1, fontSize: 16, fontWeight: '800', color: R.metin, fontFamily: YAZI.govde }}>{r.malzeme}</Text>
        <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '800', color: renk, fontFamily: YAZI.govde }}>
          {gecti ? 'SKT geçti' : r.kalanGun === 0 ? 'Bugün' : `${r.kalanGun} gün`}
        </Text>
      </View>
      <Text numberOfLines={1} style={{ fontSize: 13, color: R.soluk, fontFamily: YAZI.govde }}>
        {kgYaz(r.miktar_kg)} · {r.deger !== null ? tl(r.deger) : 'Fiyat bilgisi alınamadı'}
      </Text>
      <Text numberOfLines={2} style={{ fontSize: 12, fontWeight: '700', color: gecti ? R.hataMetin : R.adacayi, fontFamily: YAZI.govde }}>
        {gecti ? 'Tüketmeyin; önerilere katılmaz' : r.tarifIdleri.length ? `${r.tarifIdleri.length} tarifte değerlendirilebilir` : 'Kullanan tarif yok'}
      </Text>
    </View>
  );
}

// ── Editoryal grafik sütunları ──────────────────────────────────────────────────
function Analizler({ v }: { v: DurumVerisi }) {
  const { R } = useUygulama();
  const { width } = useWindowDimensions();
  const genis = width >= 900;
  const grafikler = [
    { b: 'En düşük porsiyon maliyeti', s: v.ucuz, bos: 'Maliyet hesaplanabilen tarif yok (fiyat bilgisi alınamadı).', f: tl, renk: R.terracotta },
    { b: 'Kategoriye göre stok değeri', s: v.kategoriDeger, bos: 'Fiyatı bilinen stok kalemi yok; değer hesaplanamadı.', f: tl, renk: R.safran },
    { b: 'Son 30 gün tüketim', s: v.tuketim, bos: "Henüz tüketim kaydı yok. Bir tarifi 'Pişirdim' olarak işaretlediğinizde burada görünür.", f: kgYaz, renk: R.adacayi },
    { b: 'En kârlı tarifler (brüt marj)', s: v.karli, bos: 'Kâr için tarif detayında porsiyon satış fiyatı girin.', f: (n: number) => yuzde(n), renk: R.erik },
  ];
  return (
    <View style={{ gap: 18 }}>
      <Text style={{ fontFamily: YAZI.baslik, fontSize: 22, fontWeight: '800', color: R.murekkep, letterSpacing: -0.5 }}>Rakamlarla</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 32, rowGap: 28 }}>
        {grafikler.map((g, i) => (
          <Belir key={g.b} tur={i % 2 ? 'yukari' : 'bulanik'} gecikme={i * 90} stil={{ flexGrow: 1, flexBasis: genis ? 420 : 280 }}>
            <View style={{ borderTopWidth: 3, borderTopColor: g.renk, paddingTop: 14, gap: 12 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', letterSpacing: 1, color: R.murekkep, fontFamily: YAZI.govde }}>{g.b.toLocaleUpperCase('tr')}</Text>
              <CubukGrafik satirlar={g.s.map((x) => ({ ...x, renk: g.renk }))} bicim={g.f} bos={g.bos} />
            </View>
          </Belir>
        ))}
      </View>
    </View>
  );
}
