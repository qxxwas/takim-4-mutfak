// M233–M312: bakliyat, tahıl ve hamurlar, baharatlar, kuru gıdalar, soslar ve yağlar için özgün çizimler (100x100).
import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C, Golge, Kase, Kavanoz, Paket, Parlak, Sise, Yigin, lg, rg } from './cizimTemel';

type Cizim = (p: { b: number }) => ReactElement;
type Tur = 'nokta' | 'tane' | 'pul';
/** Kasede taneli/tozlu içerik + içeriği tanıtan küçük bir ek öğe (ör. tohum, kabuk, yaprak). */
const kaseli = (id: string, ic: [string, string, string, Tur, number], kase: [string, string], ek?: ReactElement): Cizim =>
  ({ b }) => (
    <C b={b}>
      <Kase id={id} renk={kase[0]} koyu={kase[1]} ic={<Yigin renk={ic[0]} golge={ic[1]} nokta={ic[2]} tur={ic[3]} n={ic[4]} />} />
      {ek}
    </C>
  );

// ── Bakliyat ve tahıllar ──
const SiyahFasulye = kaseli('r233', ['#2A2226', '#0E0A0C', '#4A3E44', 'tane', 46], ['#E9DFCF', '#C8B9A1']);
const KuruBorulce = kaseli('r234', ['#F2EAD8', '#C8B898', '#FBF4E6', 'tane', 40], ['#5E7A9A', '#3A5272'],
  <G>{[[74, 22], [82, 30]].map(([x, y], i) => <G key={i}><Ellipse cx={x} cy={y} rx={6} ry={4} fill="#F2EAD8" stroke="#B8A888" strokeWidth={0.6} /><Circle cx={x} cy={y} r={1.6} fill="#1A1A1A" /></G>)}</G>);
const KuruBakla = kaseli('r235', ['#C8B07A', '#8A7444', '#DCC896', 'tane', 34], ['#8A5A3A', '#5E3A22'],
  <Path d="M70 18 C80 14 88 20 86 28 C84 34 74 34 70 28 C68 24 68 20 70 18 Z" fill="#C8B07A" stroke="#8A7444" strokeWidth={0.8} />);
const Mas = kaseli('r236', ['#6E8A3A', '#3E5A1E', '#8AA84A', 'nokta', 70], ['#E9DFCF', '#C8B9A1']);
const Firik = kaseli('r237', ['#8A9A5A', '#5A6A32', '#A8B47A', 'tane', 66], ['#B4562E', '#7E3A1A'],
  <Path d="M76 12 L76 40 M76 18 l-4 -4 M76 18 l4 -4 M76 24 l-4 -4 M76 24 l4 -4 M76 30 l-4 -4 M76 30 l4 -4" stroke="#6E7A3A" strokeWidth={1.6} strokeLinecap="round" />);
const Karabugday = kaseli('r238', ['#A8784A', '#6A4422', '#C8966A', 'pul', 70], ['#3E6A5A', '#24463A']);
const Arpa = kaseli('r239', ['#E8DAB4', '#B8A47A', '#F4EAD0', 'tane', 56], ['#6E8A4C', '#46602E'],
  <Path d="M74 10 L76 40 M75 16 l-6 -2 M75 16 l6 -2 M75 22 l-6 -2 M75 22 l6 -2 M75 28 l-6 -2 M75 28 l6 -2 M74 10 L72 2 M76 10 L80 2" stroke="#C8A26A" strokeWidth={1.4} strokeLinecap="round" />);
const Basmati: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r240" govde={['#2E5E3A', '#1A3A22']} bant="#E8C23A" pencere={<G>{Array.from({ length: 18 }, (_, i) => <Ellipse key={i} cx={38 + (i % 6) * 5} cy={46 + Math.floor(i / 6) * 9} rx={3.6} ry={0.9} fill="#F8F4EA" transform={`rotate(${(i * 37) % 60 - 30} ${38 + (i % 6) * 5} ${46 + Math.floor(i / 6) * 9})`} />)}</G>} />
  </C>
);
const Arborio: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r241" govde={['#F4EEE0', '#D8CCB0']} bant="#C8322A" egik={-6} pencere={<G>{Array.from({ length: 16 }, (_, i) => <Ellipse key={i} cx={38 + (i % 4) * 8} cy={46 + Math.floor(i / 4) * 7} rx={3} ry={2} fill="#FFFFFF" stroke="#E2DACA" strokeWidth={0.6} />)}</G>} />
  </C>
);
const EsmerPirinc = kaseli('r242', ['#C8A46A', '#8A6A3A', '#DCBA82', 'tane', 70], ['#2F5E80', '#1E3E58']);
const TamBugday: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r243" govde={['#C8A06A', '#8A6A3A']} bant="#5E7A3A" pencere={<G><Path d="M36 74 C38 60 46 52 50 52 C56 52 62 60 64 74 Z" fill="#B8926A" />{Array.from({ length: 20 }, (_, i) => <Circle key={i} cx={40 + (i % 5) * 5} cy={60 + Math.floor(i / 5) * 3.4} r={0.7} fill="#6A4A22" />)}</G>} />
  </C>
);
const CavdarUnu: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r244" govde={['#8A6A4A', '#5A4028']} bant="#E8D6A8" egik={5} pencere={<G><Path d="M36 74 C38 60 46 52 50 52 C56 52 62 60 64 74 Z" fill="#9A8A7A" /><Path d="M50 44 L50 70 M50 50 l-5 -3 M50 50 l5 -3 M50 56 l-5 -3 M50 56 l5 -3" stroke="#6A5A3A" strokeWidth={1.2} /></G>} />
  </C>
);
const NohutUnu: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r245" govde={['#F2D88A', '#C8A64A']} bant="#B8562A" pencere={<G><Path d="M36 74 C38 60 46 52 50 52 C56 52 62 60 64 74 Z" fill="#F4DE9A" /><Circle cx="44" cy="48" r="4" fill="#E8C870" stroke="#B8964A" strokeWidth={0.6} /><Circle cx="56" cy="47" r="4" fill="#E8C870" stroke="#B8964A" strokeWidth={0.6} /></G>} />
  </C>
);
const PirincUnu: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r246" govde={['#FFFFFF', '#E4E8EC']} bant="#2E8A8A" pencere={<G><Path d="M36 74 C38 60 46 52 50 52 C56 52 62 60 64 74 Z" fill="#FBFBF8" stroke="#E2E2DC" strokeWidth={0.6} />{[42, 50, 58].map((x) => <Ellipse key={x} cx={x} cy={46} rx={3} ry={1} fill="#E8E8E0" />)}</G>} />
  </C>
);
const Spagetti: Cizim = ({ b }) => (
  <C b={b} defs={lg('r247', [[0, '#F8E29A'], [1, '#E2BE5A']], '1', '0')}>
    <Golge rx={38} />
    <G transform="rotate(-30 50 54)">
      {Array.from({ length: 16 }, (_, i) => <Rect key={i} x={36 + i * 1.8} y={6} width={1.4} height={88} rx={0.7} fill="url(#r247)" />)}
      <Rect x="32" y="40" width="36" height="16" rx="3" fill="#2E5E9A" />
      <Path d="M38 48 L62 48" stroke="#FFFFFF" strokeWidth={2} />
    </G>
  </C>
);
const Penne: Cizim = ({ b }) => (
  <C b={b} defs={lg('r248', [[0, '#F8DA8A'], [1, '#D8AA4A']], '1', '1')}>
    <Golge rx={36} />
    {[[28, 60, 30], [46, 50, -20], [62, 64, 60], [72, 46, 10], [40, 74, -50], [56, 36, 40]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x - 14} ${y - 6} L${x + 10} ${y - 6} L${x + 14} ${y + 6} L${x - 10} ${y + 6} Z`} fill="url(#r248)" />
        <Ellipse cx={x + 12} cy={y} rx={2} ry={6} fill="#B8862A" transform={`rotate(20 ${x + 12} ${y})`} />
        {[-6, -1, 4].map((d) => <Path key={d} d={`M${x + d - 4} ${y - 6} L${x + d} ${y + 6}`} stroke="#C8963A" strokeWidth={0.7} />)}
      </G>
    ))}
  </C>
);
const Lazanya: Cizim = ({ b }) => (
  <C b={b} defs={lg('r249', [[0, '#F8E2A2'], [1, '#E2BE6A']], '1', '1')}>
    <Golge rx={38} />
    {[0, 8, 16].map((d, i) => (
      <G key={i} transform={`translate(${d - 8} ${d - 8}) rotate(-8 50 50)`}>
        <Rect x="16" y="34" width="64" height="30" rx="2" fill="url(#r249)" stroke="#C8A05A" strokeWidth={0.6} />
        <Path d="M16 34 Q20 31 24 34 Q28 37 32 34 Q36 31 40 34 Q44 37 48 34 Q52 31 56 34 Q60 37 64 34 Q68 31 72 34 Q76 37 80 34" stroke="#C8A05A" strokeWidth={1.4} fill="none" />
      </G>
    ))}
  </C>
);
const ArpaSehriye = kaseli('r250', ['#F2D88A', '#C8A64A', '#F8E4A8', 'tane', 80], ['#8A5A7A', '#5E3A52']);
const YumurtaliEriste: Cizim = ({ b }) => (
  <C b={b} defs={lg('r251', [[0, '#FBE27A'], [1, '#E8B83A']])}>
    <Golge rx={36} />
    {[[34, 56], [64, 60]].map(([x, y], i) => (
      <G key={i}>
        {Array.from({ length: 6 }, (_, k) => <Ellipse key={k} cx={x} cy={y} rx={18 - k * 2.6} ry={13 - k * 1.8} fill="none" stroke="url(#r251)" strokeWidth={2.6} />)}
      </G>
    ))}
    <Ellipse cx="50" cy="30" rx="8" ry="6" fill="#FFFFFF" stroke="#E8E2D2" strokeWidth={0.6} />
    <Circle cx="50" cy="30" r="3" fill="#F2B83A" />
  </C>
);
const Tortilla: Cizim = ({ b }) => (
  <C b={b} defs={rg('r252', [[0, '#FBF0D2'], [1, '#E8D2A2']])}>
    <Golge rx={40} />
    {[0, 6, 12].map((d) => <Ellipse key={d} cx={50} cy={64 - d} rx={40} ry={16} fill="url(#r252)" stroke="#D8BA82" strokeWidth={0.8} />)}
    {[[30, 50], [48, 46], [66, 52], [40, 56], [58, 58], [72, 46]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2} fill="#C89A5A" opacity={0.55} />)}
  </C>
);
const Pide: Cizim = ({ b }) => (
  <C b={b} defs={rg('r253', [[0, '#F2C47A'], [0.7, '#D8963A'], [1, '#A8641A']], '45%', '30%')}>
    <Golge rx={42} />
    <Ellipse cx="50" cy="56" rx="42" ry="24" fill="url(#r253)" />
    {[30, 42, 54, 66].map((x) => <Path key={x} d={`M${x} 40 L${x + 4} 72`} stroke="#B8761A" strokeWidth={2} strokeLinecap="round" opacity={0.6} />)}
    {Array.from({ length: 30 }, (_, i) => <Ellipse key={i} cx={20 + (i * 13) % 60} cy={44 + (i * 7) % 24} rx={1.2} ry={0.7} fill={i % 3 ? '#FBF0D2' : '#2A1A10'} />)}
  </C>
);
const Bazlama: Cizim = ({ b }) => (
  <C b={b} defs={rg('r254', [[0, '#FBE6BC'], [0.7, '#E8C27A'], [1, '#B8864A']])}>
    <Golge rx={40} />
    <Ellipse cx="50" cy="62" rx="40" ry="18" fill="#C8965A" />
    <Ellipse cx="50" cy="58" rx="40" ry="18" fill="url(#r254)" />
    {[[30, 54, 6], [56, 50, 8], [70, 62, 5], [42, 66, 5]].map(([x, y, r], i) => <Ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#A8743A" opacity={0.5} />)}
  </C>
);
const Milfoy: Cizim = ({ b }) => (
  <C b={b} defs={lg('r255', [[0, '#FBF2DA'], [1, '#EEDCB0']], '1', '1')}>
    <Golge rx={38} />
    {[0, 5, 10, 15, 20].map((d, i) => <Rect key={i} x={18 + d * 0.4} y={64 - d * 1.6} width={64 - d * 0.8} height={10} rx={2} fill="url(#r255)" stroke="#D8C08A" strokeWidth={0.8} />)}
    <Path d="M20 40 C30 36 70 36 80 40" stroke="#FFFFFF" strokeWidth={2} fill="none" opacity={0.6} />
  </C>
);
const Kadayif: Cizim = ({ b }) => (
  <C b={b}>
    <Golge rx={38} />
    {Array.from({ length: 40 }, (_, i) => {
      const y = 36 + (i % 10) * 4.6;
      const s = (i * 7) % 12;
      return <Path key={i} d={`M${14 + s} ${y} C${30 + s} ${y - 6} ${54 - s} ${y + 6} ${86 - s} ${y - 2}`} stroke={i % 3 ? '#F4E6C2' : '#E2CC92'} strokeWidth={1.2} fill="none" />;
    })}
  </C>
);
const BaklavaYufka: Cizim = ({ b }) => (
  <C b={b} defs={lg('r257', [[0, '#FBF6E8'], [1, '#EEE2C2']], '1', '1')}>
    <Golge rx={38} />
    <Rect x="14" y="30" width="72" height="52" rx="3" fill="#E2D2A6" />
    {[0, 3, 6, 9].map((d) => <Rect key={d} x={14 + d} y={30 - d} width={72} height={52} rx={3} fill="url(#r257)" stroke="#D8C89A" strokeWidth={0.5} opacity={0.95} />)}
    <Path d="M26 34 L84 34" stroke="#FFFFFF" strokeWidth={1.4} opacity={0.6} />
    <Rect x="30" y="46" width="44" height="18" rx="3" fill="#2E8A4A" opacity={0.85} />
    <Path d="M38 55 L66 55" stroke="#FFFFFF" strokeWidth={2} />
  </C>
);
const Petibor: Cizim = ({ b }) => (
  <C b={b} defs={lg('r258', [[0, '#F2C67A'], [1, '#D89A3A']], '1', '1')}>
    <Golge rx={36} />
    {[[14, 0], [26, 8], [38, 16]].map(([x, y], i) => (
      <G key={i} transform={`translate(${x} ${y + 26})`}>
        <Rect x="0" y="0" width="46" height="34" rx="3" fill="url(#r258)" />
        <Path d="M0 3 Q2 0 4 3 Q6 0 8 3 Q10 0 12 3 Q14 0 16 3 Q18 0 20 3 Q22 0 24 3 Q26 0 28 3 Q30 0 32 3 Q34 0 36 3 Q38 0 40 3 Q42 0 44 3" stroke="#B8762A" strokeWidth={0.9} fill="none" />
        {[[10, 12], [22, 12], [34, 12], [10, 24], [22, 24], [34, 24]].map(([cx, cy], k) => <Circle key={k} cx={cx} cy={cy} r={1.2} fill="#A8661A" />)}
      </G>
    ))}
  </C>
);
const KediDili: Cizim = ({ b }) => (
  <C b={b} defs={lg('r259', [[0, '#FBE6B4'], [1, '#E8C27A']])}>
    <Golge rx={38} />
    {[-30, -15, 0, 15, 30].map((a, i) => (
      <G key={i} transform={`rotate(${a} 50 80)`}>
        <Rect x="44" y="14" width="12" height="66" rx="6" fill="url(#r259)" />
        {Array.from({ length: 8 }, (_, k) => <Circle key={k} cx={47 + (k % 2) * 6} cy={20 + k * 7.6} r={1.1} fill="#FFFFFF" />)}
      </G>
    ))}
  </C>
);
const Bugday = kaseli('r260', ['#E2B86A', '#A8803A', '#F0CC82', 'tane', 64], ['#E9DFCF', '#C8B9A1'],
  <Path d="M72 6 L76 40 M73 12 l-5 -3 M73 12 l5 -3 M74 18 l-5 -3 M74 18 l5 -3 M75 24 l-5 -3 M75 24 l5 -3" stroke="#C89A4A" strokeWidth={1.6} strokeLinecap="round" />);
// ── Baharatlar ──
const Kisnis = kaseli('r261', ['#B8A272', '#8A764A', '#CCB888', 'nokta', 60], ['#2F5E80', '#1E3E58'],
  <G>{[[74, 22], [82, 28], [76, 32]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3.4} fill="#C8B07A" stroke="#8A764A" strokeWidth={0.6} />)}</G>);
const Kakule: Cizim = ({ b }) => (
  <C b={b} defs={lg('r262', [[0, '#B8D27A'], [1, '#7A9A3A']], '1', '1')}>
    <Golge rx={36} />
    {[[30, 56, -30], [48, 64, 20], [66, 54, 60], [42, 42, 80], [62, 76, -50], [74, 70, 10]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 11} C${x + 7} ${y - 6} ${x + 7} ${y + 6} ${x} ${y + 11} C${x - 7} ${y + 6} ${x - 7} ${y - 6} ${x} ${y - 11} Z`} fill="url(#r262)" />
        <Path d={`M${x} ${y - 10} L${x} ${y + 10} M${x - 3} ${y - 7} L${x - 3} ${y + 7} M${x + 3} ${y - 7} L${x + 3} ${y + 7}`} stroke="#5E7A2A" strokeWidth={0.6} />
      </G>
    ))}
  </C>
);
const Karanfil: Cizim = ({ b }) => (
  <C b={b}>
    <Golge rx={36} />
    {[[30, 54, -20], [50, 62, 10], [68, 52, 35], [40, 76, -45], [62, 78, 60], [52, 40, -5]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 4} L${x} ${y + 16}`} stroke="#5A2E1A" strokeWidth={3} strokeLinecap="round" />
        <Circle cx={x} cy={y - 6} r={4.4} fill="#6A3A22" />
        <Path d={`M${x - 4} ${y - 6} l-2 -3 M${x + 4} ${y - 6} l2 -3 M${x} ${y - 10} l0 -3`} stroke="#4A2412" strokeWidth={1.4} />
        <Circle cx={x - 1} cy={y - 7} r={1.2} fill="#A8704A" />
      </G>
    ))}
  </C>
);
const Yenibahar: Cizim = ({ b }) => (
  <C b={b} defs={rg('r264', [[0, '#A86A4A'], [0.6, '#6A3A22'], [1, '#3A1E0E']])}>
    <Golge rx={36} />
    <Path d="M14 60 C16 80 32 90 50 90 C68 90 84 80 86 60 Z" fill="#E9DFCF" />
    {Array.from({ length: 22 }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / 22);
      const a = i * 2.39996;
      return <Circle key={i} cx={50 + r * 30 * Math.cos(a)} cy={54 + r * 10 * Math.sin(a) - (1 - r) * 10} r={4} fill="url(#r264)" />;
    })}
    <Path d="M14 60 C30 66 70 66 86 60" stroke="#C8B9A1" strokeWidth={1.2} fill="none" />
  </C>
);
const Defne: Cizim = ({ b }) => (
  <C b={b} defs={lg('r265', [[0, '#9AAA6A'], [1, '#5E6E3A']], '1', '1')}>
    <Golge rx={36} />
    {[[-40, 34, 56], [-10, 52, 52], [25, 66, 58]].map(([a, x, y], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 30} C${x + 12} ${y - 18} ${x + 12} ${y + 18} ${x} ${y + 30} C${x - 12} ${y + 18} ${x - 12} ${y - 18} ${x} ${y - 30} Z`} fill="url(#r265)" />
        <Path d={`M${x} ${y - 28} L${x} ${y + 28}`} stroke="#C8D2A2" strokeWidth={1} />
        {[-14, -4, 6, 16].map((d) => <Path key={d} d={`M${x} ${y + d} l-6 -5 M${x} ${y + d} l6 -5`} stroke="#B8C48A" strokeWidth={0.6} />)}
      </G>
    ))}
  </C>
);
const Safran: Cizim = ({ b }) => (
  <C b={b} defs={lg('r266', [[0, '#F24A1A'], [1, '#A8160A']])}>
    <Golge rx={28} />
    <Rect x="28" y="40" width="44" height="48" rx="8" fill="#E8EEF2" opacity={0.7} stroke="#B8C4CC" strokeWidth={1} />
    <Rect x="26" y="32" width="48" height="10" rx="3" fill="#C8962A" />
    {Array.from({ length: 14 }, (_, i) => <Path key={i} d={`M${34 + (i % 7) * 5} ${54 + Math.floor(i / 7) * 14} q2 6 -1 12`} stroke="url(#r266)" strokeWidth={2} strokeLinecap="round" fill="none" />)}
    <Path d="M66 20 C72 14 80 16 80 22 C74 26 68 26 66 20 Z" fill="#8A6AC8" />
    <Path d="M70 20 L72 28 M74 20 L74 28" stroke="#F24A1A" strokeWidth={1.2} />
  </C>
);
const Muskat: Cizim = ({ b }) => (
  <C b={b} defs={rg('r267', [[0, '#C8946A'], [0.6, '#8A5A3A'], [1, '#4A2A1A']])}>
    <Golge rx={34} />
    <Ellipse cx="38" cy="60" rx="18" ry="22" fill="url(#r267)" />
    {[-12, -4, 4, 12].map((d) => <Path key={d} d={`M${38 + d} 40 C${38 + d * 1.4} 56 ${38 + d * 1.4} 66 ${38 + d} 80`} stroke="#4A2A1A" strokeOpacity={0.5} strokeWidth={0.8} fill="none" />)}
    <Ellipse cx="68" cy="66" rx="14" ry="16" fill="#8A5A3A" />
    <Ellipse cx="68" cy="66" rx="12" ry="14" fill="#E8C8A2" />
    <Path d="M60 60 C64 66 72 58 76 66 M62 72 C66 68 72 74 74 70" stroke="#A8704A" strokeWidth={1.4} fill="none" />
  </C>
);
const Adacayi: Cizim = ({ b }) => (
  <C b={b} defs={lg('r268', [[0, '#B8C8AA'], [1, '#7A8E6A']], '1', '1')}>
    <Golge rx={34} />
    <Path d="M50 90 L50 24" stroke="#8A9A7A" strokeWidth={2.4} />
    {[[50, 18, 0], [38, 36, -45], [62, 36, 45], [36, 58, -60], [64, 58, 60]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 16} C${x + 9} ${y - 10} ${x + 9} ${y + 10} ${x} ${y + 16} C${x - 9} ${y + 10} ${x - 9} ${y - 10} ${x} ${y - 16} Z`} fill="url(#r268)" />
        {Array.from({ length: 8 }, (_, k) => <Circle key={k} cx={x + (k % 2 ? 3 : -3)} cy={y - 10 + k * 3} r={0.7} fill="#E2EAD8" />)}
      </G>
    ))}
  </C>
);
const Tarhun: Cizim = ({ b }) => (
  <C b={b}>
    <Golge rx={30} />
    {[-24, -10, 4, 18].map((a, i) => (
      <G key={i} transform={`rotate(${a} 50 88)`}>
        <Path d="M50 88 L50 14" stroke="#6E8A4A" strokeWidth={1.6} />
        {Array.from({ length: 6 }, (_, k) => <Path key={k} d={`M50 ${20 + k * 10} C${k % 2 ? 58 : 42} ${16 + k * 10} ${k % 2 ? 64 : 36} ${12 + k * 10} ${k % 2 ? 66 : 34} ${8 + k * 10}`} stroke={i % 2 ? '#4E8A2E' : '#6EA642'} strokeWidth={2.4} strokeLinecap="round" fill="none" />)}
      </G>
    ))}
  </C>
);
const TozBiber = kaseli('r270', ['#D83A1A', '#8A1A0A', '#F2603A', 'nokta', 60], ['#E9DFCF', '#C8B9A1']);
const Isot = kaseli('r271', ['#5A1A1A', '#2A0808', '#7A2A22', 'pul', 80], ['#C8965A', '#8A5E2E']);
const RezeneTohum = kaseli('r272', ['#A8B07A', '#6E764A', '#C2C894', 'tane', 70], ['#6A4A2A', '#3E2A14']);
const Anason: Cizim = ({ b }) => (
  <C b={b} defs={rg('r273', [[0, '#A8704A'], [0.6, '#6A3A1E'], [1, '#3A1A0A']])}>
    <Golge rx={36} />
    {[[32, 58, 0.9], [62, 62, 1], [48, 40, 0.8]].map(([x, y, s], i) => (
      <G key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return <Path key={k} d={`M0 0 L${Math.cos(a - 0.25) * 6} ${Math.sin(a - 0.25) * 6} L${Math.cos(a) * 16} ${Math.sin(a) * 16} L${Math.cos(a + 0.25) * 6} ${Math.sin(a + 0.25) * 6} Z`} fill="url(#r273)" />;
        })}
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return <Ellipse key={k} cx={Math.cos(a) * 9} cy={Math.sin(a) * 9} rx={2} ry={1.4} fill="#D8A86A" transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 9} ${Math.sin(a) * 9})`} />;
        })}
        <Circle cx={0} cy={0} r={2.4} fill="#4A2412" />
      </G>
    ))}
  </C>
);
const Cemen = kaseli('r274', ['#D8A84A', '#A07422', '#E8C06A', 'tane', 70], ['#5E7A3A', '#3A5222']);
const HardalTohum = kaseli('r275', ['#E8C24A', '#B8922A', '#F4D46A', 'nokta', 80], ['#2E4A6A', '#1A3048']);
const Garam = kaseli('r276', ['#8A5A32', '#5A3818', '#A87448', 'nokta', 60], ['#C8322A', '#8A1E16'],
  <G><Path d="M72 18 L86 26" stroke="#6A3A1E" strokeWidth={3} strokeLinecap="round" /><Circle cx="76" cy="32" r="3" fill="#7AAA3A" /></G>);
const Yedibaharat = kaseli('r277', ['#7A4A2A', '#4A2812', '#9A6640', 'nokta', 60], ['#2E6A5A', '#1E4A3E'],
  <G>{[[70, 20, '#D83A1A'], [78, 18, '#E8B42A'], [84, 24, '#6A3A1E'], [74, 28, '#2A2A2A'], [82, 32, '#A8A06A']].map(([x, y, c], i) => <Circle key={i} cx={x as number} cy={y as number} r={2.6} fill={c as string} />)}</G>);
const Mahlep = kaseli('r278', ['#D8B88A', '#A88A5A', '#EAD2A6', 'tane', 50], ['#8A5A7A', '#5E3A52']);
const SarimsakToz: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r279" sivi={['#F4ECD8', '#E2D6B8']} kapak="#E8E2D2" etiket="#FFFFFF" dar ikon={<G><Path d="M50 56 C58 58 60 70 50 72 C40 70 42 58 50 56 Z" fill="#F4EEDC" stroke="#C8B890" strokeWidth={0.8} /><Path d="M50 56 L50 52" stroke="#A8986A" strokeWidth={1.2} /></G>} />
  </C>
);
const TozZencefil: Cizim = ({ b }) => (
  <C b={b}>
    <Kase id="r280" renk="#3E6A5A" koyu="#24463A" ic={<Yigin renk="#E8C87A" golge="#B8964A" nokta="#F2DA9A" n={50} />} />
    <Path d="M66 24 C66 18 74 16 78 20 C82 16 90 20 88 26 C92 30 86 36 80 34 C76 38 68 34 70 30 C64 30 62 26 66 24 Z" fill="#D8B47A" stroke="#A8864A" strokeWidth={0.6} />
  </C>
);
const DamlaSakizi: Cizim = ({ b }) => (
  <C b={b} defs={rg('r281', [[0, '#FFFCE0', 0.95], [0.7, '#F2E4A2', 0.9], [1, '#D8C26A', 0.9]])}>
    <Golge rx={34} />
    <Ellipse cx="50" cy="72" rx="34" ry="12" fill="#E9DFCF" />
    {[[30, 64, 7], [44, 60, 9], [60, 62, 8], [72, 66, 6], [38, 72, 6], [54, 72, 7], [50, 52, 7]].map(([x, y, r], i) => (
      <G key={i}>
        <Path d={`M${x - r} ${y} C${x - r} ${y - r} ${x + r * 0.6} ${y - r * 1.1} ${x + r} ${y - r * 0.2} C${x + r * 1.1} ${y + r * 0.6} ${x - r * 0.4} ${y + r * 0.8} ${x - r} ${y} Z`} fill="url(#r281)" />
        <Circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.25} fill="#FFFFFF" opacity={0.6} />
      </G>
    ))}
  </C>
);
const Vanilya: Cizim = ({ b }) => (
  <C b={b} defs={lg('r282', [[0, '#3A2214'], [1, '#1A0E06']])}>
    <Golge rx={36} />
    {[[-30, 0], [-22, 10], [-14, 20]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 54) translate(0 ${d - 10})`}>
        <Path d="M12 52 C30 48 70 48 90 52 C70 55 30 55 12 52 Z" fill="url(#r282)" />
        <Path d="M16 52 C34 50 66 50 86 52" stroke="#6A4A2A" strokeWidth={0.6} fill="none" />
      </G>
    ))}
    <Path d="M60 70 C66 62 78 62 82 68 C78 74 66 76 60 70 Z" fill="#FFF6D2" stroke="#E8D6A2" strokeWidth={0.6} />
    <Circle cx="70" cy="69" r="2.4" fill="#E8C83A" />
  </C>
);
// ── Kuru gıda, şuruplar, çikolata ──
const Jelatin: Cizim = ({ b }) => (
  <C b={b}>
    <Paket id="r283" govde={['#F2F4F8', '#C8D0DC']} bant="#C8322A" egik={-4} pencere={<G>{Array.from({ length: 24 }, (_, i) => <Rect key={i} x={36 + (i % 6) * 5} y={46 + Math.floor(i / 6) * 6} width={3} height={3} rx={0.6} fill="#F8EED4" stroke="#E2D2A2" strokeWidth={0.4} />)}</G>} />
  </C>
);
const Pudra: Cizim = ({ b }) => (
  <C b={b} defs={rg('r284', [[0, '#FFFFFF'], [1, '#EDEFF2']])}>
    <Golge rx={34} />
    <Path d="M14 62 C16 80 32 90 50 90 C68 90 84 80 86 62 Z" fill="#E8A0B8" />
    <Path d="M14 62 C18 40 36 30 50 30 C64 30 82 40 86 62 C70 68 30 68 14 62 Z" fill="url(#r284)" />
    <Path d="M70 22 L84 12" stroke="#C8A86A" strokeWidth={2.4} strokeLinecap="round" />
    <Circle cx="68" cy="24" r="7" fill="#D8D8D8" stroke="#A8A8A8" strokeWidth={0.6} />
    {Array.from({ length: 8 }, (_, i) => <Circle key={i} cx={56 + i * 2} cy={30 + (i % 3) * 3} r={0.8} fill="#FFFFFF" />)}
  </C>
);
const EsmerSeker = kaseli('r285', ['#B8783A', '#7A4A1E', '#D2944E', 'tane', 80], ['#F2F0EA', '#C8C2B4']);
const Akcaagac: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r286" sivi={['#C8701A', '#7A3A0A']} kapak="#8A3A1A" etiket="#FFF6E2" ikon={
      <Path d="M50 54 L52 58 L56 56 L55 60 L60 61 L56 64 L58 68 L53 67 L50 72 L47 67 L42 68 L44 64 L40 61 L45 60 L44 56 L48 58 Z" fill="#C8322A" />
    } />
  </C>
);
const Harup: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r287" ic={['#3A1E0E', '#1A0A04']} kapak="#6A4A2A" etiket="#F2E6CC" ikon={
      <Path d="M36 62 C40 56 48 60 52 58 C58 56 62 60 64 64 C60 66 54 64 50 66 C44 68 40 66 36 62 Z" fill="#5A2E14" />
    } />
  </C>
);
const DutPekmezi: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r288" ic={['#4A1A2A', '#1E0610']} kapak="#2E5E3A" etiket="#F7F1E4" ikon={
      <G>{Array.from({ length: 10 }, (_, i) => <Circle key={i} cx={46 + (i % 3) * 4} cy={56 + Math.floor(i / 3) * 3.4} r={2.2} fill={i % 2 ? '#E8DCC8' : '#D8C8B0'} />)}</G>
    } />
  </C>
);
const Karbonat: Cizim = ({ b }) => (
  <C b={b} defs={lg('r289', [[0, '#F2F4F8'], [1, '#C8D0DA']], '1', '0')}>
    <Golge rx={28} />
    <Rect x="26" y="24" width="48" height="64" rx="4" fill="url(#r289)" />
    <Rect x="26" y="24" width="48" height="14" fill="#E8A02A" />
    <Rect x="32" y="48" width="36" height="24" rx="3" fill="#FFFFFF" />
    <Path d="M40 60 L60 60 M50 52 L50 68" stroke="#2E5E9A" strokeWidth={2.4} />
    <Path d="M30 42 L30 84" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} />
  </C>
);
const YasMaya: Cizim = ({ b }) => (
  <C b={b} defs={lg('r290', [[0, '#E8D6AE'], [1, '#C8B07A']], '1', '1')}>
    <Golge rx={36} />
    <Path d="M14 46 L58 30 L88 42 L88 64 L44 80 L14 68 Z" fill="#B8A06A" />
    <Path d="M14 46 L58 30 L88 42 L44 58 Z" fill="url(#r290)" />
    <Path d="M44 58 L44 80 L14 68 L14 46 Z" fill="#D8C496" />
    <Path d="M30 40 L74 56" stroke="#C8302A" strokeWidth={6} opacity={0.85} />
    {[[26, 56], [32, 66], [22, 62], [38, 64]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#A88A5A" />)}
  </C>
);
const SutluCikolata: Cizim = ({ b }) => (
  <C b={b} defs={lg('r291', [[0, '#B8784A'], [1, '#7A4A22']], '1', '1')}>
    <Golge rx={38} />
    <G transform="rotate(-10 50 54)">
      <Rect x="14" y="30" width="72" height="50" rx="4" fill="#5A2A8A" />
      <Rect x="14" y="30" width="72" height="26" rx="4" fill="url(#r291)" />
      {[0, 1, 2, 3].map((c) => <Rect key={c} x={17 + c * 17} y={33} width={14} height={9} rx={1.5} fill="#A06A3A" stroke="#6A3A1A" strokeWidth={0.6} />)}
      {[0, 1, 2, 3].map((c) => <Rect key={`b${c}`} x={17 + c * 17} y={44} width={14} height={9} rx={1.5} fill="#A06A3A" stroke="#6A3A1A" strokeWidth={0.6} />)}
      <Path d="M30 68 C36 60 46 60 50 66 C54 60 64 60 70 68" stroke="#FFFFFF" strokeWidth={2.4} fill="none" />
    </G>
  </C>
);
const BeyazCikolata: Cizim = ({ b }) => (
  <C b={b} defs={lg('r292', [[0, '#FFFBEE'], [1, '#EEE2C2']], '1', '1')}>
    <Golge rx={38} />
    <G transform="rotate(8 50 54)">
      <Rect x="14" y="30" width="72" height="50" rx="4" fill="#C8A040" />
      <Rect x="14" y="30" width="72" height="26" rx="4" fill="url(#r292)" />
      {[0, 1, 2, 3].map((c) => <Rect key={c} x={17 + c * 17} y={33} width={14} height={9} rx={1.5} fill="#FBF2D8" stroke="#D8C696" strokeWidth={0.6} />)}
      {[0, 1, 2, 3].map((c) => <Rect key={`b${c}`} x={17 + c * 17} y={44} width={14} height={9} rx={1.5} fill="#FBF2D8" stroke="#D8C696" strokeWidth={0.6} />)}
      <Rect x="30" y="62" width="40" height="10" rx="2" fill="#FFFFFF" />
    </G>
  </C>
);
const GulSuyu: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r293" sivi={['#FCE6EC', '#F2C8D4']} kapak="#D85A7A" etiket="#FFFFFF" dar ikon={
      <G><Circle cx="50" cy="62" r="6" fill="#E8607A" /><Path d="M46 60 C48 56 52 56 54 60 M47 64 C50 62 53 64 52 66" stroke="#B8304A" strokeWidth={0.9} fill="none" /><Path d="M50 68 L50 74" stroke="#4E8A3A" strokeWidth={1.4} /></G>
    } />
  </C>
);
const Salep: Cizim = ({ b }) => (
  <C b={b} defs={lg('r294', [[0, '#FFFFFF'], [1, '#F2EAD8']], '0', '1')}>
    <Golge rx={30} />
    <Path d="M26 36 L74 36 L70 84 C70 88 30 88 30 84 Z" fill="#B8562E" />
    <Path d="M28 40 L72 40 L70 48 L30 48 Z" fill="url(#r294)" />
    <Path d="M74 46 C86 46 86 66 72 66" stroke="#B8562E" strokeWidth={4} fill="none" />
    {Array.from({ length: 6 }, (_, i) => <Circle key={i} cx={36 + i * 6} cy={42} r={0.9} fill="#A8642A" />)}
    <Path d="M40 30 C38 22 44 18 42 10 M52 30 C50 22 56 18 54 10" stroke="#C8C2B8" strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </C>
);
const Bulyon: Cizim = ({ b }) => (
  <C b={b} defs={lg('r295', [[0, '#F8D24A'], [1, '#D8A01A']], '1', '1')}>
    <Golge rx={36} />
    {[[24, 50], [52, 46], [38, 66], [66, 64]].map(([x, y], i) => (
      <G key={i}>
        <Path d={`M${x} ${y} L${x + 14} ${y - 6} L${x + 24} ${y} L${x + 24} ${y + 12} L${x + 10} ${y + 18} L${x} ${y + 12} Z`} fill="#C8862A" />
        <Path d={`M${x} ${y} L${x + 14} ${y - 6} L${x + 24} ${y} L${x + 10} ${y + 6} Z`} fill="url(#r295)" />
        <Path d={`M${x + 4} ${y + 2} L${x + 18} ${y - 3}`} stroke="#C8322A" strokeWidth={1.4} />
      </G>
    ))}
  </C>
);
const TahinHelva: Cizim = ({ b }) => (
  <C b={b} defs={lg('r296', [[0, '#F2E2C4'], [1, '#D8C29A']], '1', '1')}>
    <Golge rx={38} />
    <Path d="M14 44 L56 28 L88 40 L88 66 L46 82 L14 70 Z" fill="#C8AE82" />
    <Path d="M14 44 L56 28 L88 40 L46 56 Z" fill="url(#r296)" />
    <Path d="M46 56 L46 82 L14 70 L14 44 Z" fill="#E6D2AA" />
    {Array.from({ length: 12 }, (_, i) => <Path key={i} d={`M${16 + i * 2.4} ${48 + (i % 3) * 7} l6 2`} stroke="#B89A6A" strokeWidth={0.7} />)}
    <Path d="M20 44 L54 32" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2} />
  </C>
);
const GulLokumu: Cizim = ({ b }) => (
  <C b={b} defs={lg('r297', [[0, '#FFB8CC'], [1, '#E8708E']], '1', '1')}>
    <Golge rx={38} />
    {[[18, 52], [44, 48], [68, 52], [30, 70], [56, 70]].map(([x, y], i) => (
      <G key={i}>
        <Path d={`M${x} ${y} L${x + 10} ${y - 6} L${x + 20} ${y} L${x + 20} ${y + 12} L${x + 10} ${y + 18} L${x} ${y + 12} Z`} fill="#D85A7A" />
        <Path d={`M${x} ${y} L${x + 10} ${y - 6} L${x + 20} ${y} L${x + 10} ${y + 6} Z`} fill="url(#r297)" />
        {Array.from({ length: 5 }, (_, k) => <Circle key={k} cx={x + 4 + k * 3} cy={y + (k % 2) * 2} r={0.9} fill="#FFFFFF" />)}
      </G>
    ))}
  </C>
);
// ── Soslar ──
const DomatesPure: Cizim = ({ b }) => (
  <C b={b} defs={lg('r298', [[0, '#E8E2D8'], [1, '#B8B0A2']], '1', '0')}>
    <Golge rx={30} />
    <Path d="M28 18 L72 18 L76 30 L76 88 L24 88 L24 30 Z" fill="url(#r298)" />
    <Path d="M28 18 L72 18 L76 30 L24 30 Z" fill="#D8D0C2" />
    <Rect x="24" y="40" width="52" height="34" fill="#C8302A" />
    <Circle cx="50" cy="56" r="10" fill="#E8503A" />
    <Path d="M46 46 l4 3 l4 -3" stroke="#3E6A26" strokeWidth={1.6} fill="none" />
    <Path d="M28 34 L28 84" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2} />
  </C>
);
const Ketcap: Cizim = ({ b }) => (
  <C b={b} defs={lg('r299', [[0, '#E83A2A'], [1, '#A8160E']], '1', '0')}>
    <Golge rx={22} />
    <Path d="M40 4 L60 4 L60 14 L40 14 Z" fill="#F4F2EE" />
    <Path d="M36 14 L64 14 L66 22 L34 22 Z" fill="#F4F2EE" />
    <Path d="M32 24 C32 22 34 22 36 22 L64 22 C66 22 68 22 68 24 L70 84 C70 89 66 92 61 92 L39 92 C34 92 30 89 30 84 Z" fill="url(#r299)" />
    <Rect x="34" y="48" width="32" height="20" rx="3" fill="#FFFFFF" />
    <Circle cx="50" cy="58" r="5" fill="#E8503A" />
    <Path d="M36 28 L35 84" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const AciSos: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r300" sivi={['#E8301A', '#8A0E08']} kapak="#2E6A26" etiket="#FFF2D8" dar ikon={
      <Path d="M44 70 C46 60 52 56 56 58 C54 62 50 66 48 72 Z" fill="#D8301A" />
    } />
  </C>
);
const Balzamik: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r301" sivi={['#3A1E1A', '#14080A']} kapak="#C8A040" etiket="#F2E2B8" dar ikon={
      <G>{[[46, 60], [52, 64], [48, 68], [54, 58]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2.4} fill="#5A2A5A" />)}</G>
    } />
  </C>
);
const ElmaSirkesi: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r302" sivi={['#F2C87A', '#D8962A']} kapak="#C8322A" etiket="#FFFFFF" ikon={
      <G><Circle cx="50" cy="64" r="7" fill="#D8302A" /><Path d="M50 57 L51 53" stroke="#5A3A1A" strokeWidth={1.4} /><Path d="M51 55 C54 52 58 53 58 55 C55 57 53 57 51 55 Z" fill="#4E8A3A" /></G>
    } />
  </C>
);
const PirincSirkesi: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r303" sivi={['#FBF6E6', '#EAE0C4']} kapak="#2E2E2E" etiket="#C8322A" ikon={
      <G>{Array.from({ length: 6 }, (_, i) => <Ellipse key={i} cx={42 + (i % 3) * 8} cy={60 + Math.floor(i / 3) * 8} rx={3} ry={1.4} fill="#FFFFFF" />)}</G>
    } />
  </C>
);
const IstiridyeSos: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r304" sivi={['#4A2A1A', '#1E0E06']} kapak="#C8322A" etiket="#E8C23A" ikon={
      <G><Path d="M42 66 C42 58 50 54 58 58 C60 64 54 70 46 70 Z" fill="#8A8A9A" /><Path d="M44 64 C48 60 54 60 56 62" stroke="#E8E8F0" strokeWidth={0.9} fill="none" /></G>
    } />
  </C>
);
const BalikSos: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r305" sivi={['#C8862A', '#8A5212']} kapak="#2E5E8A" etiket="#FFFFFF" dar ikon={
      <Path d="M40 64 C44 60 52 60 56 64 L60 60 L60 68 L56 64 C52 68 44 68 40 64 Z" fill="#2E5E8A" />
    } />
  </C>
);
const AciSalca: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r306" ic={['#A8160E', '#6A0A06']} kapak="#C8962A" etiket="#FFF6E2" ikon={
      <Path d="M42 66 C44 56 50 52 56 54 C58 56 54 58 52 62 C50 66 48 70 44 72 Z" fill="#C8301A" />
    } />
  </C>
);
const Miso: Cizim = ({ b }) => (
  <C b={b} defs={lg('r307', [[0, '#D8A86A'], [1, '#A8763A']], '0', '1')}>
    <Golge rx={34} />
    <Path d="M18 44 L82 44 L78 86 C78 90 22 90 22 86 Z" fill="#F2F0EA" stroke="#C8C2B4" strokeWidth={1} />
    <Ellipse cx="50" cy="44" rx="32" ry="9" fill="url(#r307)" />
    <Path d="M30 44 C38 38 46 46 54 40 C60 36 68 42 72 44" stroke="#C8925A" strokeWidth={1.6} fill="none" />
    <Rect x="28" y="56" width="44" height="18" rx="3" fill="#C8322A" />
    <Circle cx="50" cy="65" r="5" fill="#FFFFFF" />
  </C>
);
const Pesto: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r308" ic={['#5E8A2A', '#2E5A16']} kapak="#C8A040" etiket="#FFF8E6" ikon={
      <G><Path d="M44 62 C44 56 50 54 50 54 C50 54 56 56 56 62 C56 66 44 66 44 62 Z" fill="#4E8A2E" /><Circle cx="56" cy="68" r="2" fill="#F2E6C2" /><Circle cx="44" cy="68" r="1.6" fill="#F2E6C2" /></G>
    } />
  </C>
);
const HazirDomates: Cizim = ({ b }) => (
  <C b={b} defs={<>{lg('r309', [[0, '#D8DEE4'], [1, '#9AA4AE']], '1', '0')}{rg('r309d', [[0, '#F2604A'], [1, '#B8261A']])}</>}>
    <Golge rx={30} />
    <Rect x="22" y="32" width="56" height="56" rx="4" fill="url(#r309)" />
    <Ellipse cx="50" cy="32" rx="28" ry="7" fill="#C8D0D8" stroke="#8A949E" strokeWidth={1} />
    <Ellipse cx="50" cy="32" rx="24" ry="5" fill="url(#r309d)" />
    {[[40, 31], [52, 33], [60, 30]].map(([x, y], i) => <Rect key={i} x={x - 3} y={y - 2} width={6} height={4} rx={1} fill="#E8402A" />)}
    <Rect x="22" y="44" width="56" height="30" fill="#2E8A4A" />
    <Circle cx="50" cy="59" r="9" fill="url(#r309d)" />
    <Path d="M26 36 L26 84" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2.4} />
  </C>
);
// ── Yağlar ──
const SusamYagi: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r310" sivi={['#C8862A', '#7A4A12']} kapak="#C8322A" etiket="#FFF6E2" dar ikon={
      <G>{Array.from({ length: 7 }, (_, i) => <Ellipse key={i} cx={44 + (i % 4) * 4} cy={60 + Math.floor(i / 4) * 6} rx={1.6} ry={0.9} fill="#E8D6A8" stroke="#A88A5A" strokeWidth={0.3} />)}</G>
    } />
  </C>
);
const HcYagi: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r311" ic={['#FFFFFF', '#F2F0E8']} kapak="#6A4A2A" etiket="#E8F4EE" ikon={
      <G><Path d="M40 66 C40 56 60 56 60 66 Z" fill="#6A4A2A" /><Path d="M42 66 C42 59 58 59 58 66 Z" fill="#FFFFFF" /></G>
    } />
  </C>
);
const MisirYagi: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r312" sivi={['#F8E05A', '#E8B82A']} kapak="#2E8A3A" etiket="#FFFFFF" ikon={
      <G><Ellipse cx="50" cy="64" rx="5" ry="9" fill="#F2C83A" />{Array.from({ length: 6 }, (_, i) => <Circle key={i} cx={48 + (i % 2) * 4} cy={58 + Math.floor(i / 2) * 5} r={1.4} fill="#E8A81A" />)}<Path d="M45 58 C42 64 44 70 50 73 M55 58 C58 64 56 70 50 73" stroke="#4E8A3A" strokeWidth={1.2} fill="none" /></G>
    } />
  </C>
);

export const CIZIMLER_C: Record<string, Cizim> = {
  M233: SiyahFasulye, M234: KuruBorulce, M235: KuruBakla, M236: Mas, M237: Firik, M238: Karabugday, M239: Arpa, M240: Basmati, M241: Arborio,
  M242: EsmerPirinc, M243: TamBugday, M244: CavdarUnu, M245: NohutUnu, M246: PirincUnu, M247: Spagetti, M248: Penne, M249: Lazanya,
  M250: ArpaSehriye, M251: YumurtaliEriste, M252: Tortilla, M253: Pide, M254: Bazlama, M255: Milfoy, M256: Kadayif, M257: BaklavaYufka,
  M258: Petibor, M259: KediDili, M260: Bugday, M261: Kisnis, M262: Kakule, M263: Karanfil, M264: Yenibahar, M265: Defne, M266: Safran,
  M267: Muskat, M268: Adacayi, M269: Tarhun, M270: TozBiber, M271: Isot, M272: RezeneTohum, M273: Anason, M274: Cemen, M275: HardalTohum,
  M276: Garam, M277: Yedibaharat, M278: Mahlep, M279: SarimsakToz, M280: TozZencefil, M281: DamlaSakizi, M282: Vanilya, M283: Jelatin,
  M284: Pudra, M285: EsmerSeker, M286: Akcaagac, M287: Harup, M288: DutPekmezi, M289: Karbonat, M290: YasMaya, M291: SutluCikolata,
  M292: BeyazCikolata, M293: GulSuyu, M294: Salep, M295: Bulyon, M296: TahinHelva, M297: GulLokumu, M298: DomatesPure, M299: Ketcap,
  M300: AciSos, M301: Balzamik, M302: ElmaSirkesi, M303: PirincSirkesi, M304: IstiridyeSos, M305: BalikSos, M306: AciSalca, M307: Miso,
  M308: Pesto, M309: HazirDomates, M310: SusamYagi, M311: HcYagi, M312: MisirYagi,
};
