// Seçim uçuşu: bir malzeme seçildiğinde çizimi, bulunduğu yerden kayıtlı hedeflerin görünür olanına
// (stüdyodaki kasenin ağzı; mobilde alttaki kase çubuğu) yay çizerek uçar. Hiçbiri görünmüyorsa üst gezinmeye uçar.
// Yalnızca transform + opacity kullanır; "hareketi azalt" açıkken uçuş yapılmaz.
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Animated, { Easing, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { useHareketAzalt } from '../../lib/hareket';
import { MalzemeGlif } from '../../gorsel/sahneler';
import { KATEGORI_BY_ID } from '../../lib/uygulama';

export interface Kutu {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Bir görünümün pencere içindeki kutusunu ölçer (web ve mobil). */
export function olc(ref: { current: View | null }): Promise<Kutu | null> {
  return new Promise((coz) => {
    const el = ref.current as unknown as { measureInWindow?: (f: (x: number, y: number, w: number, h: number) => void) => void } | null;
    if (!el?.measureInWindow) return coz(null);
    el.measureInWindow((x, y, w, h) => coz(w || h ? { x, y, w, h } : null));
  });
}

type HedefRef = { current: View | null };
type Ctx = {
  uc: (id: string, kaynak: Kutu | null) => void;
  /** Kaseden çıkarılan malzeme: kasenin ağzından kilerdeki karosuna geri uçar (karo görünmüyorsa uçuş yapılmaz). */
  geriUc: (id: string, karo: Kutu | null) => void;
  /** Uçuş hedefi kaydeder; öncelik büyük olan (görünürse) seçilir. Dönen işlev kaydı siler. */
  hedefKaydet: (ref: HedefRef, oncelik?: number) => () => void;
};
const UcusCtx = createContext<Ctx>({ uc: () => undefined, geriUc: () => undefined, hedefKaydet: () => () => undefined });
export const useUcus = () => useContext(UcusCtx);

/**
 * Sürükle-bırak: bir malzeme karosu basılı tutulup (fare: kısa süre sürükleyip, dokunmatik: ~0,2 sn basılı tutup)
 * kaseye bırakılır. Taşınan çizim tüm ekranın üstündeki katmanda parmağı/imleci izler; bırakma bölgesi kasedir.
 * Bırakma bölgesinin üstündeyken `ustunde` 1 olur (kase parlar). Dokunma ve klavye yolu (karoya basıp uçuşla ekleme) aynen durur.
 */
type SurukleCtxTip = {
  basla: (id: string, k: Kutu, px: number, py: number) => void;
  tasi: (px: number, py: number) => void;
  birak: (px: number, py: number, kabul: (id: string) => void) => void;
  iptal: () => void;
  birakKaydet: (ref: HedefRef, oncelik?: number) => () => void;
  /** 0: bırakma bölgesi dışında / taşıma yok, 1: bölgenin üstünde */
  ustunde: SharedValue<number>;
  /** 0: taşıma yok, 1: taşınıyor */
  tasiniyor: SharedValue<number>;
};
const BOS_DEGER = { value: 0 } as SharedValue<number>;
const SurukleCtx = createContext<SurukleCtxTip>({ basla: () => undefined, tasi: () => undefined, birak: () => undefined, iptal: () => undefined, birakKaydet: () => () => undefined, ustunde: BOS_DEGER, tasiniyor: BOS_DEGER });
export const useSurukle = () => useContext(SurukleCtx);

type Ucan = { anahtar: string; id: string; k: Kutu; h: Kutu; geri?: boolean };
/** Aynı anda havada olabilecek en fazla parça. Hızlı art arda seçimlerde en eski uçuşlar düşer, animasyonlar birikmez. */
export const AZAMI_UCUS = 4;
let ucusSayac = 0;

export function UcusSaglayici({ children }: { children: ReactNode }) {
  const azalt = useHareketAzalt();
  const { width, height } = useWindowDimensions();
  const [ucanlar, setUcanlar] = useState<Ucan[]>([]);
  const hedefler = useRef<{ ref: HedefRef; oncelik: number }[]>([]);
  const kok = useRef<View>(null);

  // ── Sürükle-bırak durumu (konum paylaşılan değerlerde: taşıma sırasında yeniden çizim olmaz) ──
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const tasiniyor = useSharedValue(0);
  const ustunde = useSharedValue(0);
  const dusme = useSharedValue(0); // 1: bırakıldı ve kaseye girdi (çizim kaybolur)
  const [tasinan, setTasinan] = useState<{ id: string; boyut: number; ox: number; oy: number } | null>(null);
  const tasinanRef = useRef<typeof tasinan>(null);
  const bolge = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const kokKonum = useRef({ x: 0, y: 0 });
  const birakAlanlari = useRef<{ ref: HedefRef; oncelik: number }[]>([]);
  const birakKaydet = useCallback((ref: HedefRef, oncelik = 1) => {
    birakAlanlari.current = [...birakAlanlari.current, { ref, oncelik }].sort((a, b) => b.oncelik - a.oncelik);
    return () => {
      birakAlanlari.current = birakAlanlari.current.filter((x) => x.ref !== ref);
    };
  }, []);
  const icinde = (px: number, py: number) => {
    const b = bolge.current;
    if (!b) return false;
    const pay = 14; // kenarlara hafif tolerans (parmak payı)
    return px >= b.x - pay && px <= b.x + b.w + pay && py >= b.y - pay && py <= b.y + b.h + pay;
  };
  const basla = useCallback(
    async (id: string, k: Kutu, px: number, py: number) => {
      const [o, ...alanlar] = await Promise.all([olc(kok), ...birakAlanlari.current.map((r) => olc(r.ref))]);
      const ox = o?.x ?? 0;
      const oy = o?.y ?? 0;
      kokKonum.current = { x: ox, y: oy };
      const gorunen = alanlar.find((a) => a && a.y + a.h > 0 && a.y < height) ?? null;
      bolge.current = gorunen ? { x: gorunen.x - ox, y: gorunen.y - oy, w: gorunen.w, h: gorunen.h } : null;
      sx.value = px - ox;
      sy.value = py - oy;
      dusme.value = 0;
      ustunde.value = 0;
      const t = { id, boyut: Math.max(44, Math.min(k.w, k.h) * 1.05), ox: k.x + k.w / 2 - ox, oy: k.y + k.h / 2 - oy };
      tasinanRef.current = t;
      setTasinan(t);
      tasiniyor.value = withTiming(1, { duration: 140 });
    },
    [height]
  );
  const tasi = useCallback((px: number, py: number) => {
    sx.value = px - kokKonum.current.x;
    sy.value = py - kokKonum.current.y;
    const i = icinde(px - kokKonum.current.x, py - kokKonum.current.y) ? 1 : 0;
    if (ustunde.value !== i) ustunde.value = withTiming(i, { duration: 160 });
  }, []);
  const temizle = useCallback(() => {
    tasinanRef.current = null;
    setTasinan(null);
  }, []);
  const birak = useCallback(
    (px: number, py: number, kabul: (id: string) => void) => {
      const t = tasinanRef.current;
      if (!t) return;
      const lx = px - kokKonum.current.x;
      const ly = py - kokKonum.current.y;
      ustunde.value = withTiming(0, { duration: 200 });
      if (icinde(lx, ly)) {
        // Kabul: kasedeki parça kendi düşüşünü oynar; taşınan çizim hızla kaybolur.
        kabul(t.id);
        dusme.value = withTiming(1, { duration: 150 }, () => {
          tasiniyor.value = 0;
          runOnJS(temizle)();
        });
      } else if (azalt) {
        tasiniyor.value = 0;
        temizle();
      } else {
        // Reddedildi: karoya geri döner.
        sx.value = withSpring(t.ox, { damping: 16, stiffness: 170 });
        sy.value = withSpring(t.oy, { damping: 16, stiffness: 170 }, (ok) => {
          if (ok) {
            tasiniyor.value = withTiming(0, { duration: 120 }, () => runOnJS(temizle)());
          }
        });
      }
    },
    [azalt, temizle]
  );
  const iptal = useCallback(() => {
    tasiniyor.value = 0;
    ustunde.value = 0;
    temizle();
  }, [temizle]);
  const surukleDeger = useMemo(() => ({ basla, tasi, birak, iptal, birakKaydet, ustunde, tasiniyor }), [basla, tasi, birak, iptal, birakKaydet]);

  const hedefKaydet = useCallback((ref: HedefRef, oncelik = 0) => {
    const kayit = { ref, oncelik };
    hedefler.current = [...hedefler.current, kayit].sort((a, b) => b.oncelik - a.oncelik);
    return () => {
      hedefler.current = hedefler.current.filter((x) => x !== kayit);
    };
  }, []);

  const uc = useCallback(
    async (id: string, k: Kutu | null) => {
      if (azalt || !k) return;
      const [olcumler, o] = await Promise.all([Promise.all(hedefler.current.map((x) => olc(x.ref))), olc(kok)]);
      const h0 = olcumler.find((k) => k && k.y + k.h > 40 && k.y < height - 20) ?? null;
      // Hiçbir hedef görünmüyorsa üst gezinmedeki "Tarif oluştur" düğmesinin bölgesine uçar.
      const h = h0 ?? { x: width - 110, y: 18, w: 40, h: 40 };
      const ox = o?.x ?? 0;
      const oy = o?.y ?? 0;
      const anahtar = `${id}-${++ucusSayac}`;
      setUcanlar((u) => [...u.slice(-(AZAMI_UCUS - 1)), { anahtar, id, k: { ...k, x: k.x - ox, y: k.y - oy }, h: { ...h, x: h.x - ox, y: h.y - oy } }]);
    },
    [azalt, width, height]
  );
  const geriUc = useCallback(
    async (id: string, karo: Kutu | null) => {
      if (azalt || !karo || karo.y + karo.h < 0 || karo.y > height) return;
      const [olcumler, o] = await Promise.all([Promise.all(hedefler.current.map((x) => olc(x.ref))), olc(kok)]);
      const kaynak = olcumler.find((k) => k && k.y + k.h > 40 && k.y < height - 20) ?? null;
      if (!kaynak) return;
      const ox = o?.x ?? 0;
      const oy = o?.y ?? 0;
      const g = Math.max(30, karo.w);
      const k = { x: kaynak.x + kaynak.w / 2 - g / 2 - ox, y: kaynak.y + kaynak.h / 2 - g / 2 - oy, w: g, h: g };
      const anahtar = `${id}-geri-${++ucusSayac}`;
      setUcanlar((u) => [...u.slice(-(AZAMI_UCUS - 1)), { anahtar, id, k, h: { ...karo, x: karo.x - ox, y: karo.y - oy }, geri: true }]);
    },
    [azalt, height]
  );
  const bitti = useCallback((anahtar: string) => setUcanlar((u) => u.filter((x) => x.anahtar !== anahtar)), []);

  // Bağlam değeri kararlıdır: uçuş başlayıp bittiğinde kiler ve tezgâh yeniden çizilmez.
  const deger = useMemo(() => ({ uc, geriUc, hedefKaydet }), [uc, geriUc, hedefKaydet]);
  return (
    <UcusCtx.Provider value={deger}>
      <SurukleCtx.Provider value={surukleDeger}>
        <View ref={kok} style={{ flex: 1 }} collapsable={false}>
          {children}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50 }}>
            {ucanlar.map((u) => (
              <UcanParca key={u.anahtar} u={u} bitti={bitti} />
            ))}
            {tasinan ? <TasinanParca t={tasinan} sx={sx} sy={sy} tasiniyor={tasiniyor} ustunde={ustunde} dusme={dusme} /> : null}
          </View>
        </View>
      </SurukleCtx.Provider>
    </UcusCtx.Provider>
  );
}

const UcanParca = memo(function UcanParca({ u, bitti }: { u: Ucan; bitti: (a: string) => void }) {
  const t = useSharedValue(0);
  const boyut = Math.max(28, Math.min(u.k.w, u.k.h));
  const dx = u.h.x + u.h.w / 2 - (u.k.x + u.k.w / 2);
  const dy = u.h.y + u.h.h / 2 - (u.k.y + u.k.h / 2);
  const kavis = Math.min(180, 60 + Math.abs(dx) * 0.25);
  const sonOlcek = u.geri ? Math.max(0.3, u.h.w / boyut) : 0.35;
  useEffect(() => {
    t.value = withTiming(1, { duration: 760, easing: Easing.bezier(0.45, 0, 0.2, 1) }, (son) => {
      if (son) runOnJS(bitti)(u.anahtar);
    });
  }, []);
  const st = useAnimatedStyle(() => {
    const v = t.value;
    return {
      opacity: interpolate(v, [0, 0.08, 0.85, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: dx * v },
        { translateY: dy * v - Math.sin(Math.PI * v) * kavis },
        { rotate: `${v * (u.geri ? -240 : 300)}deg` },
        { scale: interpolate(v, [0, 0.2, 1], u.geri ? [0.8, 1.15, sonOlcek] : [1, 1.25, 0.35]) },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: u.k.x + u.k.w / 2 - boyut / 2, top: u.k.y + u.k.h / 2 - boyut / 2, width: boyut, height: boyut }, st]}>
      <MalzemeGlif id={u.id} kategori={KATEGORI_BY_ID[u.id]} boyut={boyut} />
    </Animated.View>
  );
});

/** Parmağı/imleci izleyen, havaya kaldırılmış malzeme: büyür, hafif eğilir, altında yumuşak gölge. */
function TasinanParca({ t, sx, sy, tasiniyor, ustunde, dusme }: { t: { id: string; boyut: number }; sx: SharedValue<number>; sy: SharedValue<number>; tasiniyor: SharedValue<number>; ustunde: SharedValue<number>; dusme: SharedValue<number> }) {
  const boyut = t.boyut;
  const st = useAnimatedStyle(() => ({
    opacity: 1 - dusme.value,
    transform: [
      { translateX: sx.value - boyut / 2 },
      { translateY: sy.value - boyut / 2 },
      { scale: (1 + tasiniyor.value * 0.28 + ustunde.value * 0.08) * (1 - dusme.value * 0.5) },
      { rotate: `${tasiniyor.value * -7 + ustunde.value * 5}deg` },
    ],
  }));
  const golge = useAnimatedStyle(() => ({ opacity: tasiniyor.value * 0.35, transform: [{ scale: 0.7 + tasiniyor.value * 0.25 }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: boyut, height: boyut }, st]}>
      <Animated.View style={[{ position: 'absolute', left: boyut * 0.1, top: boyut * 0.78, width: boyut * 0.8, height: boyut * 0.22, borderRadius: boyut, backgroundColor: '#000000' }, golge]} />
      <MalzemeGlif id={t.id} kategori={KATEGORI_BY_ID[t.id]} boyut={boyut} />
    </Animated.View>
  );
}
