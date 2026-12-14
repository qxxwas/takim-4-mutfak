// GERÇEK Gemini API testi — kendi bilgisayarında çalıştır:  npm run gemini:test
// - Anahtarı yalnızca ortam değişkeninden ya da uygulama klasöründeki .env dosyasından okur.
// - Anahtarı ASLA ekrana yazmaz; yalnızca "tanımlı / tanımlı değil" der.
// - Ücretsiz katmanda birkaç istek harcar (en fazla ~6). Hiçbir şey kaydetmez, Netlify'a bağlanmaz.
import { envYukle } from './ortak/env';
import { anahtarOku, etkinModel, geminiSaglayici, GEMINI_ADRES, VARSAYILAN_MODEL, YEDEK_MODEL } from '../netlify/functions/_shared/gemini';
import { asistanYanitlaYedekli, AsistanHatasi } from '../src/ai/asistan';
import { KATALOG, tarifBul } from '../src/lib/tarifVeri';

const id = (ad: string) => {
  const m = KATALOG.find((x) => x.ad.toLocaleLowerCase('tr') === ad) ?? KATALOG.find((x) => x.ad.toLocaleLowerCase('tr').startsWith(ad));
  if (!m) throw new Error('Katalogda yok: ' + ad);
  return m.id;
};
const soruYap = (adlar: string[]) =>
  `Elimde şu malzemeler var: ${adlar.join(', ')}. Bu malzemelerle hangi tarifleri yapabilirim? Seçtiğim malzemeleri en çok kullanan tarifleri öner ve kısaca nedenini açıkla.`;

async function main() {
  const envVar = envYukle();
  console.log('=== Mutfakta Ne Var? — Gerçek Gemini testi ===');
  console.log(`Ayar dosyası: ${envVar ?? 'yok (ortam değişkenine bakılıyor)'}`);
  const anahtar = anahtarOku();
  if (!anahtar) {
    console.log('GEMINI_API_KEY: TANIMLI DEĞİL → https://aistudio.google.com/apikey adresinden ücretsiz anahtar al, .env dosyasına yaz.');
    process.exit(2);
  }
  console.log('GEMINI_API_KEY: tanımlı (değer gösterilmez)');
  const model = etkinModel();
  console.log(`Kullanılacak model: ${model}  (varsayılan ${VARSAYILAN_MODEL}, yedek ${YEDEK_MODEL})`);

  let hataVar = false;

  // 1) Model listesi: anahtar geçerli mi, model bu hesapta var mı?
  try {
    const r = await fetch(`${GEMINI_ADRES}?pageSize=200`, { headers: { 'x-goog-api-key': anahtar }, signal: AbortSignal.timeout(15000) });
    const j = (await r.json().catch(() => ({}))) as { models?: { name: string; supportedGenerationMethods?: string[] }[]; error?: { message?: string } };
    if (!r.ok) {
      hataVar = true;
      console.log(`\n[1] Model listesi: HATA ${r.status} — ${j.error?.message ?? ''}`);
    } else {
      const adlar = (j.models ?? []).filter((m) => m.supportedGenerationMethods?.includes('generateContent')).map((m) => m.name.replace('models/', ''));
      const flash = adlar.filter((a) => /flash/.test(a));
      console.log(`\n[1] Model listesi: OK (${adlar.length} model). Flash modeller: ${flash.join(', ') || '-'}`);
      console.log(`    ${model}: ${adlar.includes(model) ? 'LİSTEDE VAR' : 'LİSTEDE YOK'} · ${YEDEK_MODEL}: ${adlar.includes(YEDEK_MODEL) ? 'var' : 'yok'}`);
      if (!adlar.includes(model)) hataVar = true;
    }
  } catch (e) {
    hataVar = true;
    console.log(`\n[1] Model listesi: BAĞLANTI HATASI — ${(e as Error).message}`);
  }

  // 2) Doğrudan tek istek
  try {
    const t0 = Date.now();
    const m = await geminiSaglayici('Yalnızca JSON döndür.', 'Şu JSON\'u aynen döndür: {"cevap":"merhaba","ids":[]}');
    console.log(`\n[2] Basit istek: OK (${Date.now() - t0} ms) → ${m.slice(0, 120).replace(/\s+/g, ' ')}`);
  } catch (e) {
    hataVar = true;
    const k = e instanceof AsistanHatasi ? e.kod : 'BILINMIYOR';
    console.log(`\n[2] Basit istek: HATA [${k}] ${(e as Error).message}`);
  }

  // 3) Uygulamanın gerçek akışı: seçilen malzemeler → Gemini → tarif kimlikleri
  const kombinasyonlar = [['domates', 'soğan', 'yumurta'], ['tavuk', 'pirinç'], ['kıyma', 'patates', 'soğan']];
  console.log('\n[3] Tarif önerisi (uygulamanın kullandığı yol):');
  for (const adlar of kombinasyonlar) {
    const t0 = Date.now();
    const c = await asistanYanitlaYedekli({ soru: soruYap(adlar), fiyatlar: {}, secilenMalzemeler: adlar.map(id) }, geminiSaglayici);
    const ad = (c.tarifIdleri ?? []).map((x) => tarifBul(x)?.ad ?? x).join(', ');
    const etiket = c.kaynak === 'model' ? 'GEMİNİ YANITI' : c.kaynak === 'algoritma' ? 'YEREL YEDEK (Gemini çalışmadı)' : `kod (${c.kaynak})`;
    console.log(`  - ${adlar.join(' + ')} → ${etiket}, ${Date.now() - t0} ms`);
    console.log(`      tarifler: ${ad || '-'}`);
    if (c.cevap) console.log(`      yorum: ${c.cevap.slice(0, 220).replace(/\s+/g, ' ')}`);
    if (c.yzHatasi) console.log(`      Gemini hatası: ${c.yzHatasi}`);
    if (c.kaynak !== 'model') hataVar = true;
  }

  console.log(`\nSONUÇ: ${hataVar ? 'SORUN VAR — yukarıdaki hata satırlarına bak.' : 'Gemini gerçek yanıt verdi; bağlantı çalışıyor.'}`);
  process.exit(hataVar ? 1 : 0);
}
main();
