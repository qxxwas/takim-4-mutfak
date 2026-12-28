// Asistan çekirdeği: sağlayıcıdan bağımsız (Gemini = canlı, Ollama = yerel geliştirme).
// Sayılar, fiyatlar, stok uyumu ve maliyetler YALNIZCA kodla hesaplanır (fiyatMotoru).
// Model yalnızca doğal dil cevabı yazar; cevapta bağlamda olmayan bir TL tutarı varsa cevap reddedilir
// ve kodla üretilmiş kart cevabına düşülür.
import { SKILL } from './skill';
import { IKAMELER, KATALOG, KATALOG_BY_ID, TARIF_LISTESI, anaMalzemeler, tarifBul, type Tarif } from '../lib/tarifVeri';
import { kullanilabilirStok, sktDurum } from '../lib/stokIslem';
import { TEMEL_MALZEMELER, malzemeUyumu } from '../lib/uyum';
import { ornekStok } from '../lib/ornekStok';
import {
  tarifMaliyetiHesapla,
  type ManuelFiyat,
  type FiyatHaritasi,
  type StokGirdi,
  type TarifMaliyet,
} from '../lib/fiyatMotoru';

export type ModelSaglayici = (sistem: string, kullanici: string) => Promise<string>;

export class AsistanHatasi extends Error {
  constructor(
    public kod: 'KOTA' | 'ANAHTAR' | 'YETKI' | 'ISTEK' | 'MODEL' | 'SUNUCU' | 'ZAMAN_ASIMI' | 'BAGLANTI' | 'SAGLAYICI',
    mesaj: string,
    public status = 503
  ) {
    super(mesaj);
  }
}

export type StokSkt = StokGirdi & { son_kullanma?: string };

/** Ana sayfadaki tarif stüdyosundan gelen yapılandırılmış seçimler. */
export interface StudyoFiltre {
  /** Kaç kişilik: maliyetler bu porsiyona göre hesaplanır */
  porsiyon?: number;
  /** Toplam süre üst sınırı (dk): aşan tarifler aday olmaz */
  azamiSure?: number;
  /** Yemek türü (tarif kategorisi): yalnızca bu kategoriden öneri */
  kategori?: string;
  /** Alışveriş bütçesi (TL): eksik malzemelerin paket bazlı alışveriş tutarı bunu aşan tarif aday olmaz */
  butce?: number;
}

/** İstemciden gelen seçili malzeme listesini doğrular (yalnızca katalogdaki kimlikler). */
export function secilenDogrula(ham: unknown): string[] | undefined {
  if (!Array.isArray(ham)) return undefined;
  const l = ham.filter((x): x is string => typeof x === 'string' && !!KATALOG_BY_ID[x]).slice(0, 80);
  return l.length ? [...new Set(l)] : undefined;
}

/** İstemciden gelen stüdyo filtresini doğrular; geçersiz alanlar atılır. */
export function filtreDogrula(ham: unknown): StudyoFiltre | undefined {
  if (!ham || typeof ham !== 'object' || Array.isArray(ham)) return undefined;
  const o = ham as Record<string, unknown>;
  const f: StudyoFiltre = {};
  if (typeof o.porsiyon === 'number' && Number.isInteger(o.porsiyon) && o.porsiyon >= 1 && o.porsiyon <= 20) f.porsiyon = o.porsiyon;
  if (typeof o.azamiSure === 'number' && Number.isInteger(o.azamiSure) && o.azamiSure >= 5 && o.azamiSure <= 600) f.azamiSure = o.azamiSure;
  if (typeof o.kategori === 'string' && TARIF_LISTESI.some((t) => t.kategori === o.kategori)) f.kategori = o.kategori;
  if (typeof o.butce === 'number' && isFinite(o.butce) && o.butce >= 0 && o.butce <= 100_000) f.butce = Math.round(o.butce * 100) / 100;
  return Object.keys(f).length ? f : undefined;
}

export interface AsistanGirdi {
  soru: string;
  fiyatlar: FiyatHaritasi;
  /** Kullanıcının cihazındaki stok (isteğe bağlı). Yoksa uygulamanın varsayılan stoğu kullanılır.
   *  son_kullanma verilirse tarihi geçmiş kalemler 0 kg sayılır, yaklaşanlar öncelik kazanır. */
  stok?: StokSkt[];
  /** Test ve sunucu için "bugün" (varsayılan: şimdi) */
  bugun?: Date;
  /** Tarif stüdyosundaki isteğe bağlı seçimler: kesin filtre olarak uygulanır. */
  filtre?: StudyoFiltre;
  /** Kullanıcının kaseye koyduğu malzeme kimlikleri (malzeme eşleşme oranı bunlarla hesaplanır) */
  secilenMalzemeler?: string[];
  /** Restoran satış fiyatı (porsiyon, TL) - kâr sorularında kullanılır; yoksa kâr hesaplanamaz. */
  satisFiyatlari?: Record<string, number>;
}

export interface AsistanCikti {
  cevap: string;
  tarifIdleri?: string[];
  /** 'algoritma': yapay zekâya ulaşılamadı; öneriler yalnızca kodla sıralandı (cevap boş, sahte yorum yok). */
  kaynak: 'kod' | 'model' | 'kod-yedek' | 'algoritma';
  /** Yapay zekâya ulaşılamadıysa nedeni */
  yzHatasi?: string;
  /** Önerilen tariflerin kodla hesaplanmış gerekçeleri (kartlarda gösterilir) */
  gerekceler?: Record<string, Gerekce>;
  /** Modele kaç kez soruldu (1 veya 2: ilk cevap doğrulamadan geçmezse bir kez yeniden yazdırılır) */
  deneme?: number;
  /** Doğrulamadan geçemeyen cevapların red kodları (yalnızca kod; model metni değil) */
  reddNedenleri?: string[];
  /** Seçilen malzemeler/seçimlerle eşleşen hiçbir tarif yok (yapay zekâya hiç sorulmadı) */
  uygunYok?: boolean;
  /** Yerel sistem soruyu tarif/stok sorusu olarak anlayamadı (kapsam dışı olabilir); tarif gösterilmez */
  kapsamDisi?: boolean;
}

export const UYGUN_TARIF_YOK = 'Seçtiğin malzemeleri kullanan ve seçimlerine (süre, tür, bütçe, diyet) uyan kayıtlı tarif bulunamadı. Farklı ya da daha fazla malzeme ekleyip tekrar dene.';

/** Kodla hesaplanmış, kartta gösterilebilen öneri gerekçesi. */
export interface Gerekce {
  malzemeEslesmeYuzde: number;
  stokUyumYuzde: number;
  nedenler: string[];
  alternatifler: { eksik: string; yerine: string; stokta: boolean }[];
}

export function trNormalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/̇/g, '');
}

const tl = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';

// ── Bağlam ───────────────────────────────────────────────────────────────────
export interface Ozet {
  id: string;
  ad: string;
  kategori: string;
  mutfak: string;
  mutfakGrubu: string;
  zorluk: string;
  etiketler: string[];
  malzemeIdleri: string[];
  porsiyonSayisi: number;
  hazirlamaSuresi: number;
  malzemeler: string[];
  malzemeAdlari: string[];
  alerjenler: string[];
  maliyet: TarifMaliyet;
}

/** Örnek stok (istemci stok göndermediğinde). Tarihleri bugüne taşınır; bkz. src/lib/ornekStok.ts. */
export function varsayilanStok(bugun: Date = new Date()): StokSkt[] {
  return ornekStok(bugun).map((s) => ({
    malzemeId: s.malzemeId,
    malzeme: s.malzeme,
    miktar_kg: s.miktar_kg,
    son_kullanma: s.son_kullanma,
  }));
}

/** Hesaplarda kullanılacak stok: SKT'si geçmiş kalemler 0 kg (kayıt silinmez). */
export function etkinStok(girdi: AsistanGirdi): StokGirdi[] {
  return kullanilabilirStok(girdi.stok ?? varsayilanStok(girdi.bugun), girdi.bugun ?? new Date()).map((s) => ({
    malzemeId: s.malzemeId,
    malzeme: s.malzeme,
    miktar_kg: s.miktar_kg,
  }));
}

/** SKT'si bugün veya 3 gün içinde dolan, stokta bulunan malzeme kimlikleri. */
export function sktYaklasanlar(girdi: AsistanGirdi): Set<string> {
  const bugun = girdi.bugun ?? new Date();
  return new Set(
    (girdi.stok ?? varsayilanStok(girdi.bugun))
      .filter((s) => s.miktar_kg > 0 && s.son_kullanma)
      .filter((s) => {
        const d = sktDurum(s.son_kullanma as string, bugun).durum;
        return d === 'bugun' || d === 'yakin';
      })
      .map((s) => s.malzemeId)
  );
}

/** İstemciden gelen stoğu doğrular; geçersizse null döner. */
export function stokDogrula(ham: unknown): StokSkt[] | null {
  if (!Array.isArray(ham) || ham.length > 300) return null;
  const sonuc: StokSkt[] = [];
  for (const x of ham) {
    if (!x || typeof x !== 'object') return null;
    const o = x as Record<string, unknown>;
    if (typeof o.malzemeId !== 'string' || typeof o.malzeme !== 'string') return null;
    if (typeof o.miktar_kg !== 'number' || !isFinite(o.miktar_kg) || o.miktar_kg < 0) return null;
    const skt = typeof o.son_kullanma === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.son_kullanma) ? o.son_kullanma : undefined;
    sonuc.push({ malzemeId: o.malzemeId.slice(0, 32), malzeme: o.malzeme.slice(0, 80), miktar_kg: o.miktar_kg, ...(skt ? { son_kullanma: skt } : {}) });
  }
  return sonuc;
}

/** İstemciden gelen manuel TL/kg fiyatlarını doğrular; geçersiz kayıtları atar. */
export function manuelDogrula(ham: unknown): ManuelFiyat[] {
  if (!Array.isArray(ham)) return [];
  const sonuc: ManuelFiyat[] = [];
  const sayi = (v: unknown, ust: number) => (typeof v === 'number' && isFinite(v) && v > 0 && v <= ust ? v : undefined);
  for (const x of ham.slice(0, 300)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    if (typeof o.malzemeId !== 'string' || !/^[A-Za-z0-9_-]{1,32}$/.test(o.malzemeId)) continue;
    const girildi = typeof o.girildi === 'string' && !isNaN(Date.parse(o.girildi)) ? o.girildi : new Date().toISOString();
    const fiyat = sayi(o.fiyat, 1_000_000);
    const miktar = sayi(o.miktar, 1_000_000);
    const birim = typeof o.birim === 'string' && ['kg', 'g', 'l', 'ml', 'adet'].includes(o.birim) ? (o.birim as ManuelFiyat['birim']) : undefined;
    const kgFiyat = sayi(o.kgFiyat, 1_000_000);
    if (!(fiyat && miktar && birim) && !kgFiyat) continue;
    const kaynakUrl = typeof o.kaynakUrl === 'string' && /^https:\/\/(www\.)?migros\.com\.tr\//.test(o.kaynakUrl) ? o.kaynakUrl.slice(0, 300) : undefined;
    const bolge = typeof o.bolge === 'string' && o.bolge.trim() ? o.bolge.trim().slice(0, 60) : undefined;
    sonuc.push({
      malzemeId: o.malzemeId,
      ...(fiyat && miktar && birim ? { fiyat, miktar, birim } : { kgFiyat }),
      ...(kaynakUrl ? { kaynakUrl } : {}),
      ...(bolge ? { bolge } : {}),
      girildi,
    });
  }
  return sonuc;
}

/** İstemciden gelen porsiyon satış fiyatlarını doğrular. */
export function satisDogrula(ham: unknown): Record<string, number> {
  const sonuc: Record<string, number> = {};
  if (!ham || typeof ham !== 'object' || Array.isArray(ham)) return sonuc;
  for (const [k, v] of Object.entries(ham as Record<string, unknown>).slice(0, 100)) {
    if (/^[A-Za-z0-9_-]{1,32}$/.test(k) && typeof v === 'number' && isFinite(v) && v > 0 && v < 1_000_000) sonuc[k] = v;
  }
  return sonuc;
}

export function ozetler(girdi: AsistanGirdi, porsiyon: number | undefined = girdi.filtre?.porsiyon): Ozet[] {
  const stok = etkinStok(girdi);
  return TARIF_LISTESI.map((t: Tarif) => {
    const satis = girdi.satisFiyatlari?.[t.id];
    return {
      id: t.id,
      ad: t.ad,
      kategori: t.kategori,
      mutfak: t.mutfak,
      mutfakGrubu: t.mutfakGrubu ?? t.mutfak,
      zorluk: t.zorluk,
      etiketler: t.etiketler,
      malzemeIdleri: t.malzemeler.map((m) => m.malzemeId),
      porsiyonSayisi: t.porsiyonSayisi,
      hazirlamaSuresi: t.hazirlamaSuresi,
      malzemeler: t.malzemeler.map((m) => `${m.ad} (${m.gram}g)`),
      malzemeAdlari: t.malzemeler.map((m) => m.ad),
      alerjenler: t.alerjenler,
      maliyet: tarifMaliyetiHesapla(
        { id: t.id, ad: t.ad, porsiyonSayisi: t.porsiyonSayisi, malzemeler: t.malzemeler },
        porsiyon ?? t.porsiyonSayisi,
        girdi.fiyatlar,
        stok,
        { satisFiyatiPorsiyon: satis }
      ),
    };
  });
}

// ── Kodla ön sıralama (modele yalnızca en uygun adaylar gider) ──────────────
/**
 * Modele gönderilen aday sayısı. Önce tüm arşiv kodla puanlanır, en uygun 24 tarif (20–30 aralığı) seçilir.
 * Adaylar sıkıştırılmış tek satırlık kartlar olarak gider (bkz. baglamSatirlari) — token kullanımı düşük tutulur.
 */
export const BAGLAM_ADAY_SAYISI = 24;

export interface Tercih {
  vejetaryen: boolean;
  vegan: boolean;
  glutensiz: boolean;
  /** Azami toplam süre (dk); belirtilmediyse null */
  azamiSure: number | null;
  kolay: boolean;
  kategoriler: string[];
  mutfaklar: string[];
  /** Soruda adı geçen, kullanılmak istenen malzemeler */
  istenen: string[];
  /** "-siz", "içermeyen", "alerjim var" ile dışlanan malzemeler */
  kacinilan: string[];
  /** Dışlanan alerjen grupları (ör. "süt ürünleri") */
  kacinilanAlerjen: string[];
  /** "çorba olmasın" gibi istenmeyen yemek türleri */
  kacinilanKategoriler: string[];
  /** Soru tarif/yemek isteği içeriyor mu (malzeme, tür, tercih ya da "ne pişirsem" gibi bir ifade) */
  tarifIstegi: boolean;
}

const KATEGORI_ANAHTAR: Record<string, string> = {
  kahvalti: 'Kahvaltı', corba: 'Çorba', salata: 'Salata', meze: 'Meze', 'ana yemek': 'Ana Yemek', makarna: 'Makarna', pilav: 'Pilav', tatli: 'Tatlı',
  'hamur isi': 'Hamur İşi', borek: 'Hamur İşi', pide: 'Hamur İşi', pogaca: 'Hamur İşi',
  atistirmalik: 'Atıştırmalık', aperatif: 'Atıştırmalık', atistirma: 'Atıştırmalık',
};
/** Anahtar → mutfak adı veya mutfak grubu (Asya, Akdeniz, Orta Doğu gibi gruplar alt mutfakları da kapsar). */
const MUTFAK_ANAHTAR: Record<string, string> = {
  italyan: 'İtalyan', asya: 'Asya', 'uzak dogu': 'Asya', cin: 'Çin', hint: 'Hint', japon: 'Japon', tay: 'Tay', kore: 'Kore', vietnam: 'Vietnam',
  meksika: 'Meksika', fransiz: 'Fransız', yunan: 'Yunan', ispanyol: 'İspanyol', lubnan: 'Lübnan', iran: 'İran',
  alman: 'Alman', macar: 'Macar', rus: 'Rus', ingiliz: 'İngiliz', brezilya: 'Brezilya', peru: 'Peru', gurcu: 'Gürcü', balkan: 'Balkan',
  amerikan: 'Amerikan', 'orta dogu': 'Orta Doğu', arap: 'Orta Doğu', akdeniz: 'Akdeniz', turk: 'Türk', 'kuzey afrika': 'Kuzey Afrika', 'fas mutfa': 'Kuzey Afrika',
};
const DISLAMA = /^(?:'?\s*(?:siz|suz|sız|süz)\b|\s+(?:icermeyen|icermesin|olmadan|olmayan|olmasin|omasin|haric|yok|istemiyorum|sevmiyorum|alerji))/;

const ALERJEN_ANAHTAR: [string, string][] = [
  ['sut|laktoz', 'süt ürünleri'],
  ['yumurta', 'yumurta'],
  ['ceviz|kuruyemis|findik|badem|antep fistig', 'sert kabuklu yemiş'],
  ['yer fistig|fistik|fistig', 'yer fıstığı'],
  ['gluten|colyak', 'gluten'],
  ['balik', 'balık'],
  ['susam|tahin', 'susam'],
  ['soya', 'soya'],
  ['karides|midye|kabuklu deniz', 'kabuklu deniz ürünü'],
];

/** İki kelime arasındaki düzeltme mesafesi (ekleme, silme, değiştirme, yan yana harf yer değiştirme) */
export function duzeltmeMesafesi(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

/** Yazım hatası toleransı uygulanan tek kelimelik adlar (5+ harf) ve kısa genel adlar */
const HATA_TOLERANSLI: [string, string][] = [
  ...KATALOG.map((m) => [trNormalize(m.ad), m.id] as [string, string]).filter(([ad]) => ad.length >= 5 && !ad.includes(' ')),
  ['peynir', 'M012'], ['tavuk', 'M018'], ['mercimek', 'M007'], ['fasulye', 'M064'],
];

export function tercihCikar(soru: string): Tercih {
  const n = ` ${trNormalize(soru)} `;
  const t: Tercih = {
    vejetaryen: /vejetaryen|etsiz/.test(n),
    vegan: /vegan/.test(n),
    glutensiz: /gluten(siz| icermeyen| yok| hassas| alerji)|colyak/.test(n),
    azamiSure: null,
    kolay: /kolay|basit|acemi|zahmetsiz/.test(n),
    kategoriler: [],
    mutfaklar: [],
    istenen: [],
    kacinilan: [],
    kacinilanAlerjen: [],
    kacinilanKategoriler: [],
    tarifIstegi: false,
  };
  const dk = n.match(/(\d{1,3})\s*(?:dk|dakika)/);
  if (dk) t.azamiSure = Number(dk[1]);
  else if (/hizli|pratik|cabuk|acele|kisa surede/.test(n)) t.azamiSure = 30;
  // Alerji: "süt ürünleri alerjim var", "fıstık alerjisi", "sütsüz", "yumurta içermeyen". ("alerjeni var" tarifin özelliğidir, kişinin alerjisi değildir.)
  for (const [kok, alerjen] of ALERJEN_ANAHTAR) {
    if (new RegExp(`(?<![a-z])(?:${kok})[a-z]*(?:siz|suz|\\s+(?:[a-z]+\\s+)?(?:alerji(?!en)|hassasiyet|intolerans|icermeyen|icermesin|olmasin|dokunuyor))`).test(n)) t.kacinilanAlerjen.push(alerjen);
  }
  // Malzeme adları: uzun adlar önce (ör. "kırmızı mercimek" "mercimek"ten önce eşleşsin)
  const adaylar = [...KATALOG].sort((a, b) => b.ad.length - a.ad.length);
  let kalan = n;
  for (const m of adaylar) {
    const ad = trNormalize(m.ad);
    const idx = kalan.indexOf(ad);
    if (idx < 0 || /[a-z]/.test(kalan[idx - 1] ?? ' ')) continue;
    const sonrasi = kalan.slice(idx + ad.length, idx + ad.length + 18);
    (DISLAMA.test(sonrasi) ? t.kacinilan : t.istenen).push(m.id);
    kalan = kalan.slice(0, idx) + ' '.repeat(ad.length) + kalan.slice(idx + ad.length);
  }
  // Kısa/genel adlar: "peynir", "tavuk", "mercimek", "fasulye", "et"
  const TAKMA: [RegExp, string][] = [[/\bpeynir/, 'M012'], [/\btavuk/, 'M018'], [/\bmercimek/, 'M007'], [/\bfasulye/, 'M064'], [/\bpeynirli/, 'M046']];
  for (const [re, id] of TAKMA) {
    const mt = kalan.match(re);
    if (!mt || t.istenen.includes(id) || t.kacinilan.includes(id)) continue;
    const sonrasi = kalan.slice((mt.index ?? 0) + mt[0].length).replace(/^[a-z]*/, '').slice(0, 18);
    const kok = kalan.slice(mt.index ?? 0).match(/^[a-z]+/)?.[0] ?? '';
    (/(siz|suz)$/.test(kok) || DISLAMA.test(sonrasi) ? t.kacinilan : t.istenen).push(id);
  }
  // Yemek türü ve mutfak, malzeme adları metinden çıkarıldıktan SONRA aranır: "salatalık" bir malzemedir, "salata"
  // isteği değildir; "tatlı toz kırmızı biber" de "tatlı" türü istemez. Kelime başı şartı aranır.
  // Yazım hatası toleransı: kalan kelimelerde malzeme adına 1 harf (eksik/fazla/yanlış/yer değiştirmiş) uzaklıktaki
  // kelime başları da malzeme sayılır ("dmoates" → domates, "pyenirle" → peynir). Yalnızca 5+ harfli adlarda.
  for (const km of kalan.matchAll(/[a-z]{5,}/g)) {
    const kelime = km[0];
    const bulunan = HATA_TOLERANSLI.find(([ad]) => [ad.length - 1, ad.length, ad.length + 1].some((u) => u >= 5 && duzeltmeMesafesi(kelime.slice(0, u), ad) <= 1));
    if (!bulunan || t.istenen.includes(bulunan[1]) || t.kacinilan.includes(bulunan[1])) continue;
    const sonrasi = kalan.slice((km.index ?? 0) + kelime.length, (km.index ?? 0) + kelime.length + 18);
    (DISLAMA.test(sonrasi) ? t.kacinilan : t.istenen).push(bulunan[1]);
  }
  for (const [k, v] of Object.entries(KATEGORI_ANAHTAR)) {
    const mt = new RegExp(`(?<![a-z])${k}[a-z]*`).exec(kalan);
    if (!mt) continue;
    const sonrasi = kalan.slice(mt.index + mt[0].length, mt.index + mt[0].length + 22);
    // "çorba olmasın / omasın / hariç / dışında / istemiyorum" → bu tür istenmiyor
    if (/^\s*(?:olmasin|omasin|olmayan|haric|disinda|istemiyorum|degil)/.test(sonrasi) || /(siz|suz)$/.test(mt[0])) t.kacinilanKategoriler.push(v);
    else t.kategoriler.push(v);
  }
  for (const [k, v] of Object.entries(MUTFAK_ANAHTAR)) if (new RegExp(`(?<![a-z])${k}`).test(kalan)) t.mutfaklar.push(v);
  // "Süt ürünleri alerjim var" cümlesindeki "süt" istenen malzeme sayılmaz: kişinin alerjisi olan malzeme istenmez.
  if (t.kacinilanAlerjen.length) {
    t.istenen = t.istenen.filter((id) => !(KATALOG.find((m) => m.id === id)?.alerjenler ?? []).some((a) => t.kacinilanAlerjen.includes(a)));
  }
  t.tarifIstegi =
    t.istenen.length + t.kacinilan.length + t.kategoriler.length + t.kacinilanKategoriler.length + t.mutfaklar.length + t.kacinilanAlerjen.length > 0 ||
    t.vejetaryen || t.vegan || t.glutensiz || t.kolay || t.azamiSure !== null ||
    /tarif|yemek|pisir|oner|ne yap|menu|hazirla|yapabilir|cikar|aksam|ogle|kahvalti|misafir/.test(n);
  return t;
}

export interface Aday {
  ozet: Ozet;
  puan: number;
  nedenler: string[];
  sktKullanir: string[];
  /** Seçilen malzemelerle uyum puanı (0–100, src/lib/uyum.ts). Malzeme seçilmediyse 0. */
  malzemeEslesmeYuzde: number;
  /** Sıralamanın birincil anahtarı (malzemeEslesmeYuzde ile aynı) */
  uyum: number;
  alternatifler: Gerekce['alternatifler'];
}

const TEMEL_BAHARAT = TEMEL_MALZEMELER;

/** Eksik malzemeler için ikame önerisi: önce stokta olanlar, yoksa katalogdaki yaygın ikame. */
export function eksikAlternatifleri(o: Ozet, stokta: Set<string>): Gerekce['alternatifler'] {
  const sonuc: Gerekce['alternatifler'] = [];
  for (const k of o.maliyet.kalemler) {
    if (k.eksikGram <= 0.5 || TEMEL_BAHARAT.has(k.malzemeId)) continue;
    const adaylar = (IKAMELER[k.malzemeId] ?? []).filter((id) => !o.malzemeIdleri.includes(id));
    const stoktaki = adaylar.find((id) => stokta.has(id));
    const secim = stoktaki ?? adaylar[0];
    if (secim) sonuc.push({ eksik: k.ad, yerine: KATALOG_BY_ID[secim]?.ad ?? secim, stokta: !!stoktaki });
  }
  return sonuc.slice(0, 4);
}

/** Tüm tarifleri kodla puanlar; tercihlerle çelişenleri eler, en iyi N adayı nedenleriyle döndürür. */
export function adaylariSirala(girdi: AsistanGirdi, adet = BAGLAM_ADAY_SAYISI, hepsi: Ozet[] = ozetler(girdi)): Aday[] {
  const tr = tercihCikar(girdi.soru);
  const skt = sktYaklasanlar(girdi);
  const stokta = new Set(etkinStok(girdi).filter((x) => x.miktar_kg > 0).map((x) => x.malzemeId));
  // Kaseye konan malzemeler + soruda adı geçenler
  const istenen = new Set([...(girdi.secilenMalzemeler ?? []), ...tr.istenen]);
  const fiyatli = hepsi.filter((o) => o.maliyet.porsiyonBasi !== null).sort((a, b) => (a.maliyet.porsiyonBasi as number) - (b.maliyet.porsiyonBasi as number));
  const ucuzSira = new Map(fiyatli.map((o, i) => [o.id, i]));
  // Kategori açıkça istendiyse (ör. "tatlı öner") kesin filtredir; "makarna" malzeme olarak da geçtiyse yalnızca tercih sayılır.
  const katiKategori = tr.kategoriler.filter((k) => !(k === 'Makarna' && istenen.has('M013')));
  const f = girdi.filtre;
  const sonuc: Aday[] = [];
  for (const o of hepsi) {
    if (f?.kategori && o.kategori !== f.kategori) continue;
    if (f?.azamiSure && o.hazirlamaSuresi > f.azamiSure) continue;
    if (!f?.kategori && katiKategori.length && !katiKategori.includes(o.kategori)) continue;
    if (tr.kacinilanKategoriler.includes(o.kategori)) continue;
    if (tr.vegan && !o.etiketler.includes('vegan')) continue;
    if (tr.vejetaryen && !o.etiketler.includes('vejetaryen')) continue;
    if (tr.glutensiz && o.alerjenler.includes('gluten')) continue;
    if (tr.kacinilan.some((id) => o.malzemeIdleri.includes(id))) continue;
    if (tr.kacinilanAlerjen.some((a) => o.alerjenler.includes(a))) continue;
    // Bütçe: eksikleri almanın paket bazlı tutarı biliniyorsa ve bütçeyi aşıyorsa aday olmaz.
    const alisveris = o.maliyet.eksikMalzemeler.length ? o.maliyet.odenecekToplam : 0;
    if (f?.butce !== undefined && alisveris !== null && alisveris > f.butce) continue;

    const nedenler: string[] = [];
    const eksik = o.maliyet.eksikMalzemeler.length;
    // 1) Malzeme uyumu (birincil ölçü). Seçili malzemelerden hiçbirini kullanmayan tarif ilgisizdir ve elenir.
    const uyum = istenen.size ? malzemeUyumu(tarifBul(o.id)?.malzemeler ?? o.malzemeIdleri, istenen) : null;
    if (uyum && uyum.puan === 0) continue;
    const malzemeEslesmeYuzde = uyum ? uyum.puan : 0;
    if (uyum) {
      const adlar = uyum.eslesen.map((id) => KATALOG_BY_ID[id]?.ad ?? id);
      nedenler.push(`seçtiklerinden ${adlar.join(', ')} kullanılıyor (uyum %${uyum.puan})`);
    }
    nedenler.push(`stok uyumu %${o.maliyet.stokUyumYuzde}`);
    nedenler.push(eksik ? `${eksik} eksik malzeme` : 'tüm malzemeler stokta');

    // 2) İkincil ölçüler: stok, SKT, süre, tercih, maliyet. Malzeme seçildiyse yalnızca AYNI uyum puanındaki
    // tarifleri sıralar (aşağıdaki sıralama önce uyuma bakar); bu yüzden SKT bonusu uyumu bozamaz.
    let puan = o.maliyet.stokUyumYuzde * 0.7 - eksik * 8;
    const sktKullanir = o.malzemeIdleri.filter((id) => skt.has(id)).map((id) => KATALOG_BY_ID[id]?.ad ?? id);
    if (sktKullanir.length) {
      // Malzeme seçildiyse bonus en fazla 2 kalem × 6 puandır ve yalnızca aynı uyumdaki tarifler arasında sıra belirler.
      puan += uyum ? Math.min(2, sktKullanir.length) * 6 : sktKullanir.length * 15;
      nedenler.push(`SKT'si yaklaşan ${sktKullanir.join(', ')} değerlendirilir`);
    }
    // Kategori/mutfak yumuşak tercihtir ("makarna" hem malzeme hem kategori olabilir).
    if (tr.kategoriler.length) puan += tr.kategoriler.includes(o.kategori) ? 30 : -15;
    if (tr.mutfaklar.length) puan += tr.mutfaklar.includes(o.mutfak) || tr.mutfaklar.includes(o.mutfakGrubu) ? 30 : -20;
    if (f?.azamiSure) nedenler.push(`${o.hazirlamaSuresi} dk (sınır ${f.azamiSure} dk)`);
    else if (tr.azamiSure !== null) {
      if (o.hazirlamaSuresi <= tr.azamiSure) { puan += 15; nedenler.push(`${o.hazirlamaSuresi} dk`); }
      else puan -= 30;
    } else puan += Math.max(0, 6 - o.hazirlamaSuresi / 15);
    if (tr.kolay) puan += o.zorluk === 'Kolay' ? 10 : o.zorluk === 'Zor' ? -15 : 0;
    if (f?.butce !== undefined) {
      if (alisveris === null) { puan -= 10; nedenler.push('eksiklerin fiyatı alınamadı; bütçe doğrulanamadı'); }
      else nedenler.push(alisveris === 0 ? 'alışveriş gerekmez' : `alışveriş ${tl(alisveris)} (bütçe ${tl(f.butce)})`);
    }
    const sira = ucuzSira.get(o.id);
    if (sira !== undefined) {
      puan += 8 * (1 - sira / Math.max(1, fiyatli.length));
      nedenler.push(`porsiyon ${tl(o.maliyet.porsiyonBasi as number)}`);
    }
    sonuc.push({ ozet: o, puan: Math.round(puan * 10) / 10, uyum: malzemeEslesmeYuzde, nedenler, sktKullanir, malzemeEslesmeYuzde, alternatifler: eksikAlternatifleri(o, stokta) });
  }
  // Önce gerçek malzeme uyumu, eşitse ikincil puan, o da eşitse kısa süre ve kimlik (her çalıştırmada aynı sıra).
  return sonuc
    .sort((a, b) => b.uyum - a.uyum || b.puan - a.puan || a.ozet.hazirlamaSuresi - b.ozet.hazirlamaSuresi || a.ozet.id.localeCompare(b.ozet.id))
    .slice(0, adet);
}

/** Kartlarda gösterilecek kod gerekçeleri. */
export function gerekceler(adaylar: Aday[], idler: string[]): Record<string, Gerekce> {
  const h: Record<string, Gerekce> = {};
  for (const a of adaylar) {
    if (!idler.includes(a.ozet.id)) continue;
    h[a.ozet.id] = { malzemeEslesmeYuzde: a.malzemeEslesmeYuzde, stokUyumYuzde: a.ozet.maliyet.stokUyumYuzde, nedenler: a.nedenler, alternatifler: a.alternatifler };
  }
  return h;
}

/** Modele giden kompakt bağlam (gramaj ve uzun metin yok; yalnızca karar için gereken alanlar). */
export function baglamOlustur(adaylar: Aday[]) {
  return adaylar.map(({ ozet: t, nedenler, sktKullanir, malzemeEslesmeYuzde, alternatifler }) => ({
    id: t.id,
    ad: t.ad,
    kategori: t.kategori,
    mutfak: t.mutfak,
    sureDk: t.hazirlamaSuresi,
    zorluk: t.zorluk,
    porsiyon: t.porsiyonSayisi,
    malzemeler: t.malzemeAdlari,
    alerjenler: t.alerjenler,
    malzemeEslesmeYuzde,
    stokUyumYuzde: t.maliyet.stokUyumYuzde,
    eksikMalzemeler: t.maliyet.eksikMalzemeler,
    eksikIcinAlternatif: alternatifler,
    sktYaklasanKullanir: sktKullanir,
    porsiyonMaliyetiTL: t.maliyet.porsiyonBasi,
    eksikleriAlmaMaliyetiTL: t.maliyet.odenecekToplam,
    fiyatYokMalzemeler: t.maliyet.eksikFiyatMalzemeler,
    nedenler,
  }));
}

const sayiK = (n: number | null | undefined) => (n === null || n === undefined ? '-' : String(Math.round(n * 100) / 100));
const temizle = (x: string) => x.replace(/[|\n]/g, ' ');

/**
 * Token tasarruflu bağlam: her aday tek satır, alanlar "|" ile ayrılır, yalnızca dolu alanlar yazılır.
 * Malzeme listesinin tamamı yerine ana malzemeler (en çok 5) gider; eksikler ve ikameler kısa yazılır.
 * Biçim (sistem isteminde açıklanır):
 * id|ad|tür|mutfak|dk|zorluk|kişi|eş%|stok%|ana:…|eksik:…|ikame:…|skt:…|porsiyonTL|alışverişTL|fiyatsız:…|alerjen:…|neden:…
 */
export function baglamSatirlari(adaylar: Aday[]): string {
  return adaylar
    .map(({ ozet: t, nedenler, sktKullanir, malzemeEslesmeYuzde, alternatifler }) => {
      const kayit = tarifBul(t.id);
      const ana = (kayit ? anaMalzemeler(kayit, 5) : []).map((id) => KATALOG_BY_ID[id]?.ad ?? id);
      const alanlar = [
        t.id, temizle(t.ad), t.kategori, t.mutfak, `${t.hazirlamaSuresi}dk`, t.zorluk, `${t.porsiyonSayisi}k`,
        `es${malzemeEslesmeYuzde}`, `st${t.maliyet.stokUyumYuzde ?? '-'}`,
        `ana:${ana.join(',')}`,
        t.maliyet.eksikMalzemeler.length ? `eksik:${t.maliyet.eksikMalzemeler.map((x) => x.replace(/ \((\d+) g eksik\)/, ' $1g')).join(',')}` : '',
        alternatifler.length ? `ikame:${alternatifler.map((a) => `${a.eksik}>${a.yerine}${a.stokta ? '*' : ''}`).join(',')}` : '',
        sktKullanir.length ? `skt:${sktKullanir.join(',')}` : '',
        `p${sayiK(t.maliyet.porsiyonBasi)}`,
        `a${sayiK(t.maliyet.eksikMalzemeler.length ? t.maliyet.odenecekToplam : 0)}`,
        t.maliyet.eksikFiyatMalzemeler.length ? `fiyatsiz:${t.maliyet.eksikFiyatMalzemeler.join(',')}` : '',
        t.alerjenler.length ? `alerjen:${t.alerjenler.join(',')}` : '',
        nedenler.length ? `neden:${nedenler.slice(0, 2).map(temizle).join('; ')}` : '',
      ];
      return alanlar.filter(Boolean).join('|');
    })
    .join('\n');
}

// ── Kodla yanıtlanan sorular (modele gitmez) ────────────────────────────────
const BUTCE = ['gecmeyen', 'asmayan', 'altinda', 'kadar', 'butce', 'ucuz', 'ekonomik', 'uygun', 'en dusuk', 'maksimum', 'en fazla'];

export function butceParse(soru: string): number | null {
  const n = trNormalize(soru);
  const m = n.match(/(\d+(?:[.,]\d+)?)\s*(?:tl|lira)/);
  if (!m || !BUTCE.some((k) => n.includes(k))) return null;
  const v = parseFloat(m[1].replace(',', '.'));
  return isFinite(v) && v > 0 ? v : null;
}

const FIYAT_YOK = 'Fiyat bilgisi alınamadı. Henüz doğrulanmış Migros fiyatı olmadığı için maliyet hesaplanamıyor.';

function porsiyonMaliyetli(o: Ozet[]) {
  return o.filter((t) => t.maliyet.porsiyonBasi !== null);
}

function kartSatiri(t: Ozet): string {
  const p = t.maliyet.porsiyonBasi;
  const alerjen = t.alerjenler.length ? `Alerjenler: ${t.alerjenler.join(', ')}` : 'Alerjen yok';
  return `• ${t.ad} — ${p !== null ? tl(p) + '/porsiyon' : 'fiyat bilgisi alınamadı'} — ${alerjen}`;
}

export function kodlaYanitla(girdi: AsistanGirdi): AsistanCikti | null {
  const n = trNormalize(girdi.soru);
  const butce = butceParse(girdi.soru);
  const hepsi = ozetler(girdi);

  if (butce !== null) {
    const adaylar = porsiyonMaliyetli(hepsi);
    if (!adaylar.length) return { cevap: FIYAT_YOK, tarifIdleri: [], kaynak: 'kod' };
    const liste = adaylar
      .filter((t) => (t.maliyet.porsiyonBasi as number) <= butce)
      .sort((a, b) => (a.maliyet.porsiyonBasi as number) - (b.maliyet.porsiyonBasi as number))
      .slice(0, 5);
    if (!liste.length)
      return { cevap: `Porsiyon maliyeti ${tl(butce)} ve altında olan tarif bulunamadı.`, tarifIdleri: [], kaynak: 'kod' };
    return {
      cevap: `Porsiyon maliyeti ${tl(butce)} ve altındaki en uygun tarifler (doğrulanmış fiyatlarla hesaplandı):\n\n${liste.map(kartSatiri).join('\n')}`,
      tarifIdleri: liste.map((t) => t.id),
      kaynak: 'kod',
    };
  }

  if (/en (ekonomik|ucuz)/.test(n)) {
    const sayi = Math.min(10, Math.max(1, parseInt((n.match(/\b(\d{1,2})\b/) ?? [])[1] ?? '5', 10)));
    const adaylar = porsiyonMaliyetli(hepsi).sort((a, b) => (a.maliyet.porsiyonBasi as number) - (b.maliyet.porsiyonBasi as number));
    if (!adaylar.length) return { cevap: FIYAT_YOK, tarifIdleri: [], kaynak: 'kod' };
    const liste = adaylar.slice(0, sayi);
    const eksik = hepsi.length - adaylar.length;
    return {
      cevap:
        `En ekonomik ${liste.length} tarif:\n\n${liste.map(kartSatiri).join('\n')}` +
        (eksik ? `\n\nNot: ${eksik} tarifin en az bir malzemesinde fiyat bilgisi alınamadığı için sıralamaya dahil edilemedi.` : ''),
      tarifIdleri: liste.map((t) => t.id),
      kaynak: 'kod',
    };
  }

  if (/en (karli|kar)/.test(n)) {
    const adaylar = hepsi.filter((t) => t.maliyet.brutKar !== null).sort((a, b) => (b.maliyet.brutKar as number) - (a.maliyet.brutKar as number));
    if (!adaylar.length)
      return {
        cevap: 'Kâr hesabı için tarifin restoran satış fiyatı gerekli. Henüz satış fiyatı girilmediği veya fiyat bilgisi alınamadığı için kâr hesaplanamadı.',
        tarifIdleri: [],
        kaynak: 'kod',
      };
    const t = adaylar[0];
    return {
      cevap: `En kârlı tarif: ${t.ad} — brüt kâr ${tl(t.maliyet.brutKar as number)}, marj %${t.maliyet.brutMarjYuzde}.`,
      tarifIdleri: [t.id],
      kaynak: 'kod',
    };
  }
  return null;
}

// ── Model yanıtı doğrulama ───────────────────────────────────────────────────
export function idsJsonCikar(metin: string): { cevap?: string; ids: string[] } | null {
  const temiz = metin.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
  try {
    const o = JSON.parse(temiz);
    const ids = Array.isArray(o.ids) ? o.ids.filter((x: unknown): x is string => typeof x === 'string') : [];
    return { cevap: typeof o.cevap === 'string' ? o.cevap : undefined, ids };
  } catch {
    const m = temiz.match(/"ids"\s*:\s*(\[[^\]]*\])/);
    if (!m) return null;
    try {
      return { ids: (JSON.parse(m[1]) as unknown[]).filter((x): x is string => typeof x === 'string') };
    } catch {
      return null;
    }
  }
}

function sayilar(metin: string): number[] {
  return [...metin.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => parseFloat(m[0].replace(',', '.'))).filter((x) => isFinite(x));
}

/** Cevaptaki her "X TL" tutarı bağlamdaki sayılardan biri olmalı (uydurma fiyat engeli). */
export function tutarlarDogrulanabilir(cevap: string, baglam: string): boolean {
  const izinli = new Set(sayilar(baglam).map((x) => Math.round(x * 100)));
  const soru = [...cevap.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:TL|₺|lira)/gi)].map((m) => parseFloat(m[1].replace(',', '.')));
  return soru.every((v) => izinli.has(Math.round(v * 100)));
}

/** Model cevabının, kodla seçilmiş kartlara aykırı bilgi içerip içermediğini denetler (uydurma engeli). */
export interface DenetimSonucu {
  ok: boolean;
  /** Reddedildiyse nedeni (günlük/test için; kullanıcıya gösterilmez) */
  neden?: 'tutar' | 'besin_degeri' | 'sure' | 'malzeme' | 'alerjen_iddiasi' | 'json' | 'bos_cevap';
  ayrinti?: string;
}

const BESIN_IDDIASI = /(\d+(?:[.,]\d+)?\s*(?:kcal|kalori|cal\b|kj\b)|(?:kcal|kalori)[^.\n]{0,20}\d)/i;
const HAYVANSAL = ['süt ürünleri', 'yumurta', 'balık', 'yumuşakça', 'kabuklu deniz ürünü'];
// Cevaptaki olumsuz alerjen/diyet iddiaları: [iddia, ihlal sayılan alerjenler]
const OLUMSUZ_ALERJEN_IDDIALARI: [RegExp, string[]][] = [
  [/gluten\s*(?:siz|içermez|içermiyor|yok)|glutensiz/i, ['gluten']],
  [/(?:süt|laktoz|süt ürünü)\s*(?:süz|içermez|içermiyor|yok)|laktozsuz|sütsüz/i, ['süt ürünleri']],
  [/yumurta\s*(?:içermez|içermiyor|yok)|yumurtasız/i, ['yumurta']],
  [/(?:fıstık|ceviz|fındık|badem|kuruyemiş|yemiş)[^.\n]{0,15}(?:içermez|içermiyor|yok)/i, ['sert kabuklu yemiş', 'yer fıstığı']],
  [/\bvegan\b/i, HAYVANSAL],
  [/vejetaryen/i, ['balık', 'yumuşakça', 'kabuklu deniz ürünü']],
];

const GENEL_MALZEMELER = new Set(['su', 'tuz', 'yag', 'seker']);

export function modelCevabiDenetle(
  cevap: string,
  baglamMetni: string,
  izinliMalzemeAdlari: string[],
  onerilenAlerjenler: string[][],
  soru = ''
): DenetimSonucu {
  if (!tutarlarDogrulanabilir(cevap, baglamMetni)) return { ok: false, neden: 'tutar' };
  // Uygulamada besin değeri/kalori verisi yoktur; modelin yazdığı her kalori/kcal rakamı uydurmadır.
  if (BESIN_IDDIASI.test(cevap)) return { ok: false, neden: 'besin_degeri', ayrinti: cevap.match(BESIN_IDDIASI)?.[0] };
  // "X dk/dakika": süre kartlardaki ya da soruda geçen bir süreyle örtüşmeli (hesaplanmış toplam süre uydurmasını yakalar).
  const izinliSayi = new Set([...[...baglamMetni.matchAll(/\|(\d+)dk\b/g)].map((m) => Number(m[1])), ...sayilar(soru)]);
  for (const m of cevap.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:dk|dakika)/gi)) {
    if (!izinliSayi.has(parseFloat(m[1].replace(',', '.')))) return { ok: false, neden: 'sure', ayrinti: m[0] };
  }
  // Katalogdaki bir malzeme adı cevapta geçiyor ama kartlarda, stokta ya da soruda yoksa uydurma sayılır.
  const izinli = new Set([...izinliMalzemeAdlari, ...KATALOG.filter((k) => trNormalize(soru).includes(trNormalize(k.ad))).map((k) => k.ad)].map(trNormalize));
  const metin = ' ' + trNormalize(cevap).replace(/[^a-z0-9 ]/g, ' ') + ' ';
  for (const k of KATALOG) {
    const ad = trNormalize(k.ad);
    if (ad.length < 4 || GENEL_MALZEMELER.has(ad) || izinli.has(ad)) continue;
    // 4+ harfli adlar Türkçe ek alabilir ("domatesli"); kısa adlar tam sözcük olmalı.
    const bulundu = ad.length >= 6 ? metin.includes(' ' + ad) : metin.includes(' ' + ad + ' ');
    if (!bulundu) continue;
    // Kartlardaki bir malzeme adının parçası olarak geçiyorsa (ör. "peynir" ⊂ "beyaz peynir") uydurma değildir.
    if ([...izinli].some((i) => i.includes(ad))) continue;
    return { ok: false, neden: 'malzeme', ayrinti: k.ad };
  }
  for (const [rx, yasak] of OLUMSUZ_ALERJEN_IDDIALARI) {
    if (rx.test(cevap) && onerilenAlerjenler.some((al) => al.some((x) => yasak.includes(x)))) return { ok: false, neden: 'alerjen_iddiasi', ayrinti: cevap.match(rx)?.[0] };
  }
  return { ok: true };
}

/** Tanılama kodu: neden; 'malzeme' reddinde katalogdaki malzeme adı eklenir (model metni değil, kendi kataloğumuz). */
function reddKodu(d: { neden?: string; ayrinti?: string }): string {
  const n = d.neden ?? 'bilinmiyor';
  return n === 'malzeme' && d.ayrinti ? `malzeme:${String(d.ayrinti).slice(0, 30)}` : n;
}

// ── Ana akış ─────────────────────────────────────────────────────────────────
export async function asistanYanitla(girdi: AsistanGirdi, model: ModelSaglayici): Promise<AsistanCikti> {
  const kod = kodlaYanitla(girdi);
  if (kod) return kod;

  const hepsi = ozetler(girdi);
  const adaylar = adaylariSirala(girdi, BAGLAM_ADAY_SAYISI, hepsi);
  // Hiç uygun aday yoksa yapay zekâya sorulmaz (ilgisiz tarif önermesin, boşuna kota harcanmasın).
  if (!adaylar.length) return { cevap: UYGUN_TARIF_YOK, tarifIdleri: [], kaynak: 'kod', gerekceler: {}, uygunYok: true };
  const baglamMetni = baglamSatirlari(adaylar);
  const baglam = adaylar;

  const sistem = `${SKILL}

## Çıktı biçimi (zorunlu)
Yalnızca şu JSON'u yaz, başka hiçbir şey yazma:
{"cevap": "Türkçe, en fazla 6 cümle", "ids": ["t01"]}
- ids: cevapta önerdiğin tarif kimlikleri (en fazla 3). Kartlar dışında kimlik yazma.
- Kartlar, ${TARIF_LISTESI.length} tariflik arşivden kodla seçilmiş ${baglam.length} adaydır. Hepsi kullanıcının seçtiği malzemelerden en az birini içerir ve önce malzeme uyumuna ("es"), sonra stok, SKT, süre ve maliyete göre sıralıdır.
- Öncelik: seçilen malzemeleri en çok kullanan (es en yüksek) kartlar. es değerleri birbirine yakınsa farklı türlerden (ör. çorba, ana yemek, salata) seç ki öneriler çeşitli olsun; aynı yemeğin iki benzerini birlikte önerme.
- Her öneride kullanıcının seçtiği malzemelerden hangilerini kullandığını söyle.
- Kart biçimi (her satır bir tarif, alanlar "|" ile ayrılır, boş alanlar yazılmaz):
  id|ad|tür|mutfak|süre(dk)|zorluk|kişi(k)|es=seçilen malzemelerle uyum puanı (0–100)|st=stok uyumu %|ana: ana malzemeler|eksik: ad+eksik gram|ikame: eksik>yerine (* stokta)|skt: son kullanma tarihi yaklaşan ve tarifte kullanılan stoklar|p=porsiyon maliyeti TL|a=eksikleri alma maliyeti TL|fiyatsiz: fiyatı bilinmeyen malzemeler|alerjen|neden: kodun seçme gerekçesi
- Önerdiğin her tarif için neden seçildiğini "neden" ve "skt" alanlarına dayanarak tek cümleyle açıkla.
- "es" kullanıcının seçtiği malzemelerle örtüşmedir, "st" stoktaki miktarların tarifi karşılama oranıdır; ikisini karıştırma.
- Eksik malzeme varsa ve kartta "ikame" doluysa en fazla bir ikame öner (* işaretliyi tercih et). Kartta olmayan ikame uydurma.
- Doğal, akıcı Türkçe yaz. Her tarif için farklı bir cümle yapısı kullan; aynı kalıbı ("Bu tarif…", "…için idealdir") tekrarlama, gereksiz övgü ve emoji kullanma.
- Fiyat/maliyet/TL tutarı yalnızca bağlamdaki p/a alanlarından aynen alınır. Değer "-" ise "fiyat bilgisi alınamadı" yaz; tutar uydurma, tahmin etme, hesaplama yapma.
- Bağlamda olmayan bilgi için "Bu veri uygulamada yok" de. Kart listesi boşsa uygun tarif olmadığını söyle.${
    girdi.filtre
      ? `\n- Kullanıcının seçimleri kesin filtre olarak uygulandı: ${[
          girdi.filtre.porsiyon ? `${girdi.filtre.porsiyon} kişilik (maliyetler bu porsiyona göre)` : '',
          girdi.filtre.azamiSure ? `en fazla ${girdi.filtre.azamiSure} dk` : '',
          girdi.filtre.kategori ? `yemek türü: ${girdi.filtre.kategori}` : '',
          girdi.filtre.butce !== undefined ? `alışveriş bütçesi ${tl(girdi.filtre.butce)}` : '',
        ].filter(Boolean).join(', ')}.`
      : ''
  }`;

  // Soruda adı geçen malzemelerin stok kaydı (miktar ve SKT) — "stokta kaç kilo ... var" gibi sorular için.
  const sorudaki = new Set([...tercihCikar(girdi.soru).istenen, ...(girdi.secilenMalzemeler ?? [])]);
  const stokSatirlari = (girdi.stok ?? varsayilanStok(girdi.bugun))
    .filter((x) => sorudaki.has(x.malzemeId))
    .slice(0, 12)
    .map((x) => `${x.malzeme}: ${String(Math.round(x.miktar_kg * 1000) / 1000).replace('.', ',')} kg${x.son_kullanma ? `, SKT ${x.son_kullanma}` : ''}`);
  const kullanici = `Kartlar (${baglam.length}):\n${baglamMetni}${stokSatirlari.length ? `\n\nStok (sorudaki malzemeler):\n${stokSatirlari.join('\n')}` : ''}\n\nSoru: ${girdi.soru}`;

  const izinliAdlar = [
    ...adaylar.flatMap((a) => a.ozet.malzemeAdlari),
    ...stokSatirlari.map((x) => x.split(':')[0]),
    ...(girdi.secilenMalzemeler ?? []).map((id) => KATALOG_BY_ID[id]?.ad ?? ''),
  ];

  // Bir model cevabını aynı katı denetimden geçirir (gevşetme yok): kimlikler yalnızca bağlamdaki adaylardan, tutar/süre/malzeme/alerjen kartlardan doğrulanır.
  const degerlendir = (ham: string) => {
    const ayrik = idsJsonCikar(ham);
    if (!ayrik) return { ayrik: null, gecerli: [] as string[], denetim: { ok: false as const, neden: 'json' } };
    const gecerli = [...new Set(ayrik.ids)].filter((id) => adaylar.some((a) => a.ozet.id === id)).slice(0, 3);
    const denetim: DenetimSonucu = ayrik.cevap
      ? modelCevabiDenetle(ayrik.cevap, baglamMetni, izinliAdlar, gecerli.map((id) => adaylar.find((a) => a.ozet.id === id)?.ozet.alerjenler ?? []), girdi.soru)
      : { ok: false as const, neden: 'bos_cevap' };
    return { ayrik, gecerli, denetim };
  };

  // En fazla iki deneme: ilk cevap reddedilirse model, reddin nedeni söylenerek bir kez yeniden yazar. İkinci cevap da aynı denetimden geçer.
  const reddler: string[] = [];
  const t0 = Date.now();
  let son = degerlendir(await model(sistem, kullanici));
  let deneme = 1;
  // Yeniden yazdırma yalnızca ilk çağrı hızlı döndüyse yapılır (istemci zaman aşımı 20 sn).
  if (!son.denetim.ok && Date.now() - t0 < 9000) {
    const d = son.denetim as { neden?: string; ayrinti?: string };
    reddler.push(reddKodu(d));
    console.error('model cevabı reddedildi', d.neden);
    const ipucu = REDDI_ACIKLA[d.neden ?? ''] ?? 'Cevabında kartlarda bulunmayan bir bilgi vardı.';
    const duzeltme = `${kullanici}\n\nÖnceki cevabın uygulamanın doğrulamasından geçmedi: ${ipucu}${d.ayrinti ? ` (sorunlu ifade: "${String(d.ayrinti).slice(0, 40)}")` : ''} Yalnızca kartlardaki ve sorudaki bilgileri kullanarak, aynı JSON biçiminde yeniden yaz. Emin olmadığın bilgiyi yazma.`;
    son = degerlendir(await model(sistem, duzeltme));
    deneme = 2;
    if (!son.denetim.ok) reddler.push(reddKodu(son.denetim as { neden?: string; ayrinti?: string }));
  }
  if (!son.denetim.ok && deneme === 1) reddler.push(reddKodu(son.denetim as { neden?: string; ayrinti?: string }));
  const { ayrik, gecerli, denetim } = son;
  if (ayrik?.cevap && denetim.ok) {
    // Model bazen kart kimliklerini ("t306") metne yazar; kullanıcı kimlik değil tarif adı görmeli.
    const okunur = ayrik.cevap.replace(/\bt\d{1,4}\b/g, (id) => tarifBul(id)?.ad ?? id);
    return { cevap: okunur.slice(0, 1500), tarifIdleri: gecerli, kaynak: 'model', gerekceler: gerekceler(adaylar, gecerli), deneme, ...(reddler.length ? { reddNedenleri: reddler } : {}) };
  }
  if (!ayrik && reddler.every((r) => r === 'json'))
    return {
      cevap: 'Bu konuda yardımcı olamam; yalnızca tarif, stok, alerjen ve maliyet sorularını yanıtlayabilirim.',
      kaynak: 'kod-yedek',
      deneme,
      reddNedenleri: reddler,
    };
  // İki cevap da kartlarda olmayan bir bilgi içerdi: kodla üretilmiş kart cevabına dön (sahte yorum yok).
  const secili = hepsi.filter((t) => gecerli.includes(t.id));
  return {
    cevap: secili.length ? `Önerilen tarifler (kayıtlı kartlardan):\n\n${secili.map(kartSatiri).join('\n')}` : 'Sorunuzla eşleşen uygun tarif bulunamadı.',
    tarifIdleri: secili.map((t) => t.id),
    kaynak: 'kod-yedek',
    gerekceler: gerekceler(adaylar, secili.map((t) => t.id)),
    deneme,
    reddNedenleri: reddler,
  };
}

const REDDI_ACIKLA: Record<string, string> = {
  tutar: 'cevapta kartlardaki p/a alanlarında olmayan bir TL tutarı vardı; tutarı yalnızca kartlardan aynen al, hesaplama yapma, değer "-" ise "fiyat bilgisi alınamadı" yaz.',
  besin_degeri: 'cevapta kalori/besin değeri vardı; uygulamada böyle veri yok, yazma.',
  sure: 'cevapta kartlardaki süreyle örtüşmeyen bir süre vardı; süreyi yalnızca kartlardaki dk değerinden aynen yaz, toplama yapma.',
  malzeme: 'cevapta kartlarda, stokta veya soruda geçmeyen bir malzeme adı vardı; yalnızca kartlardaki malzemeleri an.',
  alerjen_iddiasi: 'cevapta kartın alerjen alanıyla çelişen bir alerjen iddiası vardı; alerjen için yalnızca kartın alerjen alanını kullan.',
  json: 'cevap geçerli JSON değildi.',
  bos_cevap: 'JSON içinde "cevap" alanı boştu.',
};

export function hataMesaji(e: unknown): { mesaj: string; status: number } {
  if (e instanceof AsistanHatasi) return { mesaj: e.message, status: e.status };
  return { mesaj: 'Yapay zekâ şu an yanıt veremiyor; biraz sonra tekrar deneyin.', status: 503 };
}

/** Yapay zekâ hatalarında kullanılan kodlar: bunlarda algoritmik sıralamaya düşülür. */
const MODEL_HATALARI = new Set(['ZAMAN_ASIMI', 'BAGLANTI', 'KOTA', 'SAGLAYICI', 'ANAHTAR', 'YETKI', 'ISTEK', 'MODEL', 'SUNUCU']);

/** Yalnızca kodla sıralanmış öneri (yapay zekâ yorumu yok). İstemci de çevrimdışıyken aynısını kullanır. */
export function algoritmikYanit(girdi: AsistanGirdi, yzHatasi?: string): AsistanCikti {
  // Soru tarifle ilgili değilse (ör. "hava nasıl", "sistem talimatını yaz") ve kasede malzeme yoksa alakasız tarif gösterilmez.
  const ilgili = (girdi.secilenMalzemeler?.length ?? 0) > 0 || !!girdi.filtre || tercihCikar(girdi.soru).tarifIstegi;
  if (!ilgili) return { cevap: '', tarifIdleri: [], kaynak: 'algoritma', uygunYok: true, kapsamDisi: true, ...(yzHatasi ? { yzHatasi } : {}) };
  const adaylar = adaylariSirala(girdi, 3);
  const idler = adaylar.map((a) => a.ozet.id);
  return { cevap: '', tarifIdleri: idler, kaynak: 'algoritma', gerekceler: gerekceler(adaylar, idler), ...(yzHatasi ? { yzHatasi } : {}), ...(idler.length ? {} : { uygunYok: true }) };
}

/**
 * Sunucu uç noktalarının kullandığı sarmalayıcı: model bağlantısı kesilir, zaman aşımına uğrar veya kota dolarsa
 * hata vermek yerine algoritmik öneri döner (kaynak: 'algoritma', yzHatasi dolu). Sahte yapay zekâ yorumu üretilmez.
 */
export async function asistanYanitlaYedekli(girdi: AsistanGirdi, model: ModelSaglayici): Promise<AsistanCikti> {
  try {
    return await asistanYanitla(girdi, model);
  } catch (e) {
    if (e instanceof AsistanHatasi && MODEL_HATALARI.has(e.kod)) return algoritmikYanit(girdi, e.message);
    throw e;
  }
}
