// Paralel pişirme planlayıcı: birden fazla yemeği tek mutfakta, ortak servis saatine göre zamanlar.
// Saf TypeScript (ekran ve testler ortak kullanır). Süreler dakikadır.
//
// Model (basitleştirilmiş, açıkça belirtilir): her yemek iki evreden oluşur —
//   1) Hazırlık: aşçının elini gerektirir (aşçı kapasitesi kadar paralel).
//   2) Pişirme: hazırlıktan sonra başlar; bir ocak gözü veya fırın gerektirir, aşçıyı bağlamaz.
// Süreler tarif verisindeki hazırlık/pişirme sürelerinden gelir; adım bazlı bekleme (ör. mayalanma) modellenmez.

export type Kaynak = 'asci' | 'ocak' | 'firin';
export type Evre = 'hazirlik' | 'pisirme';

export interface PlanYemek {
  id: string;
  ad: string;
  hazirlikDk: number;
  pisirmeDk: number;
  /** Pişirme evresi fırın mı kullanıyor? Aksi halde ocak gözü. */
  firin: boolean;
}

export interface PlanKapasite {
  asci: number;
  ocak: number;
  firin: number;
}

export interface PlanGorev {
  yemekId: string;
  ad: string;
  evre: Evre;
  kaynak: Kaynak;
  baslangic: number;
  bitis: number;
}

export interface Plan {
  gorevler: PlanGorev[];
  /** Tüm yemeklerin hazır olduğu an (dk). */
  toplamDk: number;
  /** Yemek başına hazır olma anı. */
  yemekBitis: Record<string, number>;
  /** Servis saatine göre değil, plan başlangıcına göre: yemeklerin hazır olma anları arasındaki en büyük fark (dk). */
  servisFarki: number;
  uyarilar: string[];
}

export const VARSAYILAN_KAPASITE: PlanKapasite = { asci: 1, ocak: 4, firin: 1 };

/** Adım metinlerinde fırın kullanımı olup olmadığını sezgisel olarak anlar (kesin bilgi değildir). */
export function firinGerekliMi(adimlar: string[] | undefined, ad = ''): boolean {
  const metin = `${ad} ${(adimlar ?? []).join(' ')}`.toLocaleLowerCase('tr');
  return /fırın|firin|derece|°c|\d{3}\s*°/.test(metin);
}

const cakisir = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;

function musaitMi(gorevler: PlanGorev[], kaynak: Kaynak, kapasite: number, bas: number, bit: number, haric?: PlanGorev): boolean {
  let sayi = 0;
  for (const g of gorevler) {
    if (g === haric || g.kaynak !== kaynak) continue;
    if (cakisir(bas, bit, g.baslangic, g.bitis)) sayi++;
  }
  return sayi < kapasite;
}

/** `en_erken`'den itibaren kaynağın boş olduğu ilk dakikayı bulur. */
function ilkBosAn(gorevler: PlanGorev[], kaynak: Kaynak, kapasite: number, enErken: number, sure: number): number {
  const adaylar = new Set<number>([enErken]);
  for (const g of gorevler) if (g.kaynak === kaynak && g.bitis >= enErken) adaylar.add(g.bitis);
  for (const t of [...adaylar].sort((x, y) => x - y)) {
    if (t >= enErken && musaitMi(gorevler, kaynak, kapasite, t, t + sure)) return t;
  }
  return enErken; // erişilmez: son görevin bitişi her zaman boştur
}

export function planla(yemekler: PlanYemek[], kapasiteGirdi: Partial<PlanKapasite> = {}): Plan {
  const kap: PlanKapasite = {
    asci: Math.max(1, Math.floor(kapasiteGirdi.asci ?? VARSAYILAN_KAPASITE.asci)),
    ocak: Math.max(0, Math.floor(kapasiteGirdi.ocak ?? VARSAYILAN_KAPASITE.ocak)),
    firin: Math.max(0, Math.floor(kapasiteGirdi.firin ?? VARSAYILAN_KAPASITE.firin)),
  };
  const uyarilar: string[] = [];
  const gorevler: PlanGorev[] = [];
  const temiz = yemekler.map((y) => ({
    ...y,
    hazirlikDk: Math.max(0, Math.round(y.hazirlikDk)),
    pisirmeDk: Math.max(0, Math.round(y.pisirmeDk)),
  }));

  // En uzun pişenler önce başlar (en uzun işlem kuralı): kaynak kuyruğu kısalır.
  const sirali = [...temiz].sort((a, b) => b.pisirmeDk - a.pisirmeDk || b.hazirlikDk - a.hazirlikDk || a.id.localeCompare(b.id));

  for (const y of sirali) {
    const kaynak: Kaynak = y.firin ? 'firin' : 'ocak';
    if (y.pisirmeDk > 0 && kap[kaynak] === 0) {
      uyarilar.push(`"${y.ad}" için ${y.firin ? 'fırın' : 'ocak gözü'} yok; pişirme evresi planlanamadı.`);
      if (y.hazirlikDk > 0) {
        const t = ilkBosAn(gorevler, 'asci', kap.asci, 0, y.hazirlikDk);
        gorevler.push({ yemekId: y.id, ad: y.ad, evre: 'hazirlik', kaynak: 'asci', baslangic: t, bitis: t + y.hazirlikDk });
      }
      continue;
    }
    let hazirBitis = 0;
    if (y.hazirlikDk > 0) {
      const t = ilkBosAn(gorevler, 'asci', kap.asci, 0, y.hazirlikDk);
      gorevler.push({ yemekId: y.id, ad: y.ad, evre: 'hazirlik', kaynak: 'asci', baslangic: t, bitis: t + y.hazirlikDk });
      hazirBitis = t + y.hazirlikDk;
    }
    if (y.pisirmeDk > 0) {
      const t = ilkBosAn(gorevler, kaynak, kap[kaynak], hazirBitis, y.pisirmeDk);
      gorevler.push({ yemekId: y.id, ad: y.ad, evre: 'pisirme', kaynak, baslangic: t, bitis: t + y.pisirmeDk });
    }
  }

  const bitisHesapla = () => {
    const m: Record<string, number> = {};
    for (const y of temiz) m[y.id] = 0;
    for (const g of gorevler) m[g.yemekId] = Math.max(m[g.yemekId] ?? 0, g.bitis);
    return m;
  };

  // Ortak servis: erken biten yemekleri, kaynak çakışması olmayacak şekilde mümkün olduğunca geciktir (sıcak servis).
  const toplam0 = Math.max(0, ...Object.values(bitisHesapla()));
  const erkenSirasi = [...temiz].sort((a, b) => (bitisHesapla()[a.id] ?? 0) - (bitisHesapla()[b.id] ?? 0));
  for (const y of erkenSirasi) {
    const bit = bitisHesapla()[y.id] ?? 0;
    const bosluk = toplam0 - bit;
    if (bosluk <= 0) continue;
    const yg = gorevler.filter((g) => g.yemekId === y.id);
    const haz = yg.find((g) => g.evre === 'hazirlik');
    const pis = yg.find((g) => g.evre === 'pisirme');
    if (!pis) continue;
    let tasindi = false;
    for (let d = bosluk; d >= 1 && !tasindi; d--) {
      // önce hazırlık + pişirme birlikte, sonra yalnızca pişirme
      if (haz && musaitMi(gorevler, 'asci', kap.asci, haz.baslangic + d, haz.bitis + d, haz) && musaitMi(gorevler, pis.kaynak, kap[pis.kaynak], pis.baslangic + d, pis.bitis + d, pis)) {
        haz.baslangic += d; haz.bitis += d; pis.baslangic += d; pis.bitis += d; tasindi = true;
      }
    }
    for (let d = bosluk; d >= 1 && !tasindi; d--) {
      if (musaitMi(gorevler, pis.kaynak, kap[pis.kaynak], pis.baslangic + d, pis.bitis + d, pis)) {
        pis.baslangic += d; pis.bitis += d; tasindi = true;
      }
    }
  }

  const yemekBitis = bitisHesapla();
  const degerler = Object.values(yemekBitis);
  const toplamDk = degerler.length ? Math.max(...degerler) : 0;
  const servisFarki = degerler.length ? toplamDk - Math.min(...degerler) : 0;
  gorevler.sort((a, b) => a.baslangic - b.baslangic || a.yemekId.localeCompare(b.yemekId));
  return { gorevler, toplamDk, yemekBitis, servisFarki, uyarilar };
}

/** Plan geçerli mi? (testler ve ekran güvencesi) Kaynak kapasitesi aşılıyor veya hazırlık→pişirme sırası bozuksa hata listeler. */
export function planDogrula(plan: Plan, kapasiteGirdi: Partial<PlanKapasite> = {}): string[] {
  const kap: PlanKapasite = { ...VARSAYILAN_KAPASITE, ...kapasiteGirdi };
  const hatalar: string[] = [];
  const noktalar = new Set<number>();
  for (const g of plan.gorevler) {
    noktalar.add(g.baslangic);
    if (g.baslangic < 0 || g.bitis <= g.baslangic) hatalar.push(`Geçersiz aralık: ${g.ad} ${g.evre}`);
  }
  for (const t of noktalar) {
    for (const k of ['asci', 'ocak', 'firin'] as Kaynak[]) {
      const sayi = plan.gorevler.filter((g) => g.kaynak === k && g.baslangic <= t && t < g.bitis).length;
      if (sayi > kap[k]) hatalar.push(`${k} kapasitesi aşıldı (${sayi}/${kap[k]}) @${t}`);
    }
  }
  const yemekler = new Set(plan.gorevler.map((g) => g.yemekId));
  for (const id of yemekler) {
    const h = plan.gorevler.find((g) => g.yemekId === id && g.evre === 'hazirlik');
    const p = plan.gorevler.find((g) => g.yemekId === id && g.evre === 'pisirme');
    if (h && p && p.baslangic < h.bitis) hatalar.push(`Pişirme hazırlıktan önce başlıyor: ${h.ad}`);
  }
  return hatalar;
}

/** Dakikayı "sa dk" biçiminde yazar (ör. 75 → "1 sa 15 dk"). */
export function sureYaz(dk: number): string {
  const d = Math.max(0, Math.round(dk));
  if (d < 60) return `${d} dk`;
  const s = Math.floor(d / 60);
  const k = d % 60;
  return k ? `${s} sa ${k} dk` : `${s} sa`;
}
