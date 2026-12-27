/**
 * Adım adım pişirme modu (V2): tam ekran, büyük yazı, adım gezintisi, adımdaki süreden algılanan zamanlayıcılar,
 * serbest zamanlayıcı ve malzeme çekmecesi. Süreler yalnızca tarif adımının kendi metninden okunur; uydurma süre yoktur.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, Vibration, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { Easing, FadeIn, FadeInLeft, FadeInRight, FadeOut, cancelAnimation, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { AdimSahnesi } from './AdimSahnesi';
import { kategoriTuru } from '../../gorsel/parcalar';
import { adimMalzemeleri, adimTeknigi } from '../../lib/sinema';
import { Ionicons } from '../../lib/ikon';
import { useWindowDimensions } from '../../lib/pencere';
import { YARICAP, YAZI } from '../../lib/tema';
import { useUygulama } from '../../lib/uygulama';
import { useHareketAzalt, WEB } from '../../lib/hareket';
import { surelerOku, sureYaz } from '../../lib/sureOku';

const HalkaDaire = Animated.createAnimatedComponent(Circle);

/**
 * Dairesel zamanlayıcı: halka kalan süreyi gösterir ve gerçek bitişe doğru DOĞRUSAL (60 FPS) azalır.
 * Çalışırken bitiş zamanından, duraklatılmışken kalan süreden hesaplanır; yapay ilerleme yoktur.
 */
function HalkaZamanlayici({ toplamMs, bitis, kalanMs, bitti, boyut = 58, renk, iz, children }: { toplamMs: number; bitis: number | null; kalanMs: number; bitti: boolean; boyut?: number; renk: string; iz: string; children?: React.ReactNode }) {
  const azalt = useHareketAzalt();
  const v = useSharedValue(0); // 0: dolu halka, 1: boş
  const r = boyut / 2 - 4;
  const C = 2 * Math.PI * r;
  useEffect(() => {
    cancelAnimation(v);
    const kalan = bitti ? 0 : bitis !== null ? Math.max(0, bitis - Date.now()) : kalanMs;
    const gecen = toplamMs ? 1 - kalan / toplamMs : 1;
    v.value = Math.min(1, Math.max(0, gecen));
    if (!azalt && !bitti && bitis !== null && kalan > 0) v.value = withTiming(1, { duration: kalan, easing: Easing.linear });
  }, [bitis, bitti, kalanMs, toplamMs, azalt]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: C * v.value }));
  return (
    <View style={{ width: boyut, height: boyut, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={boyut} height={boyut} style={{ position: 'absolute' }}>
        <Circle cx={boyut / 2} cy={boyut / 2} r={r} stroke={iz} strokeWidth={5} fill="none" />
        <HalkaDaire cx={boyut / 2} cy={boyut / 2} r={r} stroke={renk} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={C} animatedProps={props} rotation={-90} origin={`${boyut / 2}, ${boyut / 2}`} />
      </Svg>
      {children}
    </View>
  );
}

/** İlerleme parçası: dolum 300 ms'de yumuşakça akar. */
function IlerlemeParcasi({ dolu, aktif, onPress, etiket, renkDolu, renkAktif }: { dolu: boolean; aktif: boolean; onPress: () => void; etiket: string; renkDolu: string; renkAktif: string }) {
  const v = useSharedValue(dolu ? 1 : 0);
  useEffect(() => {
    v.value = withTiming(dolu ? 1 : 0, { duration: 300, easing: Easing.out(Easing.cubic) });
  }, [dolu]);
  const dolgu = useAnimatedStyle(() => ({ width: `${v.value * 100}%` as `${number}%` }));
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityLabel={etiket} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: aktif && !dolu ? renkAktif : 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', borderRadius: 3, backgroundColor: renkDolu }, dolgu]} />
    </Pressable>
  );
}

export interface PisirmeMalzeme {
  ad: string;
  miktar: string;
}

interface Zamanlayici {
  id: number;
  etiket: string;
  toplamMs: number;
  /** Çalışırken bitiş zamanı (ms), duraklatılmışken null */
  bitis: number | null;
  /** Duraklatılmışken kalan süre */
  kalanMs: number;
  bitti: boolean;
}

function bip() {
  try {
    Vibration.vibrate([300, 150, 300, 150, 500]);
  } catch {}
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  if (WEB && typeof window !== 'undefined') {
    try {
      const AC = (window as any).AudioContext ?? (window as any).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      [0, 0.3, 0.6].forEach((g) => {
        const o = ctx.createOscillator();
        const v = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 880;
        v.gain.value = 0.12;
        o.connect(v);
        v.connect(ctx.destination);
        o.start(ctx.currentTime + g);
        o.stop(ctx.currentTime + g + 0.18);
      });
    } catch {}
  }
}

function DugmeK({ ikon, etiket, onPress, kapali, dolgu }: { ikon: React.ComponentProps<typeof Ionicons>['name']; etiket: string; onPress: () => void; kapali?: boolean; dolgu?: boolean }) {
  const { R } = useUygulama();
  return (
    <Pressable onPress={onPress} disabled={kapali} accessibilityRole="button" accessibilityLabel={etiket} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 56, paddingHorizontal: 22, borderRadius: 999, backgroundColor: dolgu ? R.terracotta : 'rgba(255,255,255,0.1)', opacity: kapali ? 0.35 : 1, flex: dolgu ? 2 : 1 }}>
      <Ionicons name={ikon} size={20} color="#FFFFFF" />
      <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF', fontFamily: YAZI.govde }}>{etiket}</Text>
    </Pressable>
  );
}

export function PisirmeModu({ gorunur, ad, adimlar, malzemeler, porsiyon, onKapat, onPisir, tarifMalzemeleri = [], kategori = 'Ana Yemek' }: { gorunur: boolean; ad: string; adimlar: string[]; malzemeler: PisirmeMalzeme[]; porsiyon: number; onKapat: () => void; onPisir: () => void; tarifMalzemeleri?: { malzemeId: string; ad: string }[]; kategori?: string }) {
  const { R } = useUygulama();
  const azalt = useHareketAzalt();
  const { width } = useWindowDimensions();
  const genis = width >= 820;
  const [adim, setAdim] = useState(0);
  const [yon, setYon] = useState<1 | -1>(1);
  const [cekmece, setCekmece] = useState(false);
  const [zl, setZl] = useState<Zamanlayici[]>([]);
  const [simdi, setSimdi] = useState(0);
  const sayac = useRef(1);
  const toplam = adimlar.length;
  const bitisEkrani = adim >= toplam;

  useEffect(() => {
    if (gorunur) {
      setAdim(0);
      setCekmece(false);
    }
  }, [gorunur]);

  // Tek ortak ticker: yalnızca çalışan zamanlayıcı varken döner.
  const calisan = zl.some((z) => z.bitis !== null && !z.bitti);
  useEffect(() => {
    if (!calisan) return;
    setSimdi(Date.now());
    const t = setInterval(() => {
      const n = Date.now();
      setSimdi(n);
      setZl((liste) => {
        let degisti = false;
        const yeni = liste.map((z) => {
          if (z.bitis !== null && !z.bitti && n >= z.bitis) {
            degisti = true;
            bip();
            return { ...z, bitis: null, kalanMs: 0, bitti: true };
          }
          return z;
        });
        return degisti ? yeni : liste;
      });
    }, 250);
    return () => clearInterval(t);
  }, [calisan]);

  const ekle = useCallback((saniye: number, etiket: string) => {
    setZl((l) => (l.length >= 4 ? l : [...l, { id: sayac.current++, etiket, toplamMs: saniye * 1000, bitis: Date.now() + saniye * 1000, kalanMs: saniye * 1000, bitti: false }]));
  }, []);
  const duraklatDevam = (id: number) =>
    setZl((l) => l.map((z) => (z.id !== id || z.bitti ? z : z.bitis !== null ? { ...z, kalanMs: Math.max(0, z.bitis - Date.now()), bitis: null } : { ...z, bitis: Date.now() + z.kalanMs })));
  const sil = (id: number) => setZl((l) => l.filter((z) => z.id !== id));

  const ileri = useCallback(() => {
    setYon(1);
    setAdim((a) => Math.min(toplam, a + 1));
  }, [toplam]);
  const geri = useCallback(() => {
    setYon(-1);
    setAdim((a) => Math.max(0, a - 1));
  }, []);
  const git = useCallback((i: number) => {
    setYon(i >= adim ? 1 : -1);
    setAdim(i);
  }, [adim]);
  useEffect(() => {
    if (!gorunur || !WEB || typeof window === 'undefined') return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        ileri();
      } else if (e.key === 'ArrowLeft') geri();
      else if (e.key === 'Escape') onKapat();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [gorunur, ileri, geri, onKapat]);

  const metin = adimlar[adim] ?? '';
  const sureler = useMemo(() => surelerOku(metin), [metin]);
  const teknik = useMemo(() => adimTeknigi(metin), [metin]);
  const adimMalz = useMemo(() => adimMalzemeleri(metin, tarifMalzemeleri), [metin, tarifMalzemeleri]);
  const derece = useMemo(() => (metin.match(/(\d{2,3})\s*(?:°\s*C|derece)/iu)?.[1] ? `${metin.match(/(\d{2,3})\s*(?:°\s*C|derece)/iu)![1]}°C` : null), [metin]);
  const yuzde = toplam ? Math.min(100, Math.round((adim / toplam) * 100)) : 0;
  const ZEMIN = '#17110C';
  const KREM = '#FBF3E4';

  return (
    <Modal visible={gorunur} animationType={azalt ? 'none' : 'fade'} onRequestClose={onKapat} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: ZEMIN }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', letterSpacing: 2, color: R.terracottaAcik, fontFamily: YAZI.govde }}>PİŞİRME MODU · {porsiyon} PORSİYON</Text>
              <Text numberOfLines={1} style={{ fontFamily: YAZI.gosteri, fontSize: 22, color: KREM }}>{ad}</Text>
            </View>
            <Pressable onPress={() => setCekmece((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: cekmece }} accessibilityLabel="Malzemeler" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 44, borderRadius: 22, backgroundColor: cekmece ? R.terracotta : 'rgba(255,255,255,0.1)' }}>
              <Ionicons name="list-outline" size={18} color="#FFFFFF" />
              {genis ? <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13, fontFamily: YAZI.govde }}>Malzemeler</Text> : null}
            </Pressable>
            <Pressable onPress={onKapat} accessibilityRole="button" accessibilityLabel="Pişirme modunu kapat" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </Pressable>
          </View>
          <View accessibilityRole="progressbar" accessibilityLabel={`Adım ${Math.min(adim + 1, toplam)} / ${toplam}`} style={{ flexDirection: 'row', gap: 4 }}>
            {adimlar.map((_, i) => (
              <IlerlemeParcasi key={i} dolu={i < adim} aktif={i === adim && !bitisEkrani} onPress={() => git(i)} etiket={`${i + 1}. adıma git`} renkDolu={R.terracotta} renkAktif={R.terracottaAcik} />
            ))}
          </View>
        </View>

        <View style={{ flex: 1, flexDirection: genis ? 'row' : 'column' }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: genis ? 48 : 22, gap: 20, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
            {bitisEkrani ? (
              <Animated.View entering={azalt ? undefined : FadeIn.duration(400)} style={{ gap: 16, alignItems: 'flex-start' }}>
                <Text style={{ fontFamily: YAZI.gosteri, fontSize: genis ? 56 : 40, lineHeight: genis ? 62 : 46, color: KREM }}>Afiyet olsun.</Text>
                <Text style={{ fontSize: 17, lineHeight: 26, color: 'rgba(251,243,228,0.8)', fontFamily: YAZI.govde }}>Tüm {toplam} adımı tamamladın. İstersen kullandığın malzemeleri stoktan düşebilirsin.</Text>
                <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', width: '100%' }}>
                  <DugmeK ikon="flame-outline" etiket="Pişirdim, stoktan düş" onPress={() => { onKapat(); onPisir(); }} dolgu />
                  <DugmeK ikon="arrow-back" etiket="Son adıma dön" onPress={geri} />
                </View>
              </Animated.View>
            ) : (
              <Animated.View key={adim} entering={azalt ? undefined : (yon === 1 ? FadeInRight : FadeInLeft).duration(380).easing(Easing.out(Easing.cubic))} style={{ gap: 18 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <Text style={{ fontFamily: YAZI.gosteri, fontSize: genis ? 92 : 64, lineHeight: genis ? 96 : 66, color: R.terracotta }}>{adim + 1}<Text style={{ fontSize: genis ? 28 : 20, color: 'rgba(251,243,228,0.4)', fontFamily: YAZI.govde }}> / {toplam}</Text></Text>
                  <AdimSahnesi teknik={teknik} malzemeIdleri={adimMalz} derece={derece} boyut={genis ? 210 : 128} tur={kategoriTuru(kategori)} />
                </View>
                <Text style={{ fontSize: genis ? 32 : 24, lineHeight: genis ? 45 : 35, color: KREM, fontFamily: YAZI.govde, fontWeight: '500' }}>{metin}</Text>
                {sureler.length ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                    {sureler.map((x) => (
                      <Pressable key={x.saniye} onPress={() => ekle(x.saniye, `Adım ${adim + 1}`)} disabled={zl.length >= 4} accessibilityRole="button" accessibilityLabel={`${x.yazi} için zamanlayıcı başlat`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, height: 50, borderRadius: 25, backgroundColor: R.safran, opacity: zl.length >= 4 ? 0.4 : 1 }}>
                        <Ionicons name="timer-outline" size={20} color="#1B1208" />
                        <Text style={{ fontSize: 15, fontWeight: '800', color: '#1B1208', fontFamily: YAZI.govde }}>{x.yazi} · başlat</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </Animated.View>
            )}
          </ScrollView>

          {cekmece ? (
            <Animated.View entering={azalt ? undefined : FadeIn.duration(220)} exiting={azalt ? undefined : FadeOut.duration(150)} style={{ width: genis ? 340 : '100%', maxHeight: genis ? undefined : 260, backgroundColor: 'rgba(255,255,255,0.06)', borderTopWidth: genis ? 0 : 1, borderLeftWidth: genis ? 1 : 0, borderColor: 'rgba(255,255,255,0.12)' }}>
              <ScrollView contentContainerStyle={{ padding: 18, gap: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1.6, color: R.terracottaAcik, fontFamily: YAZI.govde }}>MALZEMELER · {porsiyon} PORSİYON</Text>
                {malzemeler.map((m) => (
                  <View key={m.ad} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)', paddingBottom: 8 }}>
                    <Text style={{ flex: 1, color: KREM, fontSize: 15, fontFamily: YAZI.govde }}>{m.ad}</Text>
                    <Text style={{ color: 'rgba(251,243,228,0.7)', fontSize: 14, fontWeight: '700', fontFamily: YAZI.govde }}>{m.miktar}</Text>
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
          ) : null}
        </View>

        {/* Zamanlayıcılar */}
        <View style={{ paddingHorizontal: 20, gap: 10, paddingBottom: 6 }}>
          {zl.map((z) => {
            const kalan = z.bitti ? 0 : z.bitis !== null ? Math.max(0, z.bitis - (simdi || Date.now())) : z.kalanMs;
            const oran = z.toplamMs ? 1 - kalan / z.toplamMs : 1;
            return (
              <View key={z.id} accessibilityLiveRegion={z.bitti ? 'assertive' : 'none'} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: YARICAP.l, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: z.bitti ? R.terracotta : 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                <HalkaZamanlayici toplamMs={z.toplamMs} bitis={z.bitis} kalanMs={z.kalanMs} bitti={z.bitti} renk={z.bitti ? '#FFFFFF' : R.safran} iz="rgba(255,255,255,0.18)">
                  <Ionicons name={z.bitti ? 'alarm' : 'timer-outline'} size={20} color="#FFFFFF" />
                </HalkaZamanlayici>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 1, color: 'rgba(255,255,255,0.75)', fontFamily: YAZI.govde }}>{z.etiket.toLocaleUpperCase('tr')}{z.bitti ? ' · SÜRE DOLDU' : z.bitis === null ? ' · DURAKLATILDI' : ''}</Text>
                  <Text style={{ fontFamily: YAZI.gosteri, fontSize: 28, lineHeight: 32, color: '#FFFFFF' }}>{z.bitti ? '00:00' : sureYaz(kalan)}</Text>
                </View>
                {!z.bitti ? (
                  <Pressable onPress={() => duraklatDevam(z.id)} accessibilityRole="button" accessibilityLabel={z.bitis === null ? 'Devam et' : 'Duraklat'} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={z.bitis === null ? 'play' : 'pause'} size={20} color="#FFFFFF" />
                  </Pressable>
                ) : null}
                <Pressable onPress={() => sil(z.id)} accessibilityRole="button" accessibilityLabel={z.bitti ? 'Alarmı kapat' : 'Zamanlayıcıyı sil'} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="close" size={20} color="#FFFFFF" />
                </Pressable>
              </View>
            );
          })}
          {!bitisEkrani && zl.length < 4 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: 'rgba(251,243,228,0.6)', fontFamily: YAZI.govde }}>Serbest zamanlayıcı:</Text>
              {[1, 5, 10, 15].map((d) => (
                <Pressable key={d} onPress={() => ekle(d * 60, `${d} dk`)} accessibilityRole="button" accessibilityLabel={`${d} dakikalık zamanlayıcı başlat`} style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13, fontFamily: YAZI.govde }}>{d} dk</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        {!bitisEkrani ? (
          <View style={{ flexDirection: 'row', gap: 10, padding: 20, paddingTop: 10 }}>
            <DugmeK ikon="arrow-back" etiket="Geri" onPress={geri} kapali={adim === 0} />
            <DugmeK ikon={adim === toplam - 1 ? 'checkmark' : 'arrow-forward'} etiket={adim === toplam - 1 ? 'Bitir' : 'Sonraki adım'} onPress={ileri} dolgu />
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
