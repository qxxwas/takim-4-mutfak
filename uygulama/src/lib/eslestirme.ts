// Akıllı tarif eşleştirme: miktar bazlı uyum, eksik/yetersiz listeleri, alternatifler, sıralama.
import {
  tarifMaliyetiHesapla,
  type FiyatHaritasi,
  type Secenekler,
  type StokGirdi,
  type TarifGirdi,
  type TarifMaliyet,
} from './fiyatMotoru';
import type { IsrafRiski } from './stokIslem';

export interface TarifBilgi extends TarifGirdi {
  kategori: string;
  hazirlamaSuresi: number;
  alerjenler?: string[];
  etiketler?: string[];
  mutfak?: string;
  zorluk?: string;
}

export interface EslesmeSonucu {
  tarif: TarifBilgi;
  maliyet: TarifMaliyet;
  /** Miktar bazlı uyum (%) */
  uyum: number;
  mevcut: string[];
  yetersiz: { ad: string; eksikGram: number }[];
  yok: { ad: string; gram: number }[];
  /** yetersiz + yok sayısı */
  eksikSayisi: number;
  hazir: boolean;
  /** Eksik malzeme için stokta bulunan, aynı kategorideki olası ikameler */
  alternatifler: { ad: string; oneriler: string[] }[];
  /** Eksik kısmı tamamlamak için ödenecek (paket bazlı); fiyat bilinmiyorsa null */
  eksikMaliyeti: number | null;
}

export function eslestir(
  tarifler: TarifBilgi[],
  stok: StokGirdi[],
  fiyatlar: FiyatHaritasi,
  opsiyon: {
    satisFiyatlari?: Record<string, number>;
    kategoriById?: Record<string, string>;
    porsiyon?: Record<string, number>;
    secenek?: Secenekler;
  } = {}
): EslesmeSonucu[] {
  const stokVar = stok.filter((s) => s.miktar_kg > 0);
  return tarifler.map((tarif) => {
    const satis = opsiyon.satisFiyatlari?.[tarif.id];
    const maliyet = tarifMaliyetiHesapla(tarif, opsiyon.porsiyon?.[tarif.id] ?? tarif.porsiyonSayisi, fiyatlar, stok, {
      ...opsiyon.secenek,
      satisFiyatiPorsiyon: satis && satis > 0 ? satis : undefined,
    });
    const mevcut: string[] = [];
    const yetersiz: EslesmeSonucu['yetersiz'] = [];
    const yok: EslesmeSonucu['yok'] = [];
    for (const k of maliyet.kalemler) {
      if (k.eksikGram <= 0.5) mevcut.push(k.ad);
      else if (k.stoktanGram > 0) yetersiz.push({ ad: k.ad, eksikGram: Math.round(k.eksikGram) });
      else yok.push({ ad: k.ad, gram: Math.round(k.gram) });
    }
    const tarifIdleri = new Set(tarif.malzemeler.map((m) => m.malzemeId));
    const alternatifler: EslesmeSonucu['alternatifler'] = [];
    for (const k of maliyet.kalemler.filter((x) => x.eksikGram > 0.5)) {
      const kat = opsiyon.kategoriById?.[k.malzemeId];
      if (!kat) continue;
      const oneri = stokVar
        .filter((s) => s.malzemeId !== k.malzemeId && !tarifIdleri.has(s.malzemeId) && opsiyon.kategoriById?.[s.malzemeId] === kat)
        .slice(0, 3)
        .map((s) => s.malzeme);
      if (oneri.length) alternatifler.push({ ad: k.ad, oneriler: oneri });
    }
    return {
      tarif,
      maliyet,
      uyum: maliyet.stokUyumYuzde,
      mevcut,
      yetersiz,
      yok,
      eksikSayisi: yetersiz.length + yok.length,
      hazir: yetersiz.length + yok.length === 0,
      alternatifler,
      eksikMaliyeti: maliyet.odenecekToplam,
    };
  });
}

export type SiralamaAnahtari = 'uyum' | 'maliyet' | 'sure' | 'eksik' | 'karlilik';

/** Sıralar. Bilinmeyen değerler (fiyat yok, satış fiyatı yok) her zaman sona gider. */
export function sirala(liste: EslesmeSonucu[], anahtar: SiralamaAnahtari): EslesmeSonucu[] {
  const sonda = (v: number | null | undefined) => (v === null || v === undefined ? Infinity : v);
  const anah: Record<SiralamaAnahtari, (e: EslesmeSonucu) => number> = {
    uyum: (e) => -e.uyum,
    maliyet: (e) => sonda(e.maliyet.porsiyonBasi),
    sure: (e) => e.tarif.hazirlamaSuresi,
    eksik: (e) => e.eksikSayisi,
    karlilik: (e) => (e.maliyet.brutMarjYuzde === null ? Infinity : -e.maliyet.brutMarjYuzde),
  };
  const f = anah[anahtar];
  return liste
    .map((e, i) => ({ e, i }))
    .sort((a, b) => {
      const d = f(a.e) - f(b.e);
      if (d === 0 || Number.isNaN(d)) return a.i - b.i;
      return d;
    })
    .map((x) => x.e);
}

/** Bugünün tarihi (YYYY-AA-GG): "Bugün ne pişirsen?" önerilerinin günlük değişmesi için tohum. */
export function gunTohumu(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Metinden tekrarlanabilir sayı üreteci (aynı gün → aynı sıra; ertesi gün farklı sıra). */
function tohumluRastgele(tohum: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < tohum.length; i++) h = Math.imul(h ^ tohum.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** "Bugün ne pişirsen?" için en iyiye yakın sayılan puan farkı ve aday havuzu büyüklüğü. */
export const GUNLUK_PUAN_BANDI = 15;
export const GUNLUK_HAVUZ = 12;

/**
 * Günün önerisi: stok uyumu yüksek, SKT'si yaklaşan malzemeleri kullanan tarifler öne çıkar.
 * Puan = stok uyumu + kurtarılan (SKT'si yaklaşan) malzeme × 15 − eksik malzeme × 5 (eski mantık aynen korunur).
 * Her gün aynı tarifin gösterilmemesi için en iyi puana yakın (≤ GUNLUK_PUAN_BANDI fark) adaylar arasından
 * günün tarihine bağlı bir sırayla seçilir; SKT'si yaklaşan malzemeyi kurtaran tarifler yine önce gelir ve
 * mümkünse üç öneri farklı yemek türlerinden olur.
 */
export function gunlukOneriler(
  liste: EslesmeSonucu[],
  risk: IsrafRiski[],
  adet = 3,
  tohum: string = gunTohumu()
): { sonuc: EslesmeSonucu; kurtarilan: string[]; puan: number }[] {
  // SKT'si geçmiş malzemeler "kurtarılacak" malzeme sayılmaz; tüketim önerisine girmez.
  const riskById = new Map(risk.filter((r) => r.kalanGun >= 0).map((r) => [r.malzemeId, r]));
  const puanli = liste
    .map((sonuc) => {
      const kurtarilan = sonuc.tarif.malzemeler.filter((m) => riskById.has(m.malzemeId)).map((m) => m.ad);
      const puan = sonuc.uyum + kurtarilan.length * 15 - sonuc.eksikSayisi * 5;
      return { sonuc, kurtarilan, puan };
    })
    .filter((x) => x.sonuc.uyum > 0)
    .sort((a, b) => b.puan - a.puan || a.sonuc.tarif.id.localeCompare(b.sonuc.tarif.id));
  if (!puanli.length) return [];
  const enIyi = puanli[0].puan;
  const havuz = puanli.filter((x) => x.puan >= enIyi - GUNLUK_PUAN_BANDI).slice(0, GUNLUK_HAVUZ);
  // Havuz yetmezse sıradaki en iyiler eklenir.
  for (const x of puanli) {
    if (havuz.length >= Math.max(adet, Math.min(GUNLUK_HAVUZ, adet * 2))) break;
    if (!havuz.includes(x)) havuz.push(x);
  }
  const rnd = tohumluRastgele(tohum);
  const karisik = havuz.map((x) => ({ x, r: rnd() })).sort((a, b) => a.r - b.r).map((y) => y.x);
  // SKT kurtaranlar önce (israf önleme amacı korunur), kendi içlerinde günlük sırayla.
  const sirali = [...karisik.filter((x) => x.kurtarilan.length), ...karisik.filter((x) => !x.kurtarilan.length)];
  const secilen: typeof puanli = [];
  const turler = new Set<string>();
  for (const x of sirali) {
    if (secilen.length >= adet) break;
    if (turler.has(x.sonuc.tarif.kategori)) continue;
    secilen.push(x);
    turler.add(x.sonuc.tarif.kategori);
  }
  for (const x of sirali) {
    if (secilen.length >= adet) break;
    if (!secilen.includes(x)) secilen.push(x);
  }
  return secilen;
}
