// V2 vitrin görselleri: alfa kanallı, fotogerçekçi (temsilî) WebP varlıkları.
// Kimlikler (tarif ve malzeme) yerel katalogla tests/v2.test.js içinde doğrulanır.
// Statik require: Metro/Android paketleme için dosya yolları sabit olmalıdır.
import type { ImageSourcePropType } from 'react-native';

export const V2_TARIF_FOTOGRAFLARI: Record<string, ImageSourcePropType> = {
  t61: require('../../assets/v2/yemekler/t61-spagetti-bolonez.webp'),
  t10: require('../../assets/v2/yemekler/t10-manti.webp'),
  t323: require('../../assets/v2/yemekler/t323-hamburger.webp'),
  t359: require('../../assets/v2/yemekler/t359-tavuklu-paella.webp'),
  t274: require('../../assets/v2/yemekler/t274-kung-pao-tavuk.webp'),
  t345: require('../../assets/v2/yemekler/t345-cikolatali-brownie.webp'),
};

export const V2_MALZEME_FOTOGRAFLARI: Record<string, ImageSourcePropType> = {
  M001: require('../../assets/v2/malzemeler/M001-domates.webp'),
  M002: require('../../assets/v2/malzemeler/M002-sogan.webp'),
  M003: require('../../assets/v2/malzemeler/M003-tereyagi.webp'),
  M004: require('../../assets/v2/malzemeler/M004-un.webp'),
  M008: require('../../assets/v2/malzemeler/M008-havuc.webp'),
  M011: require('../../assets/v2/malzemeler/M011-yumurta.webp'),
  M013: require('../../assets/v2/malzemeler/M013-makarna.webp'),
  M014: require('../../assets/v2/malzemeler/M014-sarimsak.webp'),
  M016: require('../../assets/v2/malzemeler/M016-kiyma.webp'),
  M017: require('../../assets/v2/malzemeler/M017-pirinc.webp'),
  M018: require('../../assets/v2/malzemeler/M018-tavuk-gogsu.webp'),
  M019: require('../../assets/v2/malzemeler/M019-biber.webp'),
  M025: require('../../assets/v2/malzemeler/M025-yogurt.webp'),
  M026: require('../../assets/v2/malzemeler/M026-kirmizi-biber.webp'),
  M032: require('../../assets/v2/malzemeler/M032-tavuk-but.webp'),
  M046: require('../../assets/v2/malzemeler/M046-kasar-peyniri.webp'),
  M050: require('../../assets/v2/malzemeler/M050-ceviz-ici.webp'),
  M053: require('../../assets/v2/malzemeler/M053-kakao.webp'),
  M056: require('../../assets/v2/malzemeler/M056-soya-sosu.webp'),
  M060: require('../../assets/v2/malzemeler/M060-marul.webp'),
  M066: require('../../assets/v2/malzemeler/M066-bezelye.webp'),
  M069: require('../../assets/v2/malzemeler/M069-feslegen.webp'),
  M074: require('../../assets/v2/malzemeler/M074-karides.webp'),
  M082: require('../../assets/v2/malzemeler/M082-taze-zencefil.webp'),
  M105: require('../../assets/v2/malzemeler/M105-bitter-cikolata.webp'),
  M110: require('../../assets/v2/malzemeler/M110-ekmek.webp'),
  M113: require('../../assets/v2/malzemeler/M113-yer-fistigi-ezmesi.webp'),
};

/** Her vitrin tarifinin süzülen malzemeleri (manifest.json sırası: öne çıkandan başlayarak). */
export const V2_VITRIN_MALZEMELERI: Record<string, string[]> = {
  t61: ['M013', 'M001', 'M016', 'M069', 'M008', 'M014'],
  t10: ['M025', 'M026', 'M003', 'M011', 'M016', 'M002'],
  t323: ['M110', 'M001', 'M060', 'M046', 'M016', 'M002'],
  t359: ['M017', 'M032', 'M074', 'M019', 'M066', 'M001'],
  t274: ['M018', 'M019', 'M026', 'M082', 'M014', 'M113', 'M056'],
  t345: ['M105', 'M050', 'M053', 'M003', 'M011', 'M004'],
};
