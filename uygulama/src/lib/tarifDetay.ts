// Tarif detaylarını (adımlar, püf noktaları, alternatifler, açıklama, saklama) ihtiyaç anında yükler.
// Aynı parça tek kez indirilir; eşzamanlı istekler aynı sözü paylaşır. Bellekte en çok PARCA_SINIRI parça tutulur.
import { useEffect, useState } from 'react';
import { detayParcasiYukle } from './detayKaynak';
import { tarifBul, type Tarif, type TarifDetay } from './tarifVeri';

const PARCA_SINIRI = 12;
const parcalar = new Map<number, Promise<Record<string, TarifDetay>>>();

function parcaGetir(parca: number): Promise<Record<string, TarifDetay>> {
  let p = parcalar.get(parca);
  if (p) {
    // LRU: son kullanılanı sona taşı
    parcalar.delete(parca);
    parcalar.set(parca, p);
    return p;
  }
  p = detayParcasiYukle(parca).catch((e) => {
    parcalar.delete(parca); // hata kalıcı olmasın; sonraki denemede yeniden istenir
    throw e;
  });
  parcalar.set(parca, p);
  while (parcalar.size > PARCA_SINIRI) parcalar.delete(parcalar.keys().next().value as number);
  return p;
}

export async function tarifDetayGetir(id: string): Promise<TarifDetay | null> {
  const t = tarifBul(id);
  if (!t) return null;
  const parca = await parcaGetir(t.parca);
  return parca[id] ?? null;
}

/** Detay yüklenmeden önce erken başlatmak için (ör. karta basıldığında). Hataları yutar. */
export function tarifDetayOnYukle(id: string): void {
  void tarifDetayGetir(id).catch(() => undefined);
}

export type DetayDurumu = { detay: TarifDetay | null; yukleniyor: boolean; hata: string | null; yeniden: () => void };

/** Bileşen içinde: `etkin` false ise hiçbir şey indirilmez (ör. kart kapalıyken). */
export function useTarifDetay(id: string | undefined, etkin = true): DetayDurumu {
  const [durum, setDurum] = useState<{ id?: string; detay: TarifDetay | null; hata: string | null; yukleniyor: boolean }>({ detay: null, hata: null, yukleniyor: false });
  const [deneme, setDeneme] = useState(0);
  useEffect(() => {
    if (!id || !etkin) return;
    let iptal = false;
    setDurum((d) => (d.id === id && d.detay ? d : { id, detay: null, hata: null, yukleniyor: true }));
    tarifDetayGetir(id)
      .then((detay) => !iptal && setDurum({ id, detay, hata: detay ? null : 'Tarif ayrıntısı bulunamadı.', yukleniyor: false }))
      .catch((e: unknown) => !iptal && setDurum({ id, detay: null, hata: e instanceof Error ? e.message : 'Tarif ayrıntıları yüklenemedi.', yukleniyor: false }));
    return () => {
      iptal = true;
    };
  }, [id, etkin, deneme]);
  const gecerli = durum.id === id;
  return {
    detay: gecerli ? durum.detay : null,
    yukleniyor: etkin && !!id && (!gecerli || durum.yukleniyor),
    hata: gecerli ? durum.hata : null,
    yeniden: () => setDeneme((n) => n + 1),
  };
}

/** Özet tarif + yüklenen detay birleşimi. */
export const detayliTarif = (t: Tarif, d: TarifDetay | null): Tarif => (d ? { ...t, ...d } : t);
