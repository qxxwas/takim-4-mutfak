// Sinematik deneyimin saf (UI'sız) mantığı: testlenebilir. Hiçbir veri uydurulmaz; her çıktı gerçek girdiden türetilir.

/** Buharı olan (sıcak servis edilen) kategoriler. Salata, meze, tatlı, kahvaltı ve atıştırmalıkta buhar çizilmez. */
const SICAK_KATEGORILER = new Set(['Çorba', 'Ana Yemek', 'Pilav', 'Makarna', 'Hamur İşi']);
export const sicakMi = (kategori: string): boolean => SICAK_KATEGORILER.has(kategori);

/**
 * Kasedeki çarpışma itmesi: bir parça yere değince (darbe noktası) çevresindeki parçalar kısa süre uzaklaşıp geri yerleşir.
 * `ilerleme` 0→1; zarf sin(π·t)·(1−t): hızlı çıkar, yavaş söner. Yarıçap dışındaki parçalar etkilenmez.
 */
export function darbeItme(dx: number, dy: number, ilerleme: number, genlik: number, yaricap: number): { x: number; y: number } {
  'worklet';
  if (ilerleme <= 0 || ilerleme >= 1) return { x: 0, y: 0 };
  const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
  const yakin = Math.max(0, 1 - d / yaricap);
  const zarf = Math.sin(ilerleme * Math.PI) * (1 - ilerleme);
  const g = yakin * zarf * genlik;
  return { x: (dx / d) * g, y: (dy / d) * g * 0.6 };
}

export type Teknik = 'dograma' | 'kaynatma' | 'kizartma' | 'firin' | 'karistirma' | 'dinlendirme' | 'servis' | 'genel';

/** Adım metninden hazırlama tekniği (önceliğe göre ilk eşleşme). Eşleşme yoksa 'genel'. */
export function adimTeknigi(metin: string): Teknik {
  const m = metin.toLocaleLowerCase('tr');
  const kural: [Teknik, RegExp][] = [
    ['firin', /fırın|°c|derece|tepsi(?:ye|de)? (?:diz|yay)|ızgara/u],
    ['kizartma', /kızart|kavur|sotele|tavada|yağda|közle|mühürle/u],
    ['kaynatma', /kaynat|haşla|kaynama|kısık ateş|tencere|suyu ekle|demle|buharda/u],
    ['dograma', /doğra|kes(?:in|ilir|ip|erek)?\b|ince ince|küp|rendele|soy(?:un|up)|dilimle|kıy(?:ın|ıp|arak|ılır)(?![a-zçğıöşü])/u],
    ['kaynatma', /pişir|piş(?:ene|ince)|çekene kadar/u],
    ['karistirma', /karıştır|çırp|yoğur|harmanla|ez(?:in|ip)|yedirin|çarp(?:ın|ıp)/u],
    ['dinlendirme', /dinlen|bekle|mayala|soğut|buzdolab|kabar|demlen/u],
    ['servis', /servis|tabağa|süsle|sun(?:un|ulur)|garnitür|üzerine .* ekleyip/u],
  ];
  for (const [t, re] of kural) if (re.test(m)) return t;
  return 'genel';
}

/** Adım metninde adı geçen tarif malzemeleri (en çok 4). Eşleşme tarifin KENDİ malzeme listesinden yapılır. */
export function adimMalzemeleri(metin: string, malzemeler: { malzemeId: string; ad: string }[]): string[] {
  const m = metin.toLocaleLowerCase('tr');
  const bulunan: string[] = [];
  for (const x of malzemeler) {
    const ad = x.ad.toLocaleLowerCase('tr');
    const kok = ad.split(/\s+/).sort((a, b) => b.length - a.length)[0];
    if ((m.includes(ad) || (kok.length >= 4 && m.includes(kok))) && !bulunan.includes(x.malzemeId)) bulunan.push(x.malzemeId);
    if (bulunan.length >= 4) break;
  }
  return bulunan;
}

/** Gerçek ölçülen süreyi okunur yazar: "12 ms", "1,8 sn". */
export function sureYazisi(ms: number): string {
  if (ms < 1000) return `${Math.max(1, Math.round(ms))} ms`;
  return `${(ms / 1000).toFixed(1).replace('.', ',')} sn`;
}

export type UretimAsamaAdi = 'arsiv' | 'istek' | 'dogrulama';

/** Tarif oluşturma sürecinin ölçülen aşamaları; her sayı gerçek işlemden gelir. */
export interface UretimOlcumu {
  /** Arşivde seçilen malzemelerden en az birini içeren tarif sayısı (yerel tarama) */
  aday: number;
  /** Taranan toplam tarif */
  taranan: number;
  arsivMs: number;
  /** Sunucu isteğinin süresi; önbellekten geldiyse true */
  istekMs?: number;
  onbellekten?: boolean;
  dogrulamaMs?: number;
}

/** Aşama listesi (arayüz için): tamamlanan aşamalarda süre, sürenin aşamasında null. */
export function asamaListesi(o: UretimOlcumu | null, bitti: boolean): { ad: UretimAsamaAdi; etiket: string; durum: 'bekliyor' | 'suruyor' | 'bitti'; ayrinti: string | null }[] {
  const arsivBitti = !!o && o.arsivMs >= 0 && o.aday >= 0;
  const istekBitti = !!o && o.istekMs !== undefined;
  const dogrBitti = !!o && o.dogrulamaMs !== undefined;
  const durum = (b: boolean, onceki: boolean): 'bekliyor' | 'suruyor' | 'bitti' => (b ? 'bitti' : onceki && !bitti ? 'suruyor' : bitti ? 'bitti' : 'bekliyor');
  return [
    { ad: 'arsiv', etiket: `${o ? o.taranan : ''} tarif seçimine göre taranıyor`.trim(), durum: durum(arsivBitti, true), ayrinti: arsivBitti && o ? `${o.aday} aday · ${sureYazisi(o.arsivMs)}` : null },
    { ad: 'istek', etiket: 'Tarifler yapay zekâya soruluyor', durum: durum(istekBitti, arsivBitti), ayrinti: istekBitti && o ? `${o.onbellekten ? 'önbellekten · ' : ''}${sureYazisi(o.istekMs as number)}` : null },
    { ad: 'dogrulama', etiket: 'Yanıt doğrulanıyor (tarif kimlikleri, fiyatlar)', durum: durum(dogrBitti, istekBitti), ayrinti: dogrBitti && o ? sureYazisi(o.dogrulamaMs as number) : null },
  ];
}
