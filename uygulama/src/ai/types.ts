// Ortak tip tanımları

export interface TarifMalzeme {
  malzemeId: string;
  ad: string;
  miktar: number;
  birim: string;
}

export interface Tarif {
  id: string;
  ad: string;
  kategori: string;
  porsiyonSayisi: number;
  hazirlamaSuresi: number;
  malzemeler: TarifMalzeme[];
  alerjenler: string[];
  aciklama: string;
  kaynak: string;
  metin: string;
  etiketler: string[];
}

export interface StokMalzeme {
  id: string;
  ad: string;
  miktar: number;
  birim: string;
  kategori: string;
  fiyatPerKg: number;
  alerjenler: string[];
  not?: string;
}

export interface SorIstegi {
  soru: string;
  stokOzeti?: string; // Kullanıcı eklediyse gönderilir
}

export interface SorYaniti {
  yanit: string;
  hata?: string;
}
