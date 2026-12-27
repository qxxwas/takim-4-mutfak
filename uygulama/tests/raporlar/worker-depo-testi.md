# Worker depo/yenileme — SİMÜLASYON testi

Bellek içi KV ve taklit ağ kullanır; gerçek Migros/KV değildir.

Sonuç: **9/9**

- ✓ eşleşmeler okunuyor (>= 78)
- ✓ Parti sınırı: tur başına en fazla azamiUrun ürün + 1 robots isteği (≤ 50 alt istek)
- ✓ Tur başına en fazla 3 KV yazması (ücretsiz plan günlük yazma kotası)
- ✓ Turlar dönüşümlü: tur sonunda tüm ürünlerin hepsi denenmiş olur
- ✓ Başarısız okumada son doğrulanmış fiyat korunur ve "eski" işaretlenir; sahte değer yazılmaz
- ✓ Hiç okunamayan üründe kayıt OLUŞMAZ (fiyat uydurulmaz)
- ✓ Fiyat geçmişi: yalnızca fiyat değişince nokta eklenir
- ✓ KV bağlantısı yoksa anlaşılır hata verir (sessizce sahte veri üretmez)
- ✓ Sır yalnızca env üzerinden okunur; kaynak dosyalarda anahtar yok
