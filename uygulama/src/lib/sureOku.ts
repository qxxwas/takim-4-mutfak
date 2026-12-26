// Pişirme modu için saf yardımcılar (testlenebilir): adım metninden süre okuma ve mm:ss biçimi.

/** Adım metnindeki süreleri okur: "10 dakika", "8-10 dk", "1 saat", "30 saniye". Aralıkta üst sınır alınır. */
export function surelerOku(metin: string): { saniye: number; yazi: string }[] {
  const sonuc: { saniye: number; yazi: string }[] = [];
  const re = /(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s*(saat|dakika|dk|saniye|sn)\b/giu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(metin)) !== null) {
    const a = parseFloat(m[1].replace(',', '.'));
    const b = m[2] ? parseFloat(m[2].replace(',', '.')) : a;
    const deger = Math.max(a, b);
    const birim = m[3].toLocaleLowerCase('tr');
    const katsayi = birim === 'saat' ? 3600 : birim === 'saniye' || birim === 'sn' ? 1 : 60;
    const saniye = Math.round(deger * katsayi);
    if (saniye >= 5 && saniye <= 6 * 3600 && !sonuc.some((x) => x.saniye === saniye)) sonuc.push({ saniye, yazi: m[0] });
  }
  return sonuc.slice(0, 3);
}

export const sureYaz = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const sa = Math.floor(t / 3600);
  const dk = Math.floor((t % 3600) / 60);
  const sn = t % 60;
  const iki = (n: number) => String(n).padStart(2, '0');
  return sa ? `${sa}:${iki(dk)}:${iki(sn)}` : `${iki(dk)}:${iki(sn)}`;
};

