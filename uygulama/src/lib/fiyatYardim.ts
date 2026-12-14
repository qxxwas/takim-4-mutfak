// Fiyat kaydından türetilen yardımcı değerler (saf fonksiyonlar).
import { gramdanTemelBirime } from './birim';
import { etkinFiyat, kayitSec, type FiyatHaritasi, type FiyatKaydi, type Secenekler } from './fiyatMotoru';

/** Kaydın TL/kg değeri (hacimde yoğunluk, adette adet ağırlığı gerekir; yoksa null veya varsayım). */
export function kgFiyati(k: FiyatKaydi, secenek: Secenekler = {}): number | null {
  const d = gramdanTemelBirime(1000, k.paketTur, { yogunluk: k.yogunluk, adetGram: k.adetGram });
  if (!d || !(k.paketDeger > 0)) return null;
  return (etkinFiyat(k, secenek) / k.paketDeger) * d.deger;
}

/** Bir paketin kaç gram olduğu (stoğa eklerken kullanılır). Bilinmiyorsa null. */
export function paketGram(k: FiyatKaydi): number | null {
  if (k.paketTur === 'kütle') return k.paketDeger;
  if (k.paketTur === 'hacim') return k.paketDeger * (k.yogunluk && k.yogunluk > 0 ? k.yogunluk : 1);
  return k.adetGram && k.adetGram > 0 ? k.paketDeger * k.adetGram : null;
}

export interface MalzemeFiyatDurumu {
  kayit: FiyatKaydi | null;
  kgFiyat: number | null;
  kaynak: 'migros' | 'manuel' | null;
  durum: 'guncel' | 'eski' | 'alinamadi' | null;
}

export function malzemeFiyatDurumu(harita: FiyatHaritasi, id: string, secenek: Secenekler = {}): MalzemeFiyatDurumu {
  const kayit = kayitSec(harita[id], secenek);
  if (!kayit) return { kayit: null, kgFiyat: null, kaynak: null, durum: null };
  return { kayit, kgFiyat: kgFiyati(kayit, secenek), kaynak: kayit.kaynak ?? 'migros', durum: kayit.durum };
}
