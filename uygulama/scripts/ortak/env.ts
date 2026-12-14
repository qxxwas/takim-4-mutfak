// .env dosyasını okur (yalnızca yerel betikler için). Değerler ekrana YAZILMAZ.
// Öncelik: zaten tanımlı ortam değişkeni > GEMINI_ENV_DOSYASI ile verilen dosya > uygulama klasöründeki .env
import fs from 'fs';
import path from 'path';

export function envYukle(): string | null {
  const adaylar = [process.env.GEMINI_ENV_DOSYASI, path.join(__dirname, '..', '..', '.env')].filter(Boolean) as string[];
  for (const p of adaylar) {
    if (!fs.existsSync(p)) continue;
    for (const satir of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = satir.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !satir.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
    }
    return p === process.env.GEMINI_ENV_DOSYASI ? 'GEMINI_ENV_DOSYASI ile verilen dosya' : 'uygulama klasöründeki .env';
  }
  return null;
}
