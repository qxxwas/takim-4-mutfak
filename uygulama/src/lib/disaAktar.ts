// Dışa aktarma: web'de dosya indirme / yazdırma (PDF olarak kaydet); mobilde paylaşma.
import { Platform, Share } from 'react-native';

export async function dosyaKaydet(ad: string, icerik: string, mime = 'text/csv;charset=utf-8'): Promise<'indirildi' | 'paylasildi' | 'iptal'> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([icerik], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = ad;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return 'indirildi';
  }
  try {
    const r = await Share.share({ title: ad, message: icerik });
    return r.action === Share.dismissedAction ? 'iptal' : 'paylasildi';
  } catch {
    return 'iptal';
  }
}

/** Web'de yazdırma penceresi açar (kullanıcı "PDF olarak kaydet" seçebilir). Mobilde false döner. */
export function yazdir(html: string): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
  return true;
}
