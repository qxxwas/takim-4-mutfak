// Otomatik alışveriş listesi: aynı malzemeleri birleştirir, stoğu düşer, en ucuz paket kombinasyonunu seçer.
import { yuvarla, enUcuzPaketKombinasyonu, kayitSec, etkinFiyat, type FiyatHaritasi, type FiyatKaydi, type Secenekler, type StokGirdi } from './fiyatMotoru';
import { gramdanTemelBirime } from './birim';
import { kgFiyati, paketGram } from './fiyatYardim';
import { sayiTR, tl } from './bicim';

export interface AlisverisSecimi {
  tarifId: string;
  porsiyon: number;
}
export interface ListeTarif {
  id: string;
  ad: string;
  porsiyonSayisi: number;
  malzemeler: { malzemeId: string; ad: string; gram: number }[];
}

export interface AlinacakPaket {
  urunAdi: string;
  url: string;
  adet: number;
  paketFiyat: number;
  /** Paketin gramı (stoğa eklemek için); bilinmiyorsa null */
  paketGram: number | null;
}

export interface AlisverisKalemi {
  malzemeId: string;
  ad: string;
  gerekliGram: number;
  stoktanGram: number;
  eksikGram: number;
  fiyatVar: boolean;
  kaynak: 'migros' | 'manuel' | null;
  durum: FiyatKaydi['durum'] | null;
  guncellendi: string | null;
  paketler: AlinacakPaket[];
  /** Satın alınacak toplam bedel; fiyat yoksa null (0 değildir) */
  tutar: number | null;
  /** Satın alma ile stoğa girecek miktar (gram); bilinmiyorsa null */
  alinanGram: number | null;
  varsayim: string | null;
}

export interface AlisverisListesi {
  kalemler: AlisverisKalemi[];
  /** Fiyatı bilinen kalemlerin toplamı */
  toplam: number;
  /** Fiyatı bilinmeyen kalem sayısı: toplam bunları içermez */
  fiyatsizSayisi: number;
  stoktaYeterliSayisi: number;
}

export function alisverisListesiOlustur(
  secimler: AlisverisSecimi[],
  tarifler: ListeTarif[],
  stok: StokGirdi[],
  fiyatlar: FiyatHaritasi,
  secenek: Secenekler = {}
): AlisverisListesi {
  const toplamGram = new Map<string, { ad: string; gram: number }>();
  for (const s of secimler) {
    const t = tarifler.find((x) => x.id === s.tarifId);
    if (!t || !(s.porsiyon > 0)) continue;
    const olcek = s.porsiyon / t.porsiyonSayisi;
    for (const m of t.malzemeler) {
      const e = toplamGram.get(m.malzemeId) ?? { ad: m.ad, gram: 0 };
      e.gram += m.gram * olcek;
      toplamGram.set(m.malzemeId, e);
    }
  }
  const stokById = new Map(stok.map((s) => [s.malzemeId, s]));
  const stokByAd = new Map(stok.map((s) => [s.malzeme.trim().toLowerCase(), s]));

  const kalemler: AlisverisKalemi[] = [];
  let stoktaYeterli = 0;
  for (const [malzemeId, { ad, gram }] of toplamGram) {
    const s = stokById.get(malzemeId) ?? stokByAd.get(ad.trim().toLowerCase());
    const stokGram = s ? Math.max(0, s.miktar_kg) * 1000 : 0;
    const stoktan = Math.min(gram, stokGram);
    const eksik = Math.max(0, gram - stokGram);
    if (eksik <= 0.5) {
      stoktaYeterli++;
      continue;
    }
    const kalem: AlisverisKalemi = {
      malzemeId, ad, gerekliGram: gram, stoktanGram: stoktan, eksikGram: eksik,
      fiyatVar: false, kaynak: null, durum: null, guncellendi: null,
      paketler: [], tutar: null, alinanGram: null, varsayim: null,
    };
    const kayitlar = fiyatlar[malzemeId];
    const kayit = kayitSec(kayitlar, secenek);
    if (kayit) {
      const don = gramdanTemelBirime(eksik, kayit.paketTur, { yogunluk: kayit.yogunluk, adetGram: kayit.adetGram });
      if (don) {
        kalem.kaynak = kayit.kaynak ?? 'migros';
        kalem.durum = kayit.durum;
        kalem.guncellendi = kayit.guncellendi;
        kalem.varsayim = don.varsayim;
        if (kayit.kaynak === 'manuel') {
          const kg = kgFiyati(kayit, secenek);
          if (kg !== null) {
            kalem.fiyatVar = true;
            kalem.tutar = yuvarla((eksik / 1000) * kg);
            kalem.alinanGram = eksik;
          }
        } else {
          const komb = enUcuzPaketKombinasyonu(don.deger, kayitlar ?? [kayit], secenek);
          if (komb) {
            kalem.fiyatVar = true;
            kalem.tutar = komb.toplam;
            kalem.paketler = komb.secim.map((x) => ({
              urunAdi: x.kayit.urunAdi,
              url: x.kayit.url,
              adet: x.adet,
              paketFiyat: etkinFiyat(x.kayit, secenek),
              paketGram: paketGram(x.kayit),
            }));
            const gramlar = komb.secim.map((x) => (paketGram(x.kayit) === null ? null : (paketGram(x.kayit) as number) * x.adet));
            kalem.alinanGram = gramlar.every((g) => g !== null) ? (gramlar as number[]).reduce((a, b) => a + b, 0) : null;
          }
        }
      }
    }
    kalemler.push(kalem);
  }
  kalemler.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  return {
    kalemler,
    toplam: yuvarla(kalemler.reduce((t, k) => t + (k.tutar ?? 0), 0)),
    fiyatsizSayisi: kalemler.filter((k) => k.tutar === null).length,
    stoktaYeterliSayisi: stoktaYeterli,
  };
}

const csvHucre = (v: string) => (/[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Excel (Türkçe yerel ayar) uyumlu CSV: noktalı virgül ayracı, UTF-8 BOM, virgüllü ondalık. */
export function csvOlustur(liste: AlisverisListesi): string {
  const satirlar: string[][] = [['Malzeme', 'Gerekli (g)', 'Stokta (g)', 'Alınacak (g)', 'Ürün', 'Paket adedi', 'Tutar (TL)', 'Fiyat kaynağı', 'Bağlantı']];
  for (const k of liste.kalemler) {
    satirlar.push([
      k.ad,
      sayiTR(k.gerekliGram, 0),
      sayiTR(k.stoktanGram, 0),
      sayiTR(k.eksikGram, 0),
      k.paketler.map((p) => `${p.adet} x ${p.urunAdi}`).join(' + ') || (k.kaynak === 'manuel' ? 'Manuel fiyat' : 'Fiyat bilgisi alınamadı'),
      k.paketler.map((p) => String(p.adet)).join(' + '),
      k.tutar === null ? '' : sayiTR(k.tutar, 2),
      k.kaynak === 'manuel' ? 'Manuel giriş' : k.kaynak === 'migros' ? 'Migros' : '',
      k.paketler.map((p) => p.url).filter(Boolean).join(' '),
    ]);
  }
  satirlar.push(['TOPLAM', '', '', '', '', '', sayiTR(liste.toplam, 2), liste.fiyatsizSayisi ? `${liste.fiyatsizSayisi} kalemin fiyatı yok` : '', '']);
  return '﻿' + satirlar.map((s) => s.map(csvHucre).join(';')).join('\r\n');
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/** Yazdır / PDF olarak kaydet için bağımsız HTML (web'de tarayıcı yazdırma penceresi kullanılır). */
export function yazdirHtml(liste: AlisverisListesi, tarih: string): string {
  const satir = liste.kalemler
    .map(
      (k) =>
        `<tr><td>${esc(k.ad)}</td><td class="s">${sayiTR(k.eksikGram, 0)} g</td><td>${esc(
          k.paketler.map((p) => `${p.adet} × ${p.urunAdi}`).join(', ') || (k.kaynak === 'manuel' ? 'Manuel fiyat' : 'Fiyat bilgisi alınamadı')
        )}</td><td class="s">${k.tutar === null ? '—' : tl(k.tutar)}</td></tr>`
    )
    .join('');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Alışveriş Listesi</title><style>
body{font-family:Arial,sans-serif;margin:24px;color:#222}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 14px;color:#666;font-size:12px}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#f3efe6}.s{text-align:right;white-space:nowrap}
tfoot td{font-weight:bold;border-top:2px solid #333}</style></head><body><h1>Alışveriş Listesi</h1><p>${esc(tarih)}${
    liste.fiyatsizSayisi ? ` · ${liste.fiyatsizSayisi} kalemin fiyatı yok, toplama dahil değil` : ''
  }</p><table><thead><tr><th>Malzeme</th><th class="s">Alınacak</th><th>Ürün</th><th class="s">Tutar</th></tr></thead><tbody>${satir}</tbody><tfoot><tr><td colspan="3">Toplam</td><td class="s">${tl(liste.toplam)}</td></tr></tfoot></table></body></html>`;
}
