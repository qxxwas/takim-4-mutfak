// Mutfakta Ne Var? — Cloudflare Worker girişi.
//   GET  /api/sor      sağlık (anahtar tanımlı mı, model)
//   POST /api/sor      yapay zekâ asistanı (Gemini; yoksa istemci yerel algoritmaya düşer)
//   GET  /api/fiyat    önbellekteki Migros fiyatları (+ ?gecmis=ID)
//   cron               Migros fiyatlarını parça parça yeniler
import { ortamKur } from './ortam';
import { sinirlayici } from './sinir';
import { fiyatGet, govdeOku, json, sorPost, sorSaglik, zamanlanmisYenile } from './yollar';

export interface Env {
  GEMINI_API_KEY?: string; // wrangler secret put GEMINI_API_KEY
  GEMINI_MODEL?: string;
  ALLOWED_ORIGINS?: string; // virgülle ayrılmış, ör. "https://qxxwas.github.io"
  FIYAT_TTL_DAKIKA?: string;
  YENILEME_PARTI?: string;
  FIYAT_KV: unknown;
  SOR_SINIR?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

const bellekSiniri = sinirlayici(12, 60_000);

export function izinliOrigin(origin: string | null, env: Pick<Env, 'ALLOWED_ORIGINS'>): string | null {
  if (!origin) return null;
  const liste = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
  return liste.includes(origin.replace(/\/$/, '')) ? origin : null;
}

function corsEkle(yanit: Response, origin: string | null): Response {
  const y = new Response(yanit.body, yanit);
  if (origin) {
    y.headers.set('Access-Control-Allow-Origin', origin);
    y.headers.set('Vary', 'Origin');
  }
  y.headers.set('X-Content-Type-Options', 'nosniff');
  return y;
}

async function sinirAsildi(req: Request, env: Env): Promise<boolean> {
  const ip = req.headers.get('cf-connecting-ip') ?? 'yerel';
  if (env.SOR_SINIR) {
    try {
      return !(await env.SOR_SINIR.limit({ key: ip })).success;
    } catch (e) {
      console.error('hız sınırı bağlantısı hata verdi, bellek içi sınıra düşüldü', e instanceof Error ? e.message : e);
    }
  }
  return bellekSiniri(ip);
}

async function yonlendir(req: Request, env: Env, ctx: ExecutionContext | undefined, origin: string | null): Promise<Response> {
  const url = new URL(req.url);
  if (url.pathname === '/api/sor') {
    if (req.method === 'GET') return sorSaglik();
    if (req.method !== 'POST') return json({ hata: 'Yalnızca GET ve POST desteklenir.' }, 405);
    // Tarayıcıdan gelen ama izinli olmayan kaynaklar reddedilir (CORS'a ek sunucu tarafı koruma).
    if (req.headers.get('origin') && !origin) return json({ hata: 'Bu kaynaktan erişime izin verilmiyor.' }, 403);
    if (!(req.headers.get('content-type') ?? '').toLowerCase().includes('application/json')) return json({ hata: 'İçerik türü application/json olmalı.' }, 415);
    if (await sinirAsildi(req, env)) return json({ hata: 'Çok kısa sürede çok fazla istek gönderildi. Bir dakika bekleyip tekrar deneyin.', kod: 'SINIR' }, 429);
    const g = await govdeOku(req);
    if (!g.ok) return g.yanit;
    return sorPost(g.veri);
  }
  if (url.pathname === '/api/fiyat') {
    if (req.method !== 'GET') return json({ hata: 'Yalnızca GET desteklenir.' }, 405);
    // Kenar önbelleği: aynı adres 60 sn boyunca KV'ye gitmeden yanıtlanır (KV okuma kotasını korur).
    const anahtar = new Request(url.origin + url.pathname + url.search, { method: 'GET' });
    const onbellek = typeof caches !== 'undefined' ? (caches as unknown as { default: Cache }).default : null;
    const vurgu = onbellek ? await onbellek.match(anahtar) : null;
    if (vurgu) return vurgu;
    const y = await fiyatGet(url);
    if (onbellek && y.status === 200 && (y.headers.get('Cache-Control') ?? '').includes('max-age') && ctx) ctx.waitUntil(onbellek.put(anahtar, y.clone()));
    return y;
  }
  return json({ hata: 'Bulunamadı.' }, 404);
}

export default {
  async fetch(req: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    ortamKur(env);
    const origin = izinliOrigin(req.headers.get('origin'), env);
    if (req.method === 'OPTIONS') {
      const y = new Response(null, { status: origin ? 204 : 403 });
      if (origin) {
        y.headers.set('Access-Control-Allow-Origin', origin);
        y.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        y.headers.set('Access-Control-Allow-Headers', 'Content-Type');
        y.headers.set('Access-Control-Max-Age', '86400');
        y.headers.set('Vary', 'Origin');
      }
      return y;
    }
    try {
      return corsEkle(await yonlendir(req, env, ctx, origin), origin);
    } catch (e) {
      console.error('beklenmeyen hata', e instanceof Error ? e.message : e);
      return corsEkle(json({ hata: 'Sunucu hatası.' }, 500), origin);
    }
  },

  async scheduled(_olay: unknown, env: Env, ctx: ExecutionContext) {
    ortamKur(env);
    ctx.waitUntil(zamanlanmisYenile().catch((e) => console.error('zamanlanmış yenileme hatası', e instanceof Error ? e.message : e)));
  },
};
