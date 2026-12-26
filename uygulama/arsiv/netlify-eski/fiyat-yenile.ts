// Saatlik zamanlanmış güncelleme (varsayılan 60 dk). Kullanıcı başına Migros isteği oluşturmaz.
import type { Config } from '@netlify/functions';
import { yenile } from './_shared/depo';

export default async () => {
  await yenile({ tumu: true, butceMs: 25_000, urunZamanAsimiMs: 8000, eszamanli: 4 });
};

export const config: Config = { schedule: '@hourly' };
