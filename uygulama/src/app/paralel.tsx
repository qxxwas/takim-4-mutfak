// Paralel Pişirme Motoru: seçilen yemekleri tek mutfakta, ortak servis anına göre zamanlar ve Gantt planı çizer.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { MAX_GENISLIK, YAZI, type Renkler } from '../lib/tema';
import { TARIFLER } from '../lib/uygulama';
import { AramaKutusu, BosDurum, Bolum, Cip, HataBandi, SayfaBasligi, useStil } from '../lib/ui';
import { useUygulama } from '../lib/uygulama';
import { tarifDetayGetir } from '../lib/tarifDetay';
import { firinGerekliMi, planDogrula, planla, sureYaz, type Plan, type PlanKapasite, type PlanYemek } from '../lib/paralelPlan';

const EN_COK_YEMEK = 6;

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { padding: 16, gap: 16, maxWidth: MAX_GENISLIK, alignSelf: 'center' as const, width: '100%' as const, paddingBottom: 64 },
  yatay: { flexDirection: 'row' as const, gap: 8, alignItems: 'center' as const, flexWrap: 'wrap' as const },
  satir: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: R.tan },
  ad: { fontSize: 15, fontWeight: '700' as const, color: R.metin, flexShrink: 1 },
  alt: { fontSize: 12, color: R.soluk },
  artiEksi: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: R.tan, alignItems: 'center' as const, justifyContent: 'center' as const },
  artiEksiYazi: { fontSize: 18, fontWeight: '800' as const, color: R.metin },
  sayi: { minWidth: 28, textAlign: 'center' as const, fontSize: 16, fontWeight: '800' as const, color: R.murekkep, fontFamily: YAZI.baslik },
  yol: { height: 30, backgroundColor: R.yuzey2, borderRadius: 8, position: 'relative' as const, overflow: 'hidden' as const },
  cubuk: { position: 'absolute' as const, top: 3, bottom: 3, borderRadius: 6, justifyContent: 'center' as const, paddingHorizontal: 6, overflow: 'hidden' as const },
  cubukYazi: { fontSize: 11, fontWeight: '700' as const, color: '#FFFFFF' },
  not: { fontSize: 12, lineHeight: 18, color: R.soluk },
});

function Sayac({ etiket, deger, degistir, en, ust }: { etiket: string; deger: number; degistir: (n: number) => void; en: number; ust: number }) {
  const s = useStil(stiller);
  return (
    <View style={s.satir}>
      <Text style={s.ad}>{etiket}</Text>
      <View style={s.yatay}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${etiket} azalt`} onPress={() => degistir(Math.max(en, deger - 1))} style={s.artiEksi}><Text style={s.artiEksiYazi}>−</Text></Pressable>
        <Text style={s.sayi} accessibilityLiveRegion="polite">{deger}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`${etiket} artır`} onPress={() => degistir(Math.min(ust, deger + 1))} style={s.artiEksi}><Text style={s.artiEksiYazi}>+</Text></Pressable>
      </View>
    </View>
  );
}

export default function ParalelEkrani() {
  const s = useStil(stiller);
  const { R } = useUygulama();
  const [arama, setArama] = useState('');
  const [secili, setSecili] = useState<string[]>([]);
  const [kap, setKap] = useState<PlanKapasite>({ asci: 1, ocak: 4, firin: 1 });
  const [firinHaritasi, setFirinHaritasi] = useState<Record<string, boolean>>({});
  const [detayHatasi, setDetayHatasi] = useState(false);

  // Seçilen yemeklerin adımlarından fırın kullanımı sezgisel olarak çıkarılır (yalnızca bir kez).
  useEffect(() => {
    let iptal = false;
    const eksik = secili.filter((id) => !(id in firinHaritasi));
    if (!eksik.length) return;
    Promise.all(
      eksik.map(async (id) => {
        const t = TARIFLER.find((x) => x.id === id);
        try {
          const d = await tarifDetayGetir(id);
          return [id, firinGerekliMi(d?.adimlar, t?.ad)] as const;
        } catch {
          setDetayHatasi(true);
          return [id, firinGerekliMi(undefined, t?.ad)] as const;
        }
      })
    ).then((cift) => !iptal && setFirinHaritasi((h) => ({ ...h, ...Object.fromEntries(cift) })));
    return () => {
      iptal = true;
    };
  }, [secili, firinHaritasi]);

  const sonuc = useMemo(() => {
    const yemekler: PlanYemek[] = secili
      .map((id) => TARIFLER.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => !!t)
      .map((t) => ({ id: t.id, ad: t.ad, hazirlikDk: t.hazirlikSuresi, pisirmeDk: t.pisirmeSuresi, firin: !!firinHaritasi[t.id] }));
    if (!yemekler.length) return null;
    const plan = planla(yemekler, kap);
    return { plan, yemekler, hatalar: planDogrula(plan, kap) };
  }, [secili, kap, firinHaritasi]);

  const aday = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase('tr');
    if (q.length < 2) return [];
    return TARIFLER.filter((t) => t.ad.toLocaleLowerCase('tr').includes(q) && !secili.includes(t.id)).slice(0, 8);
  }, [arama, secili]);

  const sirali = sonuc ? sonuc.yemekler.reduce((t, y) => t + y.hazirlikDk + y.pisirmeDk, 0) : 0;
  const renkler = [R.terracotta, R.deniz, R.adacayi, R.erik, R.safran, R.oliveAcik];

  return (
    <ScrollView style={s.kok} contentContainerStyle={s.icerik}>
      <SayfaBasligi tema="plan" ust="PARALEL PİŞİRME" baslik="Hepsi aynı anda hazır" aciklama="Birden fazla yemek seç; aşçı, ocak ve fırın sayına göre hepsinin yaklaşık aynı anda servise hazır olacağı bir plan çıkarılır." />

      <Bolum baslik={`Yemekler (${secili.length}/${EN_COK_YEMEK})`}>
        <AramaKutusu deger={arama} degistir={setArama} placeholder="Tarif ara (en az 2 harf)" />
        {aday.map((t) => (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityLabel={`${t.ad} ekle`}
            disabled={secili.length >= EN_COK_YEMEK}
            onPress={() => { setSecili((x) => [...x, t.id]); setArama(''); }}
            style={[s.satir, { opacity: secili.length >= EN_COK_YEMEK ? 0.4 : 1 }]}
          >
            <Text style={s.ad}>{t.ad}</Text>
            <Text style={s.alt}>{t.kategori} · {sureYaz(t.hazirlamaSuresi)} · + Ekle</Text>
          </Pressable>
        ))}
        {secili.length >= EN_COK_YEMEK ? <Text style={s.not}>En fazla {EN_COK_YEMEK} yemek eklenebilir.</Text> : null}
        <View style={s.yatay}>
          {secili.map((id) => {
            const t = TARIFLER.find((x) => x.id === id);
            return <Cip key={id} etiket={`${t?.ad ?? id}  ✕`} aktif onPress={() => setSecili((x) => x.filter((i) => i !== id))} />;
          })}
        </View>
      </Bolum>

      <Bolum baslik="Mutfağın">
        <Sayac etiket="Aşçı sayısı" deger={kap.asci} degistir={(n) => setKap((k) => ({ ...k, asci: n }))} en={1} ust={4} />
        <Sayac etiket="Ocak gözü" deger={kap.ocak} degistir={(n) => setKap((k) => ({ ...k, ocak: n }))} en={0} ust={8} />
        <Sayac etiket="Fırın" deger={kap.firin} degistir={(n) => setKap((k) => ({ ...k, firin: n }))} en={0} ust={3} />
      </Bolum>

      {!sonuc ? (
        <BosDurum baslik="Plan için yemek ekle" aciklama="Yukarıdan en az bir yemek seç. İki-üç yemekle başlamak planı daha anlaşılır kılar." />
      ) : (
        <>
          {detayHatasi ? <HataBandi metin="Bazı tarif ayrıntıları yüklenemedi; fırın kullanımı yalnızca tarif adından tahmin edildi." tur="uyari" /> : null}
          {sonuc.plan.uyarilar.map((u) => <HataBandi key={u} metin={u} tur="uyari" />)}
          {sonuc.hatalar.length ? <HataBandi metin={`Plan doğrulanamadı: ${sonuc.hatalar[0]}`} tur="hata" /> : null}

          <Bolum baslik="Zaman çizelgesi" sag={<Text style={s.alt}>Toplam {sureYaz(sonuc.plan.toplamDk)}</Text>}>
            <Text style={s.not}>
              Tek tek yapılırsa {sureYaz(sirali)}; paralel planla {sureYaz(sonuc.plan.toplamDk)}
              {sirali > sonuc.plan.toplamDk ? ` (${sureYaz(sirali - sonuc.plan.toplamDk)} kazanç)` : ''}. Yemeklerin hazır olma anları arasındaki fark en çok {sureYaz(sonuc.plan.servisFarki)}.
            </Text>
            <Gantt plan={sonuc.plan} renkler={renkler} />
            <View style={s.yatay}>
              <Text style={s.alt}>■ Hazırlık (aşçı)</Text>
              <Text style={s.alt}>▨ Pişirme (ocak / fırın)</Text>
            </View>
          </Bolum>

          <Bolum baslik="Ne zaman ne yapılır">
            {sonuc.plan.gorevler.map((g, i) => (
              <View key={`${g.yemekId}${g.evre}`} style={s.satir}>
                <Text style={[s.ad, { flex: 1 }]}>
                  {sureYaz(g.baslangic)} → {sureYaz(g.bitis)}   {g.ad}: {g.evre === 'hazirlik' ? 'hazırla' : g.kaynak === 'firin' ? 'fırına ver' : 'ocağa koy'}
                </Text>
                <Text style={s.alt}>{i + 1}</Text>
              </View>
            ))}
          </Bolum>

          <Text style={s.not}>
            Not: Plan, tariflerdeki hazırlık ve pişirme sürelerinden hesaplanır. Fırın kullanımı tarif metninden sezgisel olarak anlaşılır, dinlendirme/mayalanma gibi bekleme süreleri ayrıca modellenmez. Süreleri kendi mutfağına göre kontrol et.
          </Text>
        </>
      )}
    </ScrollView>
  );
}

function Gantt({ plan, renkler }: { plan: Plan; renkler: string[] }) {
  const s = useStil(stiller);
  const yemekler = [...new Set(plan.gorevler.map((g) => g.yemekId))];
  const toplam = Math.max(1, plan.toplamDk);
  return (
    <View style={{ gap: 10 }}>
      {yemekler.map((id, i) => {
        const gorevler = plan.gorevler.filter((g) => g.yemekId === id);
        const renk = renkler[i % renkler.length];
        return (
          <View key={id} style={{ gap: 4 }} accessible accessibilityLabel={`${gorevler[0].ad}: ${gorevler.map((g) => `${g.evre === 'hazirlik' ? 'hazırlık' : 'pişirme'} ${g.baslangic}. dakikadan ${g.bitis}. dakikaya`).join(', ')}`}>
            <Text style={s.alt}>{gorevler[0].ad}</Text>
            <View style={s.yol}>
              {gorevler.map((g) => (
                <View
                  key={g.evre}
                  style={[s.cubuk, { left: `${(g.baslangic / toplam) * 100}%`, width: `${((g.bitis - g.baslangic) / toplam) * 100}%`, backgroundColor: g.evre === 'hazirlik' ? renk : renk + '99', borderWidth: g.evre === 'pisirme' ? 1 : 0, borderColor: renk }]}
                >
                  <Text numberOfLines={1} style={s.cubukYazi}>{g.bitis - g.baslangic}</Text>
                </View>
              ))}
            </View>
          </View>
        );
      })}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={s.alt}>0</Text>
        <Text style={s.alt}>{sureYaz(Math.round(toplam / 2))}</Text>
        <Text style={s.alt}>{sureYaz(toplam)}</Text>
      </View>
    </View>
  );
}
