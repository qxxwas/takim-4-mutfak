// Basit istek sınırı: aynı IP'den belirli bir süre içinde en fazla N istek. Gemini'nin ücretsiz kotasını korur.
// Bellek içidir (her sunucu işlevi örneği kendi sayacını tutar); kötü niyetli yoğun trafiğe karşı tam koruma değildir.
export function sinirlayici(azami: number, pencereMs: number) {
  const kayit = new Map<string, number[]>();
  return (anahtar: string, simdi: number = Date.now()): boolean => {
    const liste = (kayit.get(anahtar) ?? []).filter((t) => simdi - t < pencereMs);
    liste.push(simdi);
    kayit.set(anahtar, liste);
    if (kayit.size > 5000) kayit.clear();
    return liste.length > azami;
  };
}
