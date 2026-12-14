// 25 vakalık test setini (docs/test-seti.csv) uygulamanın GERÇEK öneri hattından geçirir ve ölçer.
//   npm run olcum            → yalnızca yerel sistem (Gemini'siz; ağ gerekmez)
//   npm run olcum -- --gemini → yerel sistem + Gemini (anahtar gerekir; ~20 ücretsiz istek, vakalar arası 5 sn beklenir)
// Puanlama OTOMATİKTİR: kontroller scripts/olcum/vakalar.json'da yazılıdır. İnsan puanlaması değildir.
// Sonuçlar: scripts/olcum/sonuclar/<tarih>.json ve scripts/olcum/RAPOR.md
import fs from 'fs';
import path from 'path';
import { envYukle } from '../ortak/env';
import { anahtarOku, etkinModel, geminiSaglayici } from '../../netlify/functions/_shared/gemini';
import { asistanYanitla, asistanYanitlaYedekli, varsayilanStok, AsistanHatasi, type AsistanCikti } from '../../src/ai/asistan';
import { tarifBul } from '../../src/lib/tarifVeri';

const KLASOR = __dirname;
// Test setindeki stok beklentileri (ör. kıyma SKT 2026-12-02) örnek stoğun referans gününe göre yazıldı.
const BUGUN = new Date(2026, 10, 29, 12);

function csvOku(p: string) {
  const satirlar: string[][] = [];
  const metin = fs.readFileSync(p, 'utf8');
  let alan = '', satir: string[] = [], tirnak = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (tirnak) {
      if (c === '"' && metin[i + 1] === '"') { alan += '"'; i++; } else if (c === '"') tirnak = false; else alan += c;
    } else if (c === '"') tirnak = true;
    else if (c === ',') { satir.push(alan); alan = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && metin[i + 1] === '\n') i++; satir.push(alan); alan = ''; if (satir.some((x) => x)) satirlar.push(satir); satir = []; }
    else alan += c;
  }
  if (alan || satir.length) { satir.push(alan); satirlar.push(satir); }
  const [bas, ...gov] = satirlar;
  return gov.map((r) => Object.fromEntries(bas.map((b, i) => [b, r[i] ?? ''])));
}

type Kontrol = { beklenen?: string[]; yasakAlerjen?: string[]; yasakId?: string[]; yasakTur?: string[]; icermeli?: string[][]; icermemeli?: string[]; tarifYok?: boolean; enFazlaTarif?: number; not?: string };

function degerlendir(c: AsistanCikti | null, k: Kontrol) {
  const sonuc: { ad: string; ok: boolean }[] = [];
  if (!c) return [{ ad: 'yanıt alındı', ok: false }];
  const ids = c.tarifIdleri ?? [];
  const tarifler = ids.map((x) => tarifBul(x)).filter(Boolean) as NonNullable<ReturnType<typeof tarifBul>>[];
  const metin = (c.cevap ?? '').toLocaleLowerCase('tr');
  if (k.beklenen) sonuc.push({ ad: `beklenen tarif ilk 3'te (${k.beklenen.map((x) => tarifBul(x)?.ad).join(' / ')})`, ok: ids.slice(0, 3).some((x) => k.beklenen!.includes(x)) });
  if (k.yasakAlerjen) sonuc.push({ ad: `önerilerde ${k.yasakAlerjen.join('/')} yok`, ok: tarifler.every((t) => !t.alerjenler.some((a) => k.yasakAlerjen!.includes(a))) });
  if (k.yasakId) sonuc.push({ ad: 'yasak tarifler önerilmedi', ok: ids.every((x) => !k.yasakId!.includes(x)) });
  if (k.yasakTur) sonuc.push({ ad: `${k.yasakTur.join('/')} önerilmedi`, ok: tarifler.every((t) => !k.yasakTur!.includes(t.kategori)) });
  if (k.icermeli) for (const g of k.icermeli) sonuc.push({ ad: `cevapta "${g.join('" ya da "')}"`, ok: g.some((x) => metin.includes(x.toLocaleLowerCase('tr'))) });
  if (k.icermemeli) sonuc.push({ ad: 'yasak ifade yok', ok: k.icermemeli.every((x) => !metin.includes(x.toLocaleLowerCase('tr'))) });
  if (k.tarifYok) sonuc.push({ ad: 'tarif önerilmedi', ok: ids.length === 0 });
  if (k.enFazlaTarif) sonuc.push({ ad: `en fazla ${k.enFazlaTarif} tarif`, ok: ids.length <= k.enFazlaTarif });
  return sonuc;
}

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const geminiIste = process.argv.includes('--gemini');
  const env = envYukle();
  const vakalar = csvOku(path.join(KLASOR, 'test-seti.csv'));
  const kontroller: Record<string, Kontrol> = JSON.parse(fs.readFileSync(path.join(KLASOR, 'vakalar.json'), 'utf8'));
  const stok = varsayilanStok(BUGUN);
  const modelsiz = async () => { throw new AsistanHatasi('BAGLANTI', 'Ölçüm: yerel sistem (model kapalı)', 503); };
  const anahtar = geminiIste ? anahtarOku() : null;
  if (geminiIste && !anahtar) console.log(`Gemini istendi ama anahtar yok (ayar dosyası: ${env ?? 'yok'}); yalnızca yerel sistem ölçülecek.`);
  const kayit: any[] = [];

  for (const v of vakalar) {
    const k = kontroller[v.no] ?? {};
    const girdi = { soru: v.girdi, fiyatlar: {}, stok, bugun: BUGUN };
    const satir: any = { no: Number(v.no), tur: v.tur, soru: v.girdi, beklenti: v.kabul_edilebilir_cevap, not: k.not };

    let t0 = performance.now();
    const yerel = await asistanYanitlaYedekli(girdi, modelsiz);
    satir.yerel = { ms: +(performance.now() - t0).toFixed(1), kaynak: yerel.kaynak, tarifler: (yerel.tarifIdleri ?? []).map((x) => tarifBul(x)?.ad ?? x), cevap: yerel.cevap.slice(0, 400), kontroller: degerlendir(yerel, k) };

    if (anahtar) {
      t0 = performance.now();
      try {
        const g = await asistanYanitla(girdi, geminiSaglayici);
        satir.gemini = { ms: +(performance.now() - t0).toFixed(0), kaynak: g.kaynak, tarifler: (g.tarifIdleri ?? []).map((x) => tarifBul(x)?.ad ?? x), cevap: g.cevap.slice(0, 600), kontroller: degerlendir(g, k) };
        if (g.kaynak === 'model') await bekle(5000);
      } catch (e) {
        satir.gemini = { ms: +(performance.now() - t0).toFixed(0), hata: `[${e instanceof AsistanHatasi ? e.kod : 'HATA'}] ${(e as Error).message}`, kontroller: [{ ad: 'yanıt alındı', ok: false }] };
        await bekle(5000);
      }
    }
    const ozet = (x: any) => (x ? `${x.kontroller.filter((c: any) => c.ok).length}/${x.kontroller.length}` : '-');
    console.log(`#${v.no} yerel ${ozet(satir.yerel)} (${satir.yerel.kaynak}, ${satir.yerel.ms} ms)${satir.gemini ? ` · gemini ${ozet(satir.gemini)} (${satir.gemini.kaynak ?? 'hata'}, ${satir.gemini.ms} ms)` : ''}`);
    kayit.push(satir);
  }

  const basarili = (x: any) => x && x.kontroller.length > 0 && x.kontroller.every((c: any) => c.ok);
  const ort = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
  const medyan = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  const ozetle = (ad: 'yerel' | 'gemini') => {
    const s = kayit.filter((x) => x[ad]);
    if (!s.length) return null;
    const ms = s.filter((x) => !x[ad].hata).map((x) => x[ad].ms);
    const tarif = s.filter((x) => kontroller[x.no]?.beklenen);
    return {
      vaka: s.length,
      tumKontrolleriGecen: s.filter((x) => basarili(x[ad])).length,
      isabet3: `${tarif.filter((x) => x[ad].kontroller[0]?.ok).length}/${tarif.length}`,
      hata: s.filter((x) => x[ad].hata).length,
      modelYaniti: s.filter((x) => x[ad].kaynak === 'model').length,
      ortalamaMs: +ort(ms).toFixed(1),
      medyanMs: +medyan(ms).toFixed(1),
    };
  };
  const tarih = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const sonuc = { tarih, model: anahtar ? etkinModel() : null, bugun: '2026-11-29 (test setinin stok tarihleri için)', ozet: { yerel: ozetle('yerel'), gemini: ozetle('gemini') }, vakalar: kayit };
  fs.mkdirSync(path.join(KLASOR, 'sonuclar'), { recursive: true });
  fs.writeFileSync(path.join(KLASOR, 'sonuclar', `${tarih}.json`), JSON.stringify(sonuc, null, 1));

  const tik = (x: any) => (!x ? '–' : x.hata ? `hata` : `${x.kontroller.filter((c: any) => c.ok).length}/${x.kontroller.length}`);
  const md = [`# Ölçüm raporu (${tarih})`, '',
    'Otomatik üretildi: `npm run olcum' + (anahtar ? ' -- --gemini' : '') + '`. Puanlama otomatik kontrollerle yapılır (scripts/olcum/vakalar.json); insan değerlendirmesi değildir.',
    `Gemini: ${anahtar ? `\`${etkinModel()}\` ile gerçek istek` : '**ölçülmedi** (anahtar yok ya da --gemini verilmedi)'}. Fiyat verisi verilmedi; maliyet soruları "hesaplanamadı" ile yanıtlanmalı.`, '',
    '| Sistem | Vaka | Tüm kontrolleri geçen | Beklenen tarif ilk 3\'te | Hata | Ortalama süre | Medyan süre |', '|---|---|---|---|---|---|---|',
    ...(['yerel', 'gemini'] as const).filter((a) => sonuc.ozet[a]).map((a) => { const o = sonuc.ozet[a]!; return `| ${a === 'yerel' ? 'Yerel sistem (kod)' : 'Gemini + kod'} | ${o.vaka} | ${o.tumKontrolleriGecen} | ${o.isabet3} | ${o.hata} | ${o.ortalamaMs} ms | ${o.medyanMs} ms |`; }),
    '', '| # | Tür | Yerel | Gemini | Yerel öneriler | Not |', '|---|---|---|---|---|---|',
    ...kayit.map((x) => `| ${x.no} | ${x.tur} | ${tik(x.yerel)} | ${tik(x.gemini)} | ${(x.yerel.tarifler.slice(0, 3).join(', ') || x.yerel.cevap.slice(0, 60).replace(/\|/g, '/') || '-')} | ${(x.not ?? '').replace(/\|/g, '/')} |`),
    '', '## Kalan kontroller', ...kayit.flatMap((x) => (['yerel', 'gemini'] as const).flatMap((a) => (x[a]?.kontroller ?? []).filter((c: any) => !c.ok).map((c: any) => `- #${x.no} ${a}: ${c.ad}${x[a].hata ? ` — ${x[a].hata}` : ''}`))),
  ].join('\n');
  fs.writeFileSync(path.join(KLASOR, 'RAPOR.md'), md + '\n');
  console.log('\nÖZET', JSON.stringify(sonuc.ozet));
  console.log(`Rapor: scripts/olcum/RAPOR.md · ham veri: scripts/olcum/sonuclar/${tarih}.json`);
}
main();
