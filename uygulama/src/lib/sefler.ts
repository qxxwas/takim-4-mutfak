// Yapay zekâ şefleri ve gelişmiş öneri sıralaması.
// Her şef GERÇEKTEN farklı çalışır: ayrı eleme kuralı (filtre) + ayrı puan ağırlıkları + kendi sesiyle gerekçe.
// Sıralama tamamen yerel ve deterministiktir (ağ gerekmez); Gemini yalnızca sohbet/yorum katmanında isteğe bağlıdır.
// Kullanılan sinyaller: stok uyumu, SKT'si yaklaşan malzemeyi kurtarma, porsiyon maliyeti (fiyat biliniyorsa), süre, zorluk,
// mutfak çeşitliliği, önceki öneriler (tekrar cezası), favoriler, alerjen ve beslenme filtreleri.
import type { EslesmeSonucu } from './eslestirme';

export type SefId = 'executive' | 'budget' | 'fitness' | 'student' | 'speed' | 'zerowaste' | 'fusion' | 'gourmet' | 'pastry' | 'vegan' | 'family';

export interface Agirliklar {
  uyum: number;
  maliyet: number;
  sure: number;
  israf: number;
  kolaylik: number;
  zorluk: number;
  protein: number;
  cesitlilik: number;
  buyukPorsiyon: number;
}

export interface Sef {
  id: SefId;
  ad: string;
  unvan: string;
  uzmanlik: string;
  yaklasim: string;
  selam: string;
  /** Tema renk anahtarı (tema.ts Renkler) */
  renk: 'terracotta' | 'safran' | 'adacayi' | 'erik' | 'deniz';
  ikon: string; // Ionicons adı
  agirlik: Partial<Agirliklar>;
  /** Tarif bu şefin alanında mı? */
  uygun: (t: SefTarif, b: Baglam) => boolean;
}

export interface SefTarif {
  id: string;
  ad: string;
  kategori: string;
  mutfak?: string;
  hazirlamaSuresi: number;
  porsiyonSayisi: number;
  zorluk?: string;
  etiketler?: string[];
  alerjenler?: string[];
  malzemeler: { malzemeId: string; gram: number; ad?: string }[];
}

export interface Baglam {
  /** Malzeme kimliği -> kategori (Et, Balık, Bakliyat, Süt Ürünleri, ...) */
  kategoriById: Record<string, string>;
  /** SKT'si yaklaşan malzeme kimlikleri */
  israfIds: Set<string>;
  /** Tarif -> daha önce kaç kez önerildi */
  gecmis: Record<string, number>;
  favoriler: string[];
  /** Kaçınılacak alerjen adları (küçük harf, tarifteki `alerjenler` ile karşılaştırılır) */
  alerjenler: string[];
  /** Beslenme: vegan/vejetaryen/yok */
  diyet: 'yok' | 'vejetaryen' | 'vegan';
  /** Son zamanlarda yenen/seçilen mutfaklar (çeşitlilik için) */
  sonMutfaklar: string[];
}

export const BOS_BAGLAM: Baglam = { kategoriById: {}, israfIds: new Set(), gecmis: {}, favoriler: [], alerjenler: [], diyet: 'yok', sonMutfaklar: [] };

const etiket = (t: SefTarif, e: string) => (t.etiketler ?? []).some((x) => x.toLocaleLowerCase('tr') === e);

export const SEFLER: Sef[] = [
  {
    id: 'executive', ad: 'Şef Aras', unvan: 'Executive Chef', uzmanlik: 'Dengeli menü ve mutfak yönetimi',
    yaklasim: 'Stoğu, maliyeti ve süreyi birlikte tartar; hiçbir ölçütü uç noktaya itmez.',
    selam: 'Mutfağı bütün olarak okuyorum: stok, maliyet ve zaman. İşte dengeli seçimlerim.', renk: 'terracotta', ikon: 'ribbon-outline',
    agirlik: { uyum: 0.4, israf: 0.2, maliyet: 0.15, sure: 0.15, kolaylik: 0.1 }, uygun: () => true,
  },
  {
    id: 'budget', ad: 'Şef Cimri Nuri', unvan: 'Budget Chef', uzmanlik: 'Düşük maliyetli yemek',
    yaklasim: 'Porsiyon başı maliyeti en düşük, stoğunu en çok kullanan yemekleri öne alır.',
    selam: 'Her kuruş değerli. Önce elindekini bitiriyor, sonra en ucuz tamamlamayı seçiyorum.', renk: 'safran', ikon: 'wallet-outline',
    agirlik: { maliyet: 0.45, uyum: 0.3, israf: 0.25 }, uygun: () => true,
  },
  {
    id: 'fitness', ad: 'Şef Elif', unvan: 'Fitness Chef', uzmanlik: 'Protein ağırlıklı, hafif yemek',
    yaklasim: 'Et, balık, yumurta ve baklagil payı yüksek yemekleri seçer; tatlı ve hamur işini dışarıda bırakır. (Protein payı, malzeme kategorilerinden tahmin edilir; kesin besin değeri değildir.)',
    selam: 'Protein dengesi ve hafiflik önceliğim. Tatlıları ve hamur işlerini bu listeden çıkardım.', renk: 'adacayi', ikon: 'barbell-outline',
    agirlik: { protein: 0.35, uyum: 0.3, sure: 0.1, israf: 0.15, kolaylik: 0.1 }, uygun: (t) => !['Tatlı', 'Hamur İşi'].includes(t.kategori),
  },
  {
    id: 'student', ad: 'Şef Deniz', unvan: 'Student Chef', uzmanlik: 'Ucuz, hızlı, kolay',
    yaklasim: '40 dakikayı aşan veya zor yemekleri elemeden önce; ucuz ve kolay olana puan verir.',
    selam: 'Ders arası, kısıtlı bütçe: 40 dakikayı geçmeyen, zorlamayan yemekler.', renk: 'deniz', ikon: 'school-outline',
    agirlik: { maliyet: 0.35, sure: 0.3, kolaylik: 0.25, uyum: 0.1 }, uygun: (t) => t.hazirlamaSuresi <= 40 && t.zorluk !== 'Zor',
  },
  {
    id: 'speed', ad: 'Şef Yıldırım', unvan: 'Speed Chef', uzmanlik: '30 dakikada hazır yemek',
    yaklasim: '30 dakikayı aşan tarifleri tamamen eler; en kısa sürede masaya geleni öne alır.',
    selam: 'Saat işliyor! 30 dakikanın altındakiler, en hızlıdan başlayarak.', renk: 'terracotta', ikon: 'flash-outline',
    agirlik: { sure: 0.6, uyum: 0.3, kolaylik: 0.1 }, uygun: (t) => t.hazirlamaSuresi <= 30,
  },
  {
    id: 'zerowaste', ad: 'Şef Toprak', unvan: 'Zero Waste Chef', uzmanlik: 'İsrafı önleme',
    yaklasim: 'Son kullanma tarihi yaklaşan malzemeyi kullanan yemekleri seçer. Hiç riskli ürün yoksa bunu açıkça söyler.',
    selam: 'Çöpe giden her malzeme bir kayıp. Önce tarihi yaklaşanları kurtaralım.', renk: 'adacayi', ikon: 'leaf-outline',
    agirlik: { israf: 0.6, uyum: 0.3, maliyet: 0.1 }, uygun: (t, b) => b.israfIds.size === 0 || t.malzemeler.some((m) => b.israfIds.has(m.malzemeId)),
  },
  {
    id: 'fusion', ad: 'Şef Kaya', unvan: 'Fusion Chef', uzmanlik: 'Mutfaklar arası keşif',
    yaklasim: 'Son zamanlarda hiç yapmadığın mutfaklardan, malzemeni kullanan yemekleri arar.',
    selam: 'Alışkanlığın dışına çıkalım: son zamanlarda uzak kaldığın mutfaklardan seçtim.', renk: 'erik', ikon: 'earth-outline',
    agirlik: { cesitlilik: 0.5, uyum: 0.4, kolaylik: 0.1 }, uygun: () => true,
  },
  {
    id: 'gourmet', ad: 'Şef Lale', unvan: 'Gourmet Chef', uzmanlik: 'Gösterişli ana yemek',
    yaklasim: 'Ana yemek ve meze odaklıdır; orta ve zor tarifleri tercih eder, hız aramaz.',
    selam: 'Zaman ayırdığımızda fark yaratacak, emek isteyen tabaklar seçtim.', renk: 'erik', ikon: 'wine-outline',
    agirlik: { zorluk: 0.35, uyum: 0.4, israf: 0.15, sure: -0.1 }, uygun: (t) => ['Ana Yemek', 'Meze'].includes(t.kategori) && t.zorluk !== 'Kolay',
  },
  {
    id: 'pastry', ad: 'Şef Pelin', unvan: 'Pastry Chef', uzmanlik: 'Tatlı ve hamur işi',
    yaklasim: 'Yalnızca tatlı ve hamur işi kategorilerine bakar.',
    selam: 'Fırın ve şeker zamanı. Elindekilerle yapabileceğin tatlı ve hamur işleri.', renk: 'safran', ikon: 'ice-cream-outline',
    agirlik: { uyum: 0.55, israf: 0.2, kolaylik: 0.15, maliyet: 0.1 }, uygun: (t) => ['Tatlı', 'Hamur İşi'].includes(t.kategori),
  },
  {
    id: 'vegan', ad: 'Şef Yeşim', unvan: 'Vegan Chef', uzmanlik: 'Bitkisel yemekler',
    yaklasim: 'Yalnızca "vegan" etiketli tarifleri gösterir (tarif verisindeki etiket esas alınır).',
    selam: 'Tamamen bitkisel: yalnızca vegan etiketli tarifler.', renk: 'adacayi', ikon: 'nutrition-outline',
    agirlik: { uyum: 0.5, israf: 0.2, maliyet: 0.15, kolaylik: 0.15 }, uygun: (t) => etiket(t, 'vegan'),
  },
  {
    id: 'family', ad: 'Şef Ayşe Hanım', unvan: 'Family Chef', uzmanlik: 'Kalabalık sofra, ekonomik',
    yaklasim: '4 ve üzeri porsiyonluk, ekonomik ve çok zorlamayan yemekleri öne alır.',
    selam: 'Sofra kalabalık, bütçe belli: herkesin doyacağı, yorucu olmayan yemekler.', renk: 'terracotta', ikon: 'people-outline',
    agirlik: { buyukPorsiyon: 0.3, uyum: 0.35, maliyet: 0.2, kolaylik: 0.15 }, uygun: (t) => t.porsiyonSayisi >= 4 && t.zorluk !== 'Zor',
  },
];

export const SEF_BY_ID: Record<SefId, Sef> = Object.fromEntries(SEFLER.map((s) => [s.id, s])) as Record<SefId, Sef>;

const PROTEIN_KATEGORILERI = new Set(['Et', 'Balık', 'Bakliyat', 'Protein']);
const klamp = (n: number, a = 0, b = 100) => Math.min(b, Math.max(a, n));

/** Tarifteki malzeme kütlesinin protein kaynağı kategorilerine düşen payı (0-100). Besin değeri DEĞİL, kategori tabanlı tahmindir. */
export function proteinPayi(t: SefTarif, kategoriById: Record<string, string>): number {
  const toplam = t.malzemeler.reduce((a, m) => a + m.gram, 0);
  if (toplam <= 0) return 0;
  const p = t.malzemeler.reduce((a, m) => a + (PROTEIN_KATEGORILERI.has(kategoriById[m.malzemeId] ?? '') || /yumurta/i.test(m.malzemeId) ? m.gram : 0), 0);
  return klamp((p / toplam) * 250); // %40 protein-kaynak payı ≈ tam puan
}

export interface SefOnerisi {
  sonuc: EslesmeSonucu;
  puan: number;
  /** Bileşen puanları (0-100) */
  bilesenler: Partial<Record<keyof Agirliklar, number>>;
  neden: string;
  kurtarilan: string[];
}

export interface SefCiktisi {
  oneriler: SefOnerisi[];
  /** Filtreye veya kullanıcı tercihine takılıp elenen tarif sayısı */
  elenen: number;
  uyari: string | null;
}

/** Kullanıcı kısıtları (alerjen/diyet) her şef için geçerlidir ve ASLA gevşetilmez. */
export function kisitaUyuyor(t: SefTarif, b: Baglam): boolean {
  const al = (t.alerjenler ?? []).map((x) => x.toLocaleLowerCase('tr'));
  if (b.alerjenler.some((x) => al.some((y) => y.includes(x.toLocaleLowerCase('tr'))))) return false;
  if (b.diyet === 'vegan' && !etiket(t, 'vegan')) return false;
  if (b.diyet === 'vejetaryen' && !(etiket(t, 'vegan') || etiket(t, 'vejetaryen'))) return false;
  return true;
}

export function sefOner(sef: Sef, sonuclar: EslesmeSonucu[], b: Baglam, adet = 6): SefCiktisi {
  const aday = sonuclar.filter((e) => e.uyum > 0 && kisitaUyuyor(e.tarif, b));
  const uygun = aday.filter((e) => sef.uygun(e.tarif, b));
  const elenen = sonuclar.length - uygun.length;

  const maliyetler = uygun.map((e) => e.maliyet.porsiyonBasi).filter((x): x is number => x !== null).sort((a, b2) => a - b2);
  const maliyetPuani = (pb: number | null) => {
    if (pb === null || !maliyetler.length) return 50; // bilinmeyen fiyat nötr; uydurulmaz
    const sira = maliyetler.filter((x) => x < pb).length;
    return klamp(100 - (sira / Math.max(1, maliyetler.length - 1)) * 100);
  };

  const w = sef.agirlik;
  const puanli: SefOnerisi[] = uygun.map((e) => {
    const t = e.tarif;
    const kurtarilan = t.malzemeler.filter((m) => b.israfIds.has(m.malzemeId)).map((m) => m.ad ?? m.malzemeId);
    const bil: SefOnerisi['bilesenler'] = {
      uyum: e.uyum,
      maliyet: maliyetPuani(e.maliyet.porsiyonBasi),
      sure: klamp(100 - (t.hazirlamaSuresi / 90) * 100),
      israf: klamp(kurtarilan.length * 34),
      kolaylik: t.zorluk === 'Kolay' ? 100 : t.zorluk === 'Orta' ? 60 : 20,
      zorluk: t.zorluk === 'Zor' ? 100 : t.zorluk === 'Orta' ? 65 : 25,
      protein: proteinPayi(t, b.kategoriById),
      cesitlilik: b.sonMutfaklar.includes(t.mutfak ?? '') ? 10 : t.mutfak === 'Türk' ? 40 : 100,
      buyukPorsiyon: klamp((t.porsiyonSayisi / 6) * 100),
    };
    let puan = 0;
    for (const [k, agirlik] of Object.entries(w) as [keyof Agirliklar, number][]) puan += (bil[k] ?? 0) * agirlik;
    // Her şefte ortak: tekrar cezası ve favori bonusu (aynı tarif sürekli önerilmesin)
    puan -= Math.min(30, (b.gecmis[t.id] ?? 0) * 8);
    if (b.favoriler.includes(t.id)) puan += 4;
    if (sef.id === 'budget' && etiket(t, 'ekonomik')) puan += 6;
    if (sef.id === 'speed' && etiket(t, 'hızlı')) puan += 3;
    return { sonuc: e, puan, bilesenler: bil, kurtarilan, neden: '' };
  });

  puanli.sort((a, c) => c.puan - a.puan || a.sonuc.tarif.id.localeCompare(c.sonuc.tarif.id));
  const secilen = cesitliSec(puanli, adet);
  for (const o of secilen) o.neden = nedenYaz(sef, o);
  let uyari: string | null = null;
  if (!uygun.length) uyari = `${sef.ad} için stoğunla uyumlu uygun tarif bulunamadı${b.alerjenler.length || b.diyet !== 'yok' ? ' (alerjen/beslenme tercihin de eleme yapıyor)' : ''}.`;
  else if (sef.id === 'zerowaste' && b.israfIds.size === 0) uyari = 'Stokta son kullanma tarihi yaklaşan ürün yok; Şef Toprak genel uyuma göre sıraladı.';
  return { oneriler: secilen, elenen, uyari };
}

/** Aynı kategoriden üst üste çok tarif seçilmez (en fazla 2); yetmezse kalan en iyilerle tamamlanır. */
function cesitliSec(liste: SefOnerisi[], adet: number): SefOnerisi[] {
  const secilen: SefOnerisi[] = [];
  const sayac: Record<string, number> = {};
  for (const o of liste) {
    if (secilen.length >= adet) break;
    const k = o.sonuc.tarif.kategori;
    if ((sayac[k] ?? 0) >= 2) continue;
    secilen.push(o);
    sayac[k] = (sayac[k] ?? 0) + 1;
  }
  for (const o of liste) {
    if (secilen.length >= adet) break;
    if (!secilen.includes(o)) secilen.push(o);
  }
  return secilen;
}

function nedenYaz(sef: Sef, o: SefOnerisi): string {
  const t = o.sonuc.tarif;
  const uyum = Math.round(o.sonuc.uyum);
  const pb = o.sonuc.maliyet.porsiyonBasi;
  const kur = o.kurtarilan.length ? ` ${o.kurtarilan.slice(0, 2).join(' ve ')} tarihi yaklaşmıştı, bu yemek onu kurtarıyor.` : '';
  switch (sef.id) {
    case 'budget':
      return pb === null ? `Stoğunla %${uyum} uyumlu; fiyat bilgisi olmadığı için maliyeti hesaplayamadım.${kur}` : `Porsiyonu ${pb.toFixed(2)} TL, stoğunla %${uyum} uyumlu.${kur}`;
    case 'fitness':
      return `Protein kaynağı payı yüksek (tahmini ${Math.round(o.bilesenler.protein ?? 0)}/100), %${uyum} stok uyumu.${kur}`;
    case 'student':
      return `${t.hazirlamaSuresi} dk, ${t.zorluk ?? 'Kolay'} zorlukta, stoğunla %${uyum} uyumlu.`;
    case 'speed':
      return `Sadece ${t.hazirlamaSuresi} dakika. Stok uyumu %${uyum}.`;
    case 'zerowaste':
      return o.kurtarilan.length ? `Tarihi yaklaşan ${o.kurtarilan.join(', ')} burada kullanılıyor. Stok uyumu %${uyum}.` : `Riskli ürünü kullanmıyor ama stoğunla %${uyum} uyumlu.`;
    case 'fusion':
      return `${t.mutfak} mutfağından, son zamanlarda denemediklerinden. Stok uyumu %${uyum}.`;
    case 'gourmet':
      return `${t.zorluk ?? ''} zorlukta, emek isteyen bir ${t.kategori.toLocaleLowerCase('tr')}. Stok uyumu %${uyum}.`;
    case 'pastry':
      return `${t.kategori} — stoğunla %${uyum} uyumlu${o.sonuc.hazir ? ', tüm malzemeler hazır' : `, ${o.sonuc.eksikSayisi} malzeme eksik`}.`;
    case 'vegan':
      return `Vegan etiketli, %${uyum} stok uyumu.${kur}`;
    case 'family':
      return `${t.porsiyonSayisi} porsiyon, ${t.hazirlamaSuresi} dk. Stoğunla %${uyum} uyumlu.`;
    default:
      return `Stok uyumu %${uyum}, ${t.hazirlamaSuresi} dk${pb === null ? '' : `, porsiyon ${pb.toFixed(2)} TL`}.${kur}`;
  }
}
