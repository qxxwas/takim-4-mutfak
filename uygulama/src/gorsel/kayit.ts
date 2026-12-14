// Görsel kaydı: gerçek yemek fotoğrafları eklendiğinde illüstrasyonların yerine geçer.
//
// Fotoğraf eklemek için:
//   1) Dosyayı assets/yemekler/ klasörüne koyun (ör. t01.jpg; 1200 px genişlik, ~150 KB JPEG/WebP önerilir).
//   2) Aşağıdaki listeye ekleyin:   t01: require('../../assets/yemekler/t01.jpg'),
//   3) Hero için HERO_FOTOGRAFI = require('../../assets/yemekler/hero.jpg');
// Kayıt boşsa ilgili yerde özgün SVG illüstrasyon gösterilir; hiçbir ekran kırılmaz.
import type { ImageSourcePropType } from 'react-native';

export const TARIF_FOTOGRAFLARI: Partial<Record<string, ImageSourcePropType>> = {};

export const HERO_FOTOGRAFI: ImageSourcePropType | null = null;
