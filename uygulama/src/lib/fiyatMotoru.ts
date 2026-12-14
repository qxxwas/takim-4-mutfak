// Gerçek (Migros'tan okunmuş) fiyatlarla maliyet hesabı. Saf TypeScript: ağ yok, rastgelelik yok.
// Yapay zekâ hiçbir fiyat/maliyet hesaplamaz; yalnızca bu fonksiyonların çıktısı kullanılır.
// Fiyatı olmayan malzeme ASLA 0 TL kabul edilmez; sonuçta açıkça "fiyat yok" olarak işaretlenir.
import { gramdanTemelBirime, type BirimTuru } from './birim';

export type FiyatDurumu = 'guncel' | 'eski' | 'alinamadi';

export interface FiyatKaydi {
  malzemeId: string;
  url: string;
  urunAdi: string;
  paketFiyat: number;
  kampanyaFiyat: number | null;
  uyelikFiyati: number | null;
  /** Paket miktarı, temel birimde (gram / ml / adet) */
  paketDeger: number;
  paketTur: BirimTuru;
  yogunluk?: number;
  adetGram?: number;
  /** Son BAŞARILI okuma zamanı (ISO) */
  guncellendi: string;
  durum: FiyatDurumu;
  /** Son deneme başarısızsa nedeni */
  hata?: string;
  /** Fiyatın kaynağı. Yoksa 'migros' kabul edilir. */
  kaynak?: 'migros' | 'manuel';
}

export interface TarifMalzemeGirdi {
  malzemeId: string;
  ad: string;
  gram: number;
}
export interface TarifGirdi {
  id: string;
  ad: string;
  porsiyonSayisi: number;
  malzemeler: TarifMalzemeGirdi[];
}
export interface StokGirdi {
  malzemeId: string;
  malzeme: string;
  miktar_kg: number;
}

export type FiyatHaritasi = Record<string, FiyatKaydi[]>;

export interface Secenekler {
  /** true: kampanya fiyatı varsa onu kullan. Varsayılan false (normal fiyat). Üyelik fiyatı hiç kullanılmaz. */
  kampanyaKullan?: boolean;
  /** Restoran satış fiyatı (porsiyon başına, TL). Verilmezse kâr hesaplanmaz. */
  satisFiyatiPorsiyon?: number;
}

export interface KalemMaliyet {
  malzemeId: string;
  ad: string;
  gram: number;
  stoktanGram: number;
  eksikGram: number;
  fiyatVar: boolean;
  urunAdi: string | null;
  url: string | null;
  fiyatDurumu: FiyatDurumu | null;
  guncellendi: string | null;
  /** Tarifte kullanılan miktarın maliyeti (paket fiyatı değil) */
  kullanilanMaliyet: number | null;
  /** Stoktan karşılanan kısmın değeri */
  stoktanMaliyet: number | null;
  /** Eksik kısım için satın alınması gereken paketlerin toplam bedeli */
  satinAlmaMaliyeti: number | null;
  paketSayisi: number;
  /** Fiyat kullanılırken yapılan varsayım (ör. yoğunluk) */
  varsayim: string | null;
}

export interface TarifMaliyet {
  tarifId: string;
  hedefPorsiyon: number;
  olcek: number;
  kalemler: KalemMaliyet[];
  toplamMaliyet: number | null; // fiyatı eksik malzeme varsa null
  kismiToplam: number; // fiyatı bilinenlerin toplamı
  porsiyonBasi: number | null;
  eksikFiyatMalzemeler: string[];
  eksikMalzemeler: string[];
  stoktanKarsilanan: number; // TL (fiyatı bilinen kalemler)
  eksiklerinMaliyeti: number | null; // gram bazlı değer
  odenecekToplam: number | null; // paket bazlı (gerçek ödenecek)
  satisFiyatiToplam: number | null;
  brutKar: number | null;
  brutMarjYuzde: number | null;
  stokUyumYuzde: number;
}

export const yuvarla = (n: number, basamak = 2) => Math.round(n * 10 ** basamak) / 10 ** basamak;

/** Bir malzeme için en ucuz birim fiyatlı (TL/kg veya TL/L) geçerli kaydı seçer. */
export function kayitSec(kayitlar: FiyatKaydi[] | undefined, secenek: Secenekler = {}): FiyatKaydi | null {
  if (!kayitlar?.length) return null;
  const gecerli = kayitlar.filter((k) => k.paketFiyat > 0 && k.paketDeger > 0);
  if (!gecerli.length) return null;
  const birim = (k: FiyatKaydi) => etkinFiyat(k, secenek) / k.paketDeger;
  return gecerli.reduce((a, b) => (birim(b) < birim(a) ? b : a));
}

export function etkinFiyat(k: FiyatKaydi, secenek: Secenekler = {}): number {
  return secenek.kampanyaKullan && k.kampanyaFiyat && k.kampanyaFiyat < k.paketFiyat ? k.kampanyaFiyat : k.paketFiyat;
}

/**
 * Eksik miktarı karşılayan en ucuz paket kombinasyonu (az sayıda paket seçeneği için tam arama).
 * Birden çok ürün eşleşmişse (ör. 1 kg ve 5 kg un) toplam bedeli en düşük olan seçilir.
 */
export function enUcuzPaketKombinasyonu(
  ihtiyacTemel: number,
  kayitlar: FiyatKaydi[],
  secenek: Secenekler = {}
): { toplam: number; secim: { kayit: FiyatKaydi; adet: number }[]; toplamMiktar: number } | null {
  const adaylar = kayitlar.filter((k) => k.paketFiyat > 0 && k.paketDeger > 0).slice(0, 4);
  if (ihtiyacTemel <= 0 || !adaylar.length) return null;
  let en: { toplam: number; adetler: number[]; miktar: number } | null = null;

  const dene = (i: number, kalan: number, adetler: number[], toplam: number, miktar: number) => {
    if (i === adaylar.length) {
      if (kalan > 0) return;
      if (!en || toplam < en.toplam - 1e-9 || (Math.abs(toplam - en.toplam) < 1e-9 && miktar < en.miktar))
        en = { toplam, adetler: [...adetler], miktar };
      return;
    }
    const k = adaylar[i];
    const fiyat = etkinFiyat(k, secenek);
    const azami = Math.max(0, Math.ceil(Math.max(kalan, 0) / k.paketDeger));
    for (let n = 0; n <= azami; n++) {
      adetler[i] = n;
      dene(i + 1, kalan - n * k.paketDeger, adetler, toplam + n * fiyat, miktar + n * k.paketDeger);
    }
  };
  dene(0, ihtiyacTemel, [], 0, 0);
  if (!en) return null;
  const sonuc = en as { toplam: number; adetler: number[]; miktar: number };
  return {
    toplam: yuvarla(sonuc.toplam),
    toplamMiktar: sonuc.miktar,
    secim: adaylar.map((kayit, i) => ({ kayit, adet: sonuc.adetler[i] })).filter((s) => s.adet > 0),
  };
}

function bosKalem(m: TarifMalzemeGirdi, gram: number, stoktanGram: number): KalemMaliyet {
  return {
    malzemeId: m.malzemeId,
    ad: m.ad,
    gram,
    stoktanGram,
    eksikGram: Math.max(0, gram - stoktanGram),
    fiyatVar: false,
    urunAdi: null,
    url: null,
    fiyatDurumu: null,
    guncellendi: null,
    kullanilanMaliyet: null,
    stoktanMaliyet: null,
    satinAlmaMaliyeti: null,
    paketSayisi: 0,
    varsayim: null,
  };
}

export function tarifMaliyetiHesapla(
  tarif: TarifGirdi,
  hedefPorsiyon: number,
  fiyatlar: FiyatHaritasi,
  stok: StokGirdi[],
  secenek: Secenekler = {}
): TarifMaliyet {
  const porsiyon = hedefPorsiyon > 0 ? hedefPorsiyon : tarif.porsiyonSayisi;
  const olcek = porsiyon / tarif.porsiyonSayisi;
  const stokById = new Map(stok.map((s) => [s.malzemeId, s]));
  const stokByAd = new Map(stok.map((s) => [s.malzeme.trim().toLowerCase(), s]));

  const kalemler: KalemMaliyet[] = [];
  let kismi = 0;
  let stoktanDeger = 0;
  let eksikDeger = 0;
  let eksikDegerTam = true;
  let odenecek = 0;
  let odenecekTam = true;
  let oranToplam = 0;

  for (const m of tarif.malzemeler) {
    const gram = m.gram * olcek;
    const s = stokById.get(m.malzemeId) ?? stokByAd.get(m.ad.trim().toLowerCase());
    const stokGram = s ? Math.max(0, s.miktar_kg) * 1000 : 0;
    const stoktanGram = Math.min(gram, stokGram);
    const kalem = bosKalem(m, gram, stoktanGram);
    oranToplam += gram > 0 ? stoktanGram / gram : 1;

    const kayitlar = fiyatlar[m.malzemeId];
    const kayit = kayitSec(kayitlar, secenek);
    if (!kayit) {
      kalemler.push(kalem);
      if (kalem.eksikGram > 0) odenecekTam = false;
      eksikDegerTam = eksikDegerTam && kalem.eksikGram === 0;
      continue;
    }

    const fiyat = etkinFiyat(kayit, secenek);
    const donusum = (g: number) => gramdanTemelBirime(g, kayit.paketTur, { yogunluk: kayit.yogunluk, adetGram: kayit.adetGram });
    const kullanilan = donusum(gram);
    if (!kullanilan) {
      // adet bazlı ürün ama adet ağırlığı bilinmiyor: sıfır kabul etmeden "fiyat yok" say
      kalemler.push(kalem);
      if (kalem.eksikGram > 0) odenecekTam = false;
      eksikDegerTam = eksikDegerTam && kalem.eksikGram === 0;
      continue;
    }
    const birim = fiyat / kayit.paketDeger; // TL / temel birim
    kalem.fiyatVar = true;
    kalem.urunAdi = kayit.urunAdi;
    kalem.url = kayit.url;
    kalem.fiyatDurumu = kayit.durum;
    kalem.guncellendi = kayit.guncellendi;
    kalem.varsayim = kullanilan.varsayim;
    kalem.kullanilanMaliyet = yuvarla(kullanilan.deger * birim);
    kismi += kullanilan.deger * birim;

    const stoktanTemel = donusum(stoktanGram)?.deger ?? 0;
    kalem.stoktanMaliyet = yuvarla(stoktanTemel * birim);
    stoktanDeger += stoktanTemel * birim;

    const eksikTemel = donusum(kalem.eksikGram)?.deger ?? 0;
    eksikDeger += eksikTemel * birim;
    if (eksikTemel > 0 && kayit.kaynak === 'manuel') {
      // Manuel TL/kg fiyatı paket bilgisi içermez: tam miktar üzerinden hesaplanır, paket yuvarlaması yapılmaz.
      kalem.satinAlmaMaliyeti = yuvarla(eksikTemel * birim);
      odenecek += eksikTemel * birim;
    } else if (eksikTemel > 0) {
      const komb = enUcuzPaketKombinasyonu(eksikTemel, kayitlar ?? [kayit], secenek);
      if (komb) {
        kalem.paketSayisi = komb.secim.reduce((t, x) => t + x.adet, 0);
        kalem.satinAlmaMaliyeti = komb.toplam;
        odenecek += komb.toplam;
      } else odenecekTam = false;
    } else kalem.satinAlmaMaliyeti = 0;
    kalemler.push(kalem);
  }

  const eksikFiyat = kalemler.filter((k) => !k.fiyatVar).map((k) => k.ad);
  const toplam = eksikFiyat.length ? null : yuvarla(kismi);
  const satisToplam = secenek.satisFiyatiPorsiyon && secenek.satisFiyatiPorsiyon > 0 ? secenek.satisFiyatiPorsiyon * porsiyon : null;
  const brutKar = toplam !== null && satisToplam !== null ? yuvarla(satisToplam - toplam) : null;

  return {
    tarifId: tarif.id,
    hedefPorsiyon: porsiyon,
    olcek,
    kalemler,
    toplamMaliyet: toplam,
    kismiToplam: yuvarla(kismi),
    porsiyonBasi: toplam !== null ? yuvarla(toplam / porsiyon) : null,
    eksikFiyatMalzemeler: eksikFiyat,
    eksikMalzemeler: kalemler.filter((k) => k.eksikGram > 0.5).map((k) => `${k.ad} (${Math.round(k.eksikGram)} g eksik)`),
    stoktanKarsilanan: yuvarla(stoktanDeger),
    eksiklerinMaliyeti: eksikDegerTam ? yuvarla(eksikDeger) : null,
    odenecekToplam: odenecekTam ? yuvarla(odenecek) : null,
    satisFiyatiToplam: satisToplam,
    brutKar,
    brutMarjYuzde: brutKar !== null && satisToplam ? yuvarla((brutKar / satisToplam) * 100, 1) : null,
    // Uyum: her malzemenin karşılanan oranının ortalaması (sadece var/yok değil, miktar bazlı)
    stokUyumYuzde: tarif.malzemeler.length ? yuvarla((oranToplam / tarif.malzemeler.length) * 100, 1) : 0,
  };
}


/** Manuel fiyatın girildiği birim. */
export type ManuelBirim = 'kg' | 'g' | 'l' | 'ml' | 'adet';

/**
 * Kullanıcının elle girdiği fiyat (Migros fiyatı alınamadığında yedek): "X TL / Y birim".
 * Eski kayıtlar yalnızca kgFiyat taşır; okunurken "kgFiyat TL / 1 kg" olarak yorumlanır.
 */
export interface ManuelFiyat {
  malzemeId: string;
  /** Eski biçim (TL/kg) */
  kgFiyat?: number;
  /** Ödenen tutar (TL) */
  fiyat?: number;
  /** Bu tutara karşılık gelen miktar */
  miktar?: number;
  birim?: ManuelBirim;
  /** Fiyatın görüldüğü ürün sayfası (isteğe bağlı) */
  kaynakUrl?: string;
  /** Fiyatın geçerli olduğu bölge / mağaza (isteğe bağlı, ör. "İstanbul Kadıköy") */
  bolge?: string;
  /** ISO zaman */
  girildi: string;
}

/** Manuel kaydı ortak biçime getirir: fiyat, temel birimdeki miktar (g / ml / adet) ve tür. */
export function manuelNormalize(m: ManuelFiyat): { fiyat: number; deger: number; tur: BirimTuru; birim: ManuelBirim; miktar: number } | null {
  const fiyat = m.fiyat ?? m.kgFiyat;
  const birim: ManuelBirim = m.birim ?? 'kg';
  const miktar = m.miktar ?? 1;
  if (!(fiyat && fiyat > 0) || !(miktar > 0)) return null;
  const carpan: Record<ManuelBirim, [number, BirimTuru]> = { kg: [1000, 'kütle'], g: [1, 'kütle'], l: [1000, 'hacim'], ml: [1, 'hacim'], adet: [1, 'adet'] };
  const [c, tur] = carpan[birim];
  return { fiyat, deger: miktar * c, tur, birim, miktar };
}

const BIRIM_YAZI: Record<ManuelBirim, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', adet: 'adet' };

/**
 * Manuel fiyatları haritaya ekler. Migros'tan okunmuş geçerli (alinamadi olmayan) bir kayıt
 * varsa Migros önceliklidir; manuel fiyat yalnızca Migros fiyatı yokken kullanılır.
 * Manuel kayıt açıkça "Manuel giriş" olarak işaretlenir, Migros fiyatı gibi sunulmaz.
 * Hacim ve adet fiyatları için yoğunluk / adet ağırlığı malzeme kataloğundan verilir.
 */
export function manuelBirlestir(
  harita: FiyatHaritasi,
  manuel: ManuelFiyat[],
  donusum: Record<string, { yogunluk?: number; adetGram?: number }> = {}
): FiyatHaritasi {
  const sonuc: FiyatHaritasi = { ...harita };
  for (const m of manuel) {
    const n = manuelNormalize(m);
    if (!n) continue;
    const mevcut = sonuc[m.malzemeId] ?? [];
    if (mevcut.some((k) => k.durum !== 'alinamadi' && k.paketFiyat > 0)) continue;
    const d = donusum[m.malzemeId] ?? {};
    const etiket = `Manuel giriş (${yuvarla(n.miktar, 3).toLocaleString('tr-TR')} ${BIRIM_YAZI[n.birim]}${m.bolge ? ` · ${m.bolge}` : ''})`;
    sonuc[m.malzemeId] = [
      ...mevcut,
      {
        malzemeId: m.malzemeId,
        url: m.kaynakUrl ?? '',
        urunAdi: etiket,
        paketFiyat: n.fiyat,
        kampanyaFiyat: null,
        uyelikFiyati: null,
        paketDeger: n.deger,
        paketTur: n.tur,
        ...(d.yogunluk ? { yogunluk: d.yogunluk } : {}),
        ...(d.adetGram ? { adetGram: d.adetGram } : {}),
        guncellendi: m.girildi,
        durum: 'guncel',
        kaynak: 'manuel',
      },
    ];
  }
  return sonuc;
}
