// Tüm tariflerin stok/fiyat eşleşmesi (uyum, eksikler, maliyet) birden çok ekranda kullanılır.
// Hesap pahalı olduğundan (tarif sayısı × malzeme) aynı stok/fiyat girdisi için bir kez yapılır ve ekranlar arasında paylaşılır.
import { useMemo } from 'react';
import { eslestir, type EslesmeSonucu } from './eslestirme';
import { kullanilabilirStok } from './stokIslem';
import { KATEGORI_BY_ID, TARIFLER, useUygulama } from './uygulama';

type Girdi = { stok: unknown; fiyatlar: unknown; satis: unknown; gun: string };
let son: (Girdi & { sonuc: EslesmeSonucu[] }) | null = null;

export function tumEslesmeler(
  stok: Parameters<typeof kullanilabilirStok>[0] & Parameters<typeof eslestir>[1],
  fiyatlar: Parameters<typeof eslestir>[2],
  satisFiyatlari: Record<string, number>
): EslesmeSonucu[] {
  // SKT hesabı güne bağlıdır: gün değişince önbellek geçersiz olur.
  const gun = new Date().toDateString();
  if (son && son.stok === stok && son.fiyatlar === fiyatlar && son.satis === satisFiyatlari && son.gun === gun) return son.sonuc;
  const sonuc = eslestir(TARIFLER, kullanilabilirStok(stok), fiyatlar, { satisFiyatlari, kategoriById: KATEGORI_BY_ID });
  son = { stok, fiyatlar, satis: satisFiyatlari, gun, sonuc };
  return sonuc;
}

/** Uygulama durumundaki stok ve fiyatlarla tüm tariflerin eşleşmesi (paylaşılan önbellekten). */
export function useTumEslesmeler(): EslesmeSonucu[] {
  const { stok, fiyatlar, satisFiyatlari } = useUygulama();
  return useMemo(() => tumEslesmeler(stok, fiyatlar, satisFiyatlari), [stok, fiyatlar, satisFiyatlari]);
}
