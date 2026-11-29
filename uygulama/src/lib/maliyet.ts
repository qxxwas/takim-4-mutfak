// Maliyet hesaplama - yalnızca TypeScript, Gemini'ye hesaplatılmaz.
// Formül: (gram / 1000) * kg_fiyat, toplam porsiyon sayısına bölünür.

export interface TarifMalzemeItem {
  ad: string;
  gram: number;
  malzemeId: string;
}

export interface StokItem {
  malzeme: string;
  miktar_kg: number;
  son_kullanma: string;
  kg_fiyat: number;
  malzemeId: string;
  kategori: string;
  alerjenler: string[];
}

export interface MalzemeMaliyetDetay {
  ad: string;
  gram: number;
  kgFiyat: number | null;
  maliyet: number | null;
  eksikStok: boolean;
  eksikGram: number;
}

export interface TarifMaliyetSonuc {
  toplamMaliyet: number | null;
  porsiyonBasiMaliyet: number | null;
  eksikFiyatMalzemeler: string[];
  eksikStokMalzemeler: string[];
  detaylar: MalzemeMaliyetDetay[];
  uyari: string | null;
}

export function porsiyonMaliyetiHesapla(
  malzemeler: TarifMalzemeItem[],
  porsiyonSayisi: number,
  stok: StokItem[]
): TarifMaliyetSonuc {
  const stokHarita = new Map<string, StokItem>();
  const stokAdHarita = new Map<string, StokItem>();
  for (const s of stok) {
    stokHarita.set(s.malzemeId, s);
    stokAdHarita.set(s.malzeme.trim().toLowerCase(), s);
  }

  let toplam = 0;
  const eksikFiyatMalzemeler: string[] = [];
  const eksikStokMalzemeler: string[] = [];
  const detaylar: MalzemeMaliyetDetay[] = [];

  for (const m of malzemeler) {
    const kayit =
      stokHarita.get(m.malzemeId) ??
      stokAdHarita.get(m.ad.trim().toLowerCase());
    const gerekliKg = m.gram / 1000;
    const stokKg = kayit ? kayit.miktar_kg : 0;
    const eksikStok = !kayit || stokKg < gerekliKg;
    const eksikGram = eksikStok ? Math.max(0, Math.round((gerekliKg - stokKg) * 1000)) : 0;

    if (eksikStok) {
      eksikStokMalzemeler.push(`${m.ad} (${eksikGram} g eksik)`);
    }

    // Fiyatı eksik veya 0 olan malzemeyi sıfır kabul etme
    if (!kayit || typeof kayit.kg_fiyat !== 'number' || kayit.kg_fiyat <= 0) {
      eksikFiyatMalzemeler.push(m.ad);
      detaylar.push({
        ad: m.ad,
        gram: m.gram,
        kgFiyat: null,
        maliyet: null,
        eksikStok,
        eksikGram,
      });
      continue;
    }

    const kalemMaliyet = (m.gram / 1000) * kayit.kg_fiyat;
    toplam += kalemMaliyet;
    detaylar.push({
      ad: m.ad,
      gram: m.gram,
      kgFiyat: kayit.kg_fiyat,
      maliyet: kalemMaliyet,
      eksikStok,
      eksikGram,
    });
  }

  const fiyatEksikVar = eksikFiyatMalzemeler.length > 0;
  const toplamMaliyet = fiyatEksikVar ? null : toplam;
  const porsiyonBasiMaliyet =
    toplamMaliyet !== null && porsiyonSayisi > 0 ? toplamMaliyet / porsiyonSayisi : null;

  return {
    toplamMaliyet,
    porsiyonBasiMaliyet,
    eksikFiyatMalzemeler,
    eksikStokMalzemeler,
    detaylar,
    uyari: fiyatEksikVar
      ? `Fiyatı eksik malzeme var (${eksikFiyatMalzemeler.join(', ')}). Eksik fiyat sıfır kabul edilmediği için kesin maliyet hesaplanamadı.`
      : null,
  };
}
