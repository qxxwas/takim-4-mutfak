// Performans yöneticisi: web'de gerçek kare sürelerini ölçer, cihaz zorlanıyorsa sinematik efektleri otomatik azaltır.
// Hesap mantığı performansHesap.ts'tedir (test edilir). Yerel (Android/iOS) uygulamada kademe 'tam' kalır;
// "hareketi azalt" tercihi ayrıca useHareketAzalt ile uygulanır.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { baslangicSeviyesi, efektButcesi, seviyeHesapla, type PerfSeviye } from './performansHesap';

export type { PerfSeviye };
export { efektButcesi };

let seviye: PerfSeviye = 'tam';
let basladi = false;
const dinleyiciler = new Set<() => void>();

function ayarla(s: PerfSeviye) {
  if (s === seviye) return;
  seviye = s;
  dinleyiciler.forEach((f) => f());
}

function olcumuBaslat() {
  if (basladi || Platform.OS !== 'web' || typeof window === 'undefined' || typeof requestAnimationFrame === 'undefined') return;
  basladi = true;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  ayarla(seviyeHesapla([], baslangicSeviyesi({ cekirdek: nav.hardwareConcurrency, bellekGb: nav.deviceMemory, veriTasarrufu: nav.connection?.saveData })));
  // Elle zorlama (test/hata ayıklama): ?perf=dusuk|orta|tam
  const zorla = new URLSearchParams(window.location.search).get('perf');
  if (zorla === 'dusuk' || zorla === 'orta' || zorla === 'tam') {
    ayarla(zorla);
    if (zorla !== 'tam') return;
  }
  // Başlangıç yüklemesi (ağ, çözümleme) kare sürelerini bozar: 3 sn sonra 90 karelik pencerelerle ölçülür.
  const pencere = () => {
    const kareler: number[] = [];
    let onceki = 0;
    const kare = (t: number) => {
      if (onceki) kareler.push(t - onceki);
      onceki = t;
      if (kareler.length < 90) requestAnimationFrame(kare);
      else {
        ayarla(seviyeHesapla(kareler, seviye));
        if (seviye !== 'dusuk') setTimeout(pencere, 15000);
      }
    };
    requestAnimationFrame(kare);
  };
  setTimeout(pencere, 3000);
}

const abone = (f: () => void) => {
  dinleyiciler.add(f);
  olcumuBaslat();
  return () => {
    dinleyiciler.delete(f);
  };
};

/** Geçerli performans kademesi. Sunucu çıktısında ve ilk çizimde 'tam'. */
export function usePerf(): PerfSeviye {
  return useSyncExternalStore(abone, () => seviye, () => 'tam' as PerfSeviye);
}

/** Test/hata ayıklama: kademeyi elle zorlar (örn. ?perf=dusuk). */
export function perfZorla(s: PerfSeviye) {
  ayarla(s);
}
