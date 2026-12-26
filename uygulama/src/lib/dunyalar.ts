// V2 sinematik vitrin: altı yemek dünyası. Saf TypeScript (ekran ve testler ortak kullanır).
// Her dünyanın tarifleri GERÇEK arşivden filtreyle seçilir; vitrin tabağı arşivdeki gerçek bir tariftir.
// Sayılar (tarif adedi, ortalama süre) her açılışta arşivden hesaplanır; elle yazılmış istatistik yoktur.
import { TARIF_LISTESI, anaMalzemeler, KATALOG_BY_ID, type Tarif } from './tarifVeri';

export type DunyaKimligi = 'italyan' | 'turk' | 'fastfood' | 'akdeniz' | 'asya' | 'tatli';

/** Bir temadaki sahne renkleri: zemin, ışık (sahne aydınlatması), vurgu ve metin. */
export interface DunyaPalet {
  zemin: string;
  zemin2: string; // alt köşedeki ikinci ton (derinlik)
  isik: string; // tabağın arkasındaki sıcak ışık
  vurgu: string;
  metin: string;
  soluk: string;
  dugmeZemin: string;
  dugmeMetin: string;
}

export interface Dunya {
  id: DunyaKimligi;
  ad: string; // menüde görünen ad
  baslik: [string, string]; // büyük başlığın iki satırı (ikincisi eğik serif)
  aciklama: string; // editoryal kısa metin (veri iddiası taşımaz)
  /** Vitrin tabağı için tercih edilen tarif adları (arşivde bulunan ilki kullanılır). */
  vitrinAdlari: string[];
  filtre: (t: Pick<Tarif, 'mutfakGrubu' | 'mutfak' | 'kategori'>) => boolean;
  koyu: DunyaPalet;
  acik: DunyaPalet;
}

const FAST_FOOD_KATEGORI = new Set(['Ana Yemek', 'Atıştırmalık', 'Hamur İşi', 'Kahvaltı', 'Makarna']);
const grup = (t: Pick<Tarif, 'mutfakGrubu' | 'mutfak'>) => t.mutfakGrubu ?? t.mutfak;

export const DUNYALAR: Dunya[] = [
  {
    id: 'italyan',
    ad: 'İtalyan',
    baslik: ['İtalyan', 'mutfağı'],
    aciklama: 'Domatesin, fesleğenin ve sabırla kaynayan sosların mutfağı. Taze makarnadan fırın lazanyaya.',
    vitrinAdlari: ['Spagetti Bolonez', 'Lazanya', 'Spagetti Carbonara'],
    filtre: (t) => grup(t) === 'İtalyan' && t.kategori !== 'Tatlı',
    koyu: { zemin: '#3A0B12', zemin2: '#1E0408', isik: '#D2402E', vurgu: '#FF7A59', metin: '#FBEDE6', soluk: '#E3B9AE', dugmeZemin: '#FBEDE6', dugmeMetin: '#3A0B12' },
    acik: { zemin: '#F4D5CB', zemin2: '#E9B7A8', isik: '#FF6A4A', vurgu: '#B0281E', metin: '#3A0B12', soluk: '#7A3A32', dugmeZemin: '#3A0B12', dugmeMetin: '#FBEDE6' },
  },
  {
    id: 'turk',
    ad: 'Türk',
    baslik: ['Türk', 'mutfağı'],
    aciklama: 'Bakır tencerelerde ağır ateşte pişen, paylaşmak için yapılmış yemekler. Mantıdan musakkaya.',
    vitrinAdlari: ['Mantı', 'Patlıcan Musakka', 'Karnıyarık'],
    filtre: (t) => grup(t) === 'Türk' && t.kategori !== 'Tatlı',
    koyu: { zemin: '#161210', zemin2: '#0A0807', isik: '#B8733A', vurgu: '#E3A06A', metin: '#F6EDE3', soluk: '#C9B5A2', dugmeZemin: '#E3A06A', dugmeMetin: '#161210' },
    acik: { zemin: '#EADFD3', zemin2: '#D9C4AF', isik: '#D08A4E', vurgu: '#8C4B1F', metin: '#1C1512', soluk: '#6A5444', dugmeZemin: '#1C1512', dugmeMetin: '#F6EDE3' },
  },
  {
    id: 'fastfood',
    ad: 'Fast food',
    baslik: ['Fast', 'food'],
    aciklama: 'Çıtır, sıcak ve doyurucu. Sokak lezzetlerini evde, kendi malzemenle hazırla.',
    vitrinAdlari: ['Ev Yapımı Hamburger', 'Pulled Chicken Sandviç', 'Kahvaltılık Burrito'],
    filtre: (t) => grup(t) === 'Amerikan' && FAST_FOOD_KATEGORI.has(t.kategori),
    koyu: { zemin: '#2B1404', zemin2: '#150901', isik: '#F28C1B', vurgu: '#FFC23D', metin: '#FFF3E0', soluk: '#E9C79C', dugmeZemin: '#FFC23D', dugmeMetin: '#2B1404' },
    acik: { zemin: '#FCE2B8', zemin2: '#F6C67E', isik: '#FF9A1F', vurgu: '#A4470A', metin: '#3A1C05', soluk: '#7A4A1C', dugmeZemin: '#3A1C05', dugmeMetin: '#FFF3E0' },
  },
  {
    id: 'akdeniz',
    ad: 'Akdeniz',
    baslik: ['Akdeniz', 'mutfağı'],
    aciklama: 'Zeytinyağı, limon ve taze otlarla hafif, güneşli tabaklar. Denizden ve bahçeden.',
    vitrinAdlari: ['Tavuklu Paella', 'Fırında Levrek Plaki', 'Izgara Balık'],
    filtre: (t) => grup(t) === 'Akdeniz' && t.kategori !== 'Tatlı',
    koyu: { zemin: '#1A2311', zemin2: '#0C1207', isik: '#8A9B3C', vurgu: '#C7D27A', metin: '#F1F2E4', soluk: '#BFC4A3', dugmeZemin: '#C7D27A', dugmeMetin: '#1A2311' },
    acik: { zemin: '#E3E6CF', zemin2: '#CBD1A8', isik: '#A3B451', vurgu: '#4B5A1A', metin: '#1E2913', soluk: '#56603C', dugmeZemin: '#1E2913', dugmeMetin: '#F1F2E4' },
  },
  {
    id: 'asya',
    ad: 'Asya',
    baslik: ['Asya', 'mutfağı'],
    aciklama: 'Wok ateşi, zencefil ve baharatın dengesi. Yoğun, sıcak ve katmanlı aromalar.',
    vitrinAdlari: ['Kung Pao Tavuk', 'Tavuk Tikka Masala', 'Asya Usulü Yumurtalı Pilav'],
    filtre: (t) => grup(t) === 'Asya' && t.kategori !== 'Tatlı',
    koyu: { zemin: '#2A080B', zemin2: '#140304', isik: '#B3261E', vurgu: '#E9A84E', metin: '#FBEDE2', soluk: '#E0B6A3', dugmeZemin: '#E9A84E', dugmeMetin: '#2A080B' },
    acik: { zemin: '#F1D3C6', zemin2: '#E4AE98', isik: '#D2462F', vurgu: '#8A1F17', metin: '#330A0D', soluk: '#733A30', dugmeZemin: '#330A0D', dugmeMetin: '#FBEDE2' },
  },
  {
    id: 'tatli',
    ad: 'Tatlılar',
    baslik: ['Tatlılar', 've kapanış'],
    aciklama: 'Kakao, karamel ve meyveyle günün en tatlı kapanışı. Sütlaçtan brownie’ye.',
    vitrinAdlari: ['Çikolatalı Brownie', 'Supangle', 'Sütlaç'],
    filtre: (t) => t.kategori === 'Tatlı',
    koyu: { zemin: '#241210', zemin2: '#120807', isik: '#7A2E52', vurgu: '#E7B98F', metin: '#F8ECE6', soluk: '#D5B3AE', dugmeZemin: '#E7B98F', dugmeMetin: '#241210' },
    acik: { zemin: '#ECDADD', zemin2: '#D9B4BE', isik: '#9A3F68', vurgu: '#5E1F3A', metin: '#2C1417', soluk: '#6A3F48', dugmeZemin: '#2C1417', dugmeMetin: '#F8ECE6' },
  },
];

export const DUNYA_BY_ID: Record<DunyaKimligi, Dunya> = Object.fromEntries(DUNYALAR.map((d) => [d.id, d])) as Record<DunyaKimligi, Dunya>;

export function dunyaKimligiMi(x: unknown): x is DunyaKimligi {
  return typeof x === 'string' && x in DUNYA_BY_ID;
}

export interface DunyaOzeti {
  dunya: Dunya;
  tarifSayisi: number;
  ortalamaSure: number;
  vitrin: Tarif;
  /** Vitrin tabağının çevresinde süzülen malzemeler: vitrin tarifinin gerçek malzemeleri (çizimi olanlar). */
  malzemeler: string[];
  /** Aynı dünyadan birkaç tarif daha (hızlı geçiş bağlantıları). */
  digerleri: Tarif[];
}

/** Arşivden dünya özeti üretir. `cizimVar`: malzemenin çizimi olup olmadığını söyler (ekran verir; testlerde tümü). */
export function dunyaOzeti(d: Dunya, cizimVar: (id: string) => boolean = () => true, liste: Tarif[] = TARIF_LISTESI): DunyaOzeti {
  const tarifler = liste.filter(d.filtre);
  const vitrin = d.vitrinAdlari.map((ad) => tarifler.find((t) => t.ad === ad)).find(Boolean) ?? tarifler[0];
  const ortalamaSure = tarifler.length ? Math.round(tarifler.reduce((s, t) => s + t.hazirlamaSuresi, 0) / tarifler.length) : 0;
  const malzemeler = anaMalzemeler(vitrin, 12).filter((id) => KATALOG_BY_ID[id] && cizimVar(id)).slice(0, 7);
  // Kısa ve kolaydan başlayan, vitrin dışındaki üç tarif (kararlı sıra: süre, sonra ad).
  const digerleri = tarifler
    .filter((t) => t.id !== vitrin.id)
    .sort((a, b) => a.hazirlamaSuresi - b.hazirlamaSuresi || a.ad.localeCompare(b.ad, 'tr'))
    .filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 3)) === 0)
    .slice(0, 3);
  return { dunya: d, tarifSayisi: tarifler.length, ortalamaSure, vitrin, malzemeler, digerleri };
}

/** Tarifler ekranında `?dunya=` parametresiyle kullanılan filtre. */
export function dunyaUygun(t: Pick<Tarif, 'mutfakGrubu' | 'mutfak' | 'kategori'>, id: DunyaKimligi | null): boolean {
  return id === null || DUNYA_BY_ID[id].filtre(t);
}
