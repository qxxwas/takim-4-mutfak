// Kullanım: npx esbuild scripts/performans/hesap.ts --bundle --platform=node --outfile=/tmp/hesap.js --alias:@k=./src && node /tmp/hesap.js
// Hesap maliyeti ölçümü (Node): veri ilk yükleme, tüm tariflerin stok/fiyat eşleşmesi, arama, yapay zekâ aday seçimi.
const t0 = performance.now();
import { TARIF_LISTESI, KATALOG, tarifAramaUygun, aramaBicimi } from '@k/lib/tarifVeri';
import { eslestir } from '@k/lib/eslestirme';
import { kullanilabilirStok, israfRiski } from '@k/lib/stokIslem';
import { algoritmikYanit, varsayilanStok } from '@k/ai/asistan';
const yukle = performance.now() - t0;
function sure(ad: string, f: () => unknown, n = 5) {
  f();
  const s: number[] = [];
  for (let i = 0; i < n; i++) { const a = performance.now(); f(); s.push(performance.now() - a); }
  s.sort((a, b) => a - b);
  return { ad, medyanMs: +s[Math.floor(n / 2)].toFixed(2), enIyiMs: +s[0].toFixed(2) };
}
const stok = kullanilabilirStok(varsayilanStok() as any);
const kat = Object.fromEntries(KATALOG.map((m) => [m.id, m.kategori]));
const sonuc = {
  tarif: TARIF_LISTESI.length,
  malzeme: KATALOG.length,
  modulYuklemeMs: +yukle.toFixed(1),
  olcumler: [
    sure('tüm tariflerin stok/fiyat eşleşmesi (stok ya da fiyat değişince)', () => eslestir(TARIF_LISTESI as any, stok as any, {}, { kategoriById: kat })),
    sure('israf riski (stok değişince)', () => israfRiski(varsayilanStok() as any, TARIF_LISTESI as any, {}, new Date(), 5)),
    sure('tarif araması "domates" (tek tuş)', () => { const q = aramaBicimi('domates'); return TARIF_LISTESI.filter((t) => tarifAramaUygun(t, q)).length; }, 15),
    sure('tarif araması "tavuk sos" (tek tuş)', () => { const q = aramaBicimi('tavuk sos'); return TARIF_LISTESI.filter((t) => tarifAramaUygun(t, q)).length; }, 15),
    sure('yapay zekâ aday seçimi (tarif oluştur, algoritmik)', () => algoritmikYanit({ soru: 'domates soğan ile ne yapabilirim', fiyatlar: {}, stok: varsayilanStok() as any, secilenMalzemeler: ['M001', 'M002', 'M011'] } as any), 3),
  ],
};
console.log(JSON.stringify(sonuc));
