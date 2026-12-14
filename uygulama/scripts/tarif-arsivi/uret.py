#!/usr/bin/env python3
"""Tarif arşivini üretir: src/data/veri.json (500 tarif), malzemeler.json, migros-eslesme.json, benzerler.json.
- t01–t30: ilk sürümün tarifleri (ad, malzeme, gramaj, porsiyon, süre korunur; açıklayıcı alanlar eklenir)
- t31–t100: 100 tariflik sürüm (yeni.py)
- t101–t500: 500 tariflik sürüm (yeni_*.py)
Stok listesi (kullanıcı verisinin başlangıç örneği) aynen korunur.
Kullanım (proje kökünden): python3 scripts/tarif-arsivi/uret.py .   — yeniden çalıştırmak güvenlidir."""
import json, sys, os
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from katalog import KATALOG as KATALOG1, YENI_ESLESMELER
from katalog2 import KATALOG2, HAYVAN_URUNU2, ETLI2, ML_GIRDI2
KATALOG = KATALOG1 + KATALOG2
from mevcut import MEVCUT
from yeni import YENI
from yeni_turk import TURK
from yeni_italyan import ITALYAN
from yeni_asya import ASYA
from yeni_amerikan import AMERIKAN
from yeni_akdeniz import AKDENIZ
from yeni_ortadogu import ORTADOGU
from yeni_diger import DIGER
import importlib
# 1.000 tariflik sürüm (t501–t1000): dosya varsa yüklenir (kısmi üretim/denetim için)
YENI2 = []
for _ad, _liste in [('yeni2_turk1', 'TURK1'), ('yeni2_turk2', 'TURK2'), ('yeni2_italyan', 'ITALYAN2'), ('yeni2_asya', 'ASYA2'),
                    ('yeni2_amerikan', 'AMERIKAN2'), ('yeni2_akdeniz', 'AKDENIZ2'), ('yeni2_ortadogu', 'ORTADOGU2'), ('yeni2_diger', 'DIGER2')]:
    try:
        YENI2.append(getattr(importlib.import_module(_ad), _liste))
    except ModuleNotFoundError:
        pass
KISMI = os.environ.get('KISMI') == '1'

kok = sys.argv[1]
veri_yolu = os.path.join(kok, 'src/data/veri.json')
veri = json.load(open(veri_yolu, encoding='utf-8'))
# İlk sürümün 30 tarifi (ham hâli) betikle birlikte saklanır; veri.json artık yalnızca örnek stok listesini tutar.
ILK30 = json.load(open(os.path.join(os.path.dirname(__file__), 'ilk30.json'), encoding='utf-8'))

ANAHTAR = {k: (i, ad) for i, k, ad, *_ in KATALOG}
KAT = {i: dict(id=i, ad=ad, kategori=kat, birim=b, alerjenler=al, **ek) for i, k, ad, kat, b, ek, al in KATALOG}
assert len(KAT) == len(KATALOG), 'yinelenen malzeme kimliği'
assert len(ANAHTAR) == len(KATALOG), 'yinelenen malzeme anahtarı'

# Yeni tariflerde bu sıvılar ml olarak yazıldı; kanonik gram'a yoğunlukla çevrilir.
ML_GIRDI = {'M044', 'M055', 'M056', 'M057', 'M083', 'M107'} | {ANAHTAR[k][0] for k in ML_GIRDI2}
HAYVANSAL = {'Et', 'Balık'}
# Hayvansal ürün içeren (vegan olmayan) malzemeler
HAYVAN_URUNU = {'M003', 'M011', 'M012', 'M025', 'M044', 'M046', 'M057', 'M070',
                'M079', 'M080', 'M104', 'M105', 'M111', 'M119'} | {ANAHTAR[k][0] for k in HAYVAN_URUNU2}
# Et/balık kategorisinde olmadığı hâlde hayvan dokusundan elde edilenler (jelatin, bulyon, balık/istiridye sosu…)
ETLI = {ANAHTAR[k][0] for k in ETLI2}
DIYET = {'vegan', 'vejetaryen', 'glütensiz'}

MUTFAK_GRUBU = {
    'Türk': 'Türk', 'İtalyan': 'İtalyan', 'Amerikan': 'Amerikan',
    'Asya': 'Asya', 'Hint': 'Asya', 'Çin': 'Asya', 'Japon': 'Asya', 'Tay': 'Asya', 'Kore': 'Asya', 'Vietnam': 'Asya', 'Endonezya': 'Asya',
    'Akdeniz': 'Akdeniz', 'Yunan': 'Akdeniz', 'İspanyol': 'Akdeniz',
    'Orta Doğu': 'Orta Doğu', 'Lübnan': 'Orta Doğu', 'İran': 'Orta Doğu', 'Arap': 'Orta Doğu',
}
def mutfak_grubu(m): return MUTFAK_GRUBU.get(m, 'Diğer')

def otomatik_etiketler(malz, kategori, toplam_dk, ek):
    ids = [m['malzemeId'] for m in malz]
    et = any(KAT[i]['kategori'] in HAYVANSAL or i in ETLI for i in ids)
    alerj = sorted({a for i in ids for a in KAT[i]['alerjenler']})
    e = []
    if not et:
        e.append('vejetaryen')
        if not any(i in HAYVAN_URUNU for i in ids):
            e.append('vegan')
    if 'gluten' not in alerj:
        e.append('glütensiz')
    if toplam_dk <= 20:
        e.append('hızlı')
    e += [x for x in ek if x not in DIYET and x != 'hızlı']
    e.append(kategori.lower())
    return list(dict.fromkeys(e)), alerj

def saklama(t):
    """Kategori ve malzemelere göre genel saklama önerisi (gıda güvenliği için temkinli süreler)."""
    ids = {m['malzemeId'] for m in t['malzemeler']}
    kats = {KAT[i]['kategori'] for i in ids}
    k = t['kategori']
    if 'Balık' in kats:
        return 'Balık ve deniz ürünlü yemekler buzdolabında en fazla 1 gün saklanmalı; yalnızca bir kez ısıtın.'
    if k == 'Salata':
        return 'Sossuz hâli buzdolabında kapalı kapta 1 gün saklanır; sosu servisten hemen önce ekleyin.'
    if k == 'Çorba':
        return 'Soğuduktan sonra 2 saat içinde buzdolabına kaldırın; 3 gün saklanır, dondurucuda 1 ay dayanır. Bir kez kaynatarak ısıtın.'
    if k == 'Tatlı':
        if any(KAT[i]['kategori'] == 'Süt Ürünleri' and i not in {ANAHTAR[k][0] for k in ('soyasutu', 'bademsutu', 'yulafsutu')} for i in ids) or 'M011' in ids:
            return 'Sütlü tatlılar buzdolabında kapalı kapta 2–3 gün saklanır.'
        return 'Kapalı kapta serin yerde 2 gün, buzdolabında 4 gün saklanabilir.'
    if k == 'Hamur İşi':
        return 'Oda sıcaklığında kapalı kapta 1 gün, buzdolabında 3 gün saklanır; fırında ısıtmak çıtırlığı geri getirir.'
    if k == 'Atıştırmalık':
        if t['pisirmeSuresi'] >= 20 and not (ids & {'M025', 'M044', 'M011'}):
            return 'Tamamen soğuduktan sonra kapalı kapta oda sıcaklığında 2–3 gün saklanabilir.'
        return 'Hazırlandığı gün tüketilmesi önerilir; artanı buzdolabında 1 gün saklayın.'
    if k == 'Kahvaltı':
        return 'Taze tüketilmesi önerilir; artanı buzdolabında en fazla 1 gün saklayın.'
    if k in ('Pilav', 'Makarna'):
        return 'Hızla soğutup buzdolabında 2 gün saklayın; ısıtırken birkaç kaşık su ekleyin ve bir kez ısıtın.'
    if k == 'Meze':
        return 'Buzdolabında kapalı kapta 2–3 gün saklanır; yoğurtlu mezeler 2 gün içinde tüketilmelidir.'
    if 'Et' in kats:
        return 'Buzdolabında 2–3 gün, dondurucuda 2 ay saklanabilir; bir kez ısıtın.'
    return 'Buzdolabında kapalı kapta 3 gün saklanabilir; zeytinyağlılar soğuk servis edilir.'

def metin_yap(ad, malz, adimlar, alerj):
    m = ', '.join(f"{x['ad']} {x['gram']}g" for x in malz)
    return f"{ad}: {' '.join(adimlar)} Malzeme: {m}." + (f" Alerjen: {', '.join(alerj)}." if alerj else '')

def malzeme_ayristir(mstr, kaynak):
    malz = []
    for parca in mstr.split():
        k, g = parca.split(':')
        assert k in ANAHTAR, (kaynak, 'bilinmeyen malzeme anahtarı', k)
        i, mad = ANAHTAR[k]
        adet = g.endswith('a')  # "lavas:3a" = 3 adet; adet ağırlığıyla grama çevrilir
        g = float(g[:-1] if adet else g)
        assert g > 0, (kaynak, k, 'miktar 0')
        if adet:
            assert KAT[i].get('adetGram'), (kaynak, k, 'adet girişi için adetGram yok')
            g = g * KAT[i]['adetGram']
        elif i in ML_GIRDI:
            g = g * KAT[i]['yogunluk']
        elif KAT[i]['birim'] == 'adet':
            assert g >= 20, (kaynak, k, g, 'adet birimli malzemede gram çok küçük; adet için "Na" yazın')
        malz.append({'ad': mad, 'gram': int(round(g)), 'malzemeId': i})
    return malz

KAYNAK = "Mutfakta Ne Var tarif arşivi — klasik tarif; gramajlar standart ev ölçülerinden gram'a çevrildi"
tarifler = []
# 1) İlk 30: korunur + zenginleştirilir
for t in [x for x in ILK30 if x['id'] in MEVCUT]:
    mutfak, hz, ps, zor, adim, puf, alt = MEVCUT[t['id']]
    assert hz + ps == t['hazirlamaSuresi'], (t['id'], hz, ps, t['hazirlamaSuresi'])
    yeni_t = dict(t)
    yeni_t.update(mutfak=mutfak, hazirlikSuresi=hz, pisirmeSuresi=ps, zorluk=zor, adimlar=adim, pufNoktalari=puf, alternatifler=alt)
    ekler = [x for x in t['etiketler']]
    oto, _ = otomatik_etiketler(t['malzemeler'], t['kategori'], t['hazirlamaSuresi'], [])
    for x in oto:
        if x in DIYET | {'hızlı'} and x not in ekler:
            ekler.append(x)
    yeni_t['etiketler'] = ekler
    tarifler.append(yeni_t)

def ekle(tid, ad, kat, mutfak, por, hz, ps, zor, malz, adim, puf, alt, acik, ek):
    toplam = hz + ps
    etiket, alerj = otomatik_etiketler(malz, kat, toplam, ek)
    tarifler.append({
        'id': tid, 'ad': ad, 'kategori': kat, 'porsiyonSayisi': por, 'hazirlamaSuresi': toplam,
        'metin': metin_yap(ad, malz, adim, alerj), 'malzemeler': malz, 'alerjenler': alerj,
        'aciklama': acik, 'kaynak': KAYNAK, 'etiketler': etiket,
        'mutfak': mutfak, 'hazirlikSuresi': hz, 'pisirmeSuresi': ps, 'zorluk': zor,
        'adimlar': adim, 'pufNoktalari': puf, 'alternatifler': alt,
    })

# 2) t31–t100
for (tid, ad, kat, mutfak, por, hz, ps, zor, mstr, adim, puf, alt, acik, ek) in YENI:
    ekle(tid, ad, kat, mutfak, por, hz, ps, zor, malzeme_ayristir(mstr, tid), adim, puf, alt, acik, ek)

# 3) t101–t500
HEDEF_TOPLAM = 1000
GRUP_HEDEF = {'Türk': 360, 'İtalyan': 115, 'Asya': 135, 'Amerikan': 75, 'Akdeniz': 105, 'Orta Doğu': 85, 'Diğer': 125}
ZORLUK = {'K': 'Kolay', 'O': 'Orta', 'Z': 'Zor', 'Kolay': 'Kolay', 'Orta': 'Orta', 'Zor': 'Zor'}
sira = 101
for liste in (TURK, ITALYAN, ASYA, AMERIKAN, AKDENIZ, ORTADOGU, DIGER, *YENI2):
    for r in liste:
        ad, kat, mutfak, por, hz, ps, zor, mstr, adimstr, puf, alt, acik, ek = r
        tid = f't{sira}'
        sira += 1
        adim = [x.strip().rstrip('.') + '.' for x in adimstr.split('|') if x.strip()]
        ekl = [x for x in ek.split(',') if x] if isinstance(ek, str) else list(ek)
        ekle(tid, ad, kat, mutfak, por, hz, ps, ZORLUK[zor], malzeme_ayristir(mstr, ad), adim, [puf], [alt], acik, ekl)

for t in tarifler:
    t['mutfakGrubu'] = mutfak_grubu(t['mutfak'])
    t['saklama'] = saklama(t)

# ── Doğrulama ──
ids = [t['id'] for t in tarifler]
assert len(set(ids)) == len(ids) and (KISMI or len(ids) == HEDEF_TOPLAM), len(ids)
adlar = Counter(t['ad'].lower() for t in tarifler)
assert not [a for a, n in adlar.items() if n > 1], [a for a, n in adlar.items() if n > 1]
imzalar = Counter(tuple(sorted(m['malzemeId'] for m in t['malzemeler'])) for t in tarifler)
_cift = [k for k, n in imzalar.items() if n > 1]
assert not _cift, ("aynı malzeme seti", [[t["id"] + " " + t["ad"] for t in tarifler if tuple(sorted(m["malzemeId"] for m in t["malzemeler"])) == k] for k in _cift])
for t in tarifler:
    mids = [m['malzemeId'] for m in t['malzemeler']]
    assert len(mids) == len(set(mids)), (t['id'], t['ad'], 'aynı malzeme iki kez')
    assert len(mids) >= 2, (t['id'], t['ad'])
    for m in t['malzemeler']:
        assert m['malzemeId'] in KAT, (t['id'], m)
        assert 0 < m['gram'] <= 3000, (t['id'], t['ad'], m)
        if KAT[m['malzemeId']]['kategori'] == 'Baharat':
            assert m['gram'] <= 6 * t['porsiyonSayisi'] + 6, (t['id'], t['ad'], m, 'baharat çok fazla')
    assert t['zorluk'] in ('Kolay', 'Orta', 'Zor')
    assert 1 <= t['porsiyonSayisi'] <= 16 and t['hazirlamaSuresi'] > 0 and t['adimlar']

grup = Counter(t['mutfakGrubu'] for t in tarifler)
assert KISMI or dict(grup) == GRUP_HEDEF, grup

# ── Çıktı: özet indeks (uygulama paketine girer) + parçalı detay dosyaları (ihtiyaç anında yüklenir) ──
import hashlib, glob
PARCA = 50  # parça başına tarif
DETAY_ALAN = ('aciklama', 'adimlar', 'pufNoktalari', 'alternatifler', 'saklama', 'kaynak')
INDEKS_ALAN = ('id', 'ad', 'kategori', 'mutfak', 'mutfakGrubu', 'porsiyonSayisi', 'hazirlamaSuresi', 'hazirlikSuresi',
               'pisirmeSuresi', 'zorluk', 'alerjenler', 'etiketler')
indeks, parcalar = [], {}
for i, t in enumerate(tarifler):
    p = i // PARCA
    k = {a: t[a] for a in INDEKS_ALAN}
    k['m'] = [[m['malzemeId'], m['gram']] for m in t['malzemeler']]
    k['p'] = p
    indeks.append(k)
    parcalar.setdefault(p, {})[t['id']] = {a: t[a] for a in DETAY_ALAN if t.get(a) not in (None, '', [])}
detay_dizin = os.path.join(kok, 'public/tarif-detay')
os.makedirs(detay_dizin, exist_ok=True)
for f in glob.glob(os.path.join(detay_dizin, '*.json')):
    os.remove(f)
for p, d in parcalar.items():
    json.dump(d, open(os.path.join(detay_dizin, f'{p:03d}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
govde = json.dumps(indeks, ensure_ascii=False, separators=(',', ':'))
detay_ozet = hashlib.sha1(json.dumps(parcalar, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:10]
open(os.path.join(kok, 'src/data/tarifler.json'), 'w', encoding='utf-8').write(
    '{"surum":"%s","parcaBoyutu":%d,"tarifler":%s}' % (detay_ozet, PARCA, govde))
# Yerel (iOS/Android) derleme için parçaları statik içe aktaran dosya; web sürümü fetch kullanır (detayKaynak.web.ts).
satirlar = ["// OTOMATİK ÜRETİLDİ (scripts/tarif-arsivi/uret.py) — elle düzenlemeyin.",
            "// Yerel uygulamada tarif detay parçaları pakete gömülüdür; web'de detayKaynak.web.ts ağdan yükler.",
            "import type { TarifDetay } from './tarifVeri';"]
for p in sorted(parcalar):
    satirlar.append(f"import p{p:03d} from '../../public/tarif-detay/{p:03d}.json';")
satirlar.append('const PARCALAR: Record<number, Record<string, TarifDetay>> = {')
for p in sorted(parcalar):
    satirlar.append(f'  {p}: p{p:03d} as Record<string, TarifDetay>,')
satirlar += ['};', 'export async function detayParcasiYukle(parca: number): Promise<Record<string, TarifDetay>> {',
             '  const d = PARCALAR[parca];', "  if (!d) throw new Error('Tarif detay parçası bulunamadı: ' + parca);", '  return d;', '}', '']
open(os.path.join(kok, 'src/lib/detayKaynak.ts'), 'w', encoding='utf-8').write('\n'.join(satirlar))
# veri.json yalnızca örnek stok listesini tutar (kullanıcı verisinin başlangıç örneği; korunur)
veri = {'stok': veri['stok']}
json.dump(veri, open(veri_yolu, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

json.dump({
    '_aciklama': 'Malzeme kataloğu. Tarif miktarları her zaman gram cinsindendir (kanonik). birim yalnızca gösterimdir: ml için yogunluk (g/ml), adet için adetGram ile çevrilir. Stok miktarı ve fiyat burada TUTULMAZ.',
    'malzemeler': list(KAT.values()),
}, open(os.path.join(kok, 'src/data/malzemeler.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

es_yolu = os.path.join(kok, 'src/data/migros-eslesme.json')
es = json.load(open(es_yolu, encoding='utf-8'))
var = {(u['malzemeId'], u['url']) for u in es['urunler']}
from katalog2 import YENI_ESLESMELER2
for u in YENI_ESLESMELER + YENI_ESLESMELER2:
    assert u['url'].startswith('https://www.migros.com.tr/') and '-p-' in u['url']
    if (u['malzemeId'], u['url']) not in var:
        es['urunler'].append(u)
json.dump(es, open(es_yolu, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

TEMEL = {'M005', 'M006'}
def kume(t): return {m['malzemeId'] for m in t['malzemeler']} - TEMEL
benz = {}
for a in tarifler:
    ka = kume(a)
    puanlar = []
    for b in tarifler:
        if a is b: continue
        kb = kume(b)
        j = len(ka & kb) / max(1, len(ka | kb))
        p = j + (0.25 if a['kategori'] == b['kategori'] else 0) + (0.05 if a['mutfak'] == b['mutfak'] else 0)
        puanlar.append((-p, b['id']))
    benz[a['id']] = [i for _, i in sorted(puanlar)[:3]]
json.dump(benz, open(os.path.join(kok, 'src/data/benzerler.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('tarif', len(tarifler), 'malzeme', len(KAT), 'eşleşme', len(es['urunler']))
print('mutfak grubu', dict(grup))
print('kategori', dict(Counter(t['kategori'] for t in tarifler)))
print('vegan', sum('vegan' in t['etiketler'] for t in tarifler), 'vejetaryen', sum('vejetaryen' in t['etiketler'] for t in tarifler))
kullanilan = {m['malzemeId'] for t in tarifler for m in t['malzemeler']}
print('kullanılmayan malzeme:', sorted(set(KAT) - kullanilan))
