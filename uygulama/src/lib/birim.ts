// Ürün adı / gramaj metninden miktar ayrıştırma ve birim dönüşümleri.
// Temel birimler: kütle -> gram, hacim -> ml, adet -> adet.

export type BirimTuru = 'kütle' | 'hacim' | 'adet';

export interface Miktar {
  /** Temel birimde değer: gram, ml veya adet */
  deger: number;
  tur: BirimTuru;
}

function sayi(s: string): number {
  return parseFloat(s.replace(',', '.'));
}

const KATSAYI: Record<string, { tur: BirimTuru; carpan: number }> = {
  kg: { tur: 'kütle', carpan: 1000 },
  kilogram: { tur: 'kütle', carpan: 1000 },
  g: { tur: 'kütle', carpan: 1 },
  gr: { tur: 'kütle', carpan: 1 },
  gram: { tur: 'kütle', carpan: 1 },
  l: { tur: 'hacim', carpan: 1000 },
  lt: { tur: 'hacim', carpan: 1000 },
  litre: { tur: 'hacim', carpan: 1000 },
  ml: { tur: 'hacim', carpan: 1 },
  cl: { tur: 'hacim', carpan: 10 },
  adet: { tur: 'adet', carpan: 1 },
};

/**
 * "Söke Un 1 Kg", "Dr Oetker Pirinç Unu 5'li 175 G", "Süt 2 x 1 L",
 * "Yumurta 30'lu", "Zeytinyağı 500 Ml" gibi metinlerden toplam paket miktarını çıkarır.
 * Ayrıştırılamazsa null döner (tahmin yürütülmez).
 */
export function miktarAyristir(metin: string): Miktar | null {
  let t = metin
    .toLowerCase()
    .replace(/\u0307/g, '')
    .replace(/ı/g, 'i')
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, ' ');

  // Boy aralıkları paket miktarı değildir: "(53 - 62 G)" yumurta boyu, "400/600 Kg" balık boyu.
  t = t.replace(/\(?\s*\d+\s*-\s*\d+\s*\)?\s*g(?:r|ram)?\b/g, ' ').replace(/\b\d+\s*\/\s*\d+(?=\s*kg\b)/g, ' ');

  // "2 x 1 kg" / "5 x 175 g"
  const carpim = t.match(/(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(kg|kilogram|gr|gram|g|lt|litre|l|ml|cl)\b/);
  if (carpim) {
    const k = KATSAYI[carpim[3]];
    return { deger: Number(carpim[1]) * sayi(carpim[2]) * k.carpan, tur: k.tur };
  }

  // "5'li 175 g"  -> 5 * 175 g
  const liIleGramaj = t.match(
    /(\d+)\s*'?\s*(?:li|lu)\b[^\d]{0,3}(\d+(?:[.,]\d+)?)\s*(kg|kilogram|gr|gram|g|lt|litre|l|ml|cl)\b/
  );
  if (liIleGramaj) {
    const k = KATSAYI[liIleGramaj[3]];
    return { deger: Number(liIleGramaj[1]) * sayi(liIleGramaj[2]) * k.carpan, tur: k.tur };
  }

  // "175 g" ... tek gramaj
  const tek = t.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilogram|gr|gram|g|lt|litre|l|ml|cl)\b/);
  if (tek) {
    const k = KATSAYI[tek[2]];
    return { deger: sayi(tek[1]) * k.carpan, tur: k.tur };
  }

  // Sayısız sondaki "Kg" / "(Kg)" (açık satılan ürün): 1 kg kabul edilir.
  if (/(?:^|[\s(])kg\.?\)?$/.test(t.trim())) return { deger: 1000, tur: 'kütle' };

  // "30'lu", "6 adet"
  const adet = t.match(/(\d+)\s*'?\s*(?:li|lu)\b/) ?? t.match(/(\d+)\s*adet\b/);
  if (adet) return { deger: Number(adet[1]), tur: 'adet' };

  return null;
}

/** Paket fiyatından TL/kg (kütle) veya TL/L (hacim) veya TL/adet hesaplar. */
export function birimFiyatHesapla(paketFiyat: number, paket: Miktar): number | null {
  if (!(paketFiyat > 0) || !(paket.deger > 0)) return null;
  return paket.tur === 'adet' ? paketFiyat / paket.deger : (paketFiyat / paket.deger) * 1000;
}

/**
 * Tarifte kullanılan gramı, ürünün temel birimine çevirir.
 * Kütle ürünler: gram aynen. Hacim ürünler: yoğunluk (g/ml) ile ml'ye.
 * Adet ürünler: adetGram (bir adetin gramı) gerekir; yoksa null döner.
 */
export function gramdanTemelBirime(
  gram: number,
  tur: BirimTuru,
  opsiyon: { yogunluk?: number; adetGram?: number } = {}
): { deger: number; varsayim: string | null } | null {
  if (tur === 'kütle') return { deger: gram, varsayim: null };
  if (tur === 'hacim') {
    const y = opsiyon.yogunluk;
    if (y && y > 0) return { deger: gram / y, varsayim: null };
    return { deger: gram, varsayim: 'Yoğunluk bilinmediği için 1 g = 1 ml varsayıldı' };
  }
  if (opsiyon.adetGram && opsiyon.adetGram > 0) return { deger: gram / opsiyon.adetGram, varsayim: null };
  return null;
}
