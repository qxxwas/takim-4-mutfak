// Mutfak Zaman Makinesi: stoktaki ürünlerin, girilen son kullanma tarihlerine göre bugün / yarın / 3 gün / 1 hafta sonraki durumu.
import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MAX_GENISLIK, type Renkler } from '../lib/tema';
import { useUygulama } from '../lib/uygulama';
import { Bolum, BosDurum, Cip, Dugme, HataBandi, SayfaBasligi, useStil } from '../lib/ui';
import { oncelikliTuketim, zamanKesitleri, type ZamanSatiri } from '../lib/zamanMakinesi';

const stiller = (R: Renkler) => ({
  kok: { flex: 1, backgroundColor: R.arkaplan },
  icerik: { padding: 16, gap: 16, maxWidth: MAX_GENISLIK, alignSelf: 'center' as const, width: '100%' as const, paddingBottom: 64 },
  yatay: { flexDirection: 'row' as const, gap: 8, flexWrap: 'wrap' as const },
  satir: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: R.tan },
  ad: { fontSize: 15, fontWeight: '700' as const, color: R.metin, flexShrink: 1 },
  alt: { fontSize: 12, color: R.soluk },
  not: { fontSize: 12, lineHeight: 18, color: R.soluk },
});

const kgYaz = (kg: number) => (kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} kg`);

function Grup({ baslik, renk, bg, satirlar, ileri }: { baslik: string; renk: string; bg: string; satirlar: ZamanSatiri[]; ileri: number }) {
  const s = useStil(stiller);
  if (!satirlar.length) return null;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 14, padding: 12, gap: 2 }}>
      <Text style={{ fontSize: 13, fontWeight: '800', color: renk }}>{baslik} ({satirlar.length})</Text>
      {satirlar.map((r) => {
        const k = (r.kalanGun ?? 0) - ileri;
        return (
          <View key={r.malzemeId} style={s.satir}>
            <Text style={s.ad}>{r.malzeme}</Text>
            <Text style={s.alt}>{kgYaz(r.miktar_kg)}{r.son_kullanma ? ` · SKT ${r.son_kullanma}` : ''}{r.son_kullanma && k >= 0 ? ` · ${k === 0 ? 'son gün' : `${k} gün kaldı`}` : ''}</Text>
          </View>
        );
      })}
    </View>
  );
}

export default function ZamanMakinesiEkrani() {
  const s = useStil(stiller);
  const { R, stok, hazir } = useUygulama();
  const [secim, setSecim] = useState(0);
  const kesitler = useMemo(() => zamanKesitleri(stok), [stok]);
  const oncelik = useMemo(() => oncelikliTuketim(stok), [stok]);
  const k = kesitler[secim];
  const hicBirsey = stok.every((x) => x.miktar_kg <= 0);

  return (
    <ScrollView style={s.kok} contentContainerStyle={s.icerik}>
      <SayfaBasligi tema="plan" ust="ZAMAN MAKİNESİ" baslik="Mutfağın yarın nasıl olacak?" aciklama="Stokta girdiğin son kullanma tarihlerine göre ürünlerin ileri tarihlerdeki durumunu görürsün. Tarihi girilmemiş ürünler için tahmin yapılmaz." />
      {!hazir ? null : hicBirsey ? (
        <BosDurum baslik="Stokta ürün yok" aciklama="Zaman makinesi stoktaki ürünlerle çalışır. Önce Stok ekranından ürün ekle." eylem={<Dugme metin="Stoğa git" onPress={() => router.navigate('/stok' as never)} />} />
      ) : (
        <>
          <View style={s.yatay}>
            {kesitler.map((x, i) => <Cip key={x.gun} etiket={x.etiket} aktif={i === secim} onPress={() => setSecim(i)} />)}
          </View>
          <Bolum baslik={k.etiket}>
            <Grup baslik="Son kullanma tarihi geçmiş" renk={R.hataMetin} bg={R.hataBg} satirlar={k.gecmis} ileri={k.gun} />
            <Grup baslik="Bugün son gün" renk={R.uyariMetin} bg={R.uyariBg} satirlar={k.sonGun} ileri={k.gun} />
            <Grup baslik="Yakında bitecek (3 gün içinde)" renk={R.uyariMetin} bg={R.safranBg} satirlar={k.yakin} ileri={k.gun} />
            <Grup baslik="Sorun görünmüyor" renk={R.basari} bg={R.basariBg} satirlar={k.iyi} ileri={k.gun} />
            {k.tarihsiz.length ? <Text style={s.not}>{k.tarihsiz.length} üründe son kullanma tarihi yok: {k.tarihsiz.map((r) => r.malzeme).join(', ')}. Bu ürünler için durum gösterilemez.</Text> : null}
            {k.gecmis.length ? <HataBandi metin="Tarihi geçmiş ürünleri tüketmeyin; öneri ve tarif eşleşmelerinde zaten kullanılamaz sayılırlar." tur="hata" /> : null}
          </Bolum>
          <Bolum baslik="Önce tüketilecekler (7 gün içinde)">
            {oncelik.length ? (
              <>
                {oncelik.map((r) => (
                  <View key={r.malzemeId} style={s.satir}>
                    <Text style={s.ad}>{r.malzeme}</Text>
                    <Text style={s.alt}>{kgYaz(r.miktar_kg)} · {r.kalanGun === 0 ? 'bugün son gün' : `${r.kalanGun} gün kaldı`}</Text>
                  </View>
                ))}
                <Dugme metin="Bunlarla yapılabilecek yemekleri gör" ikon="restaurant-outline" onPress={() => router.navigate('/elindekiler' as never)} />
              </>
            ) : (
              <Text style={s.not}>Önümüzdeki 7 günde tarihi dolacak ürün yok.</Text>
            )}
          </Bolum>
          <Text style={s.not}>Bu ekran yalnızca senin girdiğin son kullanma tarihini ileri sarar; raf ömrü tahmini ya da gıda güvenliği garantisi değildir. Ürün etiketine ve saklama koşullarına uy, şüpheli ürünü tüketme.</Text>
        </>
      )}
    </ScrollView>
  );
}
