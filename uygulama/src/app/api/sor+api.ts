import { GoogleGenAI } from '@google/genai';
import { SKILL } from '../../ai/skill';
import veri from '../../data/veri.json';
import { porsiyonMaliyetiHesapla, type StokItem } from '../../lib/maliyet';

const ZAMAN_ASIMI_MS = 20000;

function baglamOlustur() {
  const stok = veri.stok as StokItem[];
  const tarifOzetleri = veri.tarifler.map((t) => {
    const maliyet = porsiyonMaliyetiHesapla(t.malzemeler, t.porsiyonSayisi, stok);
    return {
      id: t.id,
      ad: t.ad,
      kategori: t.kategori,
      porsiyonSayisi: t.porsiyonSayisi,
      hazirlamaSuresi: t.hazirlamaSuresi,
      malzemeler: t.malzemeler.map((m) => `${m.ad} (${m.gram}g)`),
      alerjenler: t.alerjenler,
      kodHesabiPorsiyonMaliyetiTL:
        maliyet.porsiyonBasiMaliyet !== null
          ? Number(maliyet.porsiyonBasiMaliyet.toFixed(2))
          : null,
      eksikStokMalzemeler: maliyet.eksikStokMalzemeler,
    };
  });

  const stokOzetleri = stok.map((s) => ({
    malzeme: s.malzeme,
    miktar_kg: s.miktar_kg,
    son_kullanma: s.son_kullanma,
    kg_fiyat_TL: s.kg_fiyat,
  }));

  return { tarifler: tarifOzetleri, stok: stokOzetleri };
}

export async function POST(request: Request) {
  let body: { soru?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { hata: 'Geçersiz istek gövdesi gönderildi.' },
      { status: 400 }
    );
  }

  const soru = typeof body.soru === 'string' ? body.soru.trim() : '';

  if (!soru) {
    return Response.json(
      { hata: 'Lütfen boş olmayan bir soru yazın.' },
      { status: 400 }
    );
  }

  if (soru.length > 2000) {
    return Response.json(
      { hata: 'Sorunuz 2.000 karakter sınırını aşıyor. Lütfen kısaltıp tekrar deneyin.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return Response.json(
      {
        hata: 'Sunucuda GEMINI_API_KEY tanımlı değil. Yerel .env dosyasını veya EAS ortam değişkenini kontrol edin.',
      },
      { status: 503 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const baglam = baglamOlustur();
    const icerik = `${SKILL}\n\nUygulamanın verisi (maliyetler TypeScript kodu ile önceden hesaplanmıştır):\n${JSON.stringify(baglam)}\n\nKullanıcı sorusu: ${soru}`;

    const zamanAsimi = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('TIMEOUT')), ZAMAN_ASIMI_MS)
    );

    const yanit = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: icerik,
      }),
      zamanAsimi,
    ]);

    const metin = yanit.text?.trim();
    if (!metin) {
      return Response.json(
        { hata: 'Modelden yanıt alınamadı. Lütfen sorunuzu yeniden deneyin.' },
        { status: 502 }
      );
    }

    return Response.json({ cevap: metin });
  } catch (err: unknown) {
    const mesaj = err instanceof Error ? err.message : String(err);

    if (mesaj === 'TIMEOUT') {
      return Response.json(
        { hata: 'İstek zaman aşımına uğradı (20 sn). Lütfen tekrar deneyin.' },
        { status: 504 }
      );
    }

    if (mesaj.includes('429') || mesaj.toLowerCase().includes('quota') || mesaj.toLowerCase().includes('rate')) {
      return Response.json(
        { hata: 'Ücretsiz Gemini kullanım kotası doldu. Bir dakika bekleyip tekrar deneyin.' },
        { status: 429 }
      );
    }

    if (mesaj.toLowerCase().includes('fetch') || mesaj.toLowerCase().includes('network') || mesaj.toLowerCase().includes('enotfound')) {
      return Response.json(
        { hata: 'Gemini servisine bağlanılamadı. İnternet bağlantınızı kontrol edin.' },
        { status: 503 }
      );
    }

    return Response.json(
      { hata: 'AI şu an yanıt veremiyor; biraz sonra tekrar deneyin.' },
      { status: 503 }
    );
  }
}
