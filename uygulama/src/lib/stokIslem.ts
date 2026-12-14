// Stok işlemleri: saf fonksiyonlar. Hiçbir işlem stok kaydını SİLMEZ; miktar en fazla 0'a iner.
import type { FiyatHaritasi, TarifGirdi } from './fiyatMotoru';
import { kgFiyati } from './fiyatYardim';
import { kayitSec } from './fiyatMotoru';

export interface StokKaydi {
  malzemeId: string;
  malzeme: string;
  miktar_kg: number;
  son_kullanma: string; // "YYYY-AA-GG" veya ""
  kategori: string;
  alerjenler: string[];
  /** Bu miktarın altı "kritik" sayılır (kg). Yoksa 0,2 kg. */
  kritik_kg?: number;
}

export type HareketTuru = 'giris' | 'cikis' | 'duzeltme' | 'tuketim' | 'satin_alma' | 'ilk_kayit';
export interface Hareket {
  id: string;
  tarih: string; // ISO
  malzemeId: string;
  malzeme: string;
  tur: HareketTuru;
  /** İşaretli değişim (kg): + giriş, − çıkış */
  degisimKg: number;
  sonrasiKg: number;
  not?: string;
}

export const VARSAYILAN_KRITIK_KG = 0.2;

/** Kayıtlı/dış veriyi güvenli biçime getirir. Eski sürümlerden kalan sentetik `kg_fiyat` alanı atılır. */
export function stokNormalize(ham: unknown): StokKaydi[] {
  if (!Array.isArray(ham)) return [];
  const gorulen = new Set<string>();
  const sonuc: StokKaydi[] = [];
  for (const r of ham as Record<string, unknown>[]) {
    if (!r || typeof r !== 'object') continue;
    const malzeme = String(r.malzeme ?? '').trim();
    const id = String(r.malzemeId ?? '').trim();
    if (!malzeme || !id || gorulen.has(id)) continue;
    gorulen.add(id);
    const miktar = Number(r.miktar_kg);
    const kritik = Number(r.kritik_kg);
    sonuc.push({
      malzemeId: id,
      malzeme,
      miktar_kg: Number.isFinite(miktar) && miktar > 0 ? miktar : 0,
      son_kullanma: typeof r.son_kullanma === 'string' ? r.son_kullanma : '',
      kategori: typeof r.kategori === 'string' && r.kategori ? r.kategori : 'Diğer',
      alerjenler: Array.isArray(r.alerjenler) ? r.alerjenler.map(String) : [],
      ...(Number.isFinite(kritik) && kritik > 0 ? { kritik_kg: kritik } : {}),
    });
  }
  return sonuc;
}

const GUN_MS = 86_400_000;
const gunBaslangici = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

export type SktDurumu = 'yok' | 'gecmis' | 'bugun' | 'yakin' | 'iyi';
export function sktDurum(skt: string, bugun: Date = new Date(), yakinGun = 3): { gun: number | null; durum: SktDurumu } {
  const m = skt?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return { gun: null, durum: 'yok' };
  const hedef = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const gun = Math.round((hedef - gunBaslangici(bugun)) / GUN_MS);
  return { gun, durum: gun < 0 ? 'gecmis' : gun === 0 ? 'bugun' : gun <= yakinGun ? 'yakin' : 'iyi' };
}

/**
 * Pişirme/tüketim önerileri için kullanılabilir stok: son kullanma tarihi geçmiş kalemler 0 kg sayılır.
 * Kullanıcının kaydı değiştirilmez (yeni dizi döner); stok listesinde ve değerinde kalem görünmeye devam eder.
 */
export function kullanilabilirStok<T extends { son_kullanma?: string; miktar_kg: number }>(stok: T[], bugun: Date = new Date()): T[] {
  return stok.map((s) => (s.son_kullanma && sktDurum(s.son_kullanma, bugun).durum === 'gecmis' ? { ...s, miktar_kg: 0 } : s));
}

export type StokSeviye = 'tukendi' | 'kritik' | 'az' | 'normal';
export function stokSeviye(s: StokKaydi): StokSeviye {
  const k = s.kritik_kg && s.kritik_kg > 0 ? s.kritik_kg : VARSAYILAN_KRITIK_KG;
  if (s.miktar_kg <= 0) return 'tukendi';
  if (s.miktar_kg < k) return 'kritik';
  if (s.miktar_kg < k * 2.5) return 'az';
  return 'normal';
}

let sayac = 0;
export const hareketId = () => `h${Date.now().toString(36)}${(sayac++).toString(36)}`;

/** Miktarı delta kadar değiştirir (negatif olabilir). Stok 0'ın altına inmez, kayıt silinmez. */
export function stokDegistir(
  stok: StokKaydi[],
  malzemeId: string,
  deltaKg: number,
  tur: HareketTuru,
  not?: string,
  simdi: Date = new Date()
): { stok: StokKaydi[]; hareket: Hareket | null } {
  const i = stok.findIndex((s) => s.malzemeId === malzemeId);
  if (i < 0 || !Number.isFinite(deltaKg) || deltaKg === 0) return { stok, hareket: null };
  const onceki = stok[i].miktar_kg;
  const sonra = Math.max(0, Math.round((onceki + deltaKg) * 1e6) / 1e6);
  const gercek = sonra - onceki;
  if (gercek === 0) return { stok, hareket: null };
  const yeni = stok.slice();
  yeni[i] = { ...stok[i], miktar_kg: sonra };
  return {
    stok: yeni,
    hareket: { id: hareketId(), tarih: simdi.toISOString(), malzemeId, malzeme: stok[i].malzeme, tur, degisimKg: gercek, sonrasiKg: sonra, not },
  };
}

/** Tarif pişirildi: gereken miktar stoktan düşülür (stokta olan kadarı). Yetmeyenler ayrıca bildirilir. */
export function tarifPisir(
  stok: StokKaydi[],
  tarif: TarifGirdi,
  porsiyon: number,
  simdi: Date = new Date()
): { stok: StokKaydi[]; hareketler: Hareket[]; yetmeyen: { ad: string; eksikGram: number }[] } {
  const olcek = (porsiyon > 0 ? porsiyon : tarif.porsiyonSayisi) / tarif.porsiyonSayisi;
  let guncel = stok;
  const hareketler: Hareket[] = [];
  const yetmeyen: { ad: string; eksikGram: number }[] = [];
  for (const m of tarif.malzemeler) {
    const gram = m.gram * olcek;
    const kayit = guncel.find((s) => s.malzemeId === m.malzemeId) ?? guncel.find((s) => s.malzeme.trim().toLowerCase() === m.ad.trim().toLowerCase());
    if (!kayit) {
      yetmeyen.push({ ad: m.ad, eksikGram: gram });
      continue;
    }
    const dusulecekKg = Math.min(kayit.miktar_kg, gram / 1000);
    if (gram / 1000 > kayit.miktar_kg + 1e-9) yetmeyen.push({ ad: m.ad, eksikGram: Math.round(gram - kayit.miktar_kg * 1000) });
    const r = stokDegistir(guncel, kayit.malzemeId, -dusulecekKg, 'tuketim', `${tarif.ad} (${porsiyon} porsiyon)`, simdi);
    guncel = r.stok;
    if (r.hareket) hareketler.push(r.hareket);
  }
  return { stok: guncel, hareketler, yetmeyen };
}

export interface IsrafRiski {
  malzemeId: string;
  malzeme: string;
  miktar_kg: number;
  kalanGun: number;
  durum: SktDurumu;
  /** Bu malzemeyi kullanan tarif kimlikleri */
  tarifIdleri: string[];
  /** Değer (fiyatı biliniyorsa) */
  deger: number | null;
}

export function israfRiski(
  stok: StokKaydi[],
  tarifler: TarifGirdi[],
  fiyatlar: FiyatHaritasi,
  bugun: Date = new Date(),
  gun = 5
): IsrafRiski[] {
  const sonuc: IsrafRiski[] = [];
  for (const s of stok) {
    if (s.miktar_kg <= 0) continue;
    const d = sktDurum(s.son_kullanma, bugun, gun);
    if (d.gun === null || d.gun > gun) continue;
    const k = kayitSec(fiyatlar[s.malzemeId]);
    const kg = k ? kgFiyati(k) : null;
    sonuc.push({
      malzemeId: s.malzemeId,
      malzeme: s.malzeme,
      miktar_kg: s.miktar_kg,
      kalanGun: d.gun,
      durum: d.durum,
      tarifIdleri: tarifler.filter((t) => t.malzemeler.some((m) => m.malzemeId === s.malzemeId)).map((t) => t.id),
      deger: kg !== null ? Math.round(kg * s.miktar_kg * 100) / 100 : null,
    });
  }
  return sonuc.sort((a, b) => a.kalanGun - b.kalanGun);
}

export interface StokDegeri {
  toplam: number;
  /** Fiyatı bilinen ve değere katılan kalem sayısı. 0 ise (ve stokta kalem varsa) değer hesaplanamaz. */
  fiyatli: number;
  kategoriler: Record<string, number>;
  /** Fiyatı bilinmediği için değere katılmayan malzemeler */
  fiyatsiz: string[];
}
export function stokDegeri(stok: StokKaydi[], fiyatlar: FiyatHaritasi): StokDegeri {
  let toplam = 0;
  const kategoriler: Record<string, number> = {};
  const fiyatsiz: string[] = [];
  let fiyatli = 0;
  for (const s of stok) {
    if (s.miktar_kg <= 0) continue;
    const k = kayitSec(fiyatlar[s.malzemeId]);
    const kg = k ? kgFiyati(k) : null;
    if (kg === null) {
      fiyatsiz.push(s.malzeme);
      continue;
    }
    fiyatli++;
    const d = kg * s.miktar_kg;
    toplam += d;
    kategoriler[s.kategori] = (kategoriler[s.kategori] ?? 0) + d;
  }
  return { toplam: Math.round(toplam * 100) / 100, fiyatli, kategoriler, fiyatsiz };
}

/** Son `gun` günde tüketilen/çıkış yapılan miktar (kg), malzeme bazında. */
export function tuketimIstatistik(hareketler: Hareket[], gun = 30, simdi: Date = new Date()): { malzemeId: string; malzeme: string; kg: number }[] {
  const esik = simdi.getTime() - gun * GUN_MS;
  const harita = new Map<string, { malzemeId: string; malzeme: string; kg: number }>();
  for (const h of hareketler) {
    if ((h.tur !== 'tuketim' && h.tur !== 'cikis') || h.degisimKg >= 0) continue;
    if (new Date(h.tarih).getTime() < esik) continue;
    const e = harita.get(h.malzemeId) ?? { malzemeId: h.malzemeId, malzeme: h.malzeme, kg: 0 };
    e.kg += -h.degisimKg;
    harita.set(h.malzemeId, e);
  }
  return [...harita.values()].sort((a, b) => b.kg - a.kg);
}
