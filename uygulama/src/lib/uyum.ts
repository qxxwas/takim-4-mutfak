// Seçilen malzemelerle tarif arasındaki uyum ölçüsü.
// Ana sayfadaki yerel öneri, yapay zekâya gönderilen aday listesi ve sonuç kartları AYNI ölçüyü kullanır;
// böylece "ilgisiz" bir tarif hiçbir yoldan öneri listesine giremez.
//
// Nasıl hesaplanır (örnek: seçilen = domates, soğan; tarif = domates 600 g, soğan 100 g, tereyağı 40 g, tuz 10 g):
//   seciliKapsama = tarifte bulunan seçili malzeme / seçili malzeme sayısı        → 2/2 = 1,00
//   tarifKapsama  = tarifte bulunan seçili malzeme / tarifin ana malzeme sayısı    → 2/3 = 0,67  (tuz sayılmaz)
//   gramPayi      = seçili malzemelerin gramı / tarifin ana malzemelerinin gramı   → 700/740 = 0,95
//   puan          = seciliKapsama × 50 + tarifKapsama × 25 + gramPayi × 25         → 50 + 17 + 24 = 91
// Seçtiğin malzemelerin hepsini kullanan tarif önce gelir. Gram payı, seçtiğin malzemenin tarifte "ana malzeme" mi
// yoksa 5 gramlık bir süs mü olduğunu ayırır (ör. dana bonfile seçildiğinde 10 g şekerli bir tarif öne geçmez).
// Seçili malzemelerden hiçbirini içermeyen tarifin puanı 0'dır ve elenir.

/** Hemen her tarifte bulunan ve tek başına "uyum" sayılmaması gereken temel malzemeler (tuz, karabiber). */
export const TEMEL_MALZEMELER: ReadonlySet<string> = new Set(['M005', 'M006']);

export const SECILI_AGIRLIK = 50;
export const TARIF_AGIRLIK = 25;
export const GRAM_AGIRLIK = 25;

/** Tarif malzemesi: kimlik ya da kimlik + gram. Gram bilinmiyorsa gram payı, sayı oranıyla aynı kabul edilir. */
export type UyumMalzemesi = string | { malzemeId: string; gram?: number };

export interface MalzemeUyumu {
  /** Tarifte bulunan seçili malzemeler */
  eslesen: string[];
  /** Seçili malzemelerin tarifte kullanılan oranı (0–1) */
  seciliKapsama: number;
  /** Tarifin ana malzemelerinin seçililerden oluşan oranı (0–1) */
  tarifKapsama: number;
  /** Tarifin ana malzeme gramının seçililerden gelen payı (0–1) */
  gramPayi: number;
  /** 0–100 arası uyum puanı; 0 = ilgisiz */
  puan: number;
}

/**
 * Bir tarifin seçilen malzemelerle uyumunu hesaplar.
 * Yalnızca tuz/karabiber seçildiyse onlar da sayılır; başka bir malzeme de seçildiyse tuz/karabiber eşleşmesi tek başına
 * bir tarifi "uygun" yapmaz.
 */
export function malzemeUyumu(tarifMalzemeleri: readonly UyumMalzemesi[], secilen: Iterable<string>): MalzemeUyumu {
  const secili = new Set(secilen);
  const anaSecili = [...secili].filter((id) => !TEMEL_MALZEMELER.has(id));
  const temelHaric = anaSecili.length > 0;
  const hedef = temelHaric ? new Set(anaSecili) : secili;
  const liste = tarifMalzemeleri.map((m) => (typeof m === 'string' ? { malzemeId: m, gram: undefined } : m));
  const tarifAna = temelHaric ? liste.filter((m) => !TEMEL_MALZEMELER.has(m.malzemeId)) : liste;
  const eslesenler = tarifAna.filter((m) => hedef.has(m.malzemeId));
  if (!hedef.size || !eslesenler.length) return { eslesen: [], seciliKapsama: 0, tarifKapsama: 0, gramPayi: 0, puan: 0 };
  const seciliKapsama = eslesenler.length / hedef.size;
  const tarifKapsama = eslesenler.length / Math.max(1, tarifAna.length);
  const gramBilinir = tarifAna.every((m) => typeof m.gram === 'number' && m.gram > 0);
  const toplamGram = gramBilinir ? tarifAna.reduce((t, m) => t + (m.gram as number), 0) : 0;
  const gramPayi = gramBilinir && toplamGram > 0 ? eslesenler.reduce((t, m) => t + (m.gram as number), 0) / toplamGram : tarifKapsama;
  return {
    eslesen: eslesenler.map((m) => m.malzemeId),
    seciliKapsama,
    tarifKapsama,
    gramPayi,
    puan: Math.max(1, Math.round(seciliKapsama * SECILI_AGIRLIK + tarifKapsama * TARIF_AGIRLIK + gramPayi * GRAM_AGIRLIK)),
  };
}
