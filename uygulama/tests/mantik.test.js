const assert=require('assert');
const b=require('../.test-out/src/lib/birim.js');
const m=require('../.test-out/src/lib/fiyatMotoru.js');
const g=require('../.test-out/netlify/functions/_shared/migros.js');
const t=(a,e)=>assert.deepStrictEqual(a,e);
t(b.miktarAyristir('Söke Un 1 Kg'),{deger:1000,tur:'kütle'});
t(b.miktarAyristir('Bağdat Galeta Unu 250 G'),{deger:250,tur:'kütle'});
t(b.miktarAyristir("Dr Oetker Pirinç Unu 5'li 175 G"),{deger:875,tur:'kütle'});
t(b.miktarAyristir('Söke Organik Un 2 x 1 Kg'),{deger:2000,tur:'kütle'});
t(b.miktarAyristir('Karabiber (Kg)'),{deger:1000,tur:'kütle'});
t(b.miktarAyristir("Dogalim M Orta Boy Yumurta 15'li (53 - 62 G)"),{deger:15,tur:'adet'});
t(b.miktarAyristir('Levrek 400/600 Kg'),{deger:1000,tur:'kütle'});
t(b.miktarAyristir('Zeytinyağı 500 Ml'),{deger:500,tur:'hacim'});
t(b.miktarAyristir('Süt 1,5 L'),{deger:1500,tur:'hacim'});
t(b.miktarAyristir("Yumurta 30'lu"),{deger:30,tur:'adet'});
t(b.miktarAyristir('Taze Domates'),null);
t(b.birimFiyatHesapla(68.5,{deger:2000,tur:'kütle'}),34.25);
// Parser: JSON-LD + Money ile
const html=`<html><head><script type="application/ld+json">{"name":"Mutlu Un 2 Kg - Migros","mainEntity":{"offers":{"itemOffered":[{"name":"Mutlu Un 2 Kg","offers":{"price":"89.95","priceCurrency":"TRY"}}]}}}</script></head><body><h1>Mutlu Un 2 Kg</h1><div>89,95 TL</div><div>Money ile 62,97 TL</div><div>Net Miktar (g/ml) 2000</div></body></html>`;
const u=g.sayfayiAyristir(html,'https://www.migros.com.tr/mutlu-un-2-kg-p-1');
console.log(u);
assert.strictEqual(u.paketFiyat,89.95);assert.strictEqual(u.uyelikFiyati,62.97);assert.strictEqual(u.birimFiyat,44.975);
assert.strictEqual(g.migrosUrlGecerliMi('https://www.migros.com.tr/arama?q=un'),false);
assert.strictEqual(g.migrosUrlGecerliMi('https://www.migros.com.tr/migros-un-1-kg-p-4c728e'),true);
assert.strictEqual(g.migrosUrlGecerliMi('https://evil.com/x-p-1'),false);
assert.strictEqual(g.sayfayiAyristir('<html>yok</html>','x'),null);
// Maliyet: spec örneği (yalnızca hesap mantığı testi, gerçek fiyat DEĞİL)
const kayit={malzemeId:'M004',url:'u',urunAdi:'Test Un 1 Kg',paketFiyat:60,kampanyaFiyat:null,uyelikFiyati:null,paketDeger:1000,paketTur:'kütle',guncellendi:'2026-01-01T00:00:00Z',durum:'guncel'};
const tarif={id:'x',ad:'x',porsiyonSayisi:2,malzemeler:[{malzemeId:'M004',ad:'un',gram:250},{malzemeId:'M999',ad:'tuz',gram:10}]};
let r=m.tarifMaliyetiHesapla(tarif,2,{M004:[kayit]},[{malzemeId:'M004',malzeme:'un',miktar_kg:0.1}]);
console.log(JSON.stringify(r.kalemler[0]));
assert.strictEqual(r.kalemler[0].kullanilanMaliyet,15);       // 250 g * 60 TL/kg
assert.strictEqual(r.kalemler[0].satinAlmaMaliyeti,60);        // 150 g eksik -> 1 paket 60 TL
assert.strictEqual(r.toplamMaliyet,null);                      // tuz fiyatı yok -> 0 sayılmaz
assert.deepStrictEqual(r.eksikFiyatMalzemeler,['tuz']);
assert.strictEqual(r.kalemler[0].stoktanGram,100);
// porsiyon ölçekleme: 2 -> 20 porsiyon = 10x
r=m.tarifMaliyetiHesapla({...tarif,malzemeler:[tarif.malzemeler[0]]},20,{M004:[kayit]},[]);
assert.strictEqual(r.toplamMaliyet,150); assert.strictEqual(r.porsiyonBasi,7.5);
assert.strictEqual(r.kalemler[0].paketSayisi,3);  // 2500 g -> 3 x 1 kg
// paket kombinasyonu: 1kg=60, 5kg=200 -> 5.2 kg için en ucuz
const k5={...kayit,paketDeger:5000,paketFiyat:200,url:'u5'};
const c=m.enUcuzPaketKombinasyonu(5200,[kayit,k5]);
assert.strictEqual(c.toplam,260);
// satış/kâr
r=m.tarifMaliyetiHesapla({...tarif,malzemeler:[tarif.malzemeler[0]]},2,{M004:[kayit]},[],{satisFiyatiPorsiyon:50});
assert.strictEqual(r.brutKar,85);assert.strictEqual(r.brutMarjYuzde,85);
// uyum miktar bazlı
r=m.tarifMaliyetiHesapla(tarif,2,{},[{malzemeId:'M004',malzeme:'un',miktar_kg:0.125}]);
assert.strictEqual(r.stokUyumYuzde,25);
console.log('TÜM TESTLER GEÇTİ');

// ── Asistan: model uydurma fiyat yazarsa reddedilir ─────────────────────────

// Manuel fiyat: Migros fiyatı yoksa kullanılır, varsa Migros önceliklidir
{
  const migros = { M1: [{ malzemeId:'M1', url:'u', urunAdi:'X', paketFiyat:50, kampanyaFiyat:null, uyelikFiyati:null, paketDeger:1000, paketTur:'kütle', guncellendi:'2026-01-01', durum:'guncel' }] };
  const h = m.manuelBirlestir(migros, [{malzemeId:'M1',kgFiyat:999,girildi:'t'},{malzemeId:'M2',kgFiyat:80,girildi:'t'},{malzemeId:'M3',kgFiyat:0,girildi:'t'}]);
  assert.strictEqual(h.M1.length, 1);
  assert.strictEqual(h.M2[0].kaynak, 'manuel');
  assert.strictEqual(h.M2[0].paketFiyat, 80);
  assert.strictEqual(h.M3, undefined);
  console.log('MANUEL FİYAT TESTİ GEÇTİ');
}
(async () => {
  const a = require('../.test-out/src/ai/asistan.js');
  const bos = { soru: 'x', fiyatlar: {} };
  // 1) Fiyat yokken bütçe sorusu uydurma yapmaz
  let r = await a.asistanYanitla({ ...bos, soru: '100 TL bütçeyle ne hazırlayabilirim?' }, async () => { throw new Error('model çağrılmamalı'); });
  assert.ok(/Fiyat bilgisi alınamadı/.test(r.cevap)); assert.strictEqual(r.kaynak, 'kod');
  // 2) Model bağlamda olmayan tutar yazarsa reddedilir
  r = await a.asistanYanitla({ ...bos, soru: 'Domates ve peynirle ne yapabilirim?' }, async () => JSON.stringify({ cevap: 'Domates çorbası sadece 12,34 TL.', ids: ['t01'] }));
  assert.strictEqual(r.kaynak, 'kod-yedek'); assert.ok(!/12,34/.test(r.cevap));
  // 3) Geçerli cevap korunur; olmayan kimlik atılır
  r = await a.asistanYanitla({ ...bos, soru: 'Vejetaryen çorba öner' }, async () => JSON.stringify({ cevap: 'Domates çorbası uygun, alerjenleri gluten ve süt.', ids: ['t01', 'yok'] }));
  assert.strictEqual(r.kaynak, 'model'); assert.deepStrictEqual(r.tarifIdleri, ['t01']);
  // 4) Stok doğrulama
  assert.strictEqual(a.stokDogrula([{ malzemeId: 'M1', malzeme: 'un', miktar_kg: -1 }]), null);
  assert.strictEqual(a.stokDogrula('x'), null);
  console.log('ASİSTAN TESTLERİ GEÇTİ');
})().catch((e) => { console.error(e); process.exit(1); });

{
// ===== Yeni modüller: biçim, stok, eşleştirme, alışveriş =====
const bc=require('../.test-out/src/lib/bicim.js');
const si=require('../.test-out/src/lib/stokIslem.js');
const es=require('../.test-out/src/lib/eslestirme.js');
const al=require('../.test-out/src/lib/alisveris.js');
const fy=require('../.test-out/src/lib/fiyatYardim.js');

// biçim: her zaman iki ondalık, Türkçe ayraçlar
assert.strictEqual(bc.tl(1234.5),'1.234,50 TL');
assert.strictEqual(bc.tl(0),'0,00 TL');
assert.strictEqual(bc.tl(null),'—');
assert.strictEqual(bc.sayiTR(-7.5,2),'-7,50');
assert.strictEqual(bc.gramYaz(850),'850 g');
assert.strictEqual(bc.gramYaz(1500),'1,50 kg');
assert.strictEqual(bc.sayiOku('12,5'),12.5);
assert.strictEqual(bc.sayiOku('1.250,75'),1250.75);
assert.strictEqual(bc.sayiOku('abc'),null);
assert.strictEqual(bc.tarihOku('15.12.2026'),'2026-12-15');
assert.strictEqual(bc.tarihOku('31.02.2026'),null);
assert.strictEqual(bc.tarihTR('2026-12-15'),'15.12.2026');

// stok normalize: sentetik kg_fiyat atılır, kayıtlar silinmez
const ham=[{malzeme:'domates',malzemeId:'M001',miktar_kg:2,son_kullanma:'2026-12-15',kg_fiyat:15,kategori:'Sebze',alerjenler:[]},{malzeme:'',malzemeId:'X'},{malzeme:'un',malzemeId:'M004',miktar_kg:-3}];
const n=si.stokNormalize(ham);
assert.strictEqual(n.length,2); assert.ok(!('kg_fiyat' in n[0])); assert.strictEqual(n[1].miktar_kg,0);

// SKT
const bugun=new Date(2026,11,7,15,0);
assert.strictEqual(si.sktDurum('2026-12-07',bugun).durum,'bugun');
assert.strictEqual(si.sktDurum('2026-12-06',bugun).durum,'gecmis');
assert.strictEqual(si.sktDurum('2026-12-09',bugun).durum,'yakin');
assert.strictEqual(si.sktDurum('2027-01-01',bugun).durum,'iyi');
assert.strictEqual(si.sktDurum('',bugun).durum,'yok');

// stok seviyesi / değişim: negatife inmez, kayıt silinmez
const S=[{malzemeId:'M001',malzeme:'domates',miktar_kg:0.3,son_kullanma:'',kategori:'Sebze',alerjenler:[]},{malzemeId:'M002',malzeme:'soğan',miktar_kg:5,son_kullanma:'2026-12-08',kategori:'Sebze',alerjenler:[]}];
assert.strictEqual(si.stokSeviye(S[0]),'az'); assert.strictEqual(si.stokSeviye({...S[0],miktar_kg:0.1}),'kritik'); assert.strictEqual(si.stokSeviye({...S[0],miktar_kg:0}),'tukendi');
const rd=si.stokDegistir(S,'M001',-5,'cikis'); assert.strictEqual(rd.stok[0].miktar_kg,0); assert.strictEqual(rd.stok.length,2); assert.ok(Math.abs(rd.hareket.degisimKg+0.3)<1e-9);
assert.strictEqual(si.stokDegistir(S,'YOK',1,'giris').hareket,null);

// Tarif pişirme: stoktan düşer, yetmeyen bildirilir, stok girdisi silinmez
const T={id:'t',ad:'Test',porsiyonSayisi:2,malzemeler:[{malzemeId:'M001',ad:'domates',gram:500},{malzemeId:'M002',ad:'soğan',gram:100},{malzemeId:'M099',ad:'yok',gram:10}]};
const p=si.tarifPisir(S,T,4,new Date());
assert.strictEqual(p.stok.length,2); assert.strictEqual(p.stok[0].miktar_kg,0); assert.ok(Math.abs(p.stok[1].miktar_kg-4.8)<1e-9);
assert.deepStrictEqual(p.yetmeyen.map(x=>x.ad),['domates','yok']);
assert.strictEqual(p.hareketler.length,2);

// Fiyatlar (gerçek yapı; test verisi)
const kayit=(id,fiyat,deger,tur='kütle',ekstra={})=>({malzemeId:id,url:'https://www.migros.com.tr/x-p-1',urunAdi:'Ürün '+id,paketFiyat:fiyat,kampanyaFiyat:null,uyelikFiyati:null,paketDeger:deger,paketTur:tur,guncellendi:'2026-12-07T00:00:00Z',durum:'guncel',...ekstra});
const F={M001:[kayit('M001',40,1000)],M002:[kayit('M002',20,1000)]};
assert.strictEqual(fy.kgFiyati(F.M001[0]),40);
assert.strictEqual(fy.paketGram(kayit('Y',100,1000,'hacim',{yogunluk:0.915})),915);
assert.strictEqual(fy.paketGram(kayit('Y',100,15,'adet')),null);

// Eşleştirme
const TB=[{id:'a',ad:'A',kategori:'Çorba',hazirlamaSuresi:30,porsiyonSayisi:2,malzemeler:[{malzemeId:'M001',ad:'domates',gram:200},{malzemeId:'M002',ad:'soğan',gram:100}]},
          {id:'b',ad:'B',kategori:'Ana Yemek',hazirlamaSuresi:10,porsiyonSayisi:2,malzemeler:[{malzemeId:'M001',ad:'domates',gram:600},{malzemeId:'M003',ad:'tereyağı',gram:50}]}];
const E=es.eslestir(TB,S,F,{kategoriById:{M001:'Sebze',M002:'Sebze',M003:'Süt'},satisFiyatlari:{a:50}});
assert.strictEqual(E[0].hazir,true); assert.strictEqual(E[0].uyum,100);
assert.strictEqual(E[1].hazir,false); assert.strictEqual(E[1].yetersiz[0].ad,'domates'); assert.strictEqual(E[1].yok[0].ad,'tereyağı');
assert.strictEqual(E[1].maliyet.porsiyonBasi,null);            // tereyağı fiyatı yok -> kesin maliyet yok
assert.strictEqual(E[1].eksikMaliyeti,null);
assert.strictEqual(E[0].maliyet.toplamMaliyet,10);            // 200g*40 + 100g*20 = 8+2
assert.strictEqual(E[0].maliyet.brutKar,90);
assert.deepStrictEqual(es.sirala(E,'maliyet').map(x=>x.tarif.id),['a','b']);   // bilinmeyen sona
assert.deepStrictEqual(es.sirala(E,'sure').map(x=>x.tarif.id),['b','a']);
assert.deepStrictEqual(es.sirala(E,'eksik').map(x=>x.tarif.id),['a','b']);
assert.deepStrictEqual(es.sirala(E,'karlilik').map(x=>x.tarif.id),['a','b']);
assert.ok(E[1].alternatifler.every(a=>a.oneriler.length>0));

// Manuel fiyat: paket yuvarlaması yapılmaz
const FM=m.manuelBirlestir({},[{malzemeId:'M003',kgFiyat:300,girildi:'2026-12-07T00:00:00Z'}]);
const EM=es.eslestir([TB[1]],S,{...F,...FM},{});
assert.strictEqual(EM[0].maliyet.toplamMaliyet,39);            // domates 600g*40=24 + tereyağı 50g*300=15
assert.strictEqual(EM[0].maliyet.odenecekToplam,55);            // domates: 300 g eksik -> 1 kg'lık paket 40 TL (Migros paketi); tereyağı: 50 g x 300 TL/kg = 15 TL (manuel, paket yuvarlaması yok)

// Alışveriş listesi: birleştir, stoğu düş, en ucuz paket, fiyatsızı 0 sayma
const LT=[{id:'a',ad:'A',porsiyonSayisi:2,malzemeler:[{malzemeId:'M001',ad:'domates',gram:200},{malzemeId:'M002',ad:'soğan',gram:100}]},
          {id:'b',ad:'B',porsiyonSayisi:2,malzemeler:[{malzemeId:'M001',ad:'domates',gram:600},{malzemeId:'M003',ad:'tereyağı',gram:50}]}];
const FP={M001:[kayit('M001',25,500),kayit('M001',40,1000)],M002:[kayit('M002',20,1000)]};
const L=al.alisverisListesiOlustur([{tarifId:'a',porsiyon:2},{tarifId:'b',porsiyon:4}],LT,S,FP);
// domates: 200 + 1200 = 1400 g, stok 300 g -> 1100 g eksik; en ucuz: 1000g(40) + 500g(25)=65 ; alternatif 3x500=75
const dom=L.kalemler.find(k=>k.malzemeId==='M001');
assert.strictEqual(Math.round(dom.gerekliGram),1400); assert.strictEqual(Math.round(dom.eksikGram),1100); assert.strictEqual(dom.tutar,65);
assert.ok(L.kalemler.find(k=>k.malzemeId==='M003').tutar===null);            // fiyat yok -> null, 0 değil
assert.strictEqual(L.fiyatsizSayisi,1);
assert.strictEqual(L.stoktaYeterliSayisi,1);                                    // soğan: 100g gerekli, stokta 5 kg
assert.strictEqual(L.toplam,65);                                                // fiyatsız kalem toplama girmez
const csv=al.csvOlustur(L);
assert.ok(csv.startsWith('\uFEFF')); assert.ok(csv.includes('65,00')); assert.ok(csv.includes('Fiyat bilgisi alınamadı')); assert.ok(csv.includes(';'));
assert.ok(al.yazdirHtml(L,'07.12.2026').includes('<table>'));
// tüm tarif stoktan karşılanıyorsa liste boş
assert.strictEqual(al.alisverisListesiOlustur([{tarifId:'a',porsiyon:2}],[LT[0]],[{malzemeId:'M001',malzeme:'domates',miktar_kg:1},{malzemeId:'M002',malzeme:'soğan',miktar_kg:1}],FP).kalemler.length,0);
// manuel fiyat: tam miktar
const LM=al.alisverisListesiOlustur([{tarifId:'b',porsiyon:2}],[LT[1]],[],{...FP,...FM});
assert.strictEqual(LM.kalemler.find(k=>k.malzemeId==='M003').tutar,15);

// İsraf riski + stok değeri
const risk=si.israfRiski(S,TB,F,bugun,5);
assert.strictEqual(risk.length,1); assert.strictEqual(risk[0].malzemeId,'M002'); assert.strictEqual(risk[0].kalanGun,1); assert.strictEqual(risk[0].deger,100);
const sd=si.stokDegeri([...S,{malzemeId:'M003',malzeme:'tereyağı',miktar_kg:1,son_kullanma:'',kategori:'Süt',alerjenler:[]}],F);
assert.strictEqual(sd.toplam,0.3*40+5*20); assert.deepStrictEqual(sd.fiyatsiz,['tereyağı']);
// Tüketim istatistiği
assert.strictEqual(si.tuketimIstatistik(p.hareketler,30)[0].kg>0,true);
// Günlük öneri: SKT yaklaşan malzemeyi kullanan tarif öne çıkar
assert.strictEqual(es.gunlukOneriler(E,risk,1)[0].sonuc.tarif.id,'a');
// SKT geçmiş malzeme: önerilerde kurtarılacak sayılmaz, kullanılabilir stokta 0 kg
const gecmisRisk=[{malzemeId:'M001',malzeme:'domates',miktar_kg:1,kalanGun:-2,durum:'gecmis',tarifIdleri:['a'],deger:null}];
assert.deepStrictEqual(es.gunlukOneriler(E,gecmisRisk,5).flatMap(x=>x.kurtarilan),[]);
const ks=si.kullanilabilirStok([{malzemeId:'M001',malzeme:'domates',miktar_kg:2,son_kullanma:'2000-01-01'},{malzemeId:'M002',malzeme:'soğan',miktar_kg:1,son_kullanma:''}],bugun);
assert.strictEqual(ks[0].miktar_kg,0); assert.strictEqual(ks[1].miktar_kg,1);
// Stok değeri: hiç fiyat yoksa hesaplanamaz (fiyatli=0), 0 TL diye sunulmamalı
const sdy=si.stokDegeri([{malzemeId:'MX',malzeme:'x',miktar_kg:1,son_kullanma:'',kategori:'Sebze',alerjenler:[]}],{});
assert.strictEqual(sdy.fiyatli,0); assert.deepStrictEqual(sdy.fiyatsiz,['x']);
assert.strictEqual(sd.fiyatli,2);
console.log('YENİ MODÜL TESTLERİ GEÇTİ');

}

// ===== Tarif arşivi (500 tarif) + katalog + AI ön sıralama =====
(async () => {
  const tv = require('../.test-out/src/lib/tarifVeri.js');
  const a = require('../.test-out/src/ai/asistan.js');
  const si = require('../.test-out/src/lib/stokIslem.js');
  const g = require('../.test-out/netlify/functions/_shared/migros.js');
  const fs = require('fs');
  const path = require('path');
  const K = tv.KATALOG_BY_ID;
  // Özet indeks + parçalı detay dosyaları (public/tarif-detay): her tarifin detayı tam bir parçada bulunmalı.
  const detayDizin = path.join(__dirname, '..', 'public', 'tarif-detay');
  const DET = {}, detayParcasi = {};
  for (const f of fs.readdirSync(detayDizin).filter((x) => x.endsWith('.json'))) {
    const d = JSON.parse(fs.readFileSync(path.join(detayDizin, f), 'utf8'));
    for (const [id, v] of Object.entries(d)) { assert.ok(!DET[id], `${id} iki parçada`); DET[id] = v; detayParcasi[id] = Number(f.slice(0, 3)); }
  }
  for (const t of tv.TARIF_LISTESI) {
    assert.ok(DET[t.id], `${t.id} detay parçası yok`);
    assert.strictEqual(detayParcasi[t.id], t.parca, `${t.id} parça numarası tutarsız`);
    assert.ok(!('adimlar' in t) && !('metin' in t), `${t.id}: uzun metinler özet indekse girmemeli`);
  }
  assert.strictEqual(Object.keys(DET).length, tv.TARIF_LISTESI.length, 'indekste olmayan detay kaydı');
  const indeksBoyut = fs.statSync(path.join(__dirname, '..', 'src', 'data', 'tarifler.json')).size;
  assert.ok(indeksBoyut / tv.TARIF_LISTESI.length < 520, `özet indeks tarif başına küçük kalmalı (${Math.round(indeksBoyut / tv.TARIF_LISTESI.length)} bayt)`);
  // Yerel (native) paket için üretilen içe aktarma dosyası tüm parçaları kapsar
  const yerel = fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', 'detayKaynak.ts'), 'utf8');
  for (const p of new Set(tv.TARIF_LISTESI.map((t) => t.parca))) assert.ok(yerel.includes(`/tarif-detay/${String(p).padStart(3, '0')}.json`), `detayKaynak.ts parça ${p}`);
  const T = tv.TARIF_LISTESI.map((t) => ({ ...t, ...DET[t.id] }));
  // Arama: Türkçe karakter ve büyük/küçük harf duyarsız, çok kelimeli (VE)
  assert.strictEqual(tv.aramaBicimi('  ÇORBA  Şehriyeli '), 'corba sehriyeli');
  const mercimek = tv.tarifBul('t02');
  assert.ok(tv.tarifAramaUygun(mercimek, tv.aramaBicimi('mercimek corbasi')) && tv.tarifAramaUygun(mercimek, tv.aramaBicimi('TÜRK mercİmek')));
  assert.ok(!tv.tarifAramaUygun(mercimek, tv.aramaBicimi('mercimek tiramisu')));
  assert.ok(T.filter((t) => tv.tarifAramaUygun(t, tv.aramaBicimi('ispanak'))).length >= 10, 'malzeme adıyla arama');

  // Sayı ve benzersizlik
  assert.strictEqual(T.length, 1000, 'tarif sayısı tam 1000 olmalı');
  assert.strictEqual(new Set(T.map((t) => t.id)).size, 1000, 'yinelenen tarif kimliği');
  assert.strictEqual(new Set(T.map((t) => t.ad.toLocaleLowerCase('tr'))).size, 1000, 'yinelenen tarif adı');
  assert.strictEqual(new Set(T.map((t) => t.malzemeler.map((m) => m.malzemeId).sort().join(','))).size, 1000, 'aynı malzeme setine sahip iki tarif');
  assert.strictEqual(new Set(tv.KATALOG.map((m) => m.id)).size, tv.KATALOG.length, 'yinelenen malzeme kimliği');
  assert.strictEqual(tv.KATALOG.length, 310, 'katalog 310 malzeme');
  // Önceki 500 tarif korunmuş olmalı (t01..t500)
  for (let i = 1; i <= 500; i++) assert.ok(T.some((t) => t.id === 't' + String(i).padStart(2, '0')), `t${i} eksik`);
  // Mutfak grubu dağılımı (hedef)
  const grup = {}; T.forEach((t) => (grup[t.mutfakGrubu] = (grup[t.mutfakGrubu] ?? 0) + 1));
  assert.deepStrictEqual(grup, { 'Türk': 360, 'İtalyan': 115, 'Asya': 135, 'Amerikan': 75, 'Akdeniz': 105, 'Orta Doğu': 85, 'Diğer': 125 });
  assert.deepStrictEqual(tv.MUTFAK_GRUPLARI, ['Türk', 'İtalyan', 'Asya', 'Akdeniz', 'Orta Doğu', 'Amerikan', 'Diğer']);
  assert.ok(tv.mutfakUygun({ mutfak: 'Japon', mutfakGrubu: 'Asya' }, 'Asya') && tv.mutfakUygun({ mutfak: 'Japon', mutfakGrubu: 'Asya' }, 'Japon'));
  assert.ok(!tv.mutfakUygun({ mutfak: 'Türk', mutfakGrubu: 'Türk' }, 'Asya'));
  // Kategori dengesi
  const kat = {}; T.forEach((t) => (kat[t.kategori] = (kat[t.kategori] ?? 0) + 1));
  for (const k of ['Kahvaltı', 'Çorba', 'Salata', 'Meze', 'Ana Yemek', 'Makarna', 'Pilav', 'Tatlı', 'Hamur İşi', 'Atıştırmalık']) assert.ok(kat[k] >= 50, `${k} kategorisinde en az 50 tarif olmalı (${kat[k]})`);
  assert.ok(tv.KATEGORILER.includes('Hamur İşi') && tv.KATEGORILER.includes('Atıştırmalık'));
  assert.ok(T.filter((t) => t.etiketler.includes('vegan')).length >= 180, 'vegan tarif sayısı');
  assert.ok(T.filter((t) => t.etiketler.includes('vejetaryen')).length >= 500, 'vejetaryen tarif sayısı');
  assert.ok(T.filter((t) => t.etiketler.includes('ekonomik')).length >= 40, 'ekonomik tarif sayısı');
  assert.ok(new Set(T.map((t) => t.mutfak)).size >= 35, 'dünya mutfağı çeşitliliği');
  // Diyet etiketi tutarlılığı: vegan/vejetaryen tariflerde et, balık veya hayvansal türev olmamalı
  const etli = (m) => ['Et', 'Balık'].includes(K[m.malzemeId].kategori) || ['jelatin', 'tavuk bulyon', 'balık sosu', 'istiridye sosu', 'ançüez'].includes(K[m.malzemeId].ad);
  for (const t of T) if (t.etiketler.includes('vejetaryen')) assert.ok(!t.malzemeler.some(etli), `${t.id} ${t.ad}: vejetaryen etiketi hatalı`);
  for (const t of T) if (t.etiketler.includes('vegan')) assert.ok(!t.malzemeler.some((m) => K[m.malzemeId].kategori === 'Süt Ürünleri' && !/sütü$/.test(K[m.malzemeId].ad) || ['yumurta', 'bal', 'tereyağı', 'mayonez'].includes(K[m.malzemeId].ad)), `${t.id} ${t.ad}: vegan etiketi hatalı`);
  for (const t of T) if (t.etiketler.includes('glütensiz')) assert.ok(!t.alerjenler.includes('gluten'), `${t.id}: glütensiz ama gluten içeriyor`);
  // Adet birimli malzemelerde gram en az yarım adet olmalı ("lavaş:3" gibi hatalı girişleri yakalar)
  for (const t of T) for (const m of t.malzemeler) if (K[m.malzemeId].birim === 'adet') assert.ok(m.gram >= K[m.malzemeId].adetGram / 2, `${t.id} ${t.ad}: ${m.ad} ${m.gram} g`);
  // Her katalog malzemesi en az bir tarifte kullanılır
  const kullanilan = new Set(T.flatMap((t) => t.malzemeler.map((m) => m.malzemeId)));
  for (const m of tv.KATALOG) assert.ok(kullanilan.has(m.id), `${m.id} hiçbir tarifte yok`);
  // İkame tablosu yalnızca katalog kimliklerini gösterir
  for (const [k, v] of Object.entries(tv.IKAMELER)) { assert.ok(K[k], k); for (const x of v) assert.ok(K[x] && x !== k, `${k}→${x}`); }

  // Alanlar ve referanslar
  for (const t of T) {
    assert.ok(t.porsiyonSayisi > 0 && t.porsiyonSayisi <= 16 && t.malzemeler.length >= 2, t.id);
    assert.ok(typeof t.saklama === 'string' && t.saklama.length > 20, `${t.id} saklama önerisi`);
    assert.ok(t.aciklama && t.aciklama.length > 5, `${t.id} açıklama`);
    assert.ok(t.hazirlamaSuresi > 0 && t.hazirlamaSuresi <= 600, `${t.id} süre`);
    assert.strictEqual(t.hazirlikSuresi + t.pisirmeSuresi, t.hazirlamaSuresi, `${t.id} süre toplamı`);
    assert.ok(['Kolay', 'Orta', 'Zor'].includes(t.zorluk), t.id);
    assert.ok(t.mutfak && t.adimlar.length >= 2 && t.pufNoktalari.length >= 1 && t.alternatifler.length >= 1, `${t.id} içerik alanları`);
    assert.strictEqual(new Set(t.malzemeler.map((m) => m.malzemeId)).size, t.malzemeler.length, `${t.id} aynı malzeme iki kez`);
    for (const m of t.malzemeler) {
      assert.ok(K[m.malzemeId], `${t.id}: geçersiz malzeme referansı ${m.malzemeId}`);
      assert.ok(Number.isInteger(m.gram) && m.gram > 0 && m.gram <= 3000, `${t.id}: ${m.ad} gram 1–3000 arası tamsayı olmalı`);
      if (K[m.malzemeId].kategori === 'Baharat') assert.ok(m.gram <= 6 * t.porsiyonSayisi + 6, `${t.id}: ${m.ad} baharat miktarı gerçekçi değil`);
      assert.strictEqual(m.ad, K[m.malzemeId].ad, `${t.id}: ad katalogla tutarlı olmalı`);
    }
    // Alerjenler katalogdan türetilenleri kapsamalı
    for (const al of new Set(t.malzemeler.flatMap((m) => K[m.malzemeId].alerjenler)))
      if (t.id > 't30') assert.ok(t.alerjenler.includes(al), `${t.id}: ${al} alerjeni eksik`);
  }
  // Birim tutarlılığı
  for (const m of tv.KATALOG) {
    assert.ok(['g', 'ml', 'adet'].includes(m.birim), m.id);
    if (m.birim === 'ml') assert.ok(m.yogunluk > 0, `${m.id} ml birimi yoğunluk ister`);
    if (m.birim === 'adet') assert.ok(m.adetGram > 0, `${m.id} adet birimi adetGram ister`);
  }
  assert.strictEqual(tv.olcuYaz('M044', 206), '200 ml');            // süt: 206 g / 1,03
  assert.strictEqual(tv.olcuYaz('M011', 120), '2 adet (120 g)');    // yumurta
  assert.strictEqual(tv.olcuYaz('M004', 1500), '1,5 kg');
  assert.strictEqual(tv.olcuYaz('M001', 300), '300 g');
  assert.strictEqual(tv.olcuYaz('YOK', 12), '12 g');
  // Her malzemenin özgün çizimi olmalı
  const svg = ['malzemeler', 'malzemeler2a', 'malzemeler2b', 'malzemeler2c'].map((f) => fs.readFileSync(__dirname + '/../src/gorsel/' + f + '.tsx', 'utf8')).join('\n');
  // Gradient kimlikleri dosyalar arasında çakışmamalı (aynı sayfada yan yana çizildiklerinde renkler karışır)
  const gid = [...svg.matchAll(/(?:rg|lg)\('([a-z]\d+[a-z]?)'/g)].map((m) => m[1]);
  assert.strictEqual(new Set(gid).size, gid.length, 'yinelenen gradient kimliği');
  for (const m of tv.KATALOG) assert.ok(new RegExp(`\\b${m.id}: [A-Z]`).test(svg), `${m.id} için SVG yok`);
  // Migros eşleşmeleri: yalnızca geçerli ürün URL'leri, katalogdaki kimlikler, tekrar yok
  const es = require('../src/data/migros-eslesme.json').urunler;
  assert.strictEqual(new Set(es.map((u) => u.malzemeId + '|' + u.url)).size, es.length);
  for (const u of es) { assert.ok(K[u.malzemeId], u.malzemeId); assert.ok(g.migrosUrlGecerliMi(u.url), u.url); }
  // Benzer tarifler
  const bz = require('../src/data/benzerler.json');
  for (const t of T) assert.ok(bz[t.id] && bz[t.id].length === 3 && bz[t.id].every((x) => x !== t.id && T.some((y) => y.id === x)), t.id);

  // Porsiyon ve maliyet: yeni tarif (t61) üzerinde test fiyatlarıyla (gerçek fiyat DEĞİL)
  const t61 = T.find((t) => t.id === 't61');
  const tf = {}; for (const mm of t61.malzemeler) tf[mm.malzemeId] = [{ malzemeId: mm.malzemeId, url: 'https://www.migros.com.tr/x-p-1', urunAdi: 'Test', paketFiyat: 100, kampanyaFiyat: null, uyelikFiyati: null, paketDeger: 1000, paketTur: 'kütle', guncellendi: '2026-12-07T00:00:00Z', durum: 'guncel' }];
  const gramToplam = t61.malzemeler.reduce((s, x) => s + x.gram, 0);
  let mm4 = m.tarifMaliyetiHesapla(t61, 4, tf, []);
  assert.strictEqual(mm4.toplamMaliyet, Math.round(gramToplam * 0.1 * 100) / 100);           // 100 TL/kg
  assert.strictEqual(mm4.porsiyonBasi, Math.round((mm4.toplamMaliyet / 4) * 100) / 100);
  const mm8 = m.tarifMaliyetiHesapla(t61, 8, tf, []);
  assert.strictEqual(mm8.toplamMaliyet, Math.round(mm4.toplamMaliyet * 2 * 100) / 100);       // porsiyon ölçekleme
  const eksikFiyat = { ...tf }; delete eksikFiyat.M069;
  assert.strictEqual(m.tarifMaliyetiHesapla(t61, 4, eksikFiyat, []).toplamMaliyet, null);    // fesleğen fiyatsız -> 0 sayılmaz
  // ml ürün (süt) yoğunlukla hacme çevrilir
  const t77 = T.find((t) => t.id === 't77');
  const sutKayit = { malzemeId: 'M044', url: 'u', urunAdi: 'Süt 1 L', paketFiyat: 40, kampanyaFiyat: null, uyelikFiyati: null, paketDeger: 1000, paketTur: 'hacim', yogunluk: 1.03, guncellendi: '2026-12-07T00:00:00Z', durum: 'guncel' };
  const sk = m.tarifMaliyetiHesapla(t77, 6, { M044: [sutKayit] }, []).kalemler.find((k) => k.malzemeId === 'M044');
  assert.strictEqual(sk.kullanilanMaliyet, 40);                                                // 1030 g = 1000 ml

  // Stok düşümü: Menemen (t31), 2 porsiyon
  const t31 = T.find((t) => t.id === 't31');
  const stok31 = t31.malzemeler.map((x) => ({ malzemeId: x.malzemeId, malzeme: x.ad, miktar_kg: 1, son_kullanma: '', kategori: K[x.malzemeId].kategori, alerjenler: [] }));
  const pis = si.tarifPisir(stok31, t31, 2, new Date());
  for (const x of t31.malzemeler) assert.ok(Math.abs(pis.stok.find((s) => s.malzemeId === x.malzemeId).miktar_kg - (1 - x.gram / 1000)) < 1e-9);
  assert.strictEqual(pis.yetmeyen.length, 0); assert.strictEqual(pis.stok.length, stok31.length);
  const pis4 = si.tarifPisir(stok31, t31, 4, new Date());                                       // 4 porsiyon: domates 600 g
  assert.ok(Math.abs(pis4.stok.find((s) => s.malzemeId === 'M001').miktar_kg - 0.4) < 1e-9);

  // AI: tercih çıkarımı
  const tr = a.tercihCikar('Soğansız vegan bir çorba, 20 dakikada');
  assert.ok(tr.vegan && tr.azamiSure === 20 && tr.kategoriler.includes('Çorba') && tr.kacinilan.includes('M002'));
  assert.ok(a.tercihCikar('Elimde kırmızı mercimek ve havuç var').istenen.includes('M007'));
  // Yeni kategori ve mutfak anahtarları
  assert.ok(a.tercihCikar('Akşam için bir börek tarifi').kategoriler.includes('Hamur İşi'));
  assert.ok(a.tercihCikar('Misafire atıştırmalık bir şey').kategoriler.includes('Atıştırmalık'));
  assert.ok(a.tercihCikar('Japon usulü bir yemek').mutfaklar.includes('Japon'));
  assert.ok(a.tercihCikar('Uzak doğu mutfağından bir şey').mutfaklar.includes('Asya'));
  assert.strictEqual(a.tercihCikar('Kuru fasulye pişirmek istiyorum').mutfaklar.length, 0, '"fasulye" bir mutfak anahtarı sanılmamalı');
  // AI: yeni tarifleri önerebilir, bağlam küçük tutulur
  const bugun = new Date(2026, 11, 7, 12);
  const stokP = [
    { malzemeId: 'M043', malzeme: 'patates', miktar_kg: 2, son_kullanma: '2026-12-09' },
    { malzemeId: 'M011', malzeme: 'yumurta', miktar_kg: 0.6, son_kullanma: '2026-12-20' },
    { malzemeId: 'M002', malzeme: 'soğan', miktar_kg: 1, son_kullanma: '2026-12-30' },
    { malzemeId: 'M009', malzeme: 'zeytinyağı', miktar_kg: 1, son_kullanma: '2027-05-01' },
    { malzemeId: 'M005', malzeme: 'tuz', miktar_kg: 1, son_kullanma: '' },
    { malzemeId: 'M006', malzeme: 'karabiber', miktar_kg: 0.1, son_kullanma: '' },
    { malzemeId: 'M001', malzeme: 'domates', miktar_kg: 2, son_kullanma: '2026-12-01' },  // SKT geçmiş
  ];
  const girdi = { soru: 'Elimde patates, yumurta ve soğan var. Ne yapabilirim?', fiyatlar: {}, stok: stokP, bugun };
  const adaylar = a.adaylariSirala(girdi);
  assert.ok(adaylar.length <= a.BAGLAM_ADAY_SAYISI);
  assert.strictEqual(adaylar[0].ozet.id, 't34', 'Patatesli Yumurta ilk aday olmalı');
  assert.ok(adaylar[0].sktKullanir.includes('patates') && adaylar[0].nedenler.some((n) => /SKT/.test(n)));
  assert.strictEqual(a.etkinStok(girdi).find((s) => s.malzemeId === 'M001').miktar_kg, 0); // SKT geçmiş -> 0 kg
  let giden = '';
  const r = await a.asistanYanitla(girdi, async (sis, kul) => { giden = sis + kul; return JSON.stringify({ cevap: 'Patatesli Yumurta: tüm malzemeler stokta ve SKT\'si yaklaşan patatesi değerlendirir.', ids: ['t34', 't999', 't01'] }); });
  assert.strictEqual(r.kaynak, 'model');
  assert.ok(r.tarifIdleri[0] === 't34' && !r.tarifIdleri.includes('t999'));          // uydurma kimlik atılır
  assert.ok(r.tarifIdleri.every((id) => adaylar.some((x) => x.ozet.id === id)));      // yalnızca adaylar
  assert.ok(/neden:/.test(giden) && new RegExp(`${T.length} tariflik arşiv`).test(giden));
  assert.ok(r.gerekceler.t34 && r.gerekceler.t34.stokUyumYuzde >= 0);
  const tumBaglam = JSON.stringify(a.baglamOlustur(a.ozetler(girdi).map((o) => ({ ozet: o, puan: 0, nedenler: [], sktKullanir: [] }))));
  assert.ok(giden.length < tumBaglam.length * 0.25, `bağlam küçültülmeli (${giden.length} / ${tumBaglam.length})`);
  // Vegan tercihinde aday listesinde hayvansal ürün yok
  assert.ok(a.adaylariSirala({ soru: 'vegan akşam yemeği', fiyatlar: {}, bugun }).every((x) => x.ozet.etiketler.includes('vegan')));
  // Glütensiz tatlı: gluten içermeyen tatlılar
  const gt = a.adaylariSirala({ soru: 'glütensiz tatlı öner', fiyatlar: {}, bugun });
  assert.ok(gt.length && gt.every((x) => !x.ozet.alerjenler.includes('gluten')) && gt[0].ozet.kategori === 'Tatlı');
  // stokDogrula SKT alanını kabul eder, bozuk tarihi atar
  assert.deepStrictEqual(a.stokDogrula([{ malzemeId: 'M1', malzeme: 'x', miktar_kg: 1, son_kullanma: '2026-12-09' }])[0].son_kullanma, '2026-12-09');
  assert.strictEqual(a.stokDogrula([{ malzemeId: 'M1', malzeme: 'x', miktar_kg: 1, son_kullanma: 'yarın' }])[0].son_kullanma, undefined);

  // Stüdyo filtreleri: porsiyon, azami süre, yemek türü kesin uygulanır
  assert.deepStrictEqual(a.filtreDogrula({ porsiyon: 4, azamiSure: 30, kategori: 'Çorba' }), { porsiyon: 4, azamiSure: 30, kategori: 'Çorba' });
  assert.strictEqual(a.filtreDogrula({ porsiyon: 0, azamiSure: 'x', kategori: 'Uzay' }), undefined);
  assert.deepStrictEqual(a.filtreDogrula({ porsiyon: 2.5, azamiSure: 45 }), { azamiSure: 45 });
  const fg = { soru: 'Elimde şu malzemeler var: domates, soğan. Bu malzemelerle hangi tarifleri yapabilirim?', fiyatlar: {}, bugun, filtre: { azamiSure: 30, kategori: 'Çorba' } };
  const fa = a.adaylariSirala(fg);
  assert.ok(fa.length > 0 && fa.every((x) => x.ozet.kategori === 'Çorba' && x.ozet.hazirlamaSuresi <= 30), 'süre/tür filtresi');
  assert.ok(a.adaylariSirala({ ...fg, filtre: { azamiSure: 5, kategori: 'Çorba' } }).length === 0, '5 dk içinde çorba yok');
  // Porsiyon: maliyet seçilen porsiyona göre ölçeklenir (test fiyatlarıyla)
  const p2 = a.ozetler({ soru: '', fiyatlar: tf, stok: [], filtre: { porsiyon: 2 } }).find((o) => o.id === 't61');
  const p8 = a.ozetler({ soru: '', fiyatlar: tf, stok: [], filtre: { porsiyon: 8 } }).find((o) => o.id === 't61');
  assert.strictEqual(p8.maliyet.toplamMaliyet, Math.round(p2.maliyet.toplamMaliyet * 4 * 100) / 100);
  assert.strictEqual(p8.maliyet.porsiyonBasi, p2.maliyet.porsiyonBasi);
  let gidenF = '';
  const rf = await a.asistanYanitla(fg, async (sis, kul) => { gidenF = sis + kul; return JSON.stringify({ cevap: 'Domates çorbası.', ids: ['t01', 't31'] }); });
  assert.deepStrictEqual(rf.tarifIdleri, ['t01']);                    // t31 (Kahvaltı) filtre dışı -> atılır
  assert.ok(/kesin filtre/.test(gidenF) && /en fazla 30 dk/.test(gidenF));

  // Malzeme eşleşme oranı ile stok uyum oranı ayrı hesaplanır
  const eg = { soru: 'tarif öner', fiyatlar: {}, bugun, stok: [], secilenMalzemeler: ['M043', 'M011', 'M002'] };
  const e34 = a.adaylariSirala(eg, 500).find((x) => x.ozet.id === 't34');
  // Uyum = seçililerin hepsi kullanılıyor (3/3 → 50) + tarifin 3/4 ana malzemesi (→ 18,75) + gram payı × 25
  const t34 = T.find((t) => t.id === 't34').malzemeler;
  const ana34 = t34.filter((m) => !['M005', 'M006'].includes(m.malzemeId));
  const gp34 = ana34.filter((m) => ['M043', 'M011', 'M002'].includes(m.malzemeId)).reduce((x, m) => x + m.gram, 0) / ana34.reduce((x, m) => x + m.gram, 0);
  assert.strictEqual(e34.malzemeEslesmeYuzde, Math.round(50 + (3 / ana34.length) * 25 + gp34 * 25));
  assert.strictEqual(e34.ozet.maliyet.stokUyumYuzde, 0);                     // stok boş
  // Eksik malzeme ikamesi: stokta olan tercih edilir
  const alt = a.adaylariSirala({ soru: '', fiyatlar: {}, bugun, stok: [{ malzemeId: 'M009', malzeme: 'zeytinyağı', miktar_kg: 1 }] }, 500).find((x) => x.ozet.id === 't03');
  assert.ok(alt.alternatifler.some((x) => x.eksik === 'tereyağı' && x.yerine === 'zeytinyağı' && x.stokta));
  // Bütçe: alışveriş tutarı bütçeyi aşan tarif aday olmaz; bütçe 0 = yalnızca stokla yapılabilenler
  const tamStok = T.find((t) => t.id === 't31').malzemeler.map((m) => ({ malzemeId: m.malzemeId, malzeme: m.ad, miktar_kg: 5 }));
  const b0 = a.adaylariSirala({ soru: '', fiyatlar: tf, bugun, stok: tamStok, filtre: { butce: 0 } }, 500);
  assert.ok(b0.some((x) => x.ozet.id === 't31'));
  assert.ok(b0.every((x) => !x.ozet.maliyet.eksikMalzemeler.length || x.ozet.maliyet.odenecekToplam === null));
  assert.deepStrictEqual(a.filtreDogrula({ butce: 150.555 }), { butce: 150.56 });
  // Model kesilirse algoritmik yanıt: sahte yorum yok, kaynak 'algoritma'
  const yed = await a.asistanYanitlaYedekli(girdi, async () => { throw new a.AsistanHatasi('ZAMAN_ASIMI', 'Yapay zekâ zamanında yanıt vermedi.', 504); });
  assert.strictEqual(yed.kaynak, 'algoritma'); assert.strictEqual(yed.cevap, ''); assert.strictEqual(yed.tarifIdleri[0], 't34');
  assert.ok(/zamanında/.test(yed.yzHatasi) && yed.gerekceler.t34);
  await assert.rejects(() => a.asistanYanitlaYedekli(girdi, async () => { throw new TypeError('beklenmeyen'); }));
  assert.deepStrictEqual(a.secilenDogrula(['M001', 'YOK', 'M001', 5]), ['M001']);

  // ── Fiyat entegrasyonu ──
  const fm = m;
  assert.deepStrictEqual(fm.manuelNormalize({ malzemeId: 'X', kgFiyat: 80, girildi: '' }), { fiyat: 80, deger: 1000, tur: 'kütle', birim: 'kg', miktar: 1 }); // eski kayıt
  assert.strictEqual(fm.manuelNormalize({ malzemeId: 'X', fiyat: 40, miktar: 500, birim: 'g', girildi: '' }).deger, 500);
  assert.strictEqual(fm.manuelNormalize({ malzemeId: 'X', fiyat: 40, miktar: 0, birim: 'g', girildi: '' }), null);
  // 1 L süt 40 TL (manuel) -> 1030 g süt = 1000 ml -> 40 TL
  const mh = fm.manuelBirlestir({}, [{ malzemeId: 'M044', fiyat: 40, miktar: 1, birim: 'l', bolge: 'İstanbul', girildi: '2026-12-08T00:00:00Z' }], tv.KATALOG_DONUSUM);
  assert.strictEqual(mh.M044[0].paketTur, 'hacim'); assert.strictEqual(mh.M044[0].yogunluk, 1.03); assert.ok(/İstanbul/.test(mh.M044[0].urunAdi));
  const sutK = fm.tarifMaliyetiHesapla(T.find((t) => t.id === 't77'), 6, mh, []).kalemler.find((k) => k.malzemeId === 'M044');
  assert.strictEqual(sutK.kullanilanMaliyet, 40);
  // 10 yumurta 50 TL (adet) -> 120 g = 2 adet -> 10 TL
  const yh = fm.manuelBirlestir({}, [{ malzemeId: 'M011', fiyat: 50, miktar: 10, birim: 'adet', girildi: '2026-12-08T00:00:00Z' }], tv.KATALOG_DONUSUM);
  const yK = fm.tarifMaliyetiHesapla(T.find((t) => t.id === 't32'), 2, yh, []).kalemler.find((k) => k.malzemeId === 'M011');
  assert.strictEqual(yK.kullanilanMaliyet, 10);
  // Sunucu doğrulaması: yeni ve eski biçim, Migros dışı bağlantı atılır
  const md = a.manuelDogrula([{ malzemeId: 'M044', fiyat: 40, miktar: 1, birim: 'l', bolge: ' Ankara ', kaynakUrl: 'https://kotu.example/x' }, { malzemeId: 'M001', kgFiyat: 30 }, { malzemeId: 'M002', fiyat: 5, birim: 'kg' }]);
  assert.strictEqual(md.length, 2); assert.strictEqual(md[0].bolge, 'Ankara'); assert.strictEqual(md[0].kaynakUrl, undefined); assert.strictEqual(md[1].kgFiyat, 30);
  // Migros sayfası: og:price meta okunur; fiyatsız ürün sayfası "fiyat_gizli" olarak ayırt edilir
  const og = g.sayfayiAyristir('<html><head><meta property="og:price:amount" content="26,95"></head><body><h1>Migros Toz Şeker 1 Kg</h1></body></html>', 'https://www.migros.com.tr/x-p-1');
  assert.strictEqual(og.paketFiyat, 26.95); assert.strictEqual(og.paket.deger, 1000);
  const gizli = '<html><head><meta property="og:title" content="Migros Süt"><meta property="og:price:amount" content=""></head><body><h1>Migros Yarım Yağlı Süt 1000 Ml</h1>Teslimat Yöntemini Belirle Net Miktar (g/ml) 1000</body></html>';
  assert.strictEqual(g.sayfayiAyristir(gizli, 'https://www.migros.com.tr/x-p-1'), null);
  assert.ok(g.urunSayfasiMi(gizli)); assert.ok(!g.urunSayfasiMi('<html><body>Just a moment</body></html>'));
  // Yapay zekâ bağlamı: algoritmik ön seçim 20–30 aday, her aday tek satır, token tasarruflu
  const bugunB = new Date(2026, 11, 9, 12);
  const stokB = [{ malzemeId: 'M001', malzeme: 'domates', miktar_kg: 1, son_kullanma: '2026-12-11' }, { malzemeId: 'M002', malzeme: 'soğan', miktar_kg: 1, son_kullanma: '' },
    { malzemeId: 'M011', malzeme: 'yumurta', miktar_kg: 0.6, son_kullanma: '2026-12-01' }];
  const adB = a.adaylariSirala({ soru: 'Akşam için ne pişirsem?', fiyatlar: {}, stok: stokB, bugun: bugunB }, a.BAGLAM_ADAY_SAYISI);
  assert.ok(adB.length >= 20 && adB.length <= 30, `aday sayısı ${adB.length}`);
  const satirB = a.baglamSatirlari(adB).split('\n');
  assert.strictEqual(satirB.length, adB.length);
  assert.ok(satirB.every((l) => /^t\d+\|/.test(l) && l.length < 420), 'aday satırları kısa olmalı');
  const ortalama = a.baglamSatirlari(adB).length / adB.length;
  const eskiOrt = JSON.stringify(a.baglamOlustur(adB)).length / adB.length;
  assert.ok(ortalama < eskiOrt * 0.6, `sıkıştırılmış bağlam eskisinden en az %40 küçük olmalı (${Math.round(ortalama)} / ${Math.round(eskiOrt)})`);
  // SKT'si geçmiş yumurta "skt" veya stok uyumunda kullanılmaz
  assert.ok(!a.baglamSatirlari(adB).includes('skt:yumurta'));
  console.log('TARİF ARŞİVİ TESTLERİ GEÇTİ (' + T.length + ' tarif, ' + tv.KATALOG.length + ' malzeme, ' + es.length + ' Migros eşleşmesi)');
})().catch((e) => { console.error(e); process.exit(1); });

// Migros eşleşme dosyası: yalnızca migros.com.tr ürün sayfaları, malzeme kataloğunda var olan id'ler, yinelenmeyen çiftler
{
  const es = require('../src/data/migros-eslesme.json').urunler;
  const kat = new Set(require('../src/data/malzemeler.json').malzemeler.map((m) => m.id));
  const gorulen = new Set();
  for (const u of es) {
    const url = new URL(u.url);
    assert.ok(['www.migros.com.tr', 'migros.com.tr'].includes(url.hostname), 'Migros dışı adres: ' + u.url);
    assert.ok(/-p-[0-9a-f]+$/.test(url.pathname), 'Ürün sayfası değil: ' + u.url);
    assert.ok(kat.has(u.malzemeId), 'Katalogda olmayan malzeme: ' + u.malzemeId);
    const k = u.malzemeId + '|' + u.url; assert.ok(!gorulen.has(k), 'Yinelenen eşleşme: ' + k); gorulen.add(k);
    if (u.yogunluk !== undefined) assert.ok(u.yogunluk > 0.5 && u.yogunluk < 2, 'Yoğunluk aralık dışı: ' + u.malzemeId);
    assert.ok(!('fiyat' in u) && !('paketFiyat' in u), 'Eşleşme dosyasında fiyat tutulmamalı: ' + u.malzemeId);
  }
  assert.ok(es.length >= 78);
  console.log('MIGROS EŞLEŞME TESTLERİ GEÇTİ (' + es.length + ' ürün, ' + new Set(es.map((u) => u.malzemeId)).size + ' malzeme)');
}

// Performans koruma testleri: malzeme seçiminde tüm sayfanın yeniden çizilmesine yol açan kalıpların geri gelmesini önler.
// (Ölçümler PERFORMANS.md'de; burada yalnızca kaynak koddaki yapısal koşullar denetlenir.)
{
  const fs = require('fs');
  const oku = (p) => fs.readFileSync(require('path').join(__dirname, '..', p), 'utf8');
  const studyo = oku('src/bilesenler/ana/Studyo.tsx');
  assert.ok(/const Karo = memo\(/.test(studyo), 'Kiler karosu memo olmalı');
  assert.ok(/const KilerBlogu = memo\(/.test(studyo), 'Kiler blokları memo olmalı');
  assert.ok(/const Kiler = memo\(forwardRef/.test(studyo), 'Kiler memo olmalı');
  assert.ok(/export const TarifStudyosu = memo\(forwardRef/.test(studyo), 'Stüdyo memo olmalı');
  assert.ok(/const Secimler = memo\(/.test(studyo), 'Seçimler paneli memo olmalı');
  assert.ok(/IntersectionObserver/.test(studyo) && /rootMargin: '700px/.test(studyo), 'Kiler blokları görünürlüğe göre çizilmeli (web)');
  assert.ok(!/onPress=\{async \(glif\)/.test(studyo), 'Karo başına satır içi async işlev olmamalı');
  const ucus = oku('src/bilesenler/ana/Ucus.tsx');
  assert.ok(/useMemo\(\(\) => \(\{ uc, hedefKaydet \}\)/.test(ucus), 'Uçuş bağlam değeri kararlı olmalı');
  const azami = Number((ucus.match(/AZAMI_UCUS = (\d+)/) || [])[1]);
  assert.ok(azami >= 1 && azami <= 6, 'Aynı anda en fazla 6 uçuş');
  assert.ok(/slice\(-\(AZAMI_UCUS - 1\)\)/.test(ucus), 'Uçuş kuyruğu sınırlanmalı');
  assert.ok(/export const MalzemeGlif = memo\(/.test(oku('src/gorsel/sahneler.tsx')), 'Malzeme çizimi memo olmalı');
  assert.ok(/export const Tabak = memo\(/.test(oku('src/gorsel/parcalar.tsx')), 'Tabak çizimi memo olmalı');
  const kase = oku('src/gorsel/Kase.tsx');
  assert.ok(/const KaseArka = memo\(/.test(kase) && /const KaseOn = memo\(/.test(kase) && /export const Kase = memo\(/.test(kase), 'Kase katmanları memo olmalı');
  const ana = oku('src/app/(tabs)/index.tsx');
  assert.ok(/<Hero ozet=\{heroOzet\}/.test(ana) && /<MutfakDurumu v=\{durumVerisi\}/.test(ana), 'Ana sayfa alt bileşenlerine kararlı nesneler gitmeli');
  assert.ok(/tekrar=\{olusturSabit\}/.test(ana), 'Sonuçlara kararlı işlev gitmeli');
  for (const [dosya, ad] of [['src/bilesenler/ana/Hero.tsx', 'Hero'], ['src/bilesenler/ana/MutfakDurumu.tsx', 'MutfakDurumu'], ['src/bilesenler/ana/NasilCalisir.tsx', 'NasilCalisir'], ['src/bilesenler/ana/Altbilgi.tsx', 'Altbilgi'], ['src/bilesenler/ana/TarifSonuclari.tsx', 'TarifSonuclari']])
    assert.ok(new RegExp(`export const ${ad} = memo\\(`).test(oku(dosya)), ad + ' memo olmalı');
  assert.ok(/useMemo\(\(\) => \(\{ scrollY, yukseklik: height \}\)/.test(oku('src/lib/gezinme.tsx')), 'Kaydırma bağlamı kararlı olmalı');
  // Seçimde tüm arşiv taraması yapılmamalı: ana sayfada TARIFLER üzerinde döngü yalnızca useMemo içinde.
  const dongu = ana.split('\n').filter((l) => /TARIFLER\.(filter|map|some|forEach)/.test(l));
  for (const l of dongu) assert.ok(/useMemo|aiIdleri|filter\(\(t\) => adaylar\.has/.test(l) || /some\(\(t\) => t\.id === id\)/.test(l), 'Render sırasında arşiv taraması: ' + l.trim());
  console.log('PERFORMANS KORUMA TESTLERİ GEÇTİ');
}
