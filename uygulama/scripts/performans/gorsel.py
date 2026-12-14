# Görsel karşılaştırma: aynı düzenekte kiler + tezgâhın ekran görüntüsü (python3 gorsel.py <paket.js> <cikti.png> <genislik>)
import sys
from playwright.sync_api import sync_playwright
paket, cikti, en = sys.argv[1], sys.argv[2], int(sys.argv[3])
import os
BURA=os.path.dirname(os.path.abspath(__file__)); paket=os.path.abspath(paket)
html=f'<!doctype html><html><head><meta charset=utf-8><style>html,body{{margin:0;height:100%}}#kok{{height:100%}}</style><script src="file://{BURA}/kanca.js"></script><script>window.fetch=async()=>new Response("{{}}",{{status:503}});</script></head><body><div id=kok></div><script src="file://{paket}"></script></body></html>'
open(os.path.join(BURA,'_g.html'),'w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(); s=b.new_page(viewport={'width':en,'height':900}); s.emulate_media(reduced_motion='reduce')
    s.goto('file://'+os.path.join(BURA,'_g.html')); s.wait_for_selector('[role=checkbox]'); s.wait_for_timeout(2500)
    s.evaluate("""() => { const k=[...document.querySelectorAll('[role=checkbox]')]; k[0].scrollIntoView({block:'start'}); [0,3,7].forEach(i=>k[i].click()); }""")
    s.wait_for_timeout(3000)
    s.screenshot(path=cikti)
    b.close()
