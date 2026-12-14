// OTOMATİK ÜRETİLDİ (scripts/tarif-arsivi/uret.py) — elle düzenlemeyin.
// Yerel uygulamada tarif detay parçaları pakete gömülüdür; web'de detayKaynak.web.ts ağdan yükler.
import type { TarifDetay } from './tarifVeri';
import p000 from '../../public/tarif-detay/000.json';
import p001 from '../../public/tarif-detay/001.json';
import p002 from '../../public/tarif-detay/002.json';
import p003 from '../../public/tarif-detay/003.json';
import p004 from '../../public/tarif-detay/004.json';
import p005 from '../../public/tarif-detay/005.json';
import p006 from '../../public/tarif-detay/006.json';
import p007 from '../../public/tarif-detay/007.json';
import p008 from '../../public/tarif-detay/008.json';
import p009 from '../../public/tarif-detay/009.json';
import p010 from '../../public/tarif-detay/010.json';
import p011 from '../../public/tarif-detay/011.json';
import p012 from '../../public/tarif-detay/012.json';
import p013 from '../../public/tarif-detay/013.json';
import p014 from '../../public/tarif-detay/014.json';
import p015 from '../../public/tarif-detay/015.json';
import p016 from '../../public/tarif-detay/016.json';
import p017 from '../../public/tarif-detay/017.json';
import p018 from '../../public/tarif-detay/018.json';
import p019 from '../../public/tarif-detay/019.json';
const PARCALAR: Record<number, Record<string, TarifDetay>> = {
  0: p000 as Record<string, TarifDetay>,
  1: p001 as Record<string, TarifDetay>,
  2: p002 as Record<string, TarifDetay>,
  3: p003 as Record<string, TarifDetay>,
  4: p004 as Record<string, TarifDetay>,
  5: p005 as Record<string, TarifDetay>,
  6: p006 as Record<string, TarifDetay>,
  7: p007 as Record<string, TarifDetay>,
  8: p008 as Record<string, TarifDetay>,
  9: p009 as Record<string, TarifDetay>,
  10: p010 as Record<string, TarifDetay>,
  11: p011 as Record<string, TarifDetay>,
  12: p012 as Record<string, TarifDetay>,
  13: p013 as Record<string, TarifDetay>,
  14: p014 as Record<string, TarifDetay>,
  15: p015 as Record<string, TarifDetay>,
  16: p016 as Record<string, TarifDetay>,
  17: p017 as Record<string, TarifDetay>,
  18: p018 as Record<string, TarifDetay>,
  19: p019 as Record<string, TarifDetay>,
};
export async function detayParcasiYukle(parca: number): Promise<Record<string, TarifDetay>> {
  const d = PARCALAR[parca];
  if (!d) throw new Error('Tarif detay parçası bulunamadı: ' + parca);
  return d;
}
