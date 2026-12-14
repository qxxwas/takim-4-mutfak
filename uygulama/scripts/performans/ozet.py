import json,sys
for f in sys.argv[1:]:
  d=json.load(open(f)); print(f, 'hata:',d['hatalar'], 'ilk:',{k:round(v,1) for k,v in d['ilk'].items() if v is not None}, 'heap',d['heapMB'])
  for k in ['normal','hizli']:
    x=d[k]; print(' ',k,'tık',x['tik'],'commit',x['commitSayisi'],'toplamMs',round(x['commitToplamMs']),'maksCommit',round(x['enUzunCommitMs'],1),'render',x['renderEdilenBilesen'],'fps',round(x['ortFps'],1),'kare>25ms',x['kare25Ustu'],'>50',x['kare50Ustu'],'maksKare',round(x['enUzunKareMs'],1),'p95',round(x['p95KareMs'],1),'uzunGörev',x['uzunGorevSayisi'],round(x['uzunGorevToplamMs']), 'dom',x['domDugum'],'svg',x['svgDugum'])
    print('   bölüm:',[(b['n'],b['sayi'],b['ms']) for b in x['bolumler'][:8]])
