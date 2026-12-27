// Performans kademesi hesabı (saf mantık; testlenebilir). Gerçek kare süreleri (ms) ölçülür ve efekt düzeyi belirlenir.
// Hiçbir değer uydurulmaz: kademe yalnızca cihazın bildirdiği donanım ipuçlarından ve ölçülen kare sürelerinden gelir.

export type PerfSeviye = 'tam' | 'orta' | 'dusuk';
const SIRA: PerfSeviye[] = ['tam', 'orta', 'dusuk'];

/** Donanım ipuçlarından başlangıç kademesi: az çekirdek / az bellek / veri tasarrufu varsa efektler baştan hafifler. */
export function baslangicSeviyesi(ipucu: { cekirdek?: number; bellekGb?: number; veriTasarrufu?: boolean }): PerfSeviye {
  if ((ipucu.cekirdek !== undefined && ipucu.cekirdek <= 2) || (ipucu.bellekGb !== undefined && ipucu.bellekGb <= 2)) return 'dusuk';
  if ((ipucu.cekirdek !== undefined && ipucu.cekirdek <= 4) || (ipucu.bellekGb !== undefined && ipucu.bellekGb <= 4) || ipucu.veriTasarrufu) return 'orta';
  return 'tam';
}

/** Ölçülen kare sürelerinden (ms) kademe: 60 FPS ≈ 16,7 ms. Yeterli örnek yoksa mevcut kademe korunur. Sekme arka plandayken oluşan uzun kareler atılır. */
export function seviyeHesapla(kareMs: number[], mevcut: PerfSeviye = 'tam'): PerfSeviye {
  const temiz = kareMs.filter((k) => k > 0 && k < 250);
  if (temiz.length < 30) return mevcut;
  const s = [...temiz].sort((a, b) => a - b);
  const medyan = s[Math.floor(s.length / 2)];
  const p90 = s[Math.min(s.length - 1, Math.floor(s.length * 0.9))];
  let yeni: PerfSeviye = 'tam';
  if (medyan > 28 || p90 > 55) yeni = 'dusuk';
  else if (medyan > 20.5 || p90 > 36) yeni = 'orta';
  // Yalnızca kötüleşme: kademe oturum boyunca yükselmez (titreşimli aç/kapa olmasın).
  return SIRA.indexOf(yeni) > SIRA.indexOf(mevcut) ? yeni : mevcut;
}

/** Kademeye göre efekt bütçesi. */
export function efektButcesi(s: PerfSeviye): { buhar: number; suzenMalzeme: number; egim: boolean; golge: boolean; kivilcim: number } {
  if (s === 'dusuk') return { buhar: 0, suzenMalzeme: 3, egim: false, golge: false, kivilcim: 0 };
  if (s === 'orta') return { buhar: 2, suzenMalzeme: 5, egim: true, golge: true, kivilcim: 4 };
  return { buhar: 4, suzenMalzeme: 7, egim: true, golge: true, kivilcim: 9 };
}
