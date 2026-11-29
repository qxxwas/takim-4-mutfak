// Maliyet hesaplama - yalnızca TypeScript, Gemini'ye hesaplatma
// Formül: gram / 1000 × kilogramFiyatı

import type { Tarif, StokMalzeme } from './types';

export interface MalzemeMaliyeti {
  ad: string;
  miktar: number;
  birim: string;
  maliyet: number | null;  // null: fiyat bilgisi eksik
  eksik: boolean;          // stokta yok veya yetmiyor
}

export interface TarifMaliyeti {
  tarifId: string;
  porsiyonSayisi: number;
  toplamMaliyet: number;
  porsiyonBasiMaliyet: number;
  malzemeler: MalzemeMaliyeti[];
  eksikMalzemeler: string[];
  uyari: string | null;
}

/**
 * Tarif için porsiyon başı maliyet hesaplar.
 * Fiyatı eksik malzeme için 0 kabul edilmez — uyarı verilir.
 * Maliyet hesabını Gemini yapmaz; bu fonksiyon çağrılır.
 */
export function hesaplaMaliyet(
  tarif: Tarif,
  stok: StokMalzeme[]
): TarifMaliyeti {
  const stokHarita = new Map(stok.map((m) => [m.id, m]));

  let toplamMaliyet = 0;
  let eksikFiyatVar = false;
  const malzemeMaliyetleri: MalzemeMaliyeti[] = [];
  const eksikMalzemeler: string[] = [];

  for (const mal of tarif.malzemeler) {
    const stokKaydi = stokHarita.get(mal.malzemeId);

    if (!stokKaydi) {
      // Stokta hiç kayıt yok
      malzemeMaliyetleri.push({
        ad: mal.ad,
        miktar: mal.miktar,
        birim: mal.birim,
        maliyet: null,
        eksik: true,
      });
      eksikMalzemeler.push(mal.ad);
      eksikFiyatVar = true;
      continue;
    }

    const stokMiktar = stokKaydi.miktar;
    const gerekliMiktar = mal.miktar; // gram cinsinden

    const yetmiyor = stokMiktar < gerekliMiktar;
    if (yetmiyor) {
      eksikMalzemeler.push(`${mal.ad} (eksik: ${gerekliMiktar - stokMiktar}g)`);
    }

    if (!stokKaydi.fiyatPerKg || stokKaydi.fiyatPerKg <= 0) {
      malzemeMaliyetleri.push({
        ad: mal.ad,
        miktar: mal.miktar,
        birim: mal.birim,
        maliyet: null,
        eksik: yetmiyor,
      });
      eksikFiyatVar = true;
      continue;
    }

    // gram / 1000 × kilogramFiyatı
    const maliyet = (mal.miktar / 1000) * stokKaydi.fiyatPerKg;
    toplamMaliyet += maliyet;

    malzemeMaliyetleri.push({
      ad: mal.ad,
      miktar: mal.miktar,
      birim: mal.birim,
      maliyet,
      eksik: yetmiyor,
    });
  }

  const porsiyonBasiMaliyet = tarif.porsiyonSayisi > 0
    ? toplamMaliyet / tarif.porsiyonSayisi
    : toplamMaliyet;

  return {
    tarifId: tarif.id,
    porsiyonSayisi: tarif.porsiyonSayisi,
    toplamMaliyet,
    porsiyonBasiMaliyet,
    malzemeler: malzemeMaliyetleri,
    eksikMalzemeler,
    uyari: eksikFiyatVar
      ? 'Bazı malzemelerin fiyatı eksik. Toplam maliyet tahminidir.'
      : null,
  };
}

/**
 * Stok miktarına göre hangi tariflerin yapılabileceğini filtreler.
 * Eksik malzeme de gösterilir; sadece tamamen yapılabilenler önce sıralanır.
 */
export function tarifEslestir(
  tarifler: Tarif[],
  stok: StokMalzeme[]
): Array<{ tarif: Tarif; eksikler: string[]; yapilabilir: boolean }> {
  const stokHarita = new Map(stok.map((m) => [m.id, m]));

  return tarifler
    .map((tarif) => {
      const eksikler: string[] = [];
      for (const mal of tarif.malzemeler) {
        const stokKaydi = stokHarita.get(mal.malzemeId);
        if (!stokKaydi || stokKaydi.miktar < mal.miktar) {
          const fark = stokKaydi
            ? mal.miktar - stokKaydi.miktar
            : mal.miktar;
          eksikler.push(`${mal.ad} (${fark}g eksik)`);
        }
      }
      return { tarif, eksikler, yapilabilir: eksikler.length === 0 };
    })
    .sort((a, b) => a.eksikler.length - b.eksikler.length);
}
