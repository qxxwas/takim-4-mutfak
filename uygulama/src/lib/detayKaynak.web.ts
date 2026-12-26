// Web: tarif detay parçaları statik dosya olarak sunulur (public/tarif-detay → dist/tarif-detay) ve
// yalnızca ihtiyaç anında indirilir. Sürüm parametresi, yeni dağıtımda eski önbelleğin kullanılmasını önler.
import { DETAY_SURUM, type TarifDetay } from './tarifVeri';

// GitHub Pages alt dizini için taban yol (derlemede EXPO_BASE_URL ile enjekte edilir; kökte boştur).
const TABAN = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '');

export async function detayParcasiYukle(parca: number): Promise<Record<string, TarifDetay>> {
  const ad = String(parca).padStart(3, '0');
  const kontrol = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const zaman = setTimeout(() => kontrol?.abort(), 12000);
  try {
    const r = await fetch(`${TABAN}/tarif-detay/${ad}.json?v=${DETAY_SURUM}`, kontrol ? { signal: kontrol.signal } : undefined);
    if (!r.ok) throw new Error(`Tarif ayrıntıları alınamadı (HTTP ${r.status}).`);
    return (await r.json()) as Record<string, TarifDetay>;
  } finally {
    clearTimeout(zaman);
  }
}
