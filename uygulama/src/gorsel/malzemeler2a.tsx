// M120–M177: sebzeler, taze otlar ve meyveler için özgün çizimler (100x100).
import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C, Demet, Golge, Kavanoz, Parlak, Yuvarlak, lg, rg } from './cizimTemel';

type Cizim = (p: { b: number }) => ReactElement;

const Bamya: Cizim = ({ b }) => (
  <C b={b} defs={lg('r120', [[0, '#9CCB6A'], [1, '#4E8A2E']], '1', '0')}>
    <Golge rx={36} />
    {[[-28, 36, 60], [-8, 50, 56], [14, 62, 62]].map(([a, x, y], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x - 6} ${y - 24} C${x - 8} ${y - 4} ${x - 4} ${y + 16} ${x} ${y + 26} C${x + 4} ${y + 16} ${x + 8} ${y - 4} ${x + 6} ${y - 24} Z`} fill="url(#r120)" />
        <Path d={`M${x - 2} ${y - 22} L${x} ${y + 22} M${x + 3} ${y - 22} L${x + 1} ${y + 20}`} stroke="#3E6E24" strokeOpacity={0.5} strokeWidth={0.8} />
        <Rect x={x - 5} y={y - 30} width={10} height={7} rx={2} fill="#6E8A3A" />
      </G>
    ))}
  </C>
);
const Kuskonmaz: Cizim = ({ b }) => (
  <C b={b} defs={lg('r121', [[0, '#B8D88A'], [1, '#5E9238']], '1', '0')}>
    <Golge rx={30} />
    {[30, 40, 50, 60, 70].map((x, i) => (
      <G key={i} transform={`rotate(${(i - 2) * 6} ${x} 86)`}>
        <Rect x={x - 3} y={22} width={6} height={64} rx={3} fill="url(#r121)" />
        <Path d={`M${x - 3} 26 C${x - 3} 16 ${x + 3} 16 ${x + 3} 26 Z`} fill="#6E7E3A" />
        {[40, 54, 68].map((y) => <Path key={y} d={`M${x - 3} ${y} l3 -3 l3 3`} stroke="#4E7A2E" strokeWidth={1} fill="none" />)}
      </G>
    ))}
    <Rect x="26" y="60" width="48" height="6" rx="2" fill="#A8703A" />
  </C>
);
const Pancar: Cizim = ({ b }) => (
  <C b={b} defs={rg('r122', [[0, '#C2406A'], [0.6, '#7E1A3E'], [1, '#4A0A22']])}>
    <Golge rx={30} />
    <Path d="M46 30 L36 6 M50 30 L52 4 M54 30 L66 8" stroke="#A8304A" strokeWidth={3} strokeLinecap="round" />
    <Path d="M32 8 C26 -2 42 0 38 8 Z M48 6 C46 -4 58 -2 55 6 Z M64 10 C66 0 78 6 70 12 Z" fill="#4E7A2E" />
    <Path d="M50 30 C72 30 82 46 80 62 C78 78 64 86 52 92 L50 98 L48 92 C36 86 22 78 20 62 C18 46 28 30 50 30 Z" fill="url(#r122)" />
    <Path d="M30 52 C36 48 44 50 48 56 M56 64 C62 60 70 62 72 68" stroke="#E07A9A" strokeOpacity={0.4} strokeWidth={1.2} fill="none" />
    <Parlak cx={36} cy={44} rx={7} ry={4} a={-30} o={0.3} />
  </C>
);
const Turp: Cizim = ({ b }) => (
  <C b={b} defs={rg('r123', [[0, '#FF7A8E'], [0.6, '#D8264A'], [1, '#8A0E26']])}>
    <Golge rx={34} />
    {[[34, 60], [58, 66], [46, 44]].map(([x, y], i) => (
      <G key={i}>
        <Path d={`M${x} ${y - 14} L${x - 6} ${y - 30} M${x} ${y - 14} L${x + 5} ${y - 30}`} stroke="#5E8A3E" strokeWidth={2} strokeLinecap="round" />
        <Circle cx={x} cy={y} r={14} fill="url(#r123)" />
        <Path d={`M${x} ${y + 14} L${x + 1} ${y + 24}`} stroke="#F2D6D6" strokeWidth={1.2} strokeLinecap="round" />
        <Ellipse cx={x} cy={y + 11} rx={6} ry={2.4} fill="#FFFFFF" opacity={0.75} />
        <Parlak cx={x - 5} cy={y - 5} rx={4} ry={2} a={-30} o={0.4} />
      </G>
    ))}
  </C>
);
const Salgam: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r124', [[0, '#FBF4EA'], [0.65, '#EEDFCC'], [1, '#C9B49A']])}{lg('r124u', [[0, '#9A4A8A'], [1, '#6A2A62']])}</>}>
    <Golge rx={32} />
    <Path d="M46 26 L38 6 M54 26 L62 6" stroke="#6E9A4A" strokeWidth={3} strokeLinecap="round" />
    <Path d="M50 26 C74 26 84 44 82 60 C80 76 64 86 50 90 C36 86 20 76 18 60 C16 44 26 26 50 26 Z" fill="url(#r124)" />
    <Path d="M18 56 C18 40 30 26 50 26 C70 26 82 40 82 56 C70 46 30 46 18 56 Z" fill="url(#r124u)" />
    <Path d="M50 90 L50 98" stroke="#C9B49A" strokeWidth={1.4} />
    <Parlak cx={34} cy={40} rx={8} ry={3} a={-20} o={0.3} />
  </C>
);
const Pazi: Cizim = ({ b }) => (
  <C b={b} defs={lg('r125', [[0, '#4E8A3A'], [1, '#2A5A22']])}>
    <Golge rx={34} />
    {[[-24, '#E8C23A'], [0, '#D8304A'], [22, '#F2F0E6']].map(([a, sap], i) => (
      <G key={i} transform={`rotate(${a} 50 88)`}>
        <Path d="M50 88 L50 30" stroke={sap as string} strokeWidth={5} strokeLinecap="round" />
        <Path d="M50 12 C70 18 72 44 50 58 C28 44 30 18 50 12 Z" fill="url(#r125)" />
        <Path d="M50 16 L50 56 M50 28 L60 22 M50 36 L40 30 M50 44 L60 38" stroke={sap as string} strokeWidth={1} opacity={0.8} />
      </G>
    ))}
  </C>
);
const Karalahana: Cizim = ({ b }) => (
  <C b={b} defs={lg('r126', [[0, '#3E6A4A'], [1, '#1E3E2A']])}>
    <Golge rx={34} />
    {[-30, -10, 12, 32].map((a, i) => (
      <G key={i} transform={`rotate(${a} 50 90)`}>
        <Path d="M50 90 L50 30" stroke="#8AAA7A" strokeWidth={3} />
        <Path d="M50 8 C62 10 68 20 64 30 C70 36 66 46 58 48 C62 56 56 64 50 62 C44 64 38 56 42 48 C34 46 30 36 36 30 C32 20 38 10 50 8 Z" fill="url(#r126)" />
        <Path d="M50 12 L50 60 M50 24 L58 20 M50 34 L42 30 M50 44 L58 40" stroke="#A8C49A" strokeWidth={0.9} />
      </G>
    ))}
  </C>
);
const Tere: Cizim = ({ b }) => (
  <C b={b}>
    <Golge rx={30} />
    <Rect x="24" y="66" width="52" height="22" rx="6" fill="#C9A26A" />
    <Rect x="24" y="66" width="52" height="6" rx="3" fill="#A8803A" />
    {Array.from({ length: 22 }, (_, i) => {
      const x = 28 + (i % 11) * 4.4;
      const y = 40 + (i % 3) * 6 + (i > 10 ? 4 : 0);
      return (
        <G key={i}>
          <Path d={`M${x} 68 L${x + (i % 2 ? 1 : -1)} ${y}`} stroke="#B8D89A" strokeWidth={1} />
          <Ellipse cx={x - 2} cy={y} rx={3} ry={2} fill={i % 2 ? '#6EAA3A' : '#4E8A2A'} />
          <Ellipse cx={x + 2} cy={y - 1} rx={3} ry={2} fill={i % 3 ? '#5E9A32' : '#7ABA4A'} />
        </G>
      );
    })}
  </C>
);
const KisnisTaze: Cizim = ({ b }) => (
  <C b={b}>
    <Demet renk="#5EA43A" koyu="#3E7E26" sap="#8AB86A" bicim="tirtikli" n={11} />
  </C>
);
const Arpacik: Cizim = ({ b }) => (
  <C b={b} defs={rg('r129', [[0, '#E8B47A'], [0.6, '#B8723A'], [1, '#6E3A14']])}>
    <Golge rx={36} />
    {[[30, 64, 14], [56, 68, 15], [44, 48, 13], [70, 50, 11]].map(([x, y, r], i) => (
      <G key={i}>
        <Path d={`M${x} ${y - r} C${x + r} ${y - r + 4} ${x + r} ${y + r} ${x} ${y + r} C${x - r} ${y + r} ${x - r} ${y - r + 4} ${x} ${y - r} Z`} fill="url(#r129)" />
        <Path d={`M${x} ${y - r} L${x} ${y - r - 6}`} stroke="#8A5A2A" strokeWidth={1.6} strokeLinecap="round" />
        <Path d={`M${x - r * 0.4} ${y - r * 0.6} C${x - r * 0.7} ${y} ${x - r * 0.5} ${y + r * 0.6} ${x - r * 0.2} ${y + r * 0.9}`} stroke="#5A2A0A" strokeOpacity={0.4} strokeWidth={0.8} fill="none" />
      </G>
    ))}
  </C>
);
const MorSogan: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r130', [[0, '#B85A9A'], [0.6, '#7A2A62'], [1, '#4A0E3A']])}{rg('r130i', [[0, '#FFFFFF'], [1, '#E8C8DC']], '50%', '50%', '50%')}</>}>
    <Golge rx={36} />
    <Path d="M40 18 C46 30 68 38 68 58 C68 74 56 84 40 84 C24 84 12 74 12 58 C12 38 34 30 40 18 Z" fill="url(#r130)" />
    <Path d="M40 22 C34 40 32 64 36 82 M40 22 C46 40 48 64 44 82" stroke="#3A0A2A" strokeOpacity={0.4} strokeWidth={0.9} fill="none" />
    <Circle cx="72" cy="70" r="18" fill="#8A3A72" />
    {[15, 11, 7, 3].map((r, i) => <Circle key={i} cx={72} cy={70} r={r} fill={i % 2 ? '#B86A9A' : 'url(#r130i)'} />)}
    <Parlak cx={28} cy={50} rx={5} ry={11} a={-12} o={0.25} />
  </C>
);
const TatliPatates: Cizim = ({ b }) => (
  <C b={b} defs={<>{lg('r131', [[0, '#C2604A'], [1, '#8A3A26']], '1', '1')}{rg('r131i', [[0, '#FFB45A'], [1, '#F08A2A']], '50%', '50%', '55%')}</>}>
    <Golge rx={40} />
    <Path d="M10 58 C10 40 34 32 56 34 C78 36 92 48 90 60 C88 72 70 80 48 78 C24 76 10 70 10 58 Z" fill="url(#r131)" />
    <Path d="M24 50 C30 48 34 52 36 50 M58 44 C62 42 66 46 70 44 M44 66 C48 64 52 68 56 66" stroke="#5A2214" strokeOpacity={0.5} strokeWidth={1} fill="none" />
    <Ellipse cx="80" cy="58" rx="10" ry="16" fill="url(#r131i)" />
    <Ellipse cx="80" cy="58" rx="10" ry="16" fill="none" stroke="#8A3A26" strokeWidth={1.4} />
    <Parlak cx={34} cy={44} rx={12} ry={3} a={-8} o={0.25} />
  </C>
);
const YerElmasi: Cizim = ({ b }) => (
  <C b={b} defs={rg('r132', [[0, '#E8C49A'], [0.6, '#B8865A'], [1, '#7A5232']])}>
    <Golge rx={36} />
    {[[32, 62, 1], [62, 58, 1.1], [48, 42, 0.9]].map(([x, y, s], i) => (
      <G key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <Path d="M-14 0 C-16 -10 -8 -14 -2 -12 C2 -18 10 -16 12 -10 C18 -8 18 2 14 6 C16 12 8 16 2 14 C-4 18 -12 14 -12 8 C-18 6 -18 2 -14 0 Z" fill="url(#r132)" />
        <Path d="M-8 -4 l3 1 M4 -6 l3 2 M-2 6 l3 1" stroke="#6A4224" strokeWidth={0.9} />
        <Parlak cx={-4} cy={-6} rx={4} ry={2} a={-20} o={0.3} />
      </G>
    ))}
  </C>
);
const Bakla: Cizim = ({ b }) => (
  <C b={b} defs={lg('r133', [[0, '#A8D87A'], [1, '#5E9A3A']], '1', '1')}>
    <Golge rx={38} />
    {[[-20, 0], [10, 12]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 54) translate(0 ${d - 6})`}>
        <Path d="M10 50 C20 36 80 36 90 50 C80 62 20 62 10 50 Z" fill="url(#r133)" />
        {[26, 42, 58, 74].map((x) => <Ellipse key={x} cx={x} cy={50} rx={6} ry={4.5} fill="#C8E8A2" stroke="#6E9A4A" strokeWidth={0.6} />)}
        <Path d="M10 50 C30 44 70 44 90 50" stroke="#3E6E26" strokeOpacity={0.5} strokeWidth={1} fill="none" />
      </G>
    ))}
  </C>
);
const Kapya: Cizim = ({ b }) => (
  <C b={b} defs={lg('r134', [[0, '#F2442A'], [1, '#A81A12']], '1', '1')}>
    <Golge rx={36} />
    <G transform="rotate(-35 50 54)">
      <Path d="M50 14 C64 14 70 24 70 36 C70 56 62 78 50 94 C38 78 30 56 30 36 C30 24 36 14 50 14 Z" fill="url(#r134)" />
      <Path d="M44 18 C38 34 38 62 48 88" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M40 16 C44 10 56 10 60 16 Z" fill="#3E6A26" />
      <Path d="M50 12 L52 4" stroke="#3E6A26" strokeWidth={3} strokeLinecap="round" />
    </G>
  </C>
);
const Sivri: Cizim = ({ b }) => (
  <C b={b} defs={lg('r135', [[0, '#9ACB4A'], [1, '#4E8A1E']], '1', '0')}>
    <Golge rx={38} />
    {[[-40, 0], [-30, 10], [-20, -8]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 54) translate(${d} ${i * 6 - 6})`}>
        <Path d="M50 6 C56 6 58 12 58 20 C58 44 54 70 48 94 C44 70 42 44 42 20 C42 12 44 6 50 6 Z" fill="url(#r135)" />
        <Path d="M46 10 C44 30 45 60 47 86" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
        <Path d="M45 8 C47 4 53 4 55 8 Z" fill="#3E5E1E" />
      </G>
    ))}
  </C>
);
const Carliston: Cizim = ({ b }) => (
  <C b={b} defs={lg('r136', [[0, '#E8EE9A'], [1, '#A8C04A']], '1', '0')}>
    <Golge rx={38} />
    {[[-50, -4], [-38, 8]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 54) translate(${d} 0)`}>
        <Path d="M50 8 C60 8 64 16 64 26 C64 50 58 74 50 94 C42 74 36 50 36 26 C36 16 40 8 50 8 Z" fill="url(#r136)" />
        <Path d="M44 14 C40 36 42 64 48 88" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2.4} fill="none" />
        <Path d="M43 10 C46 4 54 4 57 10 Z" fill="#5E7A2E" />
      </G>
    ))}
  </C>
);
const AciBiber: Cizim = ({ b }) => (
  <C b={b} defs={<>{lg('r137', [[0, '#5E9A2A'], [1, '#2E6A16']], '1', '0')}{lg('r137k', [[0, '#E83A2A'], [1, '#9A1A12']], '1', '0')}</>}>
    <Golge rx={36} />
    {[[-44, 'url(#r137)', 0], [-30, 'url(#r137k)', 14]].map(([a, f, d], i) => (
      <G key={i} transform={`rotate(${a} 50 54) translate(${d} 0)`}>
        <Path d="M50 10 C55 10 57 14 56 22 C54 46 52 70 44 92 C46 70 44 46 44 22 C43 14 45 10 50 10 Z" fill={f as string} />
        <Path d="M46 14 C46 34 47 60 45 84" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.2} fill="none" />
        <Path d="M45 12 C47 6 53 6 55 12 Z M50 7 C50 3 52 1 55 0" fill="#3E5E1E" stroke="#3E5E1E" strokeWidth={1.4} />
      </G>
    ))}
  </C>
);
const KirazDomates: Cizim = ({ b }) => (
  <C b={b} defs={rg('r138', [[0, '#FF7A5A'], [0.6, '#E0301E'], [1, '#981A0E']])}>
    <Golge rx={36} />
    <Path d="M20 26 C40 18 60 18 82 28" stroke="#3E6A26" strokeWidth={2.4} fill="none" />
    {[[26, 50, 12], [46, 58, 13], [68, 52, 12], [36, 76, 11], [60, 78, 12]].map(([x, y, r], i) => (
      <G key={i}>
        <Path d={`M${x} ${y - r} L${x + (i - 2) * 2} 24`} stroke="#4E7A2E" strokeWidth={1.4} />
        <Circle cx={x} cy={y} r={r} fill="url(#r138)" />
        <Path d={`M${x - 4} ${y - r + 1} l4 2 l4 -2 l-2 4 l2 3 l-4 -1 l-4 1 l2 -3 Z`} fill="#3E6A26" />
        <Parlak cx={x - 4} cy={y - 3} rx={3} ry={1.6} a={-30} o={0.45} />
      </G>
    ))}
  </C>
);
const KestaneMantar: Cizim = ({ b }) => (
  <C b={b} defs={rg('r139', [[0, '#B8865A'], [0.65, '#7A4A2A'], [1, '#4A2A14']], '45%', '30%')}>
    <Golge rx={36} />
    {[[34, 58, 1], [64, 62, 0.85]].map(([x, y, s], i) => (
      <G key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <Path d="M-8 4 L-9 26 C-9 30 9 30 9 26 L8 4 Z" fill="#EADCC6" />
        <Path d="M-26 6 C-28 -16 -12 -26 0 -26 C12 -26 28 -16 26 6 C14 10 -14 10 -26 6 Z" fill="url(#r139)" />
        <Path d="M-24 6 C-10 2 10 2 24 6" stroke="#E8D4B4" strokeWidth={1.4} fill="none" />
        <Parlak cx={-10} cy={-14} rx={8} ry={3} a={-20} o={0.25} />
      </G>
    ))}
  </C>
);
const IstiridyeMantar: Cizim = ({ b }) => (
  <C b={b} defs={rg('r140', [[0, '#E8E2D8'], [0.7, '#B8AE9E'], [1, '#7A7062']], '30%', '40%')}>
    <Golge rx={38} />
    {[[-20, 30, 50], [10, 56, 44], [30, 52, 68]].map(([a, x, y], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y} C${x - 26} ${y - 6} ${x - 30} ${y - 30} ${x - 6} ${y - 34} C${x + 18} ${y - 36} ${x + 26} ${y - 14} ${x} ${y} Z`} fill="url(#r140)" />
        {[0, 1, 2, 3, 4].map((k) => <Path key={k} d={`M${x} ${y} L${x - 22 + k * 10} ${y - 28 + Math.abs(k - 2) * 3}`} stroke="#8A8070" strokeOpacity={0.45} strokeWidth={0.7} />)}
      </G>
    ))}
  </C>
);
const KuruDomates: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r141" ic={['#C2402A', '#7A1A0E']} kapak="#3E6A26" doluluk={36} ikon={
      <G>{[[34, 46], [52, 52], [64, 44], [40, 66], [60, 72], [46, 80]].map(([x, y], i) => <Path key={i} d={`M${x - 7} ${y} C${x - 6} ${y - 6} ${x + 6} ${y - 7} ${x + 7} ${y} C${x + 5} ${y + 5} ${x - 5} ${y + 5} ${x - 7} ${y} Z`} fill="#A8281A" stroke="#E07A4A" strokeWidth={0.6} />)}</G>
    } />
  </C>
);
const Kornison: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r142" ic={['#C8D89A', '#8AA25A']} kapak="#C8322A" doluluk={34} ikon={
      <G>{[32, 44, 56, 68].map((x, i) => <G key={i}><Rect x={x - 5} y={40} width={10} height={44} rx={5} fill={i % 2 ? '#5E7A2E' : '#6E8A3A'} />{[48, 58, 70].map((y) => <Circle key={y} cx={x + (y % 3) - 1} cy={y} r={0.9} fill="#C8D89A" />)}</G>)}<Path d="M40 36 C44 30 48 34 46 40" stroke="#4E7A2E" strokeWidth={1.4} fill="none" /></G>
    } />
  </C>
);
const Kapari: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r143" ic={['#D8D8B4', '#A8A880']} kapak="#2E5E8A" etiket="#F4EEDC" ikon={
      <G>{Array.from({ length: 9 }, (_, i) => <Circle key={i} cx={38 + (i % 3) * 12} cy={56 + Math.floor(i / 3) * 6} r={3.2} fill="#5E7A3A" stroke="#3E5A22" strokeWidth={0.5} />)}</G>
    } />
  </C>
);
const YesilZeytin: Cizim = ({ b }) => (
  <C b={b} defs={rg('r144', [[0, '#C8D27A'], [0.6, '#8A9A3A'], [1, '#56621E']])}>
    <Golge rx={34} />
    <Ellipse cx="50" cy="74" rx="38" ry="14" fill="#E9DFCF" />
    {[[30, 66, -20], [48, 70, 10], [66, 64, 30], [40, 56, 0], [58, 54, -10], [50, 44, 20]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Ellipse cx={x} cy={y} rx={9} ry={12} fill="url(#r144)" />
        <Ellipse cx={x - 2} cy={y - 4} rx={2} ry={3.4} fill="#FFFFFF" opacity={0.35} />
        <Circle cx={x} cy={y - 11} r={1.4} fill="#5E3A1E" />
      </G>
    ))}
  </C>
);
const TazeMisir: Cizim = ({ b }) => (
  <C b={b} defs={lg('r145', [[0, '#FBE27A'], [1, '#E8B42A']], '1', '0')}>
    <Golge rx={38} />
    <G transform="rotate(-35 50 54)">
      <Path d="M36 20 C30 40 30 70 42 92 L50 86 Z M64 20 C70 40 70 70 58 92 L50 86 Z" fill="#8AB85A" />
      <Ellipse cx="50" cy="50" rx="13" ry="34" fill="url(#r145)" />
      {Array.from({ length: 30 }, (_, i) => <Ellipse key={i} cx={42 + (i % 4) * 5.4} cy={22 + Math.floor(i / 4) * 7.4} rx={2.4} ry={3} fill="#F8D24A" stroke="#C8962A" strokeWidth={0.5} />)}
      <Path d="M50 16 C48 8 46 4 42 2 M52 16 C54 8 58 4 62 4" stroke="#C8A26A" strokeWidth={1.2} fill="none" />
    </G>
  </C>
);
const Frenk: Cizim = ({ b }) => (
  <C b={b}>
    <Golge rx={30} />
    {Array.from({ length: 14 }, (_, i) => {
      const a = -24 + i * 3.6;
      return <Path key={i} d={`M50 86 L${50 + Math.sin((a * Math.PI) / 180) * 70} ${86 - Math.cos((a * Math.PI) / 180) * 74}`} stroke={i % 2 ? '#4E8A2E' : '#6EA642'} strokeWidth={2.4} strokeLinecap="round" />;
    })}
    <Circle cx="34" cy="16" r="5" fill="#B88AC8" />
    <Circle cx="66" cy="18" r="4.4" fill="#A87AB8" />
    <Rect x="42" y="70" width="16" height="8" rx="2" fill="#C8A26A" />
  </C>
);
const TazeNane: Cizim = ({ b }) => (
  <C b={b}>
    <Demet renk="#5EB04A" koyu="#3E8E32" sap="#6E8A4A" bicim="oval" n={9} />
    <Path d="M30 30 L34 34 M62 22 L66 26 M70 44 L74 46" stroke="#A8D88A" strokeWidth={0.8} />
  </C>
);
const TazeFeslegen: Cizim = ({ b }) => (
  <C b={b} defs={lg('r148', [[0, '#5EA83A'], [1, '#2E6E1E']], '1', '1')}>
    <Golge rx={30} />
    <Path d="M50 90 L50 30" stroke="#5E7A3A" strokeWidth={2.4} />
    {[[50, 22, 0], [36, 40, -40], [64, 40, 40], [34, 62, -55], [66, 62, 55]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 14} C${x + 12} ${y - 8} ${x + 12} ${y + 8} ${x} ${y + 14} C${x - 12} ${y + 8} ${x - 12} ${y - 8} ${x} ${y - 14} Z`} fill="url(#r148)" />
        <Path d={`M${x} ${y - 12} L${x} ${y + 12}`} stroke="#A8D88A" strokeWidth={0.9} />
      </G>
    ))}
  </C>
);
const SoyaFilizi: Cizim = ({ b }) => (
  <C b={b}>
    <Golge rx={36} />
    <Ellipse cx="50" cy="74" rx="38" ry="14" fill="#4E86B4" />
    <Ellipse cx="50" cy="72" rx="34" ry="11" fill="#E6EEF4" />
    {Array.from({ length: 18 }, (_, i) => {
      const x = 22 + (i * 3.4);
      const y = 70 - (i % 5) * 4;
      return (
        <G key={i}>
          <Path d={`M${x} ${y} C${x + 6} ${y - 10} ${x + 14} ${y - 14} ${x + 20} ${y - 30 + (i % 4) * 4}`} stroke="#F6F4E6" strokeWidth={2} fill="none" />
          <Ellipse cx={x + 20} cy={y - 32 + (i % 4) * 4} rx={3} ry={2.2} fill="#E8E09A" />
        </G>
      );
    })}
  </C>
);
const CinLahana: Cizim = ({ b }) => (
  <C b={b} defs={lg('r150', [[0, '#C8E89A'], [0.5, '#F4F6E0'], [1, '#FFFFFF']])}>
    <Golge rx={30} />
    <G transform="rotate(-20 50 54)">
      <Path d="M50 6 C68 8 74 30 70 60 C68 80 60 94 50 94 C40 94 32 80 30 60 C26 30 32 8 50 6 Z" fill="url(#r150)" />
      <Path d="M50 6 C42 20 36 40 36 60 M50 6 C58 20 64 40 64 60" stroke="#8AB86A" strokeWidth={1.4} fill="none" />
      <Path d="M50 30 L50 92 M50 46 L40 40 M50 56 L60 50 M50 66 L40 60" stroke="#E8EED4" strokeWidth={2} />
      <Path d="M34 14 C42 10 58 10 66 14 C62 24 38 24 34 14 Z" fill="#9ACB6A" />
    </G>
  </C>
);
const Kivircik: Cizim = ({ b }) => (
  <C b={b} defs={rg('r151', [[0, '#C8EA8A'], [0.7, '#6EAA3A'], [1, '#3E7A22']])}>
    <Golge rx={36} />
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const x = 50 + Math.cos(a) * 18;
      const y = 54 + Math.sin(a) * 14;
      return <Path key={i} d={`M${x} ${y} m-14 0 c2 -6 6 -10 8 -8 c2 -6 8 -6 8 -2 c4 -4 10 -2 8 4 c6 0 6 8 0 8 c2 6 -6 8 -8 4 c-2 6 -10 4 -8 -2 c-6 2 -10 -4 -8 -4 Z`} fill="url(#r151)" stroke="#4E8A2A" strokeWidth={0.6} />;
    })}
    <Circle cx="50" cy="54" r="10" fill="#E8F4C8" />
  </C>
);
const Rezene: Cizim = ({ b }) => (
  <C b={b} defs={rg('r152', [[0, '#FFFFFF'], [0.6, '#E8F0D0'], [1, '#B8D08A']], '45%', '60%')}>
    <Golge rx={34} />
    <Path d="M40 40 L30 10 M50 38 L50 6 M60 40 L70 10" stroke="#9AC46A" strokeWidth={4} strokeLinecap="round" />
    {[[30, 10], [50, 6], [70, 10]].map(([x, y], i) => <Path key={i} d={`M${x} ${y} l-6 -4 M${x} ${y} l6 -4 M${x} ${y} l0 -6 M${x} ${y} l-4 -6 M${x} ${y} l4 -6`} stroke="#6EAA3A" strokeWidth={1} />)}
    <Path d="M28 58 C26 44 38 36 50 36 C62 36 74 44 72 58 C70 76 62 88 50 88 C38 88 30 76 28 58 Z" fill="url(#r152)" />
    <Path d="M40 40 C36 56 38 74 44 86 M60 40 C64 56 62 74 56 86" stroke="#C8D8A8" strokeWidth={1.2} fill="none" />
  </C>
);
// ── Meyveler ──
const Armut: Cizim = ({ b }) => (
  <C b={b} defs={rg('r153', [[0, '#E8E87A'], [0.6, '#B8C042'], [1, '#7A8A22']])}>
    <Golge rx={30} />
    <Path d="M50 18 C58 18 60 30 62 40 C76 48 82 62 78 76 C74 88 62 92 50 92 C38 92 26 88 22 76 C18 62 24 48 38 40 C40 30 42 18 50 18 Z" fill="url(#r153)" />
    <Path d="M50 18 C50 12 52 8 56 4" stroke="#6A4A22" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <Path d="M54 10 C62 2 74 6 74 12 C66 16 58 16 54 10 Z" fill="#5E8A3A" />
    {[[40, 60], [60, 70], [48, 80], [64, 54]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#8A6A2A" />)}
    <Parlak cx={36} cy={58} rx={6} ry={12} a={-15} o={0.3} />
  </C>
);
const Ayva: Cizim = ({ b }) => (
  <C b={b} defs={rg('r154', [[0, '#FBE27A'], [0.6, '#E8B83A'], [1, '#A8781A']])}>
    <Golge rx={32} />
    <Path d="M50 22 C66 20 82 34 82 54 C82 76 66 90 50 90 C32 90 18 76 18 56 C18 40 30 26 44 24 C46 20 48 20 50 22 Z" fill="url(#r154)" />
    <Path d="M30 40 C34 52 34 70 30 80 M70 40 C66 52 66 70 70 80" stroke="#C8962A" strokeOpacity={0.35} strokeWidth={1.4} fill="none" />
    <Path d="M48 22 C47 14 48 10 52 6" stroke="#5A3A1A" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <Path d="M52 12 C60 4 72 8 72 14 C64 18 56 18 52 12 Z" fill="#7A9A4A" />
    <Ellipse cx="44" cy="50" rx="14" ry="10" fill="#FFFFFF" opacity={0.12} />
    <Parlak cx={34} cy={44} rx={8} ry={4} a={-30} o={0.3} />
  </C>
);
const Nar: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r155', [[0, '#E84A4A'], [0.6, '#A81A22'], [1, '#5E0A12']])}{rg('r155i', [[0, '#FFE6D2'], [1, '#F2C8A8']], '50%', '50%', '50%')}</>}>
    <Golge rx={36} />
    <Circle cx="40" cy="56" r="28" fill="url(#r155)" />
    <Path d="M34 30 L36 22 L40 28 L44 22 L46 30 Z" fill="#7A1218" />
    <Parlak cx={28} cy={44} rx={6} ry={3} a={-30} o={0.35} />
    <Path d="M58 56 C58 40 70 34 80 38 C92 44 92 70 80 76 C70 80 58 72 58 56 Z" fill="url(#r155i)" />
    {Array.from({ length: 20 }, (_, i) => <Circle key={i} cx={66 + (i % 4) * 5.4} cy={44 + Math.floor(i / 4) * 6.4} r={2.6} fill={i % 3 ? '#C8122A' : '#E83A4A'} />)}
  </C>
);
const Incir: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r156', [[0, '#8A5A8A'], [0.6, '#5A2A5A'], [1, '#2E0E2E']])}{rg('r156i', [[0, '#F2A0A0'], [0.7, '#C83A4A'], [1, '#F4E8C8']], '50%', '50%', '55%')}</>}>
    <Golge rx={36} />
    <Path d="M34 22 C40 30 58 40 58 60 C58 76 48 86 34 86 C20 86 10 76 10 60 C10 40 28 30 34 22 Z" fill="url(#r156)" />
    <Path d="M34 22 L34 14" stroke="#5A3A1A" strokeWidth={2.4} strokeLinecap="round" />
    <Parlak cx={24} cy={54} rx={4} ry={9} a={-15} o={0.25} />
    <Path d="M70 34 C78 42 90 52 90 66 C90 80 80 88 70 88 C60 88 50 80 50 66 C50 52 62 42 70 34 Z" fill="url(#r156i)" />
    <Path d="M70 34 C78 42 90 52 90 66 C90 80 80 88 70 88 C60 88 50 80 50 66 C50 52 62 42 70 34 Z" fill="none" stroke="#6A2A5A" strokeWidth={2} />
    {Array.from({ length: 14 }, (_, i) => <Ellipse key={i} cx={62 + (i % 4) * 5} cy={58 + Math.floor(i / 4) * 6} rx={0.9} ry={1.6} fill="#F8E0A8" />)}
  </C>
);
const Kayisi: Cizim = ({ b }) => (
  <C b={b} defs={rg('r157', [[0, '#FFD27A'], [0.55, '#F2962A'], [1, '#C8601A']])}>
    <Golge rx={36} />
    {[[34, 60, 22], [64, 56, 20]].map(([x, y, r], i) => (
      <G key={i}>
        <Circle cx={x} cy={y} r={r} fill="url(#r157)" />
        <Path d={`M${x} ${y - r} C${x - 4} ${y - r + 12} ${x - 4} ${y + r - 12} ${x} ${y + r}`} stroke="#C8601A" strokeOpacity={0.4} strokeWidth={1.2} fill="none" />
        <Ellipse cx={x + r * 0.35} cy={y - r * 0.2} rx={r * 0.35} ry={r * 0.3} fill="#E85A2A" opacity={0.35} />
        <Parlak cx={x - r * 0.4} cy={y - r * 0.4} rx={r * 0.25} ry={r * 0.12} a={-30} o={0.4} />
      </G>
    ))}
    <Path d="M64 36 C70 28 80 30 82 34 C76 40 68 40 64 36 Z" fill="#5E8A3A" />
  </C>
);
const Seftali: Cizim = ({ b }) => (
  <C b={b}>
    <Yuvarlak id="r158" renk={['#FFD0A0', '#F2805A', '#B83A2A']} r={33} sap="#5A3A1A" yaprak="#5E9A3A" />
    <Path d="M50 24 C44 40 44 72 50 88" stroke="#C83A2A" strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
    <Ellipse cx="62" cy="62" rx="14" ry="16" fill="#FFE0A8" opacity={0.3} />
  </C>
);
const Erik: Cizim = ({ b }) => (
  <C b={b} defs={rg('r159', [[0, '#8A6AC8'], [0.6, '#4A2A8A'], [1, '#22104A']])}>
    <Golge rx={36} />
    {[[32, 62], [56, 58], [44, 40], [70, 70]].map(([x, y], i) => (
      <G key={i}>
        <Ellipse cx={x} cy={y} rx={14} ry={16} fill="url(#r159)" />
        <Path d={`M${x} ${y - 16} C${x - 3} ${y - 4} ${x - 3} ${y + 6} ${x} ${y + 16}`} stroke="#2A1A4A" strokeOpacity={0.5} strokeWidth={0.9} fill="none" />
        <Ellipse cx={x - 4} cy={y - 6} rx={4} ry={6} fill="#C8B8E8" opacity={0.3} />
        <Path d={`M${x} ${y - 16} L${x + 2} ${y - 22}`} stroke="#5A3A1A" strokeWidth={1.4} />
      </G>
    ))}
  </C>
);
const Visne: Cizim = ({ b }) => (
  <C b={b} defs={rg('r160', [[0, '#E04A4A'], [0.6, '#8A0E1E'], [1, '#4A0610']])}>
    <Golge rx={34} />
    <Path d="M30 64 C34 40 44 22 56 14 M68 66 C64 42 60 24 56 14" stroke="#4E6A2A" strokeWidth={1.6} fill="none" />
    <Path d="M56 14 C64 6 76 8 78 14 C70 20 62 20 56 14 Z" fill="#5E8A3A" />
    {[[30, 70], [68, 72], [46, 80]].map(([x, y], i) => (
      <G key={i}>
        <Circle cx={x} cy={y} r={12} fill="url(#r160)" />
        <Parlak cx={x - 4} cy={y - 4} rx={3} ry={1.6} a={-30} o={0.5} />
      </G>
    ))}
    <Path d="M46 68 C48 50 52 30 56 14" stroke="#4E6A2A" strokeWidth={1.6} fill="none" />
  </C>
);
const Kiraz: Cizim = ({ b }) => (
  <C b={b} defs={rg('r161', [[0, '#FF6A6A'], [0.6, '#C8122A'], [1, '#7A0614']])}>
    <Golge rx={34} />
    <Path d="M34 62 C38 40 48 24 58 12 M66 66 C62 44 60 26 58 12" stroke="#5E7A2E" strokeWidth={2} fill="none" />
    {[[34, 68, 15], [66, 72, 16]].map(([x, y, r], i) => (
      <G key={i}>
        <Path d={`M${x} ${y - r + 4} C${x + r} ${y - r - 2} ${x + r + 2} ${y + r} ${x} ${y + r} C${x - r - 2} ${y + r} ${x - r} ${y - r - 2} ${x} ${y - r + 4} Z`} fill="url(#r161)" />
        <Parlak cx={x - 5} cy={y - 4} rx={4} ry={2} a={-30} o={0.5} />
      </G>
    ))}
  </C>
);
const Karpuz: Cizim = ({ b }) => (
  <C b={b} defs={lg('r162', [[0, '#FF6A6A'], [1, '#E0303A']])}>
    <Golge rx={40} />
    <Path d="M8 44 L92 44 C88 70 70 86 50 86 C30 86 12 70 8 44 Z" fill="#2E6A2A" />
    <Path d="M12 44 L88 44 C84 66 68 80 50 80 C32 80 16 66 12 44 Z" fill="#E8F4C8" />
    <Path d="M15 44 L85 44 C81 64 66 76 50 76 C34 76 19 64 15 44 Z" fill="url(#r162)" />
    {[[30, 54], [44, 60], [58, 58], [70, 52], [38, 66], [56, 68], [50, 50]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={1.4} ry={2.4} fill="#2A1A1A" transform={`rotate(${(i - 3) * 10} ${x} ${y})`} />)}
    <Path d="M20 72 C30 78 40 80 50 80" stroke="#1E4A1E" strokeWidth={1.4} fill="none" />
  </C>
);
const Kavun: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r163', [[0, '#F2E8A2'], [0.7, '#D8C462'], [1, '#9A8A32']])}{lg('r163i', [[0, '#FFC87A'], [1, '#F2A04A']])}</>}>
    <Golge rx={38} />
    <Ellipse cx="38" cy="56" rx="28" ry="30" fill="url(#r163)" />
    {Array.from({ length: 7 }, (_, i) => <Path key={i} d={`M${16 + i * 7} ${32 + Math.abs(i - 3) * 4} Q${20 + i * 7} 56 ${16 + i * 7} ${80 - Math.abs(i - 3) * 4}`} stroke="#B8A04A" strokeWidth={0.9} fill="none" />)}
    <Path d="M56 50 C66 34 88 34 94 50 L56 50 Z" fill="#B8A04A" />
    <Path d="M58 50 C68 38 86 38 92 50 Z" fill="url(#r163i)" />
    <Path d="M66 48 C70 44 80 44 84 48" stroke="#E8D6A2" strokeWidth={2} strokeDasharray="2 2" fill="none" />
  </C>
);
const Ananas: Cizim = ({ b }) => (
  <C b={b} defs={lg('r164', [[0, '#F2C04A'], [1, '#B87A1A']], '1', '1')}>
    <Golge rx={28} />
    {[-30, -15, 0, 15, 30].map((a, i) => <Path key={i} d={`M50 40 L${50 + Math.sin((a * Math.PI) / 180) * 30} ${40 - Math.cos((a * Math.PI) / 180) * 36} L${52 + i % 2} 40 Z`} fill={i % 2 ? '#3E7A3A' : '#5E9A4A'} stroke="#2E5A2A" strokeWidth={0.6} />)}
    <Ellipse cx="50" cy="66" rx="22" ry="27" fill="url(#r164)" />
    {Array.from({ length: 16 }, (_, i) => {
      const x = 36 + (i % 4) * 9 + (Math.floor(i / 4) % 2) * 4;
      const y = 48 + Math.floor(i / 4) * 10;
      return <Path key={i} d={`M${x - 4} ${y} L${x} ${y - 4} L${x + 4} ${y} L${x} ${y + 4} Z`} fill="none" stroke="#8A5A12" strokeWidth={0.9} />;
    })}
  </C>
);
const Mango: Cizim = ({ b }) => (
  <C b={b} defs={rg('r165', [[0, '#FFD24A'], [0.5, '#F28A2A'], [1, '#8AA22A']], '60%', '30%')}>
    <Golge rx={36} />
    <Path d="M30 30 C50 16 82 24 86 50 C90 76 66 92 44 86 C22 80 12 60 16 46 C18 38 24 34 30 30 Z" fill="url(#r165)" />
    <Path d="M30 30 C28 24 30 20 34 18" stroke="#5A3A1A" strokeWidth={2} strokeLinecap="round" fill="none" />
    <Path d="M34 20 C42 10 56 12 58 18 C50 24 40 24 34 20 Z" fill="#4E8A3A" />
    <Parlak cx={62} cy={40} rx={10} ry={5} a={30} o={0.3} />
  </C>
);
const Kivi: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r166', [[0, '#A8864A'], [1, '#6A4A22']])}{rg('r166i', [[0, '#F2F4C8'], [0.35, '#B8D84A'], [1, '#6E9A22']], '50%', '50%', '50%')}</>}>
    <Golge rx={36} />
    <Ellipse cx="34" cy="58" rx="24" ry="20" fill="url(#r166)" />
    {Array.from({ length: 30 }, (_, i) => <Path key={i} d={`M${16 + (i % 10) * 4} ${44 + Math.floor(i / 10) * 10} l1 2`} stroke="#4A3214" strokeWidth={0.6} />)}
    <Circle cx="66" cy="58" r="22" fill="#6A4A22" />
    <Circle cx="66" cy="58" r="20" fill="url(#r166i)" />
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return <Ellipse key={i} cx={66 + Math.cos(a) * 9} cy={58 + Math.sin(a) * 9} rx={0.9} ry={1.8} fill="#1A1A0A" transform={`rotate(${(a * 180) / Math.PI + 90} ${66 + Math.cos(a) * 9} ${58 + Math.sin(a) * 9})`} />;
    })}
  </C>
);
const Greyfurt: Cizim = ({ b }) => (
  <C b={b} defs={<>{rg('r167', [[0, '#FFC27A'], [0.6, '#F2904A'], [1, '#C85A2A']])}{rg('r167i', [[0, '#FF9A8A'], [1, '#E8504A']], '50%', '50%', '50%')}</>}>
    <Golge rx={38} />
    <Circle cx="38" cy="56" r="28" fill="url(#r167)" />
    <Parlak cx={28} cy={44} rx={8} ry={4} a={-30} o={0.35} />
    <Circle cx="70" cy="66" r="22" fill="#FFE8C8" />
    <Circle cx="70" cy="66" r="19" fill="url(#r167i)" />
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5;
      return <Path key={i} d={`M70 66 L${70 + 18 * Math.cos(a)} ${66 + 18 * Math.sin(a)}`} stroke="#FFE8C8" strokeWidth={1.4} />;
    })}
  </C>
);
const Mandalina: Cizim = ({ b }) => (
  <C b={b} defs={rg('r168', [[0, '#FFB24A'], [0.6, '#F27A12'], [1, '#B84A0A']])}>
    <Golge rx={38} />
    <Ellipse cx="38" cy="58" rx="26" ry="22" fill="url(#r168)" />
    <Path d="M36 36 L38 30" stroke="#5A3A1A" strokeWidth={2} />
    <Path d="M38 32 C46 24 58 28 58 32 C50 36 44 36 38 32 Z" fill="#4E8A2E" />
    {[[66, 66, -20], [78, 60, 10], [72, 78, 40]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x - 9} ${y} C${x - 8} ${y - 8} ${x + 8} ${y - 8} ${x + 9} ${y} C${x + 6} ${y + 5} ${x - 6} ${y + 5} ${x - 9} ${y} Z`} fill="#FFA43A" stroke="#F2D2A2" strokeWidth={0.9} />
      </G>
    ))}
    <Parlak cx={28} cy={50} rx={7} ry={3} a={-30} o={0.35} />
  </C>
);
const YabanMersini: Cizim = ({ b }) => (
  <C b={b} defs={rg('r169', [[0, '#7A8AD8'], [0.6, '#2E3A8A'], [1, '#141A4A']])}>
    <Golge rx={34} />
    {[[30, 62], [44, 66], [58, 64], [72, 62], [38, 52], [52, 52], [66, 52], [46, 40], [60, 42], [36, 74], [52, 78], [66, 74]].map(([x, y], i) => (
      <G key={i}>
        <Circle cx={x} cy={y} r={8} fill="url(#r169)" />
        <Circle cx={x} cy={y} r={8} fill="#C8D0F0" opacity={0.18} />
        <Path d={`M${x - 2} ${y - 6} l2 2 l2 -2`} stroke="#141A3A" strokeWidth={0.9} fill="none" />
      </G>
    ))}
  </C>
);
const Ahududu: Cizim = ({ b }) => (
  <C b={b} defs={rg('r170', [[0, '#FF7A9A'], [0.6, '#D8264A'], [1, '#8A0A2A']])}>
    <Golge rx={34} />
    {[[34, 60], [64, 62], [50, 44]].map(([x, y], i) => (
      <G key={i}>
        {Array.from({ length: 13 }, (_, k) => {
          const r = Math.sqrt((k + 0.5) / 13) * 12;
          const a = k * 2.39996;
          return <Circle key={k} cx={x + r * Math.cos(a)} cy={y + r * 1.1 * Math.sin(a)} r={4} fill="url(#r170)" />;
        })}
        <Path d={`M${x - 6} ${y - 14} L${x} ${y - 18} L${x + 6} ${y - 14}`} stroke="#4E7A2E" strokeWidth={1.6} fill="none" />
      </G>
    ))}
  </C>
);
const Bogurtlen: Cizim = ({ b }) => (
  <C b={b} defs={rg('r171', [[0, '#6A4A6A'], [0.6, '#2A0E2A'], [1, '#0E040E']])}>
    <Golge rx={34} />
    {[[36, 58], [62, 64], [50, 42]].map(([x, y], i) => (
      <G key={i}>
        {Array.from({ length: 14 }, (_, k) => {
          const r = Math.sqrt((k + 0.5) / 14) * 12;
          const a = k * 2.39996;
          const cx = x + r * Math.cos(a);
          const cy = y + r * 1.15 * Math.sin(a);
          return <G key={k}><Circle cx={cx} cy={cy} r={4} fill="url(#r171)" /><Circle cx={cx - 1.2} cy={cy - 1.2} r={1} fill="#FFFFFF" opacity={0.45} /></G>;
        })}
      </G>
    ))}
    <Path d="M44 26 C50 20 60 22 62 26 C56 30 48 30 44 26 Z" fill="#5E8A3A" />
  </C>
);
const Hurma: Cizim = ({ b }) => (
  <C b={b} defs={lg('r172', [[0, '#A85A2A'], [1, '#4A1E0A']], '1', '1')}>
    <Golge rx={36} />
    {[[30, 60, -30], [52, 66, 10], [70, 56, 40], [46, 44, -10]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Ellipse cx={x} cy={y} rx={10} ry={17} fill="url(#r172)" />
        <Path d={`M${x - 6} ${y - 8} C${x - 3} ${y - 4} ${x - 7} ${y + 2} ${x - 4} ${y + 6} M${x + 5} ${y - 10} C${x + 2} ${y - 2} ${x + 6} ${y + 4} ${x + 3} ${y + 10}`} stroke="#2A0E04" strokeOpacity={0.6} strokeWidth={0.9} fill="none" />
        <Ellipse cx={x - 3} cy={y - 7} rx={2.4} ry={5} fill="#FFFFFF" opacity={0.25} />
      </G>
    ))}
  </C>
);
const KuruKayisi: Cizim = ({ b }) => (
  <C b={b} defs={rg('r173', [[0, '#FFB84A'], [0.6, '#E8862A'], [1, '#A84E12']])}>
    <Golge rx={36} />
    {[[30, 58], [52, 62], [72, 56], [42, 42], [62, 40], [40, 76], [62, 78]].map(([x, y], i) => (
      <G key={i}>
        <Path d={`M${x - 11} ${y} C${x - 12} ${y - 10} ${x + 12} ${y - 10} ${x + 11} ${y} C${x + 10} ${y + 8} ${x - 10} ${y + 8} ${x - 11} ${y} Z`} fill="url(#r173)" />
        <Path d={`M${x - 6} ${y - 2} C${x - 2} ${y + 2} ${x + 2} ${y - 3} ${x + 6} ${y + 1}`} stroke="#A84E12" strokeOpacity={0.6} strokeWidth={0.9} fill="none" />
      </G>
    ))}
  </C>
);
const KuruIncir: Cizim = ({ b }) => (
  <C b={b} defs={rg('r174', [[0, '#D8B87A'], [0.6, '#A8783A'], [1, '#6A4A1E']])}>
    <Golge rx={36} />
    {[[30, 60, -20], [54, 64, 10], [74, 56, 30], [46, 42, 0]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 16} C${x + 6} ${y - 10} ${x + 14} ${y - 4} ${x + 14} ${y + 6} C${x + 14} ${y + 14} ${x + 6} ${y + 16} ${x} ${y + 16} C${x - 6} ${y + 16} ${x - 14} ${y + 14} ${x - 14} ${y + 6} C${x - 14} ${y - 4} ${x - 6} ${y - 10} ${x} ${y - 16} Z`} fill="url(#r174)" />
        <Path d={`M${x - 8} ${y + 2} C${x - 4} ${y - 2} ${x + 4} ${y + 6} ${x + 8} ${y + 2}`} stroke="#5A3A14" strokeOpacity={0.5} strokeWidth={0.9} fill="none" />
        <Path d={`M${x} ${y - 16} L${x} ${y - 21}`} stroke="#5A3A14" strokeWidth={1.6} />
        <Circle cx={x} cy={y + 15} r={1.4} fill="#4A2A0E" />
      </G>
    ))}
  </C>
);
const KuruErik: Cizim = ({ b }) => (
  <C b={b} defs={rg('r175', [[0, '#6A3A5A'], [0.6, '#2E0E22'], [1, '#14040E']])}>
    <Golge rx={36} />
    {[[30, 60], [52, 64], [72, 58], [42, 44], [62, 44], [50, 80]].map(([x, y], i) => (
      <G key={i}>
        <Ellipse cx={x} cy={y} rx={12} ry={10} fill="url(#r175)" />
        <Path d={`M${x - 7} ${y - 3} C${x - 3} ${y + 1} ${x + 3} ${y - 4} ${x + 7} ${y} M${x - 5} ${y + 4} C${x} ${y + 6} ${x + 3} ${y + 3} ${x + 6} ${y + 5}`} stroke="#8A5A7A" strokeOpacity={0.6} strokeWidth={0.8} fill="none" />
        <Parlak cx={x - 4} cy={y - 4} rx={3} ry={1.4} a={-20} o={0.4} />
      </G>
    ))}
  </C>
);
const KuruDut: Cizim = ({ b }) => (
  <C b={b} defs={rg('r176', [[0, '#F2E2C2'], [0.6, '#D8BE8E'], [1, '#A8885A']])}>
    <Golge rx={36} />
    <Ellipse cx="50" cy="74" rx="38" ry="14" fill="#E9DFCF" />
    {[[28, 64, -30], [44, 68, 10], [60, 64, 40], [74, 68, -10], [36, 54, 60], [54, 52, -20], [68, 54, 20], [48, 78, 80]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Ellipse cx={x} cy={y} rx={5} ry={9} fill="url(#r176)" />
        {[-5, -1, 3, 7].map((d) => <Path key={d} d={`M${x - 4} ${y + d} Q${x} ${y + d - 2} ${x + 4} ${y + d}`} stroke="#8A6A3A" strokeOpacity={0.5} strokeWidth={0.7} fill="none" />)}
      </G>
    ))}
  </C>
);
const KusUzumu: Cizim = ({ b }) => (
  <C b={b} defs={rg('r177', [[0, '#5A3A3A'], [1, '#1A0A0A']])}>
    <Golge rx={36} />
    <Path d="M14 58 C16 78 32 88 50 88 C68 88 84 78 86 58 Z" fill="#E9DFCF" />
    <Path d="M14 58 C30 64 70 64 86 58" stroke="#C8B9A1" strokeWidth={1.2} fill="none" />
    {Array.from({ length: 60 }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / 60);
      const a = i * 2.39996;
      return <Circle key={i} cx={50 + r * 32 * Math.cos(a)} cy={50 + r * 10 * Math.sin(a) - (1 - r) * 10} r={1.9} fill="url(#r177)" />;
    })}
    <Path d="M22 66 C26 76 34 82 42 84" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" fill="none" />
  </C>
);

export const CIZIMLER_A: Record<string, Cizim> = {
  M120: Bamya, M121: Kuskonmaz, M122: Pancar, M123: Turp, M124: Salgam, M125: Pazi, M126: Karalahana, M127: Tere, M128: KisnisTaze,
  M129: Arpacik, M130: MorSogan, M131: TatliPatates, M132: YerElmasi, M133: Bakla, M134: Kapya, M135: Sivri, M136: Carliston, M137: AciBiber,
  M138: KirazDomates, M139: KestaneMantar, M140: IstiridyeMantar, M141: KuruDomates, M142: Kornison, M143: Kapari, M144: YesilZeytin,
  M145: TazeMisir, M146: Frenk, M147: TazeNane, M148: TazeFeslegen, M149: SoyaFilizi, M150: CinLahana, M151: Kivircik, M152: Rezene,
  M153: Armut, M154: Ayva, M155: Nar, M156: Incir, M157: Kayisi, M158: Seftali, M159: Erik, M160: Visne, M161: Kiraz, M162: Karpuz,
  M163: Kavun, M164: Ananas, M165: Mango, M166: Kivi, M167: Greyfurt, M168: Mandalina, M169: YabanMersini, M170: Ahududu, M171: Bogurtlen,
  M172: Hurma, M173: KuruKayisi, M174: KuruIncir, M175: KuruErik, M176: KuruDut, M177: KusUzumu,
};
