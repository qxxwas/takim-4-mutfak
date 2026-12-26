// Seçim uçuşu: bir malzeme seçildiğinde çizimi, bulunduğu yerden kayıtlı hedeflerin görünür olanına
// (stüdyodaki kasenin ağzı; mobilde alttaki kase çubuğu) yay çizerek uçar. Hiçbiri görünmüyorsa üst gezinmeye uçar.
// Yalnızca transform + opacity kullanır; "hareketi azalt" açıkken uçuş yapılmaz.
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useWindowDimensions } from '../../lib/pencere';
import Animated, { Easing, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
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
  /** Uçuş hedefi kaydeder; öncelik büyük olan (görünürse) seçilir. Dönen işlev kaydı siler. */
  hedefKaydet: (ref: HedefRef, oncelik?: number) => () => void;
};
const UcusCtx = createContext<Ctx>({ uc: () => undefined, hedefKaydet: () => () => undefined });
export const useUcus = () => useContext(UcusCtx);

type Ucan = { anahtar: string; id: string; k: Kutu; h: Kutu };
/** Aynı anda havada olabilecek en fazla parça. Hızlı art arda seçimlerde en eski uçuşlar düşer, animasyonlar birikmez. */
export const AZAMI_UCUS = 4;
let ucusSayac = 0;

export function UcusSaglayici({ children }: { children: ReactNode }) {
  const azalt = useHareketAzalt();
  const { width, height } = useWindowDimensions();
  const [ucanlar, setUcanlar] = useState<Ucan[]>([]);
  const hedefler = useRef<{ ref: HedefRef; oncelik: number }[]>([]);
  const kok = useRef<View>(null);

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
  const bitti = useCallback((anahtar: string) => setUcanlar((u) => u.filter((x) => x.anahtar !== anahtar)), []);

  // Bağlam değeri kararlıdır: uçuş başlayıp bittiğinde kiler ve tezgâh yeniden çizilmez.
  const deger = useMemo(() => ({ uc, hedefKaydet }), [uc, hedefKaydet]);
  return (
    <UcusCtx.Provider value={deger}>
      <View ref={kok} style={{ flex: 1 }} collapsable={false}>
        {children}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50 }}>
          {ucanlar.map((u) => (
            <UcanParca key={u.anahtar} u={u} bitti={bitti} />
          ))}
        </View>
      </View>
    </UcusCtx.Provider>
  );
}

const UcanParca = memo(function UcanParca({ u, bitti }: { u: Ucan; bitti: (a: string) => void }) {
  const t = useSharedValue(0);
  const boyut = Math.max(28, Math.min(u.k.w, u.k.h));
  const dx = u.h.x + u.h.w / 2 - (u.k.x + u.k.w / 2);
  const dy = u.h.y + u.h.h / 2 - (u.k.y + u.k.h / 2);
  const kavis = Math.min(180, 60 + Math.abs(dx) * 0.25);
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
        { rotate: `${v * 300}deg` },
        { scale: interpolate(v, [0, 0.2, 1], [1, 1.25, 0.35]) },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: u.k.x + u.k.w / 2 - boyut / 2, top: u.k.y + u.k.h / 2 - boyut / 2, width: boyut, height: boyut }, st]}>
      <MalzemeGlif id={u.id} kategori={KATEGORI_BY_ID[u.id]} boyut={boyut} />
    </Animated.View>
  );
});
