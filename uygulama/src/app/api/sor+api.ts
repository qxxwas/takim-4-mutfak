// DİKKAT: Bu dosya Expo Router "API route"udur ve YALNIZCA app.json'da web.output = "server" iken çalışır.
// Bu projede web.output = "static" olduğundan (GitHub Pages'e statik yayın) bu rota ne "expo start"ta ne canlıda devreye girer.
// /api/sor'un gerçek uygulaması worker/src (Cloudflare Worker) içindedir; yerelde "npm run worker:dev" (localhost:8787) çalıştırır.
// Bu dosya, Ollama ile çevrimdışı deneme yapmak isteyenler için (output: "server" ile) örnek olarak bırakılmıştır.
// Sağlayıcı: GEMINI_API_KEY tanımlıysa Gemini, SAGLAYICI=ollama ise yerel Ollama.
import { asistanYanitlaYedekli, secilenDogrula, AsistanHatasi, filtreDogrula, hataMesaji, manuelDogrula, satisDogrula, stokDogrula, type ModelSaglayici } from '../../ai/asistan';
import { KATALOG_DONUSUM } from '../../lib/tarifVeri';
import { manuelBirlestir } from '../../lib/fiyatMotoru';

const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434/api/chat';
const MODEL = process.env.OLLAMA_MODEL ?? 'qwen2.5:14b';
const ZAMAN_ASIMI_MS = 90_000;

const ollama: ModelSaglayici = async (sistem, kullanici) => {
  let r: Response;
  try {
    r = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        format: 'json',
        messages: [
          { role: 'system', content: sistem },
          { role: 'user', content: kullanici },
        ],
      }),
      signal: AbortSignal.timeout(ZAMAN_ASIMI_MS),
    });
  } catch (e) {
    const ad = e instanceof Error ? e.name : '';
    if (ad === 'TimeoutError' || ad === 'AbortError')
      throw new AsistanHatasi('ZAMAN_ASIMI', 'İstek zaman aşımına uğradı (90 sn). Model yanıt vermedi; tekrar deneyin.', 504);
    throw new AsistanHatasi('BAGLANTI', 'Ollama\'ya bağlanılamadı. Terminalde "ollama serve" komutunun çalıştığını kontrol edin.', 503);
  }
  if (r.status === 404)
    throw new AsistanHatasi('SAGLAYICI', `Ollama modeli bulunamadı. "ollama pull ${MODEL}" komutuyla modeli indirin.`, 503);
  if (!r.ok) throw new AsistanHatasi('SAGLAYICI', `Ollama hatası (${r.status}).`, 502);
  const veri = await r.json();
  return (veri?.message?.content ?? '').trim();
};

async function saglayici(): Promise<ModelSaglayici> {
  if (process.env.SAGLAYICI !== 'ollama' && process.env.GEMINI_API_KEY) {
    const { geminiSaglayici } = await import('../../../worker/src/gemini');
    return geminiSaglayici;
  }
  return ollama;
}

// Yerelde fiyat önbelleği yoktur; FIYAT_API_URL (ör. canlı site /api/fiyat) verilirse oradan okunur.
async function fiyatlariOku() {
  const url = process.env.FIYAT_API_URL;
  if (!url) return {};
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return r.ok ? ((await r.json()).fiyatlar ?? {}) : {};
  } catch {
    return {};
  }
}

export async function POST(request: Request) {
  let body: { soru?: unknown; stok?: unknown; manuel?: unknown; satis?: unknown; filtre?: unknown; secilen?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ hata: 'Geçersiz istek gövdesi gönderildi.' }, { status: 400 });
  }
  const soru = typeof body.soru === 'string' ? body.soru.trim() : '';
  if (!soru) return Response.json({ hata: 'Lütfen boş olmayan bir soru yazın.' }, { status: 400 });
  if (soru.length > 2000)
    return Response.json({ hata: 'Sorunuz 2.000 karakter sınırını aşıyor. Lütfen kısaltıp tekrar deneyin.' }, { status: 400 });
  const stok = body.stok === undefined ? undefined : stokDogrula(body.stok);
  if (stok === null) return Response.json({ hata: 'Stok verisi geçersiz biçimde gönderildi.' }, { status: 400 });

  try {
    const sonuc = await asistanYanitlaYedekli({ soru, fiyatlar: manuelBirlestir(await fiyatlariOku(), manuelDogrula(body.manuel), KATALOG_DONUSUM), stok, satisFiyatlari: satisDogrula(body.satis), filtre: filtreDogrula(body.filtre), secilenMalzemeler: secilenDogrula(body.secilen) }, await saglayici());
    return Response.json({ cevap: sonuc.cevap, tarifIdleri: sonuc.tarifIdleri ?? [], kaynak: sonuc.kaynak, gerekceler: sonuc.gerekceler ?? {}, yzHatasi: sonuc.yzHatasi ?? null, uygunYok: sonuc.uygunYok ?? false, kapsamDisi: sonuc.kapsamDisi ?? false });
  } catch (e) {
    const { mesaj, status } = hataMesaji(e);
    return Response.json({ hata: mesaj }, { status });
  }
}
