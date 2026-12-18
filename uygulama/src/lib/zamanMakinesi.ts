// Mutfak Zaman Makinesi: stoktaki ürünlerin, KULLANICININ GİRDİĞİ son kullanma tarihine göre ileri tarihlerdeki durumu.
// Burada raf ömrü TAHMİNİ yapılmaz: yalnızca girilen son kullanma tarihi ileri sarılır. Bu bir gıda güvenliği garantisi
// değildir; ürün etiketine ve saklama koşullarına uyun, şüpheli ürünü tüketmeyin.
import { sktDurum, type SktDurumu, type StokKaydi } from './stokIslem';

export const ZAMAN_NOKTALARI = [
  { gun: 0, etiket: 'Bugün' },
  { gun: 1, etiket: 'Yarın' },
  { gun: 3, etiket: '3 gün sonra' },
  { gun: 7, etiket: '1 hafta sonra' },
] as const;

export type ZamanDurumu = 'iyi' | 'yakin' | 'son-gun' | 'gecmis' | 'tarihsiz';

export interface ZamanSatiri {
  malzemeId: string;
  malzeme: string;
  miktar_kg: number;
  son_kullanma: string;
  /** Bugüne göre kalan gün (negatif: geçmiş). Tarih yoksa null. */
  kalanGun: number | null;
}

export interface ZamanKesiti {
  gun: number;
  etiket: string;
  iyi: ZamanSatiri[];
  yakin: ZamanSatiri[];
  sonGun: ZamanSatiri[];
  gecmis: ZamanSatiri[];
  tarihsiz: ZamanSatiri[];
}

export function zamanDurumu(kalanGun: number | null, ileriGun: number, yakinGun = 3): ZamanDurumu {
  if (kalanGun === null) return 'tarihsiz';
  const k = kalanGun - ileriGun;
  if (k < 0) return 'gecmis';
  if (k === 0) return 'son-gun';
  return k <= yakinGun ? 'yakin' : 'iyi';
}

/** Her zaman noktası için stok kalemlerini durumuna göre gruplar. Miktarı 0 olan kalemler dışarıda kalır. */
export function zamanKesitleri(stok: StokKaydi[], bugun: Date = new Date(), yakinGun = 3): ZamanKesiti[] {
  const satirlar: ZamanSatiri[] = stok
    .filter((s) => s.miktar_kg > 0)
    .map((s) => {
      const d = sktDurum(s.son_kullanma, bugun, yakinGun);
      return { malzemeId: s.malzemeId, malzeme: s.malzeme, miktar_kg: s.miktar_kg, son_kullanma: s.son_kullanma, kalanGun: d.gun };
    });
  return ZAMAN_NOKTALARI.map(({ gun, etiket }) => {
    const kesit: ZamanKesiti = { gun, etiket, iyi: [], yakin: [], sonGun: [], gecmis: [], tarihsiz: [] };
    for (const r of satirlar) {
      const d = zamanDurumu(r.kalanGun, gun, yakinGun);
      (d === 'iyi' ? kesit.iyi : d === 'yakin' ? kesit.yakin : d === 'son-gun' ? kesit.sonGun : d === 'gecmis' ? kesit.gecmis : kesit.tarihsiz).push(r);
    }
    for (const k of [kesit.iyi, kesit.yakin, kesit.sonGun, kesit.gecmis]) k.sort((a, b) => (a.kalanGun ?? 0) - (b.kalanGun ?? 0));
    return kesit;
  });
}

/** Önce tüketilmesi gerekenler: tarihi 7 gün içinde dolacak, henüz geçmemiş kalemler (en yakın tarih önce). */
export function oncelikliTuketim(stok: StokKaydi[], bugun: Date = new Date(), gunSiniri = 7): ZamanSatiri[] {
  const kesit = zamanKesitleri(stok, bugun)[0];
  return [...kesit.sonGun, ...kesit.yakin, ...kesit.iyi, ...kesit.gecmis.slice(0, 0)]
    .filter((r) => r.kalanGun !== null && r.kalanGun >= 0 && r.kalanGun <= gunSiniri)
    .sort((a, b) => (a.kalanGun ?? 0) - (b.kalanGun ?? 0) || a.malzeme.localeCompare(b.malzeme, 'tr'));
}

export type { SktDurumu };
