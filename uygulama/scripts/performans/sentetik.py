# Yalnızca ölçüm için sentetik ölçek verisi: 5.000 tarif / 1.000 malzeme (uygulamaya GİRMEZ).
# Mevcut 1.000 tarif 5 kez çoğaltılır; kopyalarda malzemelerin bir kısmı sentetik malzemelerle (S0001…) değiştirilir.
import json, sys, shutil, os
kaynak, hedef = sys.argv[1], sys.argv[2]
if os.path.exists(hedef): shutil.rmtree(hedef)
shutil.copytree(kaynak, hedef)
t = json.load(open(f'{kaynak}/data/tarifler.json'))
m = json.load(open(f'{kaynak}/data/malzemeler.json'))
kat = m['malzemeler']
gercek = len(kat)
sent = []
for i in range(1000 - gercek):
    o = kat[i % gercek]
    sent.append({**{k: v for k, v in o.items() if k not in ('id', 'ad')}, 'id': f'S{i+1:04d}', 'ad': f"{o['ad']} {i // gercek + 2}"})
m['malzemeler'] = kat + sent
idler = [x['id'] for x in kat]
yeni = list(t['tarifler'])
for k in range(1, 5):
    for j, r in enumerate(t['tarifler']):
        mm = []
        for q, (mid, g) in enumerate(r['m']):
            if (q + j + k) % 2 == 0 and sent:
                s = sent[(idler.index(mid) + k * 97 + j) % len(sent)]['id'] if mid in idler else mid
                if s not in [x[0] for x in mm]: mid = s
            if mid not in [x[0] for x in mm]: mm.append([mid, g])
        yeni.append({**r, 'id': f"s{k}-{r['id']}", 'ad': f"{r['ad']} ({k+1})", 'm': mm})
t['tarifler'] = yeni
json.dump(t, open(f'{hedef}/data/tarifler.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(m, open(f'{hedef}/data/malzemeler.json', 'w'), ensure_ascii=False)
print(len(yeni), 'tarif', len(m['malzemeler']), 'malzeme')
