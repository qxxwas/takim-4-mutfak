// Uygulama ilk kez açıldığında yüklenen ÖRNEK stok (src/data/veri.json).
// Örnek kayıtların son kullanma tarihleri veri dosyasına 29 Kasım 2026'ya göre yazılmıştı; zaman geçtikçe hepsinin
// tarihi geçiyor ve örnek stok "bozuk" görünüyordu. Bu yüzden tarihler, aradaki gün farkı korunarak bugüne taşınır:
// referans gününden 3 gün sonra bitecek bir ürün, bugün de 3 gün sonra biter.
//
// ÖNEMLİ: Bu yalnızca örnek veriyi ilk yüklemede etkiler. Kullanıcının kaydettiği stok (AsyncStorage) asla
// değiştirilmez; uygulama kayıtlı stoğu olduğu gibi okur.
import veri from '../data/veri.json';

/** Örnek stok tarihlerinin yazıldığı gün (veri.json'daki tarihler bu güne göredir). */
export const ORNEK_STOK_REFERANS = '2026-11-29';

export interface OrnekStokKaydi {
  malzemeId: string;
  malzeme: string;
  kategori?: string;
  miktar_kg: number;
  son_kullanma?: string;
  alerjenler?: string[];
}

const GUN_MS = 86_400_000;

/** Yerel takvim günü olarak YYYY-AA-GG (saat dilimi kaymasını önlemek için UTC öğlen kullanılır). */
function gunMetni(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function gunSayisi(metin: string): number {
  const [y, a, g] = metin.split('-').map(Number);
  return Math.floor(Date.UTC(y, a - 1, g, 12) / GUN_MS);
}
function gundenMetin(n: number): string {
  const d = new Date(n * GUN_MS);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/** Tek bir tarihi, referans güne olan uzaklığı korunarak bugüne taşır. Geçmişe kaydırmaz. */
export function tarihiTasi(tarih: string, bugun: Date = new Date()): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return tarih;
  const fark = gunSayisi(gunMetni(bugun)) - gunSayisi(ORNEK_STOK_REFERANS);
  if (fark <= 0) return tarih;
  return gundenMetin(gunSayisi(tarih) + fark);
}

/** Örnek stok: tarihleri bugüne taşınmış yeni bir kopya (veri dosyası değişmez). */
export function ornekStok(bugun: Date = new Date()): OrnekStokKaydi[] {
  return (veri.stok as OrnekStokKaydi[]).map((s) => (s.son_kullanma ? { ...s, son_kullanma: tarihiTasi(s.son_kullanma, bugun) } : { ...s }));
}
