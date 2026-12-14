// Tarif arşivi ve malzeme kataloğu: tek kaynak. Saf TypeScript (ekran, test ve sunucu fonksiyonları ortak kullanır).
// Tarif miktarları her zaman GRAM cinsindendir (maliyet motoru ve stok düşümü gram ile çalışır).
// Katalogdaki `birim` yalnızca gösterim içindir: 'ml' yoğunlukla, 'adet' adet ağırlığıyla çevrilir.
//
// Performans: uygulama paketine yalnızca özet indeks (src/data/tarifler.json — eşleştirme, arama, filtre ve maliyet
// için gereken alanlar) girer. Hazırlanış adımları, püf noktaları, alternatifler, açıklama ve saklama gibi uzun metinler
// public/tarif-detay/NNN.json parçalarındadır ve yalnızca tarif açıldığında yüklenir (bkz. tarifDetay.ts).
import indeksJson from '../data/tarifler.json';
import katalogJson from '../data/malzemeler.json';

export type Zorluk = 'Kolay' | 'Orta' | 'Zor';
export type GosterimBirimi = 'g' | 'ml' | 'adet';

export interface KatalogMalzeme {
  id: string;
  ad: string;
  kategori: string;
  birim: GosterimBirimi;
  yogunluk?: number;
  adetGram?: number;
  alerjenler: string[];
}

export interface TarifMalzeme {
  ad: string;
  gram: number;
  malzemeId: string;
}

export interface Tarif {
  id: string;
  ad: string;
  kategori: string;
  mutfak: string;
  porsiyonSayisi: number;
  /** Toplam süre (hazırlık + pişirme), dakika. Geriye dönük uyumluluk için bu ad korunur. */
  hazirlamaSuresi: number;
  hazirlikSuresi: number;
  pisirmeSuresi: number;
  zorluk: Zorluk;
  malzemeler: TarifMalzeme[];
  alerjenler: string[];
  etiketler: string[];
  /** Mutfak bölgesi grubu: Türk, İtalyan, Asya, Amerikan, Akdeniz, Orta Doğu, Diğer. */
  mutfakGrubu?: string;
  /** Detay parçasının numarası (public/tarif-detay/NNN.json). */
  parca: number;
  // Aşağıdaki alanlar özet indekste YOKTUR; tarifDetay.ts ile yüklenip birleştirilir.
  adimlar?: string[];
  pufNoktalari?: string[];
  alternatifler?: string[];
  aciklama?: string;
  kaynak?: string;
  /** Genel saklama önerisi (gıda güvenliği için temkinli süreler). */
  saklama?: string;
}

/** İhtiyaç anında yüklenen uzun metin alanları. */
export interface TarifDetay {
  aciklama?: string;
  adimlar?: string[];
  pufNoktalari?: string[];
  alternatifler?: string[];
  saklama?: string;
  kaynak?: string;
}

export const KATALOG = (katalogJson as { malzemeler: KatalogMalzeme[] }).malzemeler;
export const KATALOG_BY_ID: Record<string, KatalogMalzeme> = Object.fromEntries(KATALOG.map((m) => [m.id, m]));

type IndeksKaydi = Omit<Tarif, 'malzemeler' | 'parca'> & { m: [string, number][]; p: number };
const INDEKS = indeksJson as unknown as { surum: string; parcaBoyutu: number; tarifler: IndeksKaydi[] };
/** Detay parçalarının sürüm özeti (web'de önbellek kırmak için). */
export const DETAY_SURUM = INDEKS.surum;
export const TARIF_LISTESI: Tarif[] = INDEKS.tarifler.map(({ m, p, ...t }) => ({
  ...t,
  parca: p,
  malzemeler: m.map(([malzemeId, gram]) => ({ malzemeId, gram, ad: KATALOG_BY_ID[malzemeId]?.ad ?? malzemeId })),
}));
const TARIF_BY_ID = new Map(TARIF_LISTESI.map((t) => [t.id, t]));

export const KATEGORI_SIRASI = ['Kahvaltı', 'Çorba', 'Salata', 'Meze', 'Ana Yemek', 'Makarna', 'Pilav', 'Hamur İşi', 'Atıştırmalık', 'Tatlı'];
export const KATEGORILER = KATEGORI_SIRASI.filter((k) => TARIF_LISTESI.some((t) => t.kategori === k)).concat(
  [...new Set(TARIF_LISTESI.map((t) => t.kategori))].filter((k) => !KATEGORI_SIRASI.includes(k))
);
/** Tarif sayısına göre çoktan aza mutfaklar */
export const MUTFAKLAR: string[] = Object.entries(
  TARIF_LISTESI.reduce<Record<string, number>>((h, t) => ((h[t.mutfak] = (h[t.mutfak] ?? 0) + 1), h), {})
)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
  .map(([m]) => m);
/** Bölgesel mutfak grupları (filtrelerde kullanılır; alt mutfaklar — Japon, Lübnan, Fransız… — gruplarına dahildir). */
const GRUP_SIRASI = ['Türk', 'İtalyan', 'Asya', 'Akdeniz', 'Orta Doğu', 'Amerikan', 'Diğer'];
export const MUTFAK_GRUPLARI: string[] = GRUP_SIRASI.filter((g) => TARIF_LISTESI.some((t) => (t.mutfakGrubu ?? t.mutfak) === g));
export const mutfakUygun = (t: Pick<Tarif, 'mutfak' | 'mutfakGrubu'>, secim: string) => secim === 'Tümü' || t.mutfak === secim || t.mutfakGrubu === secim;
export const ZORLUKLAR: Zorluk[] = ['Kolay', 'Orta', 'Zor'];

export type SureDilimi = 'hepsi' | '20' | '40' | '60' | 'uzun';
export const SURE_DILIMLERI: { id: SureDilimi; etiket: string }[] = [
  { id: 'hepsi', etiket: 'Her süre' },
  { id: '20', etiket: '≤ 20 dk' },
  { id: '40', etiket: '≤ 40 dk' },
  { id: '60', etiket: '≤ 60 dk' },
  { id: 'uzun', etiket: '60 dk +' },
];
export function sureUygun(dk: number, d: SureDilimi): boolean {
  if (d === 'hepsi') return true;
  if (d === 'uzun') return dk > 60;
  return dk <= Number(d);
}

const sayiYaz = (n: number) => (Number.isInteger(n) ? String(n) : n.toLocaleString('tr-TR', { maximumFractionDigits: 1 }));

/**
 * Gram miktarını malzemenin gösterim birimine çevirir.
 * ml: gram / yoğunluk (5 ml'ye yuvarlanır); adet: gram / adetGram (yarım adete yuvarlanır, yanında gram da yazılır).
 * Katalogda olmayan malzeme gram olarak gösterilir.
 */
export function olcuYaz(malzemeId: string, gram: number): string {
  const k = KATALOG_BY_ID[malzemeId];
  const g = Math.round(gram);
  if (!k || k.birim === 'g') return g >= 1000 ? `${sayiYaz(Math.round(g / 10) / 100)} kg` : `${g} g`;
  if (k.birim === 'ml' && k.yogunluk && k.yogunluk > 0) {
    const ml = gram / k.yogunluk;
    const yuv = ml >= 50 ? Math.round(ml / 5) * 5 : Math.round(ml);
    return yuv >= 1000 ? `${sayiYaz(Math.round(yuv / 10) / 100)} L` : `${yuv} ml`;
  }
  if (k.birim === 'adet' && k.adetGram && k.adetGram > 0) {
    const adet = Math.max(0.5, Math.round((gram / k.adetGram) * 2) / 2);
    return `${sayiYaz(adet)} adet (${g} g)`;
  }
  return `${g} g`;
}

/** Görselde ve özette kullanılacak ana malzemeler: tuz/karabiber/baharat dışındaki en yüksek gramajlılar. */
export function anaMalzemeler(t: Pick<Tarif, 'malzemeler'>, adet = 4): string[] {
  const ikincil = new Set(['Baharat']);
  return [...t.malzemeler]
    .filter((m) => !ikincil.has(KATALOG_BY_ID[m.malzemeId]?.kategori ?? ''))
    .sort((a, b) => b.gram - a.gram)
    .slice(0, adet)
    .map((m) => m.malzemeId);
}

export const tarifBul = (id: string): Tarif | undefined => TARIF_BY_ID.get(id);

// ── Arama ──────────────────────────────────────────────────────────────────
const KATLA: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e', è: 'e', ñ: 'n' };
/** Türkçe büyük/küçük harf ve aksan farkını yok sayan arama biçimi ("Çorba" ≈ "corba"). */
export function aramaBicimi(s: string): string {
  return s.toLocaleLowerCase('tr').replace(/[çğıöşüâîûéèñ]|i̇/g, (c) => KATLA[c] ?? c).replace(/\s+/g, ' ').trim();
}
const ARAMA_METNI = new Map<string, string>();
/** Tarifin aranabilir metni (ad, mutfak, kategori, malzemeler, etiketler). İlk kullanımda hesaplanıp saklanır. */
export function tarifAramaMetni(t: Tarif): string {
  let m = ARAMA_METNI.get(t.id);
  if (m === undefined) {
    m = aramaBicimi([t.ad, t.mutfak, t.mutfakGrubu ?? '', t.kategori, ...t.malzemeler.map((x) => x.ad), ...(t.etiketler ?? [])].join(' | '));
    ARAMA_METNI.set(t.id, m);
  }
  return m;
}
/** Sorgunun her kelimesi tarifin aranabilir metninde geçiyorsa eşleşir. Sorgu önceden aramaBicimi ile biçimlenmelidir. */
export function tarifAramaUygun(t: Tarif, bicimliSorgu: string): boolean {
  if (!bicimliSorgu) return true;
  const metin = tarifAramaMetni(t);
  return bicimliSorgu.split(' ').every((k) => metin.includes(k));
}

/**
 * Mutfakta yaygın kabul gören ikameler (malzeme kimliği → yerine kullanılabilecekler).
 * Yalnızca öneri içindir; tarifin gramajı veya maliyeti bu eşlemeyle değiştirilmez.
 */
export const IKAMELER: Record<string, string[]> = {
  M003: ['M009'], // tereyağı → zeytinyağı
  M009: ['M003'],
  M012: ['M046'], // beyaz peynir → kaşar
  M046: ['M012'],
  M025: ['M057', 'M044'], // yoğurt → krema / süt
  M057: ['M044', 'M025'], // krema → süt / yoğurt
  M044: ['M057'],
  M013: ['M067', 'M033'], // makarna → şehriye / kuskus
  M067: ['M013'],
  M017: ['M020', 'M033'], // pirinç → bulgur / kuskus
  M020: ['M017', 'M033'],
  M033: ['M020', 'M017'],
  M018: ['M032'], // tavuk göğsü ↔ but
  M032: ['M018'],
  M007: ['M038'], // kırmızı ↔ yeşil mercimek
  M038: ['M007'],
  M024: ['M055'], // limon → sirke
  M055: ['M024'],
  M019: ['M026'], // biber → kırmızı toz/pul biber (aroma için)
  M028: ['M059'], // maydanoz ↔ dereotu
  M059: ['M028'],
  M058: ['M002'], // yeşil soğan → soğan
  M002: ['M058'],
  M052: ['M004'], // nişasta ↔ un (kıvam)
  M004: ['M052'],
  M045: ['M070'], // şeker ↔ bal
  M070: ['M045'],
  M035: ['M064'], // nohut ↔ kuru fasulye
  M064: ['M035', 'M030'],
  M030: ['M064'],
  M015: ['M060'], // ıspanak → marul (salatada)
  M062: ['M018'], // ton balığı → tavuk
  M047: ['M048'], // nane ↔ kekik
  M048: ['M047'],
  M069: ['M048'],
  // 500 tariflik sürümle eklenen malzemeler
  M071: ['M072', 'M016'], // kuzu eti → dana kuşbaşı / kıyma
  M072: ['M071', 'M032'], // dana kuşbaşı → kuzu eti / tavuk but
  M073: ['M034'], // somon → levrek
  M034: ['M073'], // levrek → somon
  M074: ['M018', 'M084'], // karides → tavuk göğsü / tofu
  M075: ['M034'], // hamsi → levrek
  M077: ['M065'], // yufka → lavaş
  M078: ['M110', 'M004'], // galeta unu → ekmek / un
  M079: ['M046'], // mozzarella → kaşar peyniri
  M080: ['M046'], // parmesan → kaşar peyniri
  M082: ['M014'], // taze zencefil → sarımsak
  M083: ['M057', 'M044'], // hindistan cevizi sütü → krema / süt
  M084: ['M111', 'M035'], // tofu → lor peyniri / nohut
  M085: ['M025'], // avokado → yoğurt
  M086: ['M087'], // elma → muz
  M087: ['M086'], // muz → elma
  M088: ['M024'], // portakal → limon
  M089: ['M024', 'M055'], // nar ekşisi → limon / üzüm sirkesi
  M090: ['M024'], // sumak → limon
  M091: ['M068'], // zerdeçal → köri
  M092: ['M004', 'M051'], // mısır unu → un / irmik
  M093: ['M002'], // pırasa → soğan
  M094: ['M095', 'M043'], // karnabahar → brokoli / patates
  M095: ['M094', 'M031'], // brokoli → karnabahar / kabak
  M096: ['M040'], // beyaz lahana → kırmızı lahana
  M040: ['M096'], // kırmızı lahana → beyaz lahana
  M097: ['M066', 'M031'], // taze fasulye → bezelye / kabak
  M098: ['M008'], // kereviz → havuç
  M099: ['M050', 'M100'], // fındık → ceviz içi / badem
  M100: ['M099', 'M050'], // badem → fındık / ceviz içi
  M101: ['M070'], // kuru üzüm → bal
  M102: ['M051'], // yulaf ezmesi → irmik
  M103: ['M087'], // çilek → muz
  M104: ['M111', 'M025'], // krem peynir → lor peyniri / yoğurt
  M111: ['M012', 'M104'], // lor peyniri → beyaz peynir / krem peynir
  M105: ['M053'], // bitter çikolata → kakao
  M107: ['M009'], // ayçiçek yağı → zeytinyağı
  M108: ['M061'], // pastırma → sucuk
  M109: ['M020', 'M017'], // kinoa → bulgur / pirinç
  M110: ['M065'], // ekmek → lavaş
  M112: ['M070'], // üzüm pekmezi → bal
  M113: ['M039'], // yer fıstığı ezmesi → tahin
  M114: ['M060', 'M015'], // roka → marul / ıspanak
  M115: ['M048'], // biberiye → kekik
  M116: ['M081'], // çörek otu → susam
  M117: ['M013'], // pirinç eriştesi → makarna
  M119: ['M025'], // mayonez → yoğurt
  M081: ['M116'], // susam → çörek otu
};

/** Manuel ve Migros fiyatlarında hacim/adet ↔ gram dönüşümü için katalog değerleri. */
export const KATALOG_DONUSUM: Record<string, { yogunluk?: number; adetGram?: number }> = Object.fromEntries(
  KATALOG.filter((m) => m.yogunluk || m.adetGram).map((m) => [m.id, { yogunluk: m.yogunluk, adetGram: m.adetGram }])
);
