import * as React from 'react';
import { css, useBirlesikRef } from './rn.js';
const mk = (tag) => React.forwardRef(function S(p, ref) {
  const { style, children, onPress, ...rest } = p;
  return React.createElement(tag, { ...rest, ref, style: style ? css(style) : undefined, onClick: onPress }, children);
});
const Svg = React.forwardRef(function Svg(p, ref) {
  const r = useBirlesikRef(ref);
  const { style, children, width, height, viewBox, preserveAspectRatio } = p;
  return React.createElement('svg', { ref: r, width, height, viewBox, preserveAspectRatio, xmlns: 'http://www.w3.org/2000/svg', style: { ...css(style), display: 'block', flexShrink: 0 } }, children);
});
export default Svg;
export { Svg };
export const Circle = mk('circle'), Ellipse = mk('ellipse'), G = mk('g'), Path = mk('path'), Rect = mk('rect'), Line = mk('line'), Polygon = mk('polygon'), Polyline = mk('polyline'),
  Defs = mk('defs'), LinearGradient = mk('linearGradient'), RadialGradient = mk('radialGradient'), Stop = mk('stop'), ClipPath = mk('clipPath'), Mask = mk('mask'), Text = mk('text'), TSpan = mk('tspan'), Use = mk('use'), Image = mk('image'), Pattern = mk('pattern');
