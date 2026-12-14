// React DevTools Profiler'ın kullandığı kanca: her commit'te hangi bileşenin render edildiğini (PerformedWork bayrağı)
// ve kendi süresini (actualDuration − çocukların actualDuration'ı) toplar.
(function () {
  const kayit = (window.__PROFIL__ = { commitler: [], toplam: {}, kayitAcik: false });
  function ad(f) {
    const t = f.type;
    if (!t || typeof t === 'string') return null;
    if (typeof t === 'function') return t.displayName || t.name || 'anonim';
    if (t.render) return t.displayName || t.render.displayName || t.render.name || 'forwardRef';
    if (t.type) return (t.type.displayName || t.type.name || (t.type.render && t.type.render.name) || 'memo');
    return null;
  }
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    renderers: new Map(),
    inject(r) { this.renderers.set(1, r); return 1; },
    checkDCE() {},
    onScheduleFiberRoot() {},
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    onCommitFiberRoot(id, root) {
      if (!kayit.kayitAcik) return;
      const bilesen = {};
      let say = 0;
      const BOLUM = /^(Hero|TarifStudyosu|Kiler\d*|Tezgah|Kase|TarifSonuclari|MutfakDurumu|NasilCalisir|Altbilgi|MobilKaseCubugu|UcanParca|Gezinme|OlusturButonu)$/;
      // DevTools ile aynı kural: çocuk işaretçisi değişmeyen alt ağaç atlanmıştır (bailout), içine girilmez.
      const yuru = (f, bol) => {
        for (let c = f.child; c; c = c.sibling) ziyaret(c, bol);
      };
      const ziyaret = (f, bol0) => {
        const n = ad(f);
        const bol = n && BOLUM.test(n) ? n : bol0;
        const calisti = f.alternate === null || (f.flags & 1) === 1;
        const altDegisti = f.alternate === null || f.child !== f.alternate.child;
        if (n && calisti) {
          let cocuk = 0;
          if (altDegisti) for (let c = f.child; c; c = c.sibling) if (c.alternate === null || (c.flags & 1) === 1 || c.child !== (c.alternate && c.alternate.child)) cocuk += c.actualDuration || 0;
          const oz = Math.max(0, (f.actualDuration || 0) - cocuk);
          const b = (bilesen[n] = bilesen[n] || { n: 0, ms: 0 });
          b.n++; b.ms += oz; say++;
          const t = (kayit.toplam[n] = kayit.toplam[n] || { n: 0, ms: 0 });
          t.n++; t.ms += oz;
          const bb = ((kayit.bolum = kayit.bolum || {})[bol] = kayit.bolum[bol] || { n: 0, ms: 0 });
          bb.n++; bb.ms += oz;
        }
        if (altDegisti) yuru(f, bol);
      };
      const r = root.current;
      if (!r.alternate || r.child !== r.alternate.child) yuru(r, 'kok');
      kayit.commitler.push({ t: performance.now(), sure: root.current.actualDuration || 0, renderSayisi: say });
    },
  };
})();
