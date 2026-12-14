// M178–M232: kuruyemiş ve tohumlar, süt ürünleri, et ve deniz ürünleri için özgün çizimler (100x100).
import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Balik, C, Golge, Kase, Kavanoz, Parlak, PeynirDilim, Sise, Yigin, lg, rg } from './cizimTemel';

type Cizim = (p: { b: number }) => ReactElement;
const tohumKase = (id: string, renk: string, golge: string, nokta: string, tur: 'nokta' | 'tane' | 'pul', kase: [string, string], n = 60): Cizim =>
  ({ b }) => (
    <C b={b}>
      <Kase id={id} renk={kase[0]} koyu={kase[1]} ic={<Yigin renk={renk} golge={golge} nokta={nokta} n={n} tur={tur} />} />
    </C>
  );

// ── Kuruyemiş ve tohumlar ──
const AntepFistigi: Cizim = ({ b }) => (
  <C b={b} defs={lg('r178', [[0, '#EAD8B4'], [1, '#B89A6A']], '1', '1')}>
    <Golge rx={36} />
    {[[30, 60, -20], [52, 64, 15], [72, 58, 40], [42, 44, -45], [62, 44, 5]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 12} C${x + 10} ${y - 10} ${x + 10} ${y + 10} ${x} ${y + 12} C${x - 10} ${y + 10} ${x - 10} ${y - 10} ${x} ${y - 12} Z`} fill="url(#r178)" />
        <Path d={`M${x + 1} ${y - 11} C${x + 6} ${y - 4} ${x + 6} ${y + 4} ${x + 1} ${y + 11} Z`} fill="#7AA83A" />
        <Path d={`M${x + 1} ${y - 9} C${x + 4} ${y - 2} ${x + 4} ${y + 2} ${x + 2} ${y + 8}`} stroke="#A8783A" strokeWidth={0.6} fill="none" />
      </G>
    ))}
  </C>
);
const CamFistigi: Cizim = tohumKase('r179', '#F2E2B8', '#C8A86A', '#FBF0D2', 'tane', ['#5E7A9A', '#3A5272'], 44);
const YerFistigi: Cizim = ({ b }) => (
  <C b={b} defs={lg('r180', [[0, '#E8C890'], [1, '#B08A52']], '1', '0')}>
    <Golge rx={36} />
    {[[34, 60, -30], [64, 62, 20], [50, 42, 70]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x - 18} ${y} C${x - 20} ${y - 10} ${x - 8} ${y - 12} ${x - 2} ${y - 6} C${x + 4} ${y - 12} ${x + 20} ${y - 10} ${x + 18} ${y} C${x + 20} ${y + 10} ${x + 4} ${y + 12} ${x - 2} ${y + 6} C${x - 8} ${y + 12} ${x - 20} ${y + 10} ${x - 18} ${y} Z`} fill="url(#r180)" />
        {Array.from({ length: 8 }, (_, k) => <Circle key={k} cx={x - 14 + k * 4} cy={y + (k % 2 ? -3 : 3)} r={0.8} fill="#8A6A3A" />)}
      </G>
    ))}
  </C>
);
const Kaju: Cizim = ({ b }) => (
  <C b={b} defs={lg('r181', [[0, '#FBEED2'], [1, '#D8B888']], '1', '1')}>
    <Golge rx={36} />
    {[[30, 58, 0], [54, 62, 40], [72, 52, 80], [44, 42, -40], [62, 78, 120]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x - 12} ${y - 6} C${x - 4} ${y - 14} ${x + 12} ${y - 10} ${x + 12} ${y + 2} C${x + 12} ${y + 8} ${x + 6} ${y + 10} ${x + 4} ${y + 6} C${x + 4} ${y - 2} ${x - 4} ${y - 4} ${x - 8} ${y + 2} C${x - 12} ${y + 4} ${x - 16} ${y} ${x - 12} ${y - 6} Z`} fill="url(#r181)" stroke="#C8A06A" strokeWidth={0.6} />
      </G>
    ))}
  </C>
);
const HcRende: Cizim = tohumKase('r182', '#FFFFFF', '#E8E2D4', '#F8F4EA', 'pul', ['#6A4A2A', '#3E2A14'], 80);
const Keten: Cizim = tohumKase('r183', '#A8743A', '#6A4220', '#C8945A', 'tane', ['#E9DFCF', '#C8B9A1'], 70);
const Chia: Cizim = tohumKase('r184', '#7A7470', '#3A3634', '#C8C2BC', 'nokta', ['#F2F0EA', '#C8C2B4'], 90);
const KabakCekirdegi: Cizim = tohumKase('r185', '#6E8A3A', '#3E5A1E', '#8AA84E', 'tane', ['#E8B47A', '#B8803A'], 50);
const AyCekirdegi: Cizim = tohumKase('r186', '#D8CCB4', '#9A8E78', '#EAE2D2', 'tane', ['#F2C23A', '#C8961A'], 60);
const Kestane: Cizim = ({ b }) => (
  <C b={b} defs={rg('r187', [[0, '#A8603A'], [0.65, '#6A3214'], [1, '#3A1A08']])}>
    <Golge rx={36} />
    {[[32, 62], [60, 64], [46, 44]].map(([x, y], i) => (
      <G key={i}>
        <Path d={`M${x} ${y - 16} C${x + 12} ${y - 14} ${x + 16} ${y} ${x + 14} ${y + 10} L${x - 14} ${y + 10} C${x - 16} ${y} ${x - 12} ${y - 14} ${x} ${y - 16} Z`} fill="url(#r187)" />
        <Rect x={x - 14} y={y + 6} width={28} height={6} rx={2} fill="#D8B88A" />
        <Path d={`M${x - 3} ${y - 16} L${x} ${y - 20} L${x + 3} ${y - 16}`} fill="#D8B88A" />
        <Parlak cx={x - 5} cy={y - 6} rx={4} ry={2} a={-30} o={0.4} />
      </G>
    ))}
  </C>
);
// ── Süt ürünleri ──
const Kaymak: Cizim = ({ b }) => (
  <C b={b} defs={lg('r188', [[0, '#FFFCF2'], [1, '#F2E6CC']], '0', '1')}>
    <Golge rx={36} />
    <Ellipse cx="50" cy="74" rx="40" ry="14" fill="#C8D8E8" />
    <Ellipse cx="50" cy="72" rx="36" ry="11" fill="#F2F6FA" />
    <Path d="M20 70 C22 56 40 50 54 54 C66 50 80 58 80 70 C66 76 34 76 20 70 Z" fill="url(#r188)" />
    <Path d="M28 64 C38 58 50 60 60 58 M34 70 C46 66 60 68 72 66" stroke="#E8D6A8" strokeWidth={1.4} fill="none" />
    <Path d="M62 54 C66 46 74 46 76 50 C72 54 66 56 62 54 Z" fill="#F8EED4" stroke="#E8D6A8" strokeWidth={0.6} />
  </C>
);
const Labne: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r189" ic={['#FFFFFF', '#F2EEE4']} kapak="#2E8A6A" etiket="#2E8A6A" doluluk={32} ikon={<Path d="M40 62 C44 54 56 54 60 62 C56 66 44 66 40 62 Z" fill="#FFFFFF" />} />
  </C>
);
const Cokelek: Cizim = ({ b }) => (
  <C b={b} defs={rg('r190', [[0, '#FFFFFF'], [1, '#E2DCC8']])}>
    <Golge rx={36} />
    <Path d="M16 64 C18 80 34 88 50 88 C66 88 82 80 84 64 Z" fill="#B8703A" />
    <Path d="M16 64 C30 70 70 70 84 64" stroke="#8A4A1E" strokeWidth={1.2} fill="none" />
    {Array.from({ length: 40 }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / 40);
      const a = i * 2.39996;
      return <Path key={i} d={`M${50 + r * 30 * Math.cos(a)} ${56 + r * 9 * Math.sin(a) - (1 - r) * 12} l3 -2 l2 3 l-3 2 Z`} fill="url(#r190)" stroke="#D2CAB2" strokeWidth={0.4} />;
    })}
  </C>
);
const Tulum: Cizim = ({ b }) => (
  <C b={b} defs={rg('r191', [[0, '#FFFDF4'], [1, '#EDE2C4']])}>
    <Golge rx={36} />
    <Path d="M18 40 C18 30 82 30 82 40 L82 80 C82 88 18 88 18 80 Z" fill="#B8A07A" />
    <Path d="M22 42 C22 36 78 36 78 42 L78 78 C78 84 22 84 22 78 Z" fill="url(#r191)" />
    {Array.from({ length: 24 }, (_, i) => <Circle key={i} cx={28 + (i % 6) * 9} cy={48 + Math.floor(i / 6) * 8} r={1.2} fill="#E0D2AE" />)}
    <Path d="M16 40 C30 34 70 34 84 40" stroke="#8A7250" strokeWidth={2} fill="none" />
  </C>
);
const Hellim: Cizim = ({ b }) => (
  <C b={b} defs={lg('r192', [[0, '#FFFCF0'], [1, '#EEE4CA']], '1', '1')}>
    <Golge rx={36} />
    {[[20, 46, -8], [34, 56, -4], [48, 66, 0]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x + 20} ${y + 8})`}>
        <Rect x={x} y={y} width={40} height={16} rx={3} fill="url(#r192)" stroke="#D8CAA2" strokeWidth={0.8} />
        {[x + 8, x + 18, x + 28].map((gx) => <Path key={gx} d={`M${gx} ${y + 2} L${gx + 6} ${y + 14}`} stroke="#B88A4A" strokeWidth={2} strokeOpacity={0.7} />)}
      </G>
    ))}
    <Path d="M72 34 C78 28 86 30 86 36 C80 40 74 40 72 34 Z" fill="#6E9A4A" />
  </C>
);
const Gravyer: Cizim = ({ b }) => (
  <C b={b}>
    <PeynirDilim id="r193" yuz={['#FBE8A2', '#E8C860']} kabuk="#C8A040" desen={<G>{[[34, 62, 4], [52, 56, 3], [64, 48, 3.5], [44, 72, 2.5], [70, 62, 2.4]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#D8B44A" />)}</G>} />
  </C>
);
const Cheddar: Cizim = ({ b }) => (
  <C b={b} defs={lg('r194', [[0, '#FFB84A'], [1, '#E8862A']], '1', '1')}>
    <Golge rx={36} />
    <Path d="M20 40 L62 26 L84 36 L84 68 L42 84 L20 72 Z" fill="#C8661A" />
    <Path d="M20 40 L62 26 L84 36 L42 52 Z" fill="url(#r194)" />
    <Path d="M42 52 L42 84 L20 72 L20 40 Z" fill="#F2A040" />
    {[[30, 58], [34, 70], [26, 64]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#C8661A" />)}
    <Path d="M26 40 L60 30" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2} strokeLinecap="round" />
  </C>
);
const Ricotta: Cizim = ({ b }) => (
  <C b={b} defs={rg('r195', [[0, '#FFFFFF'], [1, '#EEEAE0']])}>
    <Golge rx={32} />
    <Path d="M22 52 L26 84 C26 88 74 88 74 84 L78 52 Z" fill="#E8E2D4" />
    {[30, 40, 50, 60, 70].map((x) => <Path key={x} d={`M${x} 54 L${x + 1} 84`} stroke="#C8C0AE" strokeWidth={1} />)}
    <Path d="M22 52 C24 34 38 28 50 28 C62 28 76 34 78 52 C66 56 34 56 22 52 Z" fill="url(#r195)" />
    {Array.from({ length: 14 }, (_, i) => <Circle key={i} cx={30 + (i % 7) * 7} cy={40 + Math.floor(i / 7) * 6} r={1.4} fill="#E8E2D0" />)}
  </C>
);
const Mascarpone: Cizim = ({ b }) => (
  <C b={b} defs={lg('r196', [[0, '#FFFFFF'], [1, '#F2ECD8']], '0', '1')}>
    <Golge rx={34} />
    <Path d="M18 46 L82 46 L78 84 C78 88 74 90 70 90 L30 90 C26 90 22 88 22 84 Z" fill="#E8F0F6" stroke="#B8C8D4" strokeWidth={1} />
    <Ellipse cx="50" cy="46" rx="32" ry="10" fill="url(#r196)" />
    <Path d="M30 46 C40 40 48 50 56 42 C62 38 68 44 72 46" stroke="#E8DEC0" strokeWidth={2} fill="none" />
    <Rect x="26" y="58" width="48" height="16" rx="3" fill="#C8A040" />
    <Path d="M40 66 L60 66" stroke="#FFFFFF" strokeWidth={2} />
  </C>
);
const Rokfor: Cizim = ({ b }) => (
  <C b={b}>
    <PeynirDilim id="r197" yuz={['#F8F6EC', '#E4E0D0']} kabuk="#D8D2BC" desen={<G>{Array.from({ length: 16 }, (_, i) => <Path key={i} d={`M${24 + (i * 23) % 56} ${50 + ((i * 37) % 26)} l3 -2 l2 3 l-2 1 Z`} fill={i % 2 ? '#4E6A7A' : '#2E5A5A'} />)}</G>} />
  </C>
);
const KeciPeyniri: Cizim = ({ b }) => (
  <C b={b} defs={lg('r198', [[0, '#FFFFFF'], [1, '#EDEAE2']], '1', '0')}>
    <Golge rx={38} />
    <Rect x="10" y="46" width="70" height="26" rx="13" fill="url(#r198)" stroke="#D8D2C2" strokeWidth={0.8} />
    <Ellipse cx="80" cy="59" rx="8" ry="13" fill="#F6F4EE" stroke="#D8D2C2" strokeWidth={0.8} />
    <Circle cx="80" cy="59" r="3" fill="#E8E4DA" />
    {Array.from({ length: 10 }, (_, i) => <Path key={i} d={`M${16 + i * 6} 48 l1 22`} stroke="#E4E0D4" strokeWidth={0.8} />)}
    <Path d="M30 34 C36 26 46 28 46 34 C40 38 34 38 30 34 Z M48 30 C54 22 62 24 62 30 C56 34 50 34 48 30 Z" fill="#7A9A5A" />
  </C>
);
const Suzme: Cizim = ({ b }) => (
  <C b={b} defs={lg('r199', [[0, '#FFFFFF'], [1, '#F0ECE2']], '0', '1')}>
    <Golge rx={34} />
    <Path d="M16 44 L84 44 L78 86 C78 90 22 90 22 86 Z" fill="#2E5E8A" />
    <Path d="M20 44 C22 30 40 22 50 26 C62 22 80 30 80 44 Z" fill="url(#r199)" />
    <Path d="M44 30 C50 22 58 26 56 34 C52 30 48 30 44 30 Z" fill="#FFFFFF" />
    <Rect x="28" y="56" width="44" height="14" rx="3" fill="#F4EEDC" />
    <Path d="M36 63 L64 63" stroke="#2E5E8A" strokeWidth={2} />
  </C>
);
const Ayran: Cizim = ({ b }) => (
  <C b={b} defs={lg('r200', [[0, '#FFFFFF'], [1, '#EEF2F2']], '1', '0')}>
    <Golge rx={26} />
    <Path d="M30 20 L70 20 L66 88 C66 91 34 91 34 88 Z" fill="#DDE6EA" opacity={0.6} />
    <Path d="M31 32 L69 32 L66 88 C66 91 34 91 34 88 Z" fill="url(#r200)" />
    {Array.from({ length: 12 }, (_, i) => <Circle key={i} cx={34 + (i % 6) * 6.4} cy={30 + Math.floor(i / 6) * 3} r={2.4} fill="#FFFFFF" stroke="#E2EAEE" strokeWidth={0.5} />)}
    <Path d="M36 40 L38 84" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={2} />
    <Path d="M66 26 C78 26 80 46 68 48" stroke="#DDE6EA" strokeWidth={2.4} fill="none" />
  </C>
);
const Kefir: Cizim = ({ b }) => (
  <C b={b}>
    <Sise id="r201" sivi={['#FCFCF8', '#ECEEE6']} kapak="#6A3A8A" etiket="#6A3A8A" ikon={<Path d="M42 64 C46 58 54 58 58 64 C54 70 46 70 42 64 Z" fill="#FFFFFF" />} />
  </C>
);
const YogunSut: Cizim = ({ b }) => (
  <C b={b} defs={lg('r202', [[0, '#D8DEE4'], [1, '#9AA4AE']], '1', '0')}>
    <Golge rx={30} />
    <Rect x="22" y="30" width="56" height="58" rx="4" fill="url(#r202)" />
    <Ellipse cx="50" cy="30" rx="28" ry="6" fill="#C8D0D8" stroke="#8A949E" strokeWidth={1} />
    <Rect x="22" y="42" width="56" height="32" fill="#2E5E9A" />
    <Path d="M30 66 C38 52 48 50 56 56 C62 50 70 54 72 62" stroke="#FFFFFF" strokeWidth={2.4} fill="none" />
    <Ellipse cx="50" cy="56" rx="8" ry="5" fill="#FFF8E2" />
    <Path d="M26 34 L26 84" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2.4} />
  </C>
);
const SadeYag: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r203" ic={['#FBD86A', '#E8B42A']} kapak="#B8862A" etiket="#FFF6DA" ikon={<Path d="M44 66 C44 56 50 52 50 52 C50 52 56 56 56 66 C56 70 44 70 44 66 Z" fill="#E8A41A" />} />
  </C>
);
const EksiKrema: Cizim = ({ b }) => (
  <C b={b} defs={lg('r204', [[0, '#FFFFFF'], [1, '#F2EEE2']], '0', '1')}>
    <Golge rx={34} />
    <Path d="M18 46 L82 46 L78 84 C78 88 22 88 22 84 Z" fill="#FFFFFF" stroke="#D8D2C2" strokeWidth={1} />
    <Ellipse cx="50" cy="46" rx="32" ry="10" fill="url(#r204)" />
    <Path d="M40 44 C42 36 52 34 54 42 C50 40 44 42 40 44 Z" fill="#FFFFFF" stroke="#E8E2D2" strokeWidth={0.6} />
    <Rect x="24" y="58" width="52" height="14" rx="3" fill="#2E8A4A" />
    <Path d="M66 42 L62 46" stroke="#5E9A3A" strokeWidth={2} />
    <Path d="M62 40 L60 46 M68 40 L64 47" stroke="#5E9A3A" strokeWidth={1.4} />
  </C>
);
const SoyaSutu: Cizim = ({ b }) => (
  <C b={b} defs={lg('r205', [[0, '#F6F0DA'], [1, '#D8CCA6']], '1', '0')}>
    <Golge rx={28} />
    <Path d="M30 24 L70 24 L70 90 L30 90 Z" fill="url(#r205)" />
    <Path d="M30 24 L50 10 L70 24 Z" fill="#E8DEBE" />
    <Rect x="54" y="12" width="8" height="8" rx="2" fill="#5E8A3A" />
    <Rect x="30" y="50" width="40" height="24" fill="#5E8A3A" />
    {[[42, 62], [50, 60], [58, 62]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={3.4} ry={4.4} fill="#E8D88A" />)}
    <Path d="M34 28 L34 86" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2} />
  </C>
);
const BademSutu: Cizim = ({ b }) => (
  <C b={b} defs={lg('r206', [[0, '#F4EEE4'], [1, '#D8CAB4']], '1', '0')}>
    <Golge rx={28} />
    <Path d="M30 24 L70 24 L70 90 L30 90 Z" fill="url(#r206)" />
    <Path d="M30 24 L50 10 L70 24 Z" fill="#E8DCC8" />
    <Rect x="54" y="12" width="8" height="8" rx="2" fill="#8A5A3A" />
    <Rect x="30" y="50" width="40" height="24" fill="#8A5A3A" />
    <Path d="M50 54 C56 58 56 66 50 70 C44 66 44 58 50 54 Z" fill="#D8A06A" />
    <Path d="M34 28 L34 86" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2} />
  </C>
);
const YulafSutu: Cizim = ({ b }) => (
  <C b={b} defs={lg('r207', [[0, '#F2EEDA'], [1, '#D6CCA8']], '1', '0')}>
    <Golge rx={28} />
    <Path d="M30 24 L70 24 L70 90 L30 90 Z" fill="url(#r207)" />
    <Path d="M30 24 L50 10 L70 24 Z" fill="#E6DCBA" />
    <Rect x="54" y="12" width="8" height="8" rx="2" fill="#C8962A" />
    <Rect x="30" y="50" width="40" height="24" fill="#C8962A" />
    <Path d="M50 72 L50 54 M50 58 l-4 -4 M50 58 l4 -4 M50 64 l-4 -4 M50 64 l4 -4" stroke="#FFF2C8" strokeWidth={1.6} strokeLinecap="round" />
    <Path d="M34 28 L34 86" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2} />
  </C>
);
// ── Et ──
const KuzuKiyma: Cizim = ({ b }) => (
  <C b={b} defs={rg('r208', [[0, '#E89A8A'], [0.7, '#B8524A'], [1, '#8A2A24']])}>
    <Golge rx={38} />
    <Rect x="12" y="58" width="76" height="26" rx="4" fill="#2E2A28" />
    <Path d="M16 60 C18 44 34 36 50 38 C66 36 82 44 84 60 Z" fill="url(#r208)" />
    {Array.from({ length: 40 }, (_, i) => <Path key={i} d={`M${20 + (i * 17) % 60} ${44 + ((i * 7) % 14)} c1 -1 2 0 3 -1`} stroke={i % 3 ? '#F2C8C0' : '#7A2A22'} strokeWidth={0.9} fill="none" />)}
    <Rect x="18" y="66" width="64" height="10" rx="2" fill="#F2EEE6" />
  </C>
);
const Bonfile: Cizim = ({ b }) => (
  <C b={b} defs={rg('r209', [[0, '#D8605A'], [0.6, '#A8302A'], [1, '#6A1814']])}>
    <Golge rx={36} />
    <Path d="M10 56 C10 40 30 34 50 34 C70 34 90 40 90 56 C90 70 70 76 50 76 C30 76 10 70 10 56 Z" fill="url(#r209)" />
    <Ellipse cx="70" cy="56" rx="14" ry="12" fill="#C24A44" stroke="#8A2A22" strokeWidth={1} />
    <Ellipse cx="70" cy="56" rx="8" ry="6" fill="#E07A70" />
    <Path d="M18 50 C30 46 44 46 56 50" stroke="#F2D0C8" strokeOpacity={0.5} strokeWidth={1.4} fill="none" />
    <Path d="M14 62 C18 70 30 74 40 74" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={3} fill="none" />
  </C>
);
const Antrikot: Cizim = ({ b }) => (
  <C b={b} defs={rg('r210', [[0, '#D8605A'], [0.6, '#A82A26'], [1, '#6A1410']])}>
    <Golge rx={40} />
    <Path d="M10 50 C12 34 40 28 62 32 C82 36 92 46 88 60 C84 76 58 80 36 76 C16 72 8 62 10 50 Z" fill="#F2E2CC" />
    <Path d="M16 50 C18 38 40 33 60 37 C78 40 86 48 82 60 C78 72 58 75 38 72 C20 68 14 60 16 50 Z" fill="url(#r210)" />
    {[[30, 50], [44, 46], [58, 52], [70, 58], [40, 62], [56, 64]].map(([x, y], i) => <Path key={i} d={`M${x} ${y} c3 -2 6 1 9 -1`} stroke="#F2E2CC" strokeWidth={1.2} fill="none" />)}
    <Ellipse cx="54" cy="54" rx="8" ry="5" fill="#F2E2CC" opacity={0.8} />
  </C>
);
const Pirzola: Cizim = ({ b }) => (
  <C b={b} defs={rg('r211', [[0, '#E0807A'], [0.6, '#B04440'], [1, '#7A2420']])}>
    <Golge rx={38} />
    {[[30, 58, -20], [64, 60, 20]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 6} L${x} ${y - 34}`} stroke="#F4EBDC" strokeWidth={6} strokeLinecap="round" />
        <Path d={`M${x - 18} ${y + 4} C${x - 20} ${y - 10} ${x - 6} ${y - 14} ${x + 2} ${y - 8} C${x + 16} ${y - 8} ${x + 20} ${y + 4} ${x + 14} ${y + 14} C${x + 6} ${y + 22} ${x - 12} ${y + 20} ${x - 18} ${y + 4} Z`} fill="#F2E2CC" />
        <Path d={`M${x - 14} ${y + 4} C${x - 14} ${y - 6} ${x - 4} ${y - 8} ${x + 2} ${y - 4} C${x + 12} ${y - 4} ${x + 14} ${y + 4} ${x + 10} ${y + 12} C${x + 4} ${y + 17} ${x - 10} ${y + 15} ${x - 14} ${y + 4} Z`} fill="url(#r211)" />
      </G>
    ))}
  </C>
);
const KuzuIncik: Cizim = ({ b }) => (
  <C b={b} defs={rg('r212', [[0, '#C8704A'], [0.6, '#8A3A22'], [1, '#4A1A0E']])}>
    <Golge rx={34} />
    <G transform="rotate(-30 50 54)">
      <Path d="M50 8 L50 36" stroke="#F4EBDC" strokeWidth={8} strokeLinecap="round" />
      <Circle cx="50" cy="8" r="6" fill="#F4EBDC" />
      <Path d="M34 40 C34 28 66 28 66 40 C72 58 70 80 50 92 C30 80 28 58 34 40 Z" fill="url(#r212)" />
      <Path d="M40 46 C44 60 44 74 48 86 M58 46 C56 62 58 74 54 86" stroke="#E8B88A" strokeOpacity={0.5} strokeWidth={1.2} fill="none" />
    </G>
    <Path d="M64 24 C70 18 76 20 76 24 C72 28 68 28 64 24 Z" fill="#6E8A4A" />
  </C>
);
const Ciger: Cizim = ({ b }) => (
  <C b={b} defs={rg('r213', [[0, '#8A3A3A'], [0.6, '#5A1A1E'], [1, '#2A080A']])}>
    <Golge rx={38} />
    <Path d="M12 52 C10 36 30 28 46 34 C56 26 80 26 88 42 C94 56 82 72 62 74 C46 82 22 78 14 66 C10 62 10 56 12 52 Z" fill="url(#r213)" />
    <Path d="M46 34 C48 48 52 62 62 74" stroke="#3A0A0E" strokeWidth={1.4} fill="none" />
    <Parlak cx={30} cy={44} rx={12} ry={5} a={-15} o={0.35} />
    <Parlak cx={70} cy={42} rx={8} ry={3} a={10} o={0.3} />
  </C>
);
const HindiGogus: Cizim = ({ b }) => (
  <C b={b} defs={rg('r214', [[0, '#FBE2D4'], [0.6, '#EAB8A6'], [1, '#C88A7A']])}>
    <Golge rx={38} />
    <Path d="M12 60 C10 40 34 28 54 30 C76 32 92 46 88 62 C84 78 62 84 40 80 C22 76 12 70 12 60 Z" fill="url(#r214)" />
    <Path d="M24 50 C36 44 54 44 70 50 M22 62 C36 58 56 58 76 62" stroke="#D8A090" strokeOpacity={0.6} strokeWidth={1.2} fill="none" />
    <Path d="M16 66 C26 76 50 80 70 76" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={3} fill="none" />
  </C>
);
const HindiFume: Cizim = ({ b }) => (
  <C b={b} defs={rg('r215', [[0, '#F6CABA'], [0.7, '#E0A08E'], [1, '#B87A6A']])}>
    <Golge rx={36} />
    {[[30, 56], [50, 62], [70, 56]].map(([x, y], i) => (
      <G key={i}>
        <Ellipse cx={x} cy={y} rx={20} ry={14} fill="#C88A6A" />
        <Ellipse cx={x} cy={y} rx={18} ry={12} fill="url(#r215)" />
        <Path d={`M${x - 10} ${y - 2} C${x - 4} ${y - 6} ${x + 4} ${y + 2} ${x + 10} ${y - 2}`} stroke="#F8E0D4" strokeWidth={1} fill="none" />
      </G>
    ))}
  </C>
);
const Sosis: Cizim = ({ b }) => (
  <C b={b} defs={lg('r216', [[0, '#F0A07A'], [1, '#C8603A']])}>
    <Golge rx={38} />
    {[[-15, 0], [-5, 14], [5, 28]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 50) translate(0 ${d - 14})`}>
        <Rect x="14" y="44" width="72" height="14" rx="7" fill="url(#r216)" />
        <Path d="M20 48 L78 48" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2} strokeLinecap="round" />
        <Path d="M14 51 l-4 -2 M86 51 l4 -2" stroke="#B85A3A" strokeWidth={1.6} strokeLinecap="round" />
      </G>
    ))}
  </C>
);
const Salam: Cizim = ({ b }) => (
  <C b={b} defs={rg('r217', [[0, '#F28A8A'], [0.7, '#D85A5A'], [1, '#A83A3A']])}>
    <Golge rx={38} />
    {[[30, 58], [52, 52], [72, 60]].map(([x, y], i) => (
      <G key={i}>
        <Circle cx={x} cy={y} r={18} fill="#8A2A2A" />
        <Circle cx={x} cy={y} r={16} fill="url(#r217)" />
        {Array.from({ length: 9 }, (_, k) => {
          const r = Math.sqrt((k + 0.5) / 9) * 12;
          const a = k * 2.39996;
          return <Circle key={k} cx={x + r * Math.cos(a)} cy={y + r * Math.sin(a)} r={1.4} fill="#FBE6E0" />;
        })}
      </G>
    ))}
  </C>
);
const Kavurma: Cizim = ({ b }) => (
  <C b={b} defs={rg('r218', [[0, '#A8603A'], [0.6, '#6A3218'], [1, '#3A1808']])}>
    <Kavanoz id="r218k" ic={['#FBF0D2', '#E8D6A8']} kapak="#8A3A1A" doluluk={30} ikon={
      <G>{[[36, 48], [52, 44], [64, 52], [40, 64], [58, 66], [46, 78], [64, 80]].map(([x, y], i) => <Rect key={i} x={x - 6} y={y - 5} width={12} height={10} rx={3} fill="url(#r218)" />)}</G>
    } />
  </C>
);
const Kanat: Cizim = ({ b }) => (
  <C b={b} defs={rg('r219', [[0, '#FBDCC8'], [0.6, '#EAB494'], [1, '#C8846A']])}>
    <Golge rx={38} />
    {[[32, 56, -20], [66, 60, 25]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x - 18} ${y - 8} C${x - 8} ${y - 18} ${x + 4} ${y - 14} ${x + 4} ${y - 4} L${x + 16} ${y + 10} C${x + 22} ${y + 18} ${x + 10} ${y + 24} ${x + 4} ${y + 16} L${x - 8} ${y + 6} C${x - 20} ${y + 6} ${x - 24} ${y - 2} ${x - 18} ${y - 8} Z`} fill="url(#r219)" />
        {[[-10, -4], [-2, -6], [8, 8]].map(([dx, dy], k) => <Circle key={k} cx={x + dx} cy={y + dy} r={0.8} fill="#C8846A" />)}
      </G>
    ))}
  </C>
);
const ButunTavuk: Cizim = ({ b }) => (
  <C b={b} defs={rg('r220', [[0, '#FBE4D2'], [0.6, '#F0C2A2'], [1, '#C88E6A']])}>
    <Golge rx={40} />
    <Path d="M14 58 C12 38 34 26 56 28 C78 30 90 44 88 60 C86 76 66 84 46 82 C26 80 16 72 14 58 Z" fill="url(#r220)" />
    <Path d="M70 38 C82 30 92 34 90 42 C86 48 78 46 74 44 Z M72 70 C84 74 92 82 86 88 C80 90 74 82 70 78 Z" fill="#F0C2A2" stroke="#C88E6A" strokeWidth={0.8} />
    <Circle cx="90" cy="42" r="3" fill="#F4EBDC" />
    <Circle cx="86" cy="88" r="3" fill="#F4EBDC" />
    <Path d="M30 46 C40 40 54 40 64 46" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={3} fill="none" />
    {[[36, 58], [50, 62], [44, 70], [60, 56]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#C88E6A" />)}
  </C>
);
const DanaIncik: Cizim = ({ b }) => (
  <C b={b} defs={rg('r221', [[0, '#C8504A'], [0.6, '#8A2424'], [1, '#4A0E0E']])}>
    <Golge rx={38} />
    <Circle cx="50" cy="56" r="32" fill="#F2DCC2" />
    <Circle cx="50" cy="56" r="29" fill="url(#r221)" />
    <Path d="M30 44 C40 50 46 40 54 46 M60 64 C66 58 72 68 78 62 M28 64 C34 70 40 64 44 70" stroke="#F2DCC2" strokeWidth={1.4} fill="none" />
    <Circle cx="52" cy="56" r="10" fill="#F4EBDC" />
    <Circle cx="52" cy="56" r="6" fill="#D8A88A" />
    <Circle cx="52" cy="56" r="3" fill="#B8786A" />
  </C>
);
// ── Balık ve deniz ürünleri ──
const Cipura: Cizim = ({ b }) => (
  <C b={b}>
    <Balik id="r222" sirt="#7A8A9A" karin="#D8DEE2" desen={<Path d="M24 46 C26 44 30 44 32 46" stroke="#E8B84A" strokeWidth={2.4} strokeLinecap="round" />} />
  </C>
);
const Palamut: Cizim = ({ b }) => (
  <C b={b}>
    <Balik id="r223" sirt="#2E4A6A" karin="#C8D2DC" desen={<G>{[34, 44, 54, 64].map((x) => <Path key={x} d={`M${x} 38 L${x - 6} 52`} stroke="#1A2A4A" strokeWidth={1.6} />)}</G>} />
  </C>
);
const Uskumru: Cizim = ({ b }) => (
  <C b={b}>
    <Balik id="r224" sirt="#2E6A6A" karin="#E2E8E6" boy={0.95} desen={<G>{[32, 40, 48, 56, 64, 72].map((x, i) => <Path key={x} d={`M${x} 40 Q${x + 3} ${44 + (i % 2) * 2} ${x} 48`} stroke="#0E2E2E" strokeWidth={1.4} fill="none" />)}</G>} />
  </C>
);
const Sardalya: Cizim = ({ b }) => (
  <C b={b} defs={lg('r225', [[0, '#3E6A8A'], [0.5, '#A8C0CC'], [1, '#F2F6F6']])}>
    <Golge rx={38} />
    {[30, 50, 70].map((y, i) => (
      <G key={i} transform={`rotate(${-6 + i * 4} 50 ${y})`}>
        <Path d={`M12 ${y} C24 ${y - 9} 54 ${y - 10} 74 ${y - 3} L88 ${y - 10} C86 ${y - 2} 86 ${y + 2} 88 ${y + 10} L74 ${y + 3} C54 ${y + 10} 24 ${y + 9} 12 ${y} Z`} fill="url(#r225)" />
        {[30, 40, 50].map((x) => <Circle key={x} cx={x} cy={y - 3} r={1.2} fill="#1E3A4A" />)}
        <Circle cx={17} cy={y - 1.5} r={1.4} fill="#1E2A32" />
      </G>
    ))}
  </C>
);
const Alabalik: Cizim = ({ b }) => (
  <C b={b}>
    <Balik id="r226" sirt="#5A6A3A" karin="#E8D2C8" desen={<G><Path d="M22 54 C40 56 60 56 76 54" stroke="#E87A8A" strokeWidth={3} strokeOpacity={0.6} fill="none" />{Array.from({ length: 14 }, (_, i) => <Circle key={i} cx={28 + (i % 7) * 7} cy={42 + Math.floor(i / 7) * 5} r={0.9} fill="#2A2A1A" />)}</G>} />
  </C>
);
const Morina: Cizim = ({ b }) => (
  <C b={b} defs={lg('r227', [[0, '#FFFFFF'], [1, '#EAE6DC']], '1', '1')}>
    <Golge rx={38} />
    <Path d="M10 56 C14 40 40 34 64 36 C82 38 92 46 90 56 C88 66 70 72 48 72 C26 72 8 66 10 56 Z" fill="url(#r227)" />
    {[24, 36, 48, 60, 72].map((x, i) => <Path key={x} d={`M${x} ${38 - i % 2} C${x - 4} 50 ${x - 2} 62 ${x + 2} 70`} stroke="#DCD6C8" strokeWidth={1.4} fill="none" />)}
    <Path d="M12 58 C30 66 60 68 86 60" stroke="#C8C2B4" strokeWidth={1} fill="none" />
    <Path d="M64 24 C70 18 80 20 82 26 C76 30 68 30 64 24 Z" fill="#E8D24A" />
  </C>
);
const Kalamar: Cizim = ({ b }) => (
  <C b={b} defs={lg('r228', [[0, '#F8EEE8'], [1, '#E2CCC4']], '1', '0')}>
    <Golge rx={36} />
    <Path d="M36 10 C50 8 64 10 64 22 L60 60 C58 66 42 66 40 60 L36 22 Z" fill="url(#r228)" />
    <Path d="M36 12 L26 26 L38 30 Z M64 12 L74 26 L62 30 Z" fill="#E8D2CA" />
    {[40, 45, 50, 55, 60].map((x, i) => <Path key={x} d={`M${x} 62 C${x - 4 + i} 74 ${x + 4 - i} 82 ${x - 2 + i * 1.2} 92`} stroke="#E2C2B8" strokeWidth={2.4} fill="none" strokeLinecap="round" />)}
    {Array.from({ length: 10 }, (_, i) => <Circle key={i} cx={42 + (i % 5) * 4} cy={20 + Math.floor(i / 5) * 18} r={1.2} fill="#C88A8A" opacity={0.7} />)}
    <Circle cx="44" cy="56" r="2" fill="#2A1A1A" />
    <Circle cx="56" cy="56" r="2" fill="#2A1A1A" />
  </C>
);
const Midye: Cizim = ({ b }) => (
  <C b={b} defs={lg('r229', [[0, '#3A3A5A'], [1, '#0E0E1E']], '1', '1')}>
    <Golge rx={38} />
    {[[30, 60, -30], [64, 58, 25]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 24} C${x + 16} ${y - 16} ${x + 18} ${y + 12} ${x + 4} ${y + 24} C${x - 8} ${y + 18} ${x - 14} ${y - 10} ${x} ${y - 24} Z`} fill="url(#r229)" />
        {[0.3, 0.55, 0.8].map((k) => <Path key={k} d={`M${x - 10 * k} ${y + 20 * k - 6} C${x} ${y + 18 * k - 2} ${x + 12 * k} ${y + 20 * k - 6} ${x + 14 * k} ${y + 16 * k - 10}`} stroke="#6A6A8A" strokeWidth={0.8} fill="none" />)}
        <Path d={`M${x - 3} ${y - 20} C${x + 6} ${y - 10} ${x + 8} ${y + 6} ${x + 3} ${y + 18}`} stroke="#8A8AAA" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
      </G>
    ))}
    <Path d="M42 70 C46 60 52 58 56 64 C54 72 46 74 42 70 Z" fill="#F2A05A" />
  </C>
);
const Ahtapot: Cizim = ({ b }) => (
  <C b={b} defs={rg('r230', [[0, '#F2A0A0'], [0.6, '#C8606A'], [1, '#8A2A3A']])}>
    <Golge rx={38} />
    {[-70, -40, -12, 12, 40, 70].map((a, i) => {
      const r = (a * Math.PI) / 180;
      const ex = 50 + Math.sin(r) * 38;
      const ey = 56 + Math.cos(r) * 32;
      return (
        <G key={i}>
          <Path d={`M50 52 C${50 + Math.sin(r) * 20} ${60 + Math.cos(r) * 10} ${ex - 6} ${ey - 4} ${ex} ${ey} C${ex + 4} ${ey + 2} ${ex + 6} ${ey - 4} ${ex + 2} ${ey - 6}`} stroke="url(#r230)" strokeWidth={7} strokeLinecap="round" fill="none" />
          {[0.4, 0.6, 0.8].map((k) => <Circle key={k} cx={50 + Math.sin(r) * 38 * k} cy={56 + Math.cos(r) * 32 * k + 2} r={1.2} fill="#FBE2E2" />)}
        </G>
      );
    })}
    <Ellipse cx="50" cy="38" rx="18" ry="20" fill="url(#r230)" />
    <Circle cx="43" cy="46" r="2.4" fill="#2A0E14" />
    <Circle cx="57" cy="46" r="2.4" fill="#2A0E14" />
    <Parlak cx={44} cy={28} rx={6} ry={3} a={-20} o={0.35} />
  </C>
);
const Ancuez: Cizim = ({ b }) => (
  <C b={b}>
    <Kavanoz id="r231" ic={['#C8A04A', '#8A6A2A']} kapak="#2E4A6A" doluluk={36} ikon={
      <G>{[44, 54, 64, 74].map((y, i) => <Path key={y} d={`M28 ${y} C40 ${y - 4} 60 ${y - 4} 72 ${y} C60 ${y + 3} 40 ${y + 3} 28 ${y} Z`} fill={i % 2 ? '#8A5A4A' : '#9A6A5A'} stroke="#5A3A2A" strokeWidth={0.5} />)}</G>
    } />
  </C>
);
const Mezgit: Cizim = ({ b }) => (
  <C b={b}>
    <Balik id="r232" sirt="#B8A88A" karin="#ECE8E0" boy={0.9} desen={<Path d="M26 50 C42 48 60 48 76 52" stroke="#8A7A5A" strokeWidth={1} strokeDasharray="2 2" fill="none" />} />
  </C>
);

export const CIZIMLER_B: Record<string, Cizim> = {
  M178: AntepFistigi, M179: CamFistigi, M180: YerFistigi, M181: Kaju, M182: HcRende, M183: Keten, M184: Chia, M185: KabakCekirdegi,
  M186: AyCekirdegi, M187: Kestane, M188: Kaymak, M189: Labne, M190: Cokelek, M191: Tulum, M192: Hellim, M193: Gravyer, M194: Cheddar,
  M195: Ricotta, M196: Mascarpone, M197: Rokfor, M198: KeciPeyniri, M199: Suzme, M200: Ayran, M201: Kefir, M202: YogunSut, M203: SadeYag,
  M204: EksiKrema, M205: SoyaSutu, M206: BademSutu, M207: YulafSutu, M208: KuzuKiyma, M209: Bonfile, M210: Antrikot, M211: Pirzola,
  M212: KuzuIncik, M213: Ciger, M214: HindiGogus, M215: HindiFume, M216: Sosis, M217: Salam, M218: Kavurma, M219: Kanat, M220: ButunTavuk,
  M221: DanaIncik, M222: Cipura, M223: Palamut, M224: Uskumru, M225: Sardalya, M226: Alabalik, M227: Morina, M228: Kalamar, M229: Midye,
  M230: Ahtapot, M231: Ancuez, M232: Mezgit,
};
