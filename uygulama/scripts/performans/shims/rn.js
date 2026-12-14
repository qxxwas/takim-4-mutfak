// Ölçüm düzeneği için react-native → DOM köprüsü (react-native-web'in davranışına yakın; yalnızca ölçüm içindir).
import * as React from 'react';

const UNITLESS = new Set(['flex', 'flexGrow', 'flexShrink', 'opacity', 'zIndex', 'fontWeight', 'aspectRatio', 'scale', 'scaleX', 'scaleY']);
export function flatten(s) {
  if (!s) return {};
  if (Array.isArray(s)) return Object.assign({}, ...s.map(flatten));
  if (typeof s === 'object' && s.__anim) return {};
  return s;
}
function trf(t) {
  if (!Array.isArray(t)) return t;
  return t
    .map((o) => {
      const k = Object.keys(o)[0];
      const v = o[k];
      if (k.startsWith('translate')) return `${k}(${typeof v === 'number' ? v + 'px' : v})`;
      if (k.startsWith('rotate') || k.startsWith('skew')) return `${k}(${v})`;
      return `${k}(${v})`;
    })
    .join(' ');
}
export function css(st) {
  const s = flatten(st);
  const o = {};
  for (const k in s) {
    let v = s[k];
    if (v === undefined || v === null) continue;
    switch (k) {
      case 'paddingHorizontal': o.paddingLeft = o.paddingLeft ?? v; o.paddingRight = o.paddingRight ?? v; continue;
      case 'paddingVertical': o.paddingTop = o.paddingTop ?? v; o.paddingBottom = o.paddingBottom ?? v; continue;
      case 'marginHorizontal': o.marginLeft = v; o.marginRight = v; continue;
      case 'marginVertical': o.marginTop = v; o.marginBottom = v; continue;
      case 'flex':
        if (typeof v === 'number') { o.flexGrow = v; o.flexShrink = 1; o.flexBasis = v > 0 ? '0%' : 'auto'; }
        continue;
      case 'transform': o.transform = trf(v); continue;
      case 'shadowColor': case 'shadowOffset': case 'shadowOpacity': case 'shadowRadius': case 'elevation':
        o.boxShadow = '0 6px 18px rgba(0,0,0,0.12)'; continue;
      case 'textAlignVertical': case 'includeFontPadding': continue;
    }
    if (typeof v === 'number' && !UNITLESS.has(k)) v = v + 'px';
    o[k] = v;
  }
  return o;
}

const temelStil = `
.rn-v{display:flex;flex-direction:column;align-items:stretch;flex-shrink:0;position:relative;min-height:0;min-width:0;border:0 solid black;box-sizing:border-box;margin:0;padding:0;}
.rn-t{display:inline;white-space:pre-wrap;box-sizing:border-box;font:14px system-ui;margin:0;padding:0;border:0 solid black;}
.rn-sv{overflow:auto}
@keyframes rnGiris{from{opacity:0}to{opacity:1}}
`;
if (typeof document !== 'undefined' && !document.getElementById('rn-shim')) {
  const e = document.createElement('style');
  e.id = 'rn-shim';
  e.textContent = temelStil;
  document.head.appendChild(e);
}

function olcumEkle(el) {
  if (el && !el.measureInWindow) {
    el.measureInWindow = (cb) => { const r = el.getBoundingClientRect(); cb(r.left, r.top, r.width, r.height); };
    el.measure = (cb) => { const r = el.getBoundingClientRect(); cb(0, 0, r.width, r.height, r.left, r.top); };
  }
}
export function useBirlesikRef(ref) {
  return React.useCallback(
    (el) => {
      olcumEkle(el);
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref]
  );
}

function domProps(p) {
  const o = {};
  if (p.accessibilityLabel) o['aria-label'] = p.accessibilityLabel;
  if (p.accessibilityRole) o.role = p.accessibilityRole;
  if (p.pointerEvents) o.style = { pointerEvents: p.pointerEvents === 'box-none' ? 'none' : p.pointerEvents };
  if (p.testID) o['data-testid'] = p.testID;
  if (p.nativeID) o.id = p.nativeID;
  return o;
}
function layoutGozlemci(el, onLayout) {
  if (!el || !onLayout || typeof ResizeObserver === 'undefined') return () => {};
  const ro = new ResizeObserver(() => {
    const r = el.getBoundingClientRect();
    onLayout({ nativeEvent: { layout: { x: el.offsetLeft, y: el.offsetTop, width: r.width, height: r.height } } });
  });
  ro.observe(el);
  return () => ro.disconnect();
}

export const View = React.forwardRef(function View(p, ref) {
  const ic = React.useRef(null);
  const birlesik = useBirlesikRef(ref);
  const r = React.useCallback((el) => { ic.current = el; birlesik(el); }, [birlesik]);
  const onLayout = p.onLayout;
  const lr = React.useRef(onLayout);
  lr.current = onLayout;
  const varLayout = !!onLayout;
  React.useEffect(() => (varLayout ? layoutGozlemci(ic.current, (e) => lr.current?.(e)) : undefined), [varLayout]);
  const d = domProps(p);
  return React.createElement(
    'div',
    { ref: r, className: 'rn-v', ...d, style: { ...css(p.style), ...(d.style || {}) }, onMouseEnter: p.onMouseEnter, onMouseLeave: p.onMouseLeave },
    p.children
  );
});
export const Text = React.forwardRef(function Text(p, ref) {
  const r = useBirlesikRef(ref);
  const st = css(p.style);
  if (p.numberOfLines === 1) Object.assign(st, { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' });
  return React.createElement('span', { ref: r, className: 'rn-t', style: st, ...domProps(p) }, p.children);
});
export const Pressable = React.forwardRef(function Pressable(p, ref) {
  const [hov, setHov] = React.useState(false);
  const [bas, setBas] = React.useState(false);
  const ic = React.useRef(null);
  const birlesik = useBirlesikRef(ref);
  const r = React.useCallback((el) => { ic.current = el; birlesik(el); }, [birlesik]);
  const lr = React.useRef(p.onLayout);
  lr.current = p.onLayout;
  const varLayout = !!p.onLayout;
  React.useEffect(() => (varLayout ? layoutGozlemci(ic.current, (e) => lr.current?.(e)) : undefined), [varLayout]);
  const durum = { hovered: hov, pressed: bas, focused: false };
  const st = typeof p.style === 'function' ? p.style(durum) : p.style;
  const ch = typeof p.children === 'function' ? p.children(durum) : p.children;
  return React.createElement(
    'div',
    {
      ref: r,
      className: 'rn-v',
      ...domProps(p),
      tabIndex: p.focusable === false ? undefined : 0,
      style: { ...css(st), cursor: 'pointer' },
      onClick: p.disabled ? undefined : (e) => p.onPress?.(e),
      onMouseEnter: (e) => { setHov(true); p.onHoverIn?.(e); },
      onMouseLeave: (e) => { setHov(false); p.onHoverOut?.(e); },
      onMouseDown: (e) => { setBas(true); p.onPressIn?.(e); },
      onMouseUp: (e) => { setBas(false); p.onPressOut?.(e); },
      onFocus: p.onFocus,
      onBlur: p.onBlur,
    },
    ch
  );
});
export const TouchableOpacity = Pressable;
export const ScrollView = React.forwardRef(function ScrollView(p, ref) {
  const ic = React.useRef(null);
  const birlesik = useBirlesikRef(ref);
  const r = React.useCallback(
    (el) => {
      ic.current = el;
      if (el) {
        el.scrollTo = ((orig) => (o) => (typeof o === 'object' && o && 'y' in o ? orig.call(el, { top: o.y, left: o.x ?? 0 }) : orig.call(el, o)))(HTMLElement.prototype.scrollTo);
        el.scrollToEnd = () => el.scrollTo({ top: el.scrollHeight });
      }
      birlesik(el);
    },
    [birlesik]
  );
  const yatay = p.horizontal;
  const onScroll = p.onScroll;
  return React.createElement(
    'div',
    {
      ref: r,
      className: 'rn-v rn-sv',
      style: { ...css(p.style), overflowX: yatay ? 'auto' : 'hidden', overflowY: yatay ? 'hidden' : p.scrollEnabled === false ? 'visible' : 'auto' },
      onScroll: onScroll ? (e) => onScroll({ nativeEvent: { contentOffset: { x: e.currentTarget.scrollLeft, y: e.currentTarget.scrollTop } } }) : undefined,
    },
    React.createElement('div', { className: 'rn-v', style: { ...css(p.contentContainerStyle), flexDirection: yatay ? 'row' : css(p.contentContainerStyle).flexDirection } }, p.children)
  );
});
export const TextInput = React.forwardRef(function TextInput(p, ref) {
  const r = useBirlesikRef(ref);
  return React.createElement('input', {
    ref: r,
    value: p.value,
    placeholder: p.placeholder,
    'aria-label': p.accessibilityLabel,
    style: css(p.style),
    onChange: (e) => p.onChangeText?.(e.target.value),
    onFocus: p.onFocus,
    onBlur: p.onBlur,
    onKeyDown: (e) => {
      p.onKeyPress?.({ nativeEvent: { key: e.key } });
      if (e.key === 'Enter') p.onSubmitEditing?.();
    },
  });
});
export const Image = React.forwardRef(function Image(p, ref) {
  const r = useBirlesikRef(ref);
  const src = p.source?.uri ?? (typeof p.source === 'string' ? p.source : undefined);
  return React.createElement('img', { ref: r, src, alt: p.accessibilityLabel ?? '', style: css(p.style) });
});
export function FlatList(p) {
  const { data = [], renderItem, keyExtractor, ListHeaderComponent, ListEmptyComponent, ListFooterComponent } = p;
  const H = ListHeaderComponent ? (React.isValidElement(ListHeaderComponent) ? ListHeaderComponent : React.createElement(ListHeaderComponent)) : null;
  return React.createElement(
    ScrollView,
    { style: p.style, contentContainerStyle: p.contentContainerStyle, onScroll: p.onScroll },
    H,
    data.length ? data.slice(0, p.initialNumToRender ?? 10).map((item, index) => React.createElement(React.Fragment, { key: keyExtractor ? keyExtractor(item, index) : index }, renderItem({ item, index }))) : ListEmptyComponent ? React.createElement(ListEmptyComponent) : null,
    ListFooterComponent ? (React.isValidElement(ListFooterComponent) ? ListFooterComponent : React.createElement(ListFooterComponent)) : null
  );
}
export const Modal = ({ visible, children }) => (visible ? React.createElement('div', { className: 'rn-v', style: { position: 'fixed', inset: 0, zIndex: 100 } }, children) : null);
export const ActivityIndicator = () => React.createElement('div', { className: 'rn-v' });
export const Switch = () => React.createElement('input', { type: 'checkbox' });

export const StyleSheet = { create: (o) => o, flatten, absoluteFillObject: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }, hairlineWidth: 1 };
export const Platform = { OS: 'web', select: (o) => ('web' in o ? o.web : o.default) };
export function useWindowDimensions() {
  const [b, setB] = React.useState(() => ({ width: window.innerWidth, height: window.innerHeight, scale: 1, fontScale: 1 }));
  React.useEffect(() => {
    const f = () => setB({ width: window.innerWidth, height: window.innerHeight, scale: 1, fontScale: 1 });
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return b;
}
export const Dimensions = { get: () => ({ width: window.innerWidth, height: window.innerHeight }), addEventListener: () => ({ remove() {} }) };
export const useColorScheme = () => 'light';
export const Appearance = { getColorScheme: () => 'light', addChangeListener: () => ({ remove() {} }) };
export const AccessibilityInfo = { isReduceMotionEnabled: () => Promise.resolve(false), addEventListener: () => ({ remove() {} }), announceForAccessibility() {} };
export const Alert = { alert() {} };
export const Linking = { openURL: async () => {} };
export const Share = { share: async () => ({}) };
export const Keyboard = { dismiss() {} };
export const InteractionManager = { runAfterInteractions: (f) => { const t = setTimeout(f, 0); return { cancel: () => clearTimeout(t) }; } };
export const I18nManager = { isRTL: false };

// React Native'in eski Animated API'si (yalnızca animasyon.ts kullanır): değerler hemen hedefe atlar.
class Deger {
  constructor(v) { this._v = v; }
  setValue(v) { this._v = v; }
  interpolate() { return this; }
}
const anim = (v, c) => ({ start: (cb) => { v.setValue(c.toValue); cb?.({ finished: true }); }, stop() {} });
export const Animated = {
  Value: Deger,
  View,
  Text,
  timing: anim,
  spring: anim,
  parallel: (a) => ({ start: (cb) => { a.forEach((x) => x.start()); cb?.({ finished: true }); } }),
  sequence: (a) => ({ start: (cb) => { a.forEach((x) => x.start()); cb?.({ finished: true }); } }),
  loop: (a) => ({ start() {}, stop() {} }),
  createAnimatedComponent: (c) => c,
};
export default { View, Text, Pressable, ScrollView, StyleSheet, Platform };
