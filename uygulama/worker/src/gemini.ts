// Gemini sağlayıcısı (sunucu tarafı). API anahtarı YALNIZCA sunucu ortam değişkeninden (GEMINI_API_KEY) okunur;
// tarayıcıya giden koda, yanıtlara ve günlüklere hiçbir zaman yazılmaz.
//
// Model seçimi (Google'ın resmi model sayfası, 2026-10-28 güncellemesi): kararlı (Stable) Flash-Lite modelleri
// gemini-3.5-flash-lite ve gemini-3.1-flash-lite'tır. gemini-2.5-* modelleri yalnızca daha önce kullanmış projelere
// açıktır; yeni projelerde 404 döndürebilir. Bu yüzden varsayılan gemini-3.5-flash-lite'tır, o bulunamazsa (404)
// bir kez gemini-3.1-flash-lite denenir. GEMINI_MODEL ortam değişkeniyle değiştirilebilir.
// Ücretli katmana geçilmez: kod faturalandırma gerektiren hiçbir ayar ya da model kullanmaz.
import { AsistanHatasi, type ModelSaglayici } from '../../src/ai/asistan';
import { ortamOku } from './ortam';

export const VARSAYILAN_MODEL = 'gemini-3.5-flash-lite';
export const YEDEK_MODEL = 'gemini-3.1-flash-lite';
export const GEMINI_ADRES = 'https://generativelanguage.googleapis.com/v1beta/models';

// Gemini çağrısı kendi zaman bütçesiyle kesilir (varsayılan 8,5 sn): tarayıcı en fazla 20 sn bekler ve
// yavaş yanıt, anlaşılır bir hata mesajıyla yerel algoritmaya düşer.
const toplamButceMs = () => Number(ortamOku('GEMINI_ZAMAN_BUTCESI_MS') ?? 8500);
/** İlk model bu süre içinde yanıt vermezse yedek modelle paralel istek başlatılır (0: kapalı). */
const yedekGecikmeMs = () => Number(ortamOku('GEMINI_YEDEK_GECIKME_MS') ?? 3500);

/** Gemini 2.5 Flash/Flash-Lite "düşünme" belirteçlerini çıktı sınırından harcayıp boş metin döndürebilir; kapatılır. */
const dusunmeKapatilabilir = (model: string) => /gemini-2\.5-flash/i.test(model);

interface GeminiYanit {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { code?: number; message?: string; status?: string; details?: { reason?: string; violations?: { quotaId?: string }[] }[] };
}

// ── Yanıt önbelleği: aynı soru + aynı kartlar 10 dakika içinde tekrar gelirse Gemini'ye yeniden gidilmez ──
const ONBELLEK_MS = 10 * 60 * 1000;
const onbellek = new Map<string, { metin: string; zaman: number }>();
function ozet(s: string): string {
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = (h1 * 33) ^ c;
    h2 = (h2 * 33) ^ c;
  }
  return `${s.length}:${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}`;
}
export function onbellekTemizle() {
  onbellek.clear();
  kesici = null;
}

// ── Devre kesici: kalıcı nitelikli hatalarda (geçersiz anahtar, yetki, model yok, kota) Google'a boşuna gidilmez ──
// Her istek yeniden 401/429 alıp hem gecikme hem kota harcamasın diye, bu hatalardan sonra kısa süre Gemini atlanır
// ve istek doğrudan yerel algoritmaya düşer. Başarılı bir çağrı kesiciyi sıfırlar. Bellek içidir (işlev örneği başına).
const KESICI_SURELERI_MS: Record<string, number> = { ANAHTAR: 5 * 60_000, YETKI: 5 * 60_000, MODEL: 5 * 60_000, KOTA: 60_000, KOTA_GUNLUK: 10 * 60_000 };
let kesici: { kod: string; bitis: number; mesaj: string; status: number } | null = null;
export function kesiciDurumu(simdi = Date.now()): { kod: string; kalanSn: number } | null {
  return kesici && kesici.bitis > simdi ? { kod: kesici.kod, kalanSn: Math.ceil((kesici.bitis - simdi) / 1000) } : null;
}
export function kesiciSifirla() {
  kesici = null;
}
function kesiciKur(h: AsistanHatasi, gunluk: boolean) {
  const sure = KESICI_SURELERI_MS[h.kod === 'KOTA' && gunluk ? 'KOTA_GUNLUK' : h.kod];
  if (sure) kesici = { kod: h.kod, bitis: Date.now() + sure, mesaj: h.message, status: h.status };
}

/** Ortam değişkenindeki anahtarı temizler (tırnak/boşluk). Değer hiçbir yere yazılmaz. */
export function anahtarOku(): string | null {
  const a = ortamOku('GEMINI_API_KEY')?.trim().replace(/^["']|["']$/g, '');
  // .env.example'daki yer tutucu metin gerçek anahtar sayılmaz
  return a && !/^buraya_/i.test(a) ? a : null;
}

export function etkinModel(): string {
  return (ortamOku('GEMINI_MODEL') || VARSAYILAN_MODEL).trim();
}

/**
 * Google hata yanıtını kullanıcıya gösterilecek mesaja çevirir. Her durum kodu ayrı ele alınır.
 * Not: Google geçersiz anahtar için 401 yerine 400 + "API_KEY_INVALID" döndürebilir.
 */
export function geminiHatasi(status: number, veri: GeminiYanit, model: string): AsistanHatasi {
  const neden = veri.error?.details?.find((d) => d.reason)?.reason ?? veri.error?.status ?? '';
  const mesaj = veri.error?.message ?? '';
  if (neden === 'API_KEY_INVALID' || /api key not valid|invalid api key/i.test(mesaj) || status === 401)
    return new AsistanHatasi('ANAHTAR', 'Yapay zekâ anahtarı geçersiz (401). Sunucudaki GEMINI_API_KEY değerini Google AI Studio\'daki anahtarla karşılaştırın.', 503);
  if (status === 400)
    return new AsistanHatasi('ISTEK', `Yapay zekâ isteği geçersiz buldu (400${neden ? `: ${neden}` : ''}). Model adı (${model}) ya da istek ayarları uyumsuz olabilir.`, 502);
  if (status === 403)
    return new AsistanHatasi(
      'YETKI',
      'Yapay zekâ anahtarının bu servise erişim izni yok (403). Anahtar kısıtlanmış, Generative Language API kapalı ya da bölge desteklenmiyor olabilir.',
      503
    );
  if (status === 404) return new AsistanHatasi('MODEL', `Yapay zekâ modeli bulunamadı (404: ${model}). GEMINI_MODEL ayarını güncel bir modelle değiştirin.`, 503);
  if (status === 429) {
    const gunluk = /per ?day|PerDay|daily/i.test(JSON.stringify(veri.error?.details ?? '') + mesaj);
    return new AsistanHatasi(
      'KOTA',
      gunluk
        ? 'Yapay zekânın günlük ücretsiz kullanım sınırı doldu (429). Sınır Google tarafından her gün yenilenir; o zamana kadar öneriler yerel sistemle sıralanır.'
        : 'Yapay zekâya kısa sürede çok fazla istek gönderildi (429). Bir dakika sonra tekrar deneyin.',
      429
    );
  }
  if (status >= 500)
    return new AsistanHatasi('SUNUCU', `Google yapay zekâ servisi geçici olarak yanıt veremiyor (${status}). Biraz sonra tekrar deneyin.`, 503);
  return new AsistanHatasi('SAGLAYICI', `Yapay zekâ servisi isteği kabul etmedi (${status}).`, 503);
}

export const geminiSaglayici: ModelSaglayici = async (sistem, kullanici) => {
  const anahtar = anahtarOku();
  if (!anahtar)
    throw new AsistanHatasi(
      'ANAHTAR',
      'Yapay zekâ henüz yapılandırılmadı: sunucuda GEMINI_API_KEY tanımlı değil (yerelde .env dosyası, canlıda Cloudflare Worker sırrı: wrangler secret put GEMINI_API_KEY).',
      503
    );
  const anaModel = etkinModel();
  if (kesici && kesici.bitis > Date.now()) throw new AsistanHatasi(kesici.kod as AsistanHatasi['kod'], kesici.mesaj, kesici.status);
  const anahtarOnb = ozet(`${anaModel}\n${sistem}\n${kullanici}`);
  const onb = onbellek.get(anahtarOnb);
  if (onb && Date.now() - onb.zaman < ONBELLEK_MS) return onb.metin;

  const baslangic = Date.now();
  const kalan = () => toplamButceMs() - (Date.now() - baslangic);

  const dene = (model: string, kontrol: AbortController): Promise<Response> => {
    const zamanlayici = setTimeout(() => kontrol.abort(new DOMException('zaman aşımı', 'TimeoutError')), Math.max(1500, kalan()));
    return fetch(`${GEMINI_ADRES}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      // Anahtar URL'de değil başlıkta gönderilir (sunucu günlüklerinde adresle birlikte görünmez).
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': anahtar },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistem }] },
        contents: [{ role: 'user', parts: [{ text: kullanici }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024,
          responseMimeType: 'application/json',
          ...(dusunmeKapatilabilir(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
      }),
      signal: kontrol.signal,
    }).finally(() => clearTimeout(zamanlayici));
  };

  /**
   * Gecikme önlemi: 25 vakalık gerçek ölçümde isteklerin çoğu ~1 sn sürerken bazıları 8,5 sn sınırını aştı.
   * İlk model YEDEK_GECIKME_MS içinde yanıt vermezse yedek modelle ikinci bir istek başlatılır; önce başarılı yanıt
   * veren kullanılır, diğeri iptal edilir. Yalnızca yavaş isteklerde ek istek harcanır.
   */
  const yarisli = async (anaModelAdi: string): Promise<{ r: Response; model: string }> => {
    const k1 = new AbortController();
    const p1 = dene(anaModelAdi, k1).then((r) => ({ r, model: anaModelAdi }));
    if (anaModelAdi === YEDEK_MODEL || yedekGecikmeMs() <= 0 || kalan() < yedekGecikmeMs() + 2500) return p1;
    let zaman: ReturnType<typeof setTimeout> | undefined;
    const ilk = await Promise.race([
      p1.then((x) => ({ tur: 'yanit' as const, x }), (e) => ({ tur: 'hata' as const, e })),
      new Promise<{ tur: 'gecikme' }>((res) => (zaman = setTimeout(() => res({ tur: 'gecikme' }), yedekGecikmeMs()))),
    ]);
    if (zaman !== undefined) clearTimeout(zaman);
    if (ilk.tur === 'yanit') return ilk.x;
    if (ilk.tur === 'hata') throw ilk.e;
    console.error('gemini yavaş, yedek modelle paralel istek', anaModelAdi, '->', YEDEK_MODEL);
    const k2 = new AbortController();
    const p2 = dene(YEDEK_MODEL, k2).then((r) => ({ r, model: YEDEK_MODEL }));
    const basarili = (p: Promise<{ r: Response; model: string }>) => p.then((x) => (x.r.ok ? x : Promise.reject(x)));
    try {
      const kazanan = await Promise.any([basarili(p1), basarili(p2)]);
      (kazanan.model === YEDEK_MODEL ? k1 : k2).abort();
      return kazanan;
    } catch {
      // İkisi de başarısız: ana modelin sonucu (ya da hatası) esas alınır.
      k2.abort();
      return p1;
    }
  };

  let model = anaModel;
  let r: Response;
  try {
    ({ r, model } = await yarisli(model));
    // Model bu projede yoksa (404) bir kez diğer kararlı Flash-Lite modeli denenir.
    if (r.status === 404 && model !== YEDEK_MODEL && kalan() > 2500) {
      console.error('gemini model bulunamadı, yedek deneniyor', model, '->', YEDEK_MODEL);
      model = YEDEK_MODEL;
      r = await dene(model, new AbortController());
    }
    // Google geçici hatası (500/503): süre yetiyorsa bir kez daha denenir.
    if (r.status >= 500 && kalan() > 3000) {
      await new Promise((res) => setTimeout(res, 500));
      r = await dene(model, new AbortController());
    }
  } catch (e) {
    const ad = e instanceof Error ? e.name : '';
    console.error('gemini bağlantı hatası', ad, e instanceof Error ? e.message : '');
    if (ad === 'TimeoutError' || ad === 'AbortError')
      throw new AsistanHatasi('ZAMAN_ASIMI', 'Yapay zekâ zamanında yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.', 504);
    throw new AsistanHatasi('BAGLANTI', 'Yapay zekâ servisine bağlanılamadı. İnternet bağlantısını kontrol edip tekrar deneyin.', 503);
  }

  let veri: GeminiYanit = {};
  try {
    veri = (await r.json()) as GeminiYanit;
  } catch {
    /* gövde JSON değil: aşağıda durum koduna göre işlenir */
  }

  if (!r.ok) {
    // Anahtar sızmaz: Google hata gövdesi anahtarı içermez; yalnızca durum, neden ve model günlüğe yazılır.
    const neden = veri.error?.details?.find((d) => d.reason)?.reason ?? veri.error?.status ?? '';
    console.error('gemini hata', r.status, neden, model, (veri.error?.message ?? '').slice(0, 200));
    const h = geminiHatasi(r.status, veri, model);
    kesiciKur(h, /günlük/.test(h.message));
    throw h;
  }

  const aday = veri.candidates?.[0];
  const metin =
    aday?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text ?? '')
      .join('')
      .trim() ?? '';
  if (!metin) {
    console.error('gemini boş yanıt', JSON.stringify({ model, bitis: aday?.finishReason, engel: veri.promptFeedback?.blockReason }));
    const engelli = veri.promptFeedback?.blockReason || aday?.finishReason === 'SAFETY';
    throw new AsistanHatasi(
      'SAGLAYICI',
      engelli ? 'Yapay zekâ bu soruya güvenlik filtresi nedeniyle yanıt vermedi. Soruyu farklı yazmayı deneyin.' : 'Yapay zekâ boş yanıt döndürdü. Lütfen tekrar deneyin.',
      502
    );
  }
  kesici = null;
  if (onbellek.size > 200) onbellek.clear();
  onbellek.set(anahtarOnb, { metin, zaman: Date.now() });
  return metin;
};
