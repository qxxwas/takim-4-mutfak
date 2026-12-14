import * as React from 'react';
const I = ({ size = 16, color }) => React.createElement('span', { style: { display: 'inline-block', width: size, height: size, borderRadius: 3, background: color, opacity: 0.35, flexShrink: 0 } });
export const Ionicons = I, MaterialIcons = I, MaterialCommunityIcons = I, Feather = I, FontAwesome = I;
