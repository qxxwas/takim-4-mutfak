// Uygulamanın kendi sunucu işlevlerine (/api/sor, /api/fiyat) bağlanırken kullanılan ortak yardımcılar.
// Web'de adres boştur: istek aynı sitedeki /api/... adresine gider (Netlify'da veya yerelde "netlify dev" ile).
// Mobil derlemede EXPO_PUBLIC_API_URL ile Netlify site adresi verilir. Bu değişken GİZLİ DEĞİLDİR (pakete girer);
// bu yüzden buraya asla API anahtarı yazılmaz. Gemini anahtarı yalnızca sunucudaki GEMINI_API_KEY'dedir.

export const API_TABANI = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

/** Sunucunun HTTP durum koduna göre kullanıcıya gösterilecek, nedenini açıklayan Türkçe mesaj. */
export function sunucuHataMesaji(status: number, govdeHatasi?: string | null): string {
  if (status === 404 || status === 405)
    return `Yapay zekâ sunucusuna ulaşılamadı (${status}): /api/sor işlevi bu adreste çalışmıyor. Canlı sitede Netlify Functions yayınlanmamış olabilir; yerelde "expo start" (8081) yerine "netlify dev" (localhost:8888) kullanılmalı.`;
  if (govdeHatasi) return govdeHatasi;
  if (status === 400) return 'İstek geçersiz bulundu (400). Soruyu kısaltıp tekrar deneyin.';
  if (status === 429) return 'Çok fazla istek gönderildi (429). Bir dakika sonra tekrar deneyin.';
  if (status === 502 || status === 504) return `Sunucu zamanında yanıt vermedi (${status}). Lütfen tekrar deneyin.`;
  if (status >= 500) return `Sunucu hatası (${status}). Biraz sonra tekrar deneyin.`;
  return `Sunucudan geçerli yanıt alınamadı (HTTP ${status}).`;
}

/** /api/sor yanıtı beklenen biçimde mi? (Yerel geliştirme sunucusu bilinmeyen adrese HTML döndürebilir.) */
export function sorYanitiGecerli(veri: unknown): boolean {
  return !!veri && typeof veri === 'object' && ('kaynak' in veri || 'hata' in veri);
}

export const BICIMSIZ_YANIT =
  'Sunucudan beklenen biçimde yanıt gelmedi: /api/sor işlevi çalışmıyor. Yerelde "netlify dev" (localhost:8888) ile açın; canlıda Netlify Functions\'ın yayında olduğunu kontrol edin.';
