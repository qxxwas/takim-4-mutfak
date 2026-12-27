// Ana sayfa (V2): sinematik yemek dünyaları vitrini → kompakt giriş → yapay zekâ tarif stüdyosu (kiler + kase) → tarif sonuçları → mutfağın bugünü → nasıl çalışır → alt bilgi.
import type { UretimOlcumu } from '../../lib/sinema';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, type TextInput } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import type Animated from 'react-native-reanimated';
import { useLocalSearchParams } from 'expo-router';
import { KATEGORI_BY_ID, MALZEME_ADLARI, TARIFLER, useUygulama } from '../../lib/uygulama';
import { eslestir, gunlukOneriler, gunTohumu } from '../../lib/eslestirme';
import { kullanilabilirStok, stokDegeri, tuketimIstatistik } from '../../lib/stokIslem';
import { kayitSec, type TarifMaliyet } from '../../lib/fiyatMotoru';
import { Sahne } from '../../lib/gezinme';
import { Hero } from '../../bilesenler/ana/Hero';
import { Vitrin } from '../../bilesenler/ana/Vitrin';
import { MobilKaseCubugu, TarifStudyosu, gorunumeKaydir } from '../../bilesenler/ana/Studyo';
import { BOS_SECENEK, TarifSonuclari, kapsamaSirala, secenegeUygun, sonucListesi, type StudyoSecenek, type Uretim } from '../../bilesenler/ana/TarifSonuclari';
import { useTumEslesmeler } from '../../lib/eslesmeler';
import { useHareketAzalt } from '../../lib/hareket';
import { algoritmikYanit, type Gerekce } from '../../ai/asistan';
import { MutfakDurumu } from '../../bilesenler/ana/MutfakDurumu';
import { NasilCalisir } from '../../bilesenler/ana/NasilCalisir';
import { Altbilgi } from '../../bilesenler/ana/Altbilgi';
import { UcusSaglayici } from '../../bilesenler/ana/Ucus';
import { Olcum } from '../../lib/profil';
import { API_TABANI, BICIMSIZ_YANIT, sorGonder, sorYanitiGecerli, sunucuHataMesaji } from '../../lib/apiIstemci';

const API = API_TABANI;
/** Kasedeki karıştırmanın göz kırpması gibi görünmemesi için en kısa gösterim süresi (sahte ilerleme değildir; yüzde/adım gösterilmez). */
const MALZEME_SAYISI = Object.keys(MALZEME_ADLARI).length;

type ApiYanit = { cevap?: string; hata?: string; tarifIdleri?: string[]; kaynak?: 'model' | 'kod' | 'kod-yedek' | 'algoritma'; gerekceler?: Record<string, Gerekce>; yzHatasi?: string | null; uygunYok?: boolean };

export default function AnaEkran() {
  const { R, hazir, stok, hareketler, fiyatlar, satisFiyatlari, israf, fiyatDurum, manuel } = useUygulama();
  const params = useLocalSearchParams<{ odak?: string; z?: string }>();
  const kaydir = useRef<Animated.ScrollView>(null);
  const giris = useRef<TextInput>(null);
  const tezgah = useRef<View>(null);
  const studyoY = useRef(0);
  const sonucY = useRef(0);
  const kaydirildi = useRef(false);
  const azalt = useHareketAzalt();
  const { width } = useWindowDimensions();
  const genis = width >= 980;
  const [secili, setSecili] = useState<string[]>([]);
  const [secenek, setSecenek] = useState<StudyoSecenek>(BOS_SECENEK);
  const [uretim, setUretim] = useState<Uretim>({ durum: 'bos' });
  const [ctaGorunur, setCtaGorunur] = useState(false);

  // ── Gerçek veriden türetilen değerler ──
  // Öneriler ve eşleşmeler SKT'si geçmiş malzemeleri kullanmaz (kayıtlar silinmez, yalnızca hesaba katılmaz).
  const kullanilabilir = useMemo(() => kullanilabilirStok(stok), [stok]);
  const tumu = useTumEslesmeler();
  const maliyetler = useMemo(() => Object.fromEntries(tumu.map((e) => [e.tarif.id, e.maliyet])) as Record<string, TarifMaliyet>, [tumu]);
  // Sonuç kartlarındaki maliyet, istekte seçilen porsiyona göre yeniden hesaplanır.
  const sonucPorsiyon = uretim.durum === 'tamam' ? uretim.secenek.porsiyon : null;
  const sonucMaliyetleri = useMemo(() => {
    if (!sonucPorsiyon) return maliyetler;
    // Yalnızca sonuçta görünebilecek tarifler (seçilen malzemelerle eşleşen + yapay zekânın seçtikleri) yeniden hesaplanır.
    if (uretim.durum !== 'tamam') return maliyetler;
    const adaylar = new Set(uretim.aiIdleri);
    for (const k of kapsamaSirala(uretim.malzemeler)) if (secenegeUygun(k.tarif, uretim.secenek)) adaylar.add(k.tarif.id);
    const secili = TARIFLER.filter((t) => adaylar.has(t.id));
    const p = Object.fromEntries(secili.map((t) => [t.id, sonucPorsiyon]));
    return Object.fromEntries(eslestir(secili, kullanilabilir, fiyatlar, { satisFiyatlari, kategoriById: KATEGORI_BY_ID, porsiyon: p }).map((e) => [e.tarif.id, e.maliyet])) as Record<string, TarifMaliyet>;
  }, [sonucPorsiyon, uretim, maliyetler, kullanilabilir, fiyatlar, satisFiyatlari]);
  const ilkTarif = useMemo(() => {
    if (uretim.durum !== 'tamam') return null;
    const { ai, digerleri } = sonucListesi(uretim, sonucMaliyetleri);
    return (ai[0] ?? digerleri[0])?.tarif ?? null;
  }, [uretim, sonucMaliyetleri]);
  const deger = useMemo(() => stokDegeri(stok, fiyatlar), [stok, fiyatlar]);
  // "Bugün ne pişirsen?": stok + SKT mantığı aynı; en iyiye yakın adaylar arasından her gün farklı sıra.
  const gun = gunTohumu();
  const oneriler = useMemo(() => gunlukOneriler(tumu, israf, 3, gun), [tumu, israf, gun]);
  const tuketim = useMemo(() => tuketimIstatistik(hareketler, 30).slice(0, 6), [hareketler]);
  const ucuz = useMemo(
    () => tumu.filter((e) => e.maliyet.porsiyonBasi !== null).sort((a, b) => (a.maliyet.porsiyonBasi as number) - (b.maliyet.porsiyonBasi as number)).slice(0, 6),
    [tumu]
  );
  const karli = useMemo(
    () => tumu.filter((e) => e.maliyet.brutMarjYuzde !== null).sort((a, b) => (b.maliyet.brutMarjYuzde as number) - (a.maliyet.brutMarjYuzde as number)).slice(0, 5),
    [tumu]
  );
  // Malzeme seçimi bu değerleri değiştirmez: yalnızca fiyat/stok değişince hesaplanır.
  const malzemeSayi = MALZEME_SAYISI;
  const fiyatli = useMemo(() => Object.keys(MALZEME_ADLARI).filter((id) => kayitSec(fiyatlar[id])).length, [fiyatlar]);
  const hazirSayi = useMemo(() => tumu.filter((e) => e.hazir).length, [tumu]);

  // ── Kaydırma hedefleri ──
  // Alt bileşenlere giden işlevler kararlıdır (memo'lu bileşenler her seçimde yeniden çizilmesin).
  const seciciyeGit = useCallback(() => {
    kaydir.current?.scrollTo({ y: Math.max(0, studyoY.current - 60), animated: !azalt });
    setTimeout(() => giris.current?.focus(), 450);
  }, [azalt]);
  const sonuclaraGit = useCallback(() => kaydir.current?.scrollTo({ y: Math.max(0, sonucY.current - 70), animated: !azalt }), [azalt]);
  const kaseyeGit = useCallback(() => gorunumeKaydir(tezgah, azalt), [azalt]);
  // Tabak oluştuktan sonra sonuçlara bir kez kaydırılır (kullanıcı tabağı görsün diye kısa bir gecikmeyle).
  const tabakHazir = useCallback(() => {
    if (kaydirildi.current) return;
    kaydirildi.current = true;
    setTimeout(sonuclaraGit, azalt ? 0 : 900);
  }, [azalt, sonuclaraGit]);
  useEffect(() => {
    if (params.odak === 'secici') {
      const t = setTimeout(seciciyeGit, 300);
      return () => clearTimeout(t);
    }
  }, [params.z]);

  // ── Tarif oluşturma: mevcut /api/sor uç noktası (Gemini) ──
  const olustur = async () => {
    if (!secili.length || uretim.durum === 'yukleniyor') return;
    const malzemeler = [...secili];
    const sec = { ...secenek };
    const t0 = Date.now();
    kaydirildi.current = false;
    // Aşama 1 (gerçek yerel iş): arşivde seçilen malzemelerden en az birini içeren tarifleri say.
    const a0 = performance.now();
    const secilenKume = new Set(malzemeler);
    const aday = TARIFLER.reduce((n, t) => (t.malzemeler.some((m) => secilenKume.has(m.malzemeId)) ? n + 1 : n), 0);
    let olcum: UretimOlcumu = { aday, taranan: TARIFLER.length, arsivMs: performance.now() - a0 };
    setUretim({ durum: 'yukleniyor', malzemeler, secenek: sec, baslangic: t0, olcum });
    // Mobilde kase görünür alana gelir: karıştırma ve tabağa dönüşüm orada izlenir.
    if (!genis) setTimeout(kaseyeGit, 60);
    const adlar = malzemeler.map((id) => MALZEME_ADLARI[id]);
    const istek = [sec.porsiyon ? `${sec.porsiyon} kişilik` : '', sec.azamiSure ? `en fazla ${sec.azamiSure} dakikada hazırlanabilen` : '', sec.kategori ? `${sec.kategori} türünde` : ''].filter(Boolean).join(', ');
    const soru = `Elimde şu malzemeler var: ${adlar.join(', ')}. Bu malzemelerle ${istek ? istek + ' ' : ''}hangi tarifleri yapabilirim? Seçtiğim malzemeleri en çok kullanan tarifleri öner ve kısaca nedenini açıkla.`;
    const filtre = {
      ...(sec.porsiyon ? { porsiyon: sec.porsiyon } : {}),
      ...(sec.azamiSure ? { azamiSure: sec.azamiSure } : {}),
      ...(sec.kategori ? { kategori: sec.kategori } : {}),
      ...(sec.butce !== null ? { butce: sec.butce } : {}),
    };
    const stokGonder = kullanilabilir.map((x) => ({ malzemeId: x.malzemeId, malzeme: x.malzeme, miktar_kg: x.miktar_kg, son_kullanma: x.son_kullanma }));

    let veri: ApiYanit = {};
    let hata: string | null = null;
    try {
      // Aynı seçim 5 dk içinde önbellekten gelir; Gemini kotası boşuna harcanmaz. Sunucu en geç ~10 sn'de yanıt verir.
      const i0 = performance.now();
      const res = await sorGonder({ soru, stok: stokGonder, manuel, satis: satisFiyatlari, filtre, secilen: malzemeler }, 20_000);
      olcum = { ...olcum, istekMs: performance.now() - i0, onbellekten: !!res.onbellekten };
      setUretim((u) => (u.durum === 'yukleniyor' && u.baslangic === t0 ? { ...u, olcum } : u));
      const d0 = performance.now();
      veri = res.veri as ApiYanit;
      if (!res.ok) hata = sunucuHataMesaji(res.status, veri.hata);
      else if (veri.hata) hata = veri.hata;
      else if (!sorYanitiGecerli(veri)) hata = BICIMSIZ_YANIT;
      olcum = { ...olcum, dogrulamaMs: performance.now() - d0 };
    } catch (e) {
      const m = e instanceof Error ? `${e.name} ${e.message}` : '';
      hata = /abort/i.test(m) ? 'İstek 20 saniyede yanıtlanmadı.' : 'Sunucuya bağlanılamadı; internet bağlantını kontrol et.';
      olcum = { ...olcum, istekMs: olcum.istekMs ?? performance.now() - a0, dogrulamaMs: olcum.dogrulamaMs ?? 0 };
    }
    // Sunucuya hiç ulaşılamadıysa öneriler cihazda aynı algoritmayla sıralanır (yapay zekâ yorumu üretilmez).
    if (hata) {
      const yerel = algoritmikYanit({ soru, fiyatlar, stok: stokGonder, filtre, secilenMalzemeler: malzemeler, satisFiyatlari }, hata);
      veri = { cevap: '', kaynak: 'algoritma', tarifIdleri: yerel.tarifIdleri, gerekceler: yerel.gerekceler, yzHatasi: hata };
    }
    const algoritma = veri.kaynak === 'algoritma';
    setUretim({
      durum: 'tamam',
      malzemeler,
      secenek: sec,
      // Uygun tarif yoksa bilgi mesajını sonuç bölümü gösterir (aynı mesaj iki kez yazılmasın).
      cevap: algoritma || veri.uygunYok ? null : veri.cevap || null,
      kaynak: veri.kaynak ?? null,
      aiIdleri: (veri.tarifIdleri ?? []).filter((id) => TARIFLER.some((t) => t.id === id)),
      gerekceler: veri.gerekceler ?? {},
      hata: algoritma ? veri.yzHatasi ?? 'Yapay zekâ yanıtı alınamadı.' : null,
      olcum,
    });
  };

  // olustur her render'da yeni kapanış üretir (güncel seçimleri okur); dışarıya kararlı bir sarmalayıcı verilir.
  const olusturRef = useRef(olustur);
  olusturRef.current = olustur;
  const olusturSabit = useCallback(() => {
    void olusturRef.current();
  }, []);
  const mobilOlustur = useCallback(() => {
    void olusturRef.current();
    kaseyeGit();
  }, [kaseyeGit]);
  const heroOzet = useMemo(
    () => ({ tarif: TARIFLER.length, fiyatli, malzeme: malzemeSayi, hazir: hazirSayi, yukleniyor: !hazir || fiyatDurum.yukleniyor }),
    [fiyatli, malzemeSayi, hazirSayi, hazir, fiyatDurum.yukleniyor]
  );
  const durumVerisi = useMemo(
    () => ({
      stokDegeri: deger.toplam,
      stokHesaplanamadi: deger.fiyatli === 0 && deger.fiyatsiz.length > 0,
      fiyatsizKalem: deger.fiyatsiz.length,
      hazirSayi,
      tarifSayi: TARIFLER.length,
      fiyatli,
      malzemeSayi,
      oneriler,
      israf,
      ucuz: ucuz.map((e) => ({ etiket: e.tarif.ad, deger: e.maliyet.porsiyonBasi as number })),
      kategoriDeger: Object.entries(deger.kategoriler)
        .sort((a, b) => b[1] - a[1])
        .map(([etiket, d]) => ({ etiket, deger: Math.round(d * 100) / 100 })),
      tuketim: tuketim.map((t) => ({ etiket: t.malzeme, deger: Math.round(t.kg * 1000) / 1000 })),
      karli: karli.map((e) => ({ etiket: e.tarif.ad, deger: e.maliyet.brutMarjYuzde as number })),
    }),
    [deger, hazirSayi, fiyatli, malzemeSayi, oneriler, israf, ucuz, tuketim, karli]
  );

  return (
    <View style={{ flex: 1, backgroundColor: R.arkaplan }}>
      <UcusSaglayici>
      <Sahne ref={kaydir} contentContainerStyle={{ paddingBottom: 0 }}>
        <Olcum id="Vitrin"><Vitrin /></Olcum>
        <Olcum id="Hero"><Hero ozet={heroOzet} /></Olcum>
        <View onLayout={(e) => (studyoY.current = e.nativeEvent.layout.y)}>
          <Olcum id="Stüdyo (kiler + tezgâh)"><TarifStudyosu
            ref={giris}
            secili={secili}
            setSecili={setSecili}
            secenek={secenek}
            setSecenek={setSecenek}
            uretim={uretim}
            ilkTarif={ilkTarif}
            olustur={olusturSabit}
            tabakHazir={tabakHazir}
            sonuclaraGit={sonuclaraGit}
            ctaGorunur={setCtaGorunur}
            tezgahRef={tezgah}
          /></Olcum>
        </View>
        <View onLayout={(e) => (sonucY.current = e.nativeEvent.layout.y)}>
          <Olcum id="Tarif sonuçları"><TarifSonuclari uretim={uretim} maliyetler={sonucMaliyetleri} tekrar={olusturSabit} duzenle={seciciyeGit} /></Olcum>
        </View>
        <Olcum id="Mutfağın bugünü"><MutfakDurumu v={durumVerisi} /></Olcum>
        <Olcum id="Nasıl çalışır"><NasilCalisir /></Olcum>
        <Altbilgi />
      </Sahne>
      <MobilKaseCubugu
        secili={secili}
        yukleniyor={uretim.durum === 'yukleniyor'}
        gizli={ctaGorunur}
        kaseyeGit={kaseyeGit}
        olustur={mobilOlustur}
      />
      </UcusSaglayici>
    </View>
  );
}
