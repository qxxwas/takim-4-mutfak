// Ölçüm düzeneği için react-native-reanimated'in web davranışına benzer küçük motor:
// paylaşılan değerler, bağımlılık izleme, requestAnimationFrame ile ilerleyen animasyonlar ve
// animasyonlu stillerin React render'ı olmadan doğrudan DOM'a yazılması (Reanimated web de böyle çalışır).
import * as React from 'react';
import { css, ScrollView as RNScrollView, View as RNView, Text as RNText, Pressable } from './rn.js';

let izleyici = null;
const kirliMapper = new Set();
const aktifAnim = new Set();
let kareIstendi = false;
export const sayac = { kare: 0, mapperCalisma: 0 };
if (typeof window !== 'undefined') window.__reanimSayac = sayac;

function kareIste() {
  if (kareIstendi) return;
  kareIstendi = true;
  requestAnimationFrame(kare);
}
function kare(simdi) {
  kareIstendi = false;
  sayac.kare++;
  for (const sv of [...aktifAnim]) {
    const a = sv._anim;
    if (!a) { aktifAnim.delete(sv); continue; }
    const r = a.adim(simdi);
    sv._ata(r.deger);
    if (r.bitti) {
      sv._anim = null;
      aktifAnim.delete(sv);
      a.cb?.(true);
    }
  }
  const m = [...kirliMapper];
  kirliMapper.clear();
  for (const x of m) x.calistir();
  if (aktifAnim.size || kirliMapper.size) kareIste();
}

class SV {
  constructor(v) { this._v = v; this._dinleyen = new Set(); this._anim = null; }
  get value() { if (izleyici) izleyici.add(this); return this._v; }
  set value(v) {
    if (this._anim) { const eski = this._anim; this._anim = null; aktifAnim.delete(this); eski.cb?.(false); }
    if (v && typeof v === 'object' && v.__tanim) {
      this._anim = baslat(v, this._v);
      aktifAnim.add(this);
      kareIste();
    } else this._ata(v);
  }
  _ata(v) {
    if (v === this._v) return;
    this._v = v;
    for (const m of this._dinleyen) kirliMapper.add(m);
    if (this._dinleyen.size) kareIste();
  }
  get() { return this._v; }
  set(v) { this.value = v; }
  modify(f) { this.value = f(this._v); }
}
export function useSharedValue(v) {
  const r = React.useRef(null);
  if (!r.current) r.current = new SV(v);
  React.useEffect(() => () => { const s = r.current; s._anim = null; aktifAnim.delete(s); }, []);
  return r.current;
}
export function makeMutable(v) { return new SV(v); }

// ── Animasyon tanımları ──
export function withTiming(to, cfg = {}, cb) { return { __tanim: 'timing', to, sure: cfg.duration ?? 300, easing: kolaylik(cfg.easing) ?? Easing.inOut(Easing.quad), cb }; }
export function withSpring(to, cfg = {}, cb) { return { __tanim: 'spring', to, cfg: { damping: 10, stiffness: 100, mass: 1, ...cfg }, cb }; }
export function withDelay(ms, ic) { return { __tanim: 'delay', ms, ic, cb: undefined }; }
export function withSequence(...a) { return { __tanim: 'seq', a }; }
export function withRepeat(ic, n = 2, ters = false, cb) { return { __tanim: 'repeat', ic, n, ters, cb }; }
export const withDecay = (c) => withTiming(0, { duration: 300 });
export const cancelAnimation = (sv) => { sv._anim = null; aktifAnim.delete(sv); };

function hedefle(t, to) {
  if (t.__tanim === 'timing' || t.__tanim === 'spring') return { ...t, to };
  if (t.__tanim === 'delay') return { ...t, ic: hedefle(t.ic, to) };
  return t;
}
function sonHedef(t) {
  if (t.__tanim === 'timing' || t.__tanim === 'spring') return t.to;
  if (t.__tanim === 'delay') return sonHedef(t.ic);
  if (t.__tanim === 'seq') return sonHedef(t.a[t.a.length - 1]);
  if (t.__tanim === 'repeat') return sonHedef(t.ic);
  return 0;
}
function baslat(t, from) {
  const cb = t.cb;
  if (t.__tanim === 'timing') {
    let t0 = null;
    return { cb, adim(s) { if (t0 === null) t0 = s; const p = t.sure <= 0 ? 1 : Math.min(1, (s - t0) / t.sure); return { deger: from + (t.to - from) * t.easing(p), bitti: p >= 1 }; } };
  }
  if (t.__tanim === 'spring') {
    let x = from, v = 0, son = null;
    const { damping: c, stiffness: k, mass: m } = t.cfg;
    return { cb, adim(s) {
      const dt = son === null ? 1 / 60 : Math.min(0.064, (s - son) / 1000); son = s;
      const n = 4; for (let i = 0; i < n; i++) { const a = (-k * (x - t.to) - c * v) / m; v += a * (dt / n); x += v * (dt / n); }
      const bitti = Math.abs(v) < 0.01 && Math.abs(x - t.to) < 0.01;
      return { deger: bitti ? t.to : x, bitti };
    } };
  }
  if (t.__tanim === 'delay') {
    let t0 = null, ic = null;
    return { cb: t.ic.cb, adim(s) { if (t0 === null) t0 = s; if (s - t0 < t.ms) return { deger: from, bitti: false }; if (!ic) ic = baslat({ ...t.ic, cb: undefined }, from); return ic.adim(s); } };
  }
  if (t.__tanim === 'seq') {
    let i = 0, mevcut = null, deger = from;
    return { cb: undefined, adim(s) {
      while (i < t.a.length) {
        if (!mevcut) mevcut = baslat(t.a[i], deger);
        const r = mevcut.adim(s); deger = r.deger;
        if (!r.bitti) return { deger, bitti: false };
        mevcut.cb?.(true); mevcut = null; i++;
        return { deger, bitti: i >= t.a.length };
      }
      return { deger, bitti: true };
    } };
  }
  if (t.__tanim === 'repeat') {
    let tur = 0, mevcut = null, deger = from; const bas = from; const hedef = sonHedef(t.ic);
    return { cb, adim(s) {
      if (!mevcut) { const tanim = t.ters && tur % 2 === 1 ? hedefle(t.ic, bas) : t.ic; mevcut = baslat(tanim, t.ters ? deger : bas); }
      const r = mevcut.adim(s); deger = r.deger;
      if (r.bitti) { tur++; mevcut = null; if (t.n > 0 && tur >= t.n) return { deger, bitti: true }; if (!t.ters) deger = bas; }
      return { deger, bitti: false };
    } };
  }
  return { cb, adim: () => ({ deger: from, bitti: true }) };
}

// ── Kolaylık eğrileri ──
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => { let t = x; for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; } return Y(Math.max(0, Math.min(1, t))); };
}
function kolaylik(e) { if (!e) return null; return typeof e === 'function' ? e : e.factory ? e.factory() : null; }
export const Easing = {
  linear: (t) => t, quad: (t) => t * t, cubic: (t) => t * t * t, sin: (t) => 1 - Math.cos((t * Math.PI) / 2), exp: (t) => Math.pow(2, 10 * (t - 1)), ease: bezier(0.42, 0, 1, 1),
  bezier, in: (f) => f, out: (f) => (t) => 1 - f(1 - t), inOut: (f) => (t) => (t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2),
  back: () => (t) => t, elastic: () => (t) => t, bounce: (t) => t, poly: (n) => (t) => Math.pow(t, n), circle: (t) => 1 - Math.sqrt(1 - t * t),
};
export const Extrapolation = { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' };
export const Extrapolate = Extrapolation;
export function interpolate(x, gir, cik, ek) {
  const kis = ek === 'clamp' || (ek && ek.extrapolateLeft === 'clamp');
  let i = 1;
  while (i < gir.length - 1 && x > gir[i]) i++;
  const a = gir[i - 1], b = gir[i];
  let p = b === a ? 0 : (x - a) / (b - a);
  if (kis) p = Math.max(0, Math.min(1, p));
  return cik[i - 1] + (cik[i] - cik[i - 1]) * p;
}
export function interpolateColor(x, gir, cik) { return x < (gir[0] + gir[gir.length - 1]) / 2 ? cik[0] : cik[cik.length - 1]; }
export const runOnJS = (f) => f;
export const runOnUI = (f) => f;
export const useReducedMotion = () => false;
export function useDerivedValue(f) { const sv = useSharedValue(0); sv._v = f(); return sv; }
export function useAnimatedReaction() {}
export function useAnimatedScrollHandler(h) { const r = React.useRef(h); r.current = h; return React.useCallback((e) => { const f = typeof r.current === 'function' ? r.current : r.current.onScroll; f?.(e.nativeEvent); }, []); }
export function useAnimatedRef() { return React.useRef(null); }
export function useScrollViewOffset() { return useSharedValue(0); }

// ── Animasyonlu stil ──
class Mapper {
  constructor(fn) { this.fn = fn; this.el = null; this.bag = new Set(); }
  hesapla() {
    for (const s of this.bag) s._dinleyen.delete(this);
    const onceki = izleyici; izleyici = new Set();
    let st;
    try { st = this.fn(); } finally { this.bag = izleyici; izleyici = onceki; }
    for (const s of this.bag) s._dinleyen.add(this);
    sayac.mapperCalisma++;
    return st;
  }
  calistir() {
    const st = this.hesapla();
    if (this.el) Object.assign(this.el.style, css(st));
  }
  birak() { for (const s of this.bag) s._dinleyen.delete(this); this.bag.clear(); kirliMapper.delete(this); }
}
export function useAnimatedStyle(fn) {
  const r = React.useRef(null);
  if (!r.current) r.current = { __anim: true, m: new Mapper(fn) };
  r.current.m.fn = fn;
  React.useEffect(() => () => r.current.m.birak(), []);
  return r.current;
}
export const useAnimatedProps = useAnimatedStyle;

function animIcinden(style) {
  const statik = [], anim = [];
  const gez = (s) => { if (!s) return; if (Array.isArray(s)) s.forEach(gez); else if (s.__anim) anim.push(s); else statik.push(s); };
  gez(style);
  return { statik, anim };
}
function girisCss(entering) {
  if (!entering || !entering.__yerlesim) return null;
  const d = entering._sure ?? 300, g = entering._gecikme ?? 0;
  return { animation: `rnGiris ${d}ms ease-out ${g}ms both` };
}
export function createAnimatedComponent(C) {
  return React.forwardRef(function AnimatedBilesen(p, ref) {
    const { style, entering, exiting, layout, ...rest } = p;
    const { statik, anim } = animIcinden(style);
    const ilk = {};
    for (const a of anim) Object.assign(ilk, a.m.hesapla());
    const elRef = React.useRef(null);
    React.useLayoutEffect(() => {
      const el = elRef.current;
      for (const a of anim) { a.m.el = el; }
    });
    const birlesikRef = React.useCallback((el) => { elRef.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }, [ref]);
    const giris = girisCss(entering);
    const tumStil = [...statik, ilk, giris].filter(Boolean);
    return React.createElement(C, { ...rest, ref: birlesikRef, style: typeof style === 'function' ? style : tumStil });
  });
}
const AView = createAnimatedComponent(RNView);
const AText = createAnimatedComponent(RNText);
const AScroll = createAnimatedComponent(RNScrollView);
const Animated = { View: AView, Text: AText, ScrollView: AScroll, Image: AView, createAnimatedComponent, FlatList: AScroll };
export default Animated;

// ── Yerleşim (giriş/çıkış) animasyonu kurucuları ──
function kurucu(ad) {
  const yap = (o = {}) => {
    const n = { __yerlesim: ad, ...o };
    n.delay = (ms) => yap({ ...n, _gecikme: ms });
    n.duration = (ms) => yap({ ...n, _sure: ms });
    for (const k of ['springify', 'damping', 'stiffness', 'mass', 'withCallback', 'easing', 'randomDelay', 'reduceMotion', 'withInitialValues']) n[k] = () => yap(n);
    return n;
  };
  const b = yap();
  return b;
}
export const FadeIn = kurucu('FadeIn');
export const FadeInDown = kurucu('FadeInDown');
export const FadeInUp = kurucu('FadeInUp');
export const FadeOut = kurucu('FadeOut');
export const FadeOutUp = kurucu('FadeOutUp');
export const ZoomIn = kurucu('ZoomIn');
export const ZoomOut = kurucu('ZoomOut');
export const LinearTransition = kurucu('LinearTransition');
export const Layout = LinearTransition;
export const SlideInRight = kurucu('SlideInRight');
export const SlideOutLeft = kurucu('SlideOutLeft');
export const ReduceMotion = { System: 'system', Always: 'always', Never: 'never' };
export { SV as SharedValueSinifi };
