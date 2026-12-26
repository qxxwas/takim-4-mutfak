// Ortam değişkenleri/sırlar. Cloudflare Worker'da değerler istek başına `env` ile gelir (ortamKur); Node'da (test, betik)
// process.env kullanılır. Sırlar (GEMINI_API_KEY) burada yalnızca bellekte tutulur, hiçbir yere yazılmaz.
let kaynak: Record<string, unknown> = {};

export function ortamKur(env: object | undefined) {
  kaynak = (env as Record<string, unknown>) ?? {};
}

export function ortamOku(ad: string): string | undefined {
  const v = kaynak[ad];
  if (typeof v === 'string') return v;
  return typeof process !== 'undefined' ? process.env?.[ad] : undefined;
}

/** Cloudflare bağlantıları (KV vb.) nesne olarak okunur. */
export function ortamNesne(ad: string): unknown {
  return kaynak[ad];
}
