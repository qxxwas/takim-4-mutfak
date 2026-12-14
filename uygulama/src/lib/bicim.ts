// Türkçe sayı / para / tarih biçimleri. Intl'e bağımlı değildir (Hermes/Android'de tutarlı çalışsın diye).

/** 1234.5 -> "1.234,50" (her zaman 2 ondalık) */
export function sayiTR(n: number, basamak = 2): string {
  if (!Number.isFinite(n)) return '—';
  const isaret = n < 0 ? '-' : '';
  const [tam, ond = ''] = Math.abs(n).toFixed(basamak).split('.');
  const binli = tam.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return isaret + binli + (basamak > 0 ? ',' + ond : '');
}

/** TL tutarı: iki ondalıklı. null/undefined -> "—" */
export function tl(n: number | null | undefined): string {
  return n === null || n === undefined || !Number.isFinite(n) ? '—' : `${sayiTR(n, 2)} TL`;
}

export function yuzde(n: number | null | undefined, basamak = 1): string {
  return n === null || n === undefined || !Number.isFinite(n) ? '—' : `%${sayiTR(n, basamak)}`;
}

/** gram cinsinden miktarı okunur yazar: 850 -> "850 g", 1500 -> "1,50 kg" */
export function gramYaz(g: number): string {
  if (!Number.isFinite(g)) return '—';
  return Math.abs(g) >= 1000 ? `${sayiTR(g / 1000, 2)} kg` : `${sayiTR(Math.round(g * 10) / 10, g % 1 === 0 ? 0 : 1)} g`;
}
export function kgYaz(kg: number): string {
  return gramYaz(kg * 1000);
}

const iki = (n: number) => String(n).padStart(2, '0');

/** ISO -> "07.12.2026 03:33" (yerel saat) */
export function tarihSaatTR(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()} ${iki(d.getHours())}:${iki(d.getMinutes())}`;
}
/** "2026-12-15" -> "15.12.2026" */
export function tarihTR(iso: string | null | undefined): string {
  if (!iso) return '—';
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '—';
}

/** Kullanıcı girdisi "12,5" veya "12.5" -> 12.5; geçersizse null */
export function sayiOku(metin: string): number | null {
  const t = metin.trim().replace(/\s/g, '');
  if (!t) return null;
  const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t);
  return Number.isFinite(n) ? n : null;
}

/** "15.12.2026" veya "2026-12-15" -> "2026-12-15"; geçersizse null */
export function tarihOku(metin: string): string | null {
  const t = metin.trim();
  let y: number, a: number, g: number;
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) [y, a, g] = [+m[1], +m[2], +m[3]];
  else if ((m = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/))) [g, a, y] = [+m[1], +m[2], +m[3]];
  else return null;
  const d = new Date(Date.UTC(y, a - 1, g));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
  return `${y}-${iki(a)}-${iki(g)}`;
}
