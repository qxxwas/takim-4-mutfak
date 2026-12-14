# Kullanım: python3 olc.py <paket.js> <etiket> [masaustu|mobil] [tum]
# Aynı senaryoyu çalıştırır ve React Profiler kancasından commit/render süreleri, kare aralıkları ve uzun görevleri JSON olarak yazar.
import json, sys, os
BURA = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright

paket, etiket = os.path.abspath(sys.argv[1]), sys.argv[2]
cihaz = sys.argv[3] if len(sys.argv) > 3 else 'masaustu'
tum = len(sys.argv) > 4 and sys.argv[4] == 'tum'
html = f"""<!doctype html><html><head><meta charset=utf-8><style>html,body{{margin:0;height:100%}}#kok{{height:100%}}</style>
<script src="file://{BURA}/kanca.js"></script>
<script>window.fetch=async()=>new Response(JSON.stringify({{hata:'olcum'}}),{{status:503,headers:{{'Content-Type':'application/json'}}}});</script>
</head><body><div id=kok></div><script src="file://{paket}"></script></body></html>"""
SAYFA = os.path.join(BURA, '_olc.html')
open(SAYFA, 'w').write(html)

OLCUM_JS = r"""
async ({ tikSayisi, aralik, izle }) => {
  const P = window.__PROFIL__;
  const karolar = [...document.querySelectorAll('[role=checkbox]')].filter((e) => e.getAttribute('aria-checked') !== 'true');
  const hedef = karolar.slice(0, tikSayisi);
  const uzun = [];
  const po = new PerformanceObserver((l) => l.getEntries().forEach((e) => uzun.push(e.duration)));
  po.observe({ type: 'longtask', buffered: false });
  P.commitler = []; P.toplam = {}; P.bolum = {}; P.kayitAcik = true;
  const kareler = [];
  let calis = true;
  const t0 = performance.now();
  const dongu = (t) => { kareler.push(t); if (calis) requestAnimationFrame(dongu); };
  requestAnimationFrame(dongu);
  const r0 = window.__reanimSayac.mapperCalisma;
  for (let i = 0; i < hedef.length; i++) {
    hedef[i].click();
    await new Promise((r) => setTimeout(r, aralik));
  }
  await new Promise((r) => setTimeout(r, izle));
  calis = false; P.kayitAcik = false; po.disconnect();
  const ar = []; for (let i = 1; i < kareler.length; i++) ar.push(kareler[i] - kareler[i - 1]);
  const sure = (kareler[kareler.length - 1] - kareler[0]) / 1000;
  return {
    tik: hedef.length,
    commitSayisi: P.commitler.length,
    commitToplamMs: P.commitler.reduce((a, c) => a + c.sure, 0),
    enUzunCommitMs: Math.max(0, ...P.commitler.map((c) => c.sure)),
    renderEdilenBilesen: P.commitler.reduce((a, c) => a + c.renderSayisi, 0),
    bilesenler: Object.entries(P.toplam).sort((a, b) => b[1].ms - a[1].ms).slice(0, 18).map(([n, v]) => ({ n, sayi: v.n, ms: +v.ms.toFixed(1) })),
    bolumler: Object.entries(P.bolum || {}).sort((a, b) => b[1].ms - a[1].ms).map(([n, v]) => ({ n, sayi: v.n, ms: +v.ms.toFixed(1) })),
    kareSayisi: ar.length,
    ortFps: ar.length / sure,
    kare25Ustu: ar.filter((x) => x > 25).length,
    kare50Ustu: ar.filter((x) => x > 50).length,
    enUzunKareMs: Math.max(...ar),
    p95KareMs: ar.slice().sort((a, b) => a - b)[Math.floor(ar.length * 0.95)],
    uzunGorevSayisi: uzun.length,
    uzunGorevToplamMs: uzun.reduce((a, b) => a + b, 0),
    mapperCalisma: window.__reanimSayac.mapperCalisma - r0,
    domDugum: document.getElementsByTagName('*').length,
    svgDugum: document.querySelectorAll('svg *').length,
  };
}
"""

with sync_playwright() as p:
    tarayici = p.chromium.launch(args=['--enable-precise-memory-info'])
    if cihaz == 'mobil':
        bag = tarayici.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=False)
    else:
        bag = tarayici.new_context(viewport={'width': 1440, 'height': 900})
    sayfa = bag.new_page()
    hatalar = []
    sayfa.on('pageerror', lambda e: hatalar.append(str(e)))
    cdp = bag.new_cdp_session(sayfa)
    cdp.send('Performance.enable')
    if cihaz == 'mobil':
        cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    t = sayfa.evaluate('performance.now()')
    sayfa.goto('file://' + SAYFA)
    sayfa.wait_for_selector('[role=checkbox]', timeout=60000)
    ilk = sayfa.evaluate("""() => ({ yukleme: performance.now(), dom: document.getElementsByTagName('*').length, svg: document.querySelectorAll('svg *').length, heap: performance.memory ? performance.memory.usedJSHeapSize/1048576 : null })""")
    sayfa.wait_for_timeout(2500)
    # Kiler ızgarasının görünür olduğu yere kaydır (sahne içi kaydırma kabı)
    sayfa.evaluate("""() => { const k = document.querySelector('[role=checkbox]'); k && k.scrollIntoView({block:'center'}); }""")
    sayfa.wait_for_timeout(600)
    if tum:
        sayfa.evaluate("""() => { const d = [...document.querySelectorAll('[role=button]')].find(e => /Tümünü göster/.test(e.textContent)); d && d.click(); }""")
        sayfa.wait_for_timeout(2500)
    sonuc = {'etiket': etiket, 'cihaz': cihaz, 'tumu': tum, 'ilk': ilk}
    sonuc['normal'] = sayfa.evaluate(OLCUM_JS, {'tikSayisi': 6, 'aralik': 700, 'izle': 1200})
    sayfa.wait_for_timeout(800)
    sonuc['hizli'] = sayfa.evaluate(OLCUM_JS, {'tikSayisi': 10, 'aralik': 60, 'izle': 1500})
    m = cdp.send('Performance.getMetrics')
    sonuc['heapMB'] = round([x['value'] for x in m['metrics'] if x['name'] == 'JSHeapUsedSize'][0] / 1048576, 1)
    sonuc['hatalar'] = hatalar[:5]
    tarayici.close()
print(json.dumps(sonuc, ensure_ascii=False))
