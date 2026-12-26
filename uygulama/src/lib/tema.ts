// Tasarım sistemi: renk, tipografi, yarıçap, gölge ve aralık belirteçleri.
// Görsel kimlik: sıcak kâğıt zemin, yüksek kontrastlı sıcak siyah, kırmızı biber, safran, taze ot, erik ve deniz vurguları.
import { Platform } from 'react-native';

export const RENKLER_ACIK = {
  arkaplan: '#F6F2EA', // sıcak kâğıt
  yuzey: '#FFFFFF',
  yuzey2: '#EFE8DC',
  beyaz: '#FFFFFF',
  murekkep: '#17130E', // başlıklar: sıcak siyah (yüksek kontrast)
  olive: '#1F1B16', // ana koyu ton artık mürekkep; yeşil yalnızca vurgu
  oliveAcik: '#3A332A',
  oliveSoluk: '#E9E1D3',
  terracotta: '#E2552B', // kırmızı biber
  terracottaAcik: '#F07A4E',
  terracottaBg: '#FCE3D8',
  safran: '#E9A21F',
  safranBg: '#FCEFCB',
  adacayi: '#3E8A5B', // taze ot yeşili (vurgu)
  adacayiBg: '#E1EFE2',
  erik: '#7A4A93',
  erikBg: '#EFE4F4',
  deniz: '#2F6F9A',
  denizBg: '#E0ECF5',
  tan: '#E4DCCD', // çizgiler
  soluk: '#6B6457',
  koyu: '#17130E',
  metin: '#1E1A15',
  basari: '#2F7D4A',
  basariBg: '#E1F0E3',
  uyariBg: '#FBEBC6',
  uyariMetin: '#865B00',
  hataBg: '#FBE0DA',
  hataMetin: '#B42318',
  baslikBar: '#1F1B16',
  baslikYazi: '#F6F2EA',
  ters: '#FFFFFF', // koyu zemin üzerindeki metin
};
export type Renkler = typeof RENKLER_ACIK;

export const RENKLER_KOYU: Renkler = {
  arkaplan: '#121110',
  yuzey: '#1C1A17',
  yuzey2: '#272420',
  beyaz: '#FFFFFF',
  murekkep: '#F7F1E7',
  olive: '#F4EDE1',
  oliveAcik: '#D9D0C1',
  oliveSoluk: '#4A443A',
  terracotta: '#F26B3F',
  terracottaAcik: '#F7936C',
  terracottaBg: '#3B211A',
  safran: '#F2B840',
  safranBg: '#3A2E14',
  adacayi: '#6FC08C',
  adacayiBg: '#1B2E21',
  erik: '#B489CC',
  erikBg: '#2C2134',
  deniz: '#6FAED6',
  denizBg: '#16262F',
  tan: '#36322C',
  soluk: '#ABA292',
  koyu: '#F7F1E7',
  metin: '#EEE7DA',
  basari: '#7CCB92',
  basariBg: '#173020',
  uyariBg: '#33290F',
  uyariMetin: '#F0C766',
  hataBg: '#3B1714',
  hataMetin: '#F59B8F',
  baslikBar: '#0B0A09',
  baslikYazi: '#F7F1E7',
  ters: '#121110',
};

/** Statik (açık tema) renkler; yalnızca tema bağlamı dışında kalan eski kodlar için. Ekranlar useRenkler() kullanır. */
export const RENKLER = RENKLER_ACIK;

// ── Tipografi ────────────────────────────────────────────────────────────────
// Web'de Bricolage Grotesque (başlık), Instrument Serif (vurgu) ve Manrope (gövde) +html.tsx içinde yüklenir.
// Mobilde sistem serif/sans yazı tiplerine düşer; tasarım ikisinde de okunur kalır.
export const YAZI = {
  /** Karakterli, modern grotesk başlık yazısı */
  baslik: Platform.select({
    web: '"Bricolage Grotesque", "Manrope", system-ui, -apple-system, "Segoe UI", sans-serif',
    ios: 'Avenir Next',
    default: 'sans-serif-medium',
  }) as string,
  /** V2: büyük gösterim başlıkları (vitrin) için karakterli, optik boyutlu serif */
  gosteri: Platform.select({
    web: '"Fraunces", "Instrument Serif", "Iowan Old Style", Georgia, serif',
    ios: 'Georgia',
    default: 'serif',
  }) as string,
  /** Vurgu kelimeleri için eğik serif */
  vurgu: Platform.select({
    web: '"Instrument Serif", "Iowan Old Style", Georgia, serif',
    ios: 'Georgia',
    default: 'serif',
  }) as string,
  govde: Platform.select({
    web: '"Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    default: undefined,
  }) as string | undefined,
};

export const YARICAP = { xs: 8, s: 12, m: 18, l: 26, xl: 36, tam: 999 };
export const ARALIK = { xs: 4, s: 8, m: 12, l: 20, xl: 32, xxl: 56 };

export const GOLGE = {
  kucuk: {
    shadowColor: '#2A1F10',
    shadowOffset: { width: 0, height: 1 } as const,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  orta: {
    shadowColor: '#2A1F10',
    shadowOffset: { width: 0, height: 10 } as const,
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 6,
  },
  derin: {
    shadowColor: '#14281D',
    shadowOffset: { width: 0, height: 24 } as const,
    shadowOpacity: 0.16,
    shadowRadius: 44,
    elevation: 12,
  },
};

/** İçerik sütunu genişliği (okuma) ve geniş düzen genişliği (bento/hero). */
export const MAX_GENISLIK = 640;
export const GENIS_ALAN = 1180;

export const KATEGORI_RENK: Record<string, string> = {
  'Çorba': '#B8642E',
  'Ana Yemek': '#2F5641',
  'Salata': '#5E8A3E',
  'Meze': '#9C7A2E',
  'Pilav': '#B08A4A',
  'Makarna': '#B4562E',
  'Kahvaltı': '#C9932C',
  'Tatlı': '#8A5A7A',
  'Hamur İşi': '#A8702E',
  'Atıştırmalık': '#C0662A',
};

export const KATEGORI_RENK_ACIK: Record<string, string> = {
  'Çorba': '#F1D9C4',
  'Ana Yemek': '#D3E0D2',
  'Salata': '#DCE8CB',
  'Meze': '#EDE0BF',
  'Pilav': '#EFE2C8',
  'Makarna': '#F3DCC8',
  'Kahvaltı': '#F4E3B5',
  'Tatlı': '#E9D9E3',
  'Hamur İşi': '#F2E1C2',
  'Atıştırmalık': '#F6DCC4',
};

/** Eski ekranlarla uyumluluk için tutulur; yeni arayüz kategori simgelerini SVG ile çizer (KategoriSimgesi). */
export const KATEGORI_EMOJI: Record<string, string> = {
  'Çorba': '🍲',
  'Ana Yemek': '🍽️',
  'Salata': '🥗',
  'Meze': '🫒',
  'Pilav': '🍚',
  'Makarna': '🍝',
  'Kahvaltı': '🍳',
  'Tatlı': '🍮',
  'Hamur İşi': '🥐',
  'Atıştırmalık': '🥨',
};

// useNativeDriver web'de yok sayılır, native'de true kullan
export const ND = Platform.OS !== 'web';
