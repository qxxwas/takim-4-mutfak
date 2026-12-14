// Malzeme seçiminin ortak verisi: kayıtlı malzeme listesi, kategori renkleri ve stok yardımcıları.
// Arayüz, ana sayfadaki tarif stüdyosundadır (Studyo.tsx). Yalnızca katalogda kayıtlı malzemeler seçilebilir.
import { useMemo } from 'react';
import { KATEGORI_BY_ID, MALZEME_ADLARI, useUygulama } from '../../lib/uygulama';
import { kullanilabilirStok, sktDurum } from '../../lib/stokIslem';

export interface Malzeme {
  id: string;
  ad: string;
  kategori: string;
}

export const TUM_MALZEMELER: Malzeme[] = Object.entries(MALZEME_ADLARI)
  .map(([id, ad]) => ({ id, ad, kategori: KATEGORI_BY_ID[id] ?? 'Diğer' }))
  .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));

export const MALZEME_KATEGORILERI = Array.from(new Set(TUM_MALZEMELER.map((m) => m.kategori))).sort((a, b) => a.localeCompare(b, 'tr'));

export const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').trim();

export type Ayarla = (f: (s: string[]) => string[]) => void;

export const KAT_RENK: Record<string, keyof ReturnType<typeof useUygulama>['R']> = {
  Sebze: 'adacayiBg',
  Meyve: 'safranBg',
  Baharat: 'terracottaBg',
  Et: 'terracottaBg',
  Balık: 'denizBg',
  'Süt Ürünleri': 'denizBg',
  'Kuru Gıda': 'safranBg',
  Kuruyemiş: 'erikBg',
  Bakliyat: 'safranBg',
  Tahıl: 'safranBg',
  Sos: 'erikBg',
  Yağ: 'safranBg',
  Protein: 'safranBg',
};

/** Stokta olan ve son kullanma tarihi geçmemiş, kayıtlı malzemeler. */
export function useStoktakiler(): string[] {
  const { stok } = useUygulama();
  return useMemo(() => kullanilabilirStok(stok).filter((s) => s.miktar_kg > 0 && MALZEME_ADLARI[s.malzemeId]).map((s) => s.malzemeId), [stok]);
}

/** Stokta olup son kullanma tarihi bugün ya da 3 gün içinde dolan malzemeler. */
export function useSktYaklasan(): Set<string> {
  const { stok } = useUygulama();
  return useMemo(() => {
    const bugun = new Date();
    return new Set(
      stok
        .filter((s) => s.miktar_kg > 0 && s.son_kullanma)
        .filter((s) => {
          const d = sktDurum(s.son_kullanma, bugun).durum;
          return d === 'bugun' || d === 'yakin';
        })
        .map((s) => s.malzemeId)
    );
  }, [stok]);
}
