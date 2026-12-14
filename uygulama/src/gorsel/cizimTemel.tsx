// Malzeme çizimlerinin ortak yapı taşları (malzemeler.tsx ve malzemeler2*.tsx paylaşır).
// Her çizim 100x100 görünüm kutusundadır. Geçiş (gradient) kimlikleri çizime özgü olmalıdır (aynı sayfada çakışmasın).
import type { ReactNode } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

export type Durak = [number, string] | [number, string, number];
export const rg = (id: string, duraklar: Durak[], cx = '38%', cy = '34%', r = '72%') => (
  <RadialGradient id={id} cx={cx} cy={cy} r={r}>
    {duraklar.map(([o, c, op], i) => <Stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />)}
  </RadialGradient>
);
export const lg = (id: string, duraklar: Durak[], x2 = '0', y2 = '1') => (
  <LinearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    {duraklar.map(([o, c, op], i) => <Stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />)}
  </LinearGradient>
);
export const Golge = ({ cx = 50, cy = 91, rx = 30 }: { cx?: number; cy?: number; rx?: number }) => <Ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.13} fill="#2A1A0C" opacity={0.14} />;
export const Parlak = ({ cx, cy, rx, ry, a = -30, o = 0.35 }: { cx: number; cy: number; rx: number; ry: number; a?: number; o?: number }) => (
  <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" opacity={o} transform={`rotate(${a} ${cx} ${cy})`} />
);
export const C = ({ b, children, defs }: { b: number; children: ReactNode; defs?: ReactNode }) => (
  <Svg width={b} height={b} viewBox="0 0 100 100">
    {defs ? <Defs>{defs}</Defs> : null}
    {children}
  </Svg>
);
/** Küçük seramik kase (önden): içerik üstte. */
export const Kase = ({ id, ic, renk = '#E9DFCF', koyu = '#C8B9A1' }: { id: string; ic: ReactNode; renk?: string; koyu?: string }) => (
  <G>
    <Golge cy={90} rx={32} />
    {ic}
    <Path d="M14 56 C16 78 32 88 50 88 C68 88 84 78 86 56 Z" fill={`url(#${id}-k)`} />
    <Path d="M14 56 C30 62 70 62 86 56" stroke={koyu} strokeWidth={1.2} fill="none" />
    <Path d="M22 64 C26 74 34 80 42 82" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Defs>{lg(`${id}-k`, [[0, renk], [1, koyu]])}</Defs>
  </G>
);
/** Kasenin ağzındaki yığın (taneli içerik). */
export const Yigin = ({ renk, golge, nokta, n = 46, tur = 'nokta' }: { renk: string; golge: string; nokta: string; n?: number; tur?: 'nokta' | 'tane' | 'pul' }) => (
  <G>
    <Path d="M14 57 C18 38 36 30 50 30 C64 30 82 38 86 57 C70 62 30 62 14 57 Z" fill={renk} />
    <Path d="M20 54 C30 46 42 42 54 43" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" fill="none" />
    {Array.from({ length: n }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / n);
      const a = i * 2.39996;
      const x = 50 + r * 33 * Math.cos(a);
      const y = 46 + r * 12 * Math.sin(a) - (1 - r) * 8;
      if (tur === 'tane') return <Ellipse key={i} cx={x} cy={y} rx={3} ry={1.3} fill={nokta} stroke={golge} strokeWidth={0.4} transform={`rotate(${(i * 53) % 180} ${x} ${y})`} />;
      if (tur === 'pul') return <Path key={i} d={`M${x} ${y} l2 -1.4 l1 2.2 z`} fill={i % 3 ? nokta : golge} />;
      return <Circle key={i} cx={x} cy={y} r={1.5} fill={i % 4 ? nokta : golge} />;
    })}
  </G>
);


// ── 1.000 tariflik sürümle eklenen yapı taşları ──────────────────────────────
/** Cam şişe: sıvı rengi, kapak, etiket rengi ve etiketin üzerindeki küçük simge. */
export const Sise = ({ id, sivi, kapak, etiket, ikon, dar = false }: { id: string; sivi: [string, string]; kapak: string; etiket: string; ikon?: ReactNode; dar?: boolean }) => {
  const g = dar ? 14 : 20;
  const yol = `M${50 - g * 0.35} 10 L${50 + g * 0.35} 10 L${50 + g * 0.35} 26 C${50 + g} 30 ${50 + g} 38 ${50 + g} 46 L${50 + g} 86 C${50 + g} 90 ${50 + g - 4} 92 ${50 + g - 8} 92 L${50 - g + 8} 92 C${50 - g + 4} 92 ${50 - g} 90 ${50 - g} 86 L${50 - g} 46 C${50 - g} 38 ${50 - g} 30 ${50 - g * 0.35} 26 Z`;
  return (
    <G>
      <Defs>
        {lg(`${id}s`, [[0, sivi[0], 0.95], [1, sivi[1], 0.98]], '1', '0')}
        {lg(`${id}c`, [[0, '#FFFFFF', 0.5], [1, '#FFFFFF', 0.03]], '1', '0')}
      </Defs>
      <Golge rx={g + 4} />
      <Path d={yol} fill={`url(#${id}s)`} />
      <Path d={yol} fill={`url(#${id}c)`} />
      <Rect x={50 - g * 0.45} y={4} width={g * 0.9} height={8} rx={2} fill={kapak} />
      <Rect x={50 - g + 3} y={52} width={(g - 3) * 2} height={24} rx={3} fill={etiket} />
      {ikon}
      <Path d={`M${50 - g + 5} 34 L${50 - g + 5} 84`} stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
};

/** Geniş ağızlı kavanoz: içerik rengi, kapak, etiket. */
export const Kavanoz = ({ id, ic, kapak, etiket, ikon, doluluk = 30 }: { id: string; ic: [string, string]; kapak: string; etiket?: string; ikon?: ReactNode; doluluk?: number }) => (
  <G>
    <Defs>
      {lg(`${id}i`, [[0, ic[0]], [1, ic[1]]], '1', '0')}
      {lg(`${id}c`, [[0, '#FFFFFF', 0.45], [1, '#FFFFFF', 0.04]], '1', '0')}
    </Defs>
    <Golge rx={30} />
    <Rect x="22" y="30" width="56" height="60" rx="10" fill="#EEF2F0" opacity={0.6} />
    <Rect x="22" y={doluluk} width="56" height={90 - doluluk} rx="10" fill={`url(#${id}i)`} />
    <Rect x="22" y="30" width="56" height="60" rx="10" fill={`url(#${id}c)`} />
    <Rect x="20" y="18" width="60" height="14" rx="4" fill={kapak} />
    <Path d="M20 24 L80 24" stroke="#000000" strokeOpacity={0.15} strokeWidth={1} />
    {etiket ? <Rect x="30" y="50" width="40" height="24" rx="4" fill={etiket} /> : null}
    {ikon}
    <Path d="M28 38 L28 84" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
  </G>
);

/** Kâğıt/folyo paket: gövde rengi, bant rengi, pencereden görünen içerik. */
export const Paket = ({ id, govde, bant, pencere, egik = 0 }: { id: string; govde: [string, string]; bant: string; pencere?: ReactNode; egik?: number }) => (
  <G transform={`rotate(${egik} 50 54)`}>
    <Defs>{lg(`${id}p`, [[0, govde[0]], [1, govde[1]]], '1', '1')}</Defs>
    <Golge rx={30} />
    <Path d="M24 16 L76 16 L80 88 L20 88 Z" fill={`url(#${id}p)`} />
    <Path d="M24 16 L28 10 L72 10 L76 16 Z" fill={govde[1]} />
    <Rect x="22" y="22" width="56" height="10" fill={bant} />
    {pencere ? (
      <G>
        <Rect x="32" y="40" width="36" height="36" rx="6" fill="#FFFFFF" opacity={0.85} />
        {pencere}
      </G>
    ) : null}
    <Path d="M27 20 L24 84" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
  </G>
);

/** Peynir dilimi (üçgen kalıp): yüzey, kabuk ve delik/damar deseni. */
export const PeynirDilim = ({ id, yuz, kabuk, desen }: { id: string; yuz: [string, string]; kabuk: string; desen?: ReactNode }) => (
  <G>
    <Defs>{lg(`${id}y`, [[0, yuz[0]], [1, yuz[1]]], '1', '1')}</Defs>
    <Golge rx={36} />
    <Path d="M12 66 L76 28 L88 40 L88 66 L24 88 Z" fill={`url(#${id}y)`} />
    <Path d="M76 28 L88 40 L88 66 L78 58 Z" fill={kabuk} />
    <Path d="M12 66 L24 88 L88 66 L78 58 Z" fill={yuz[1]} opacity={0.7} />
    {desen}
    <Path d="M18 64 L72 32" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2} strokeLinecap="round" />
  </G>
);

/** Bütün balık (yandan): sırt/karın renkleri ve desen. */
export const Balik = ({ id, sirt, karin, desen, boy = 1 }: { id: string; sirt: string; karin: string; desen?: ReactNode; boy?: number }) => (
  <G transform={`translate(50 54) scale(${boy}) translate(-50 -54)`}>
    <Defs>{lg(`${id}b`, [[0, sirt], [0.55, karin], [1, '#F4F2EC']])}</Defs>
    <Golge rx={40} />
    <Path d="M8 54 C20 34 54 30 76 44 L94 30 C90 44 90 62 94 76 L76 62 C54 78 20 74 8 54 Z" fill={`url(#${id}b)`} />
    <Path d="M40 36 L52 26 L60 38 Z M42 70 L50 80 L56 68 Z" fill={sirt} opacity={0.85} />
    {desen}
    <Path d="M26 44 C24 52 24 58 28 64" stroke={sirt} strokeOpacity={0.5} strokeWidth={1.4} fill="none" />
    <Circle cx="18" cy="50" r="3" fill="#FFFFFF" />
    <Circle cx="18" cy="50" r="1.6" fill="#1A1A1A" />
    <Path d="M30 50 C46 46 62 48 76 52" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} fill="none" />
  </G>
);

/** Yuvarlak meyve/sebze gövdesi (radyal tonlu): renkler, sap ve yaprak isteğe bağlı. */
export const Yuvarlak = ({ id, renk, cx = 50, cy = 56, r = 32, sap, yaprak }: { id: string; renk: [string, string, string]; cx?: number; cy?: number; r?: number; sap?: string; yaprak?: string }) => (
  <G>
    <Defs>{rg(`${id}y`, [[0, renk[0]], [0.6, renk[1]], [1, renk[2]]])}</Defs>
    <Golge rx={r * 0.9} />
    <Circle cx={cx} cy={cy} r={r} fill={`url(#${id}y)`} />
    {sap ? <Path d={`M${cx} ${cy - r + 2} C${cx} ${cy - r - 6} ${cx + 3} ${cy - r - 10} ${cx + 6} ${cy - r - 13}`} stroke={sap} strokeWidth={2.6} strokeLinecap="round" fill="none" /> : null}
    {yaprak ? <Path d={`M${cx + 4} ${cy - r - 8} C${cx + 14} ${cy - r - 18} ${cx + 26} ${cy - r - 14} ${cx + 28} ${cy - r - 8} C${cx + 20} ${cy - r - 2} ${cx + 10} ${cy - r - 2} ${cx + 4} ${cy - r - 8} Z`} fill={yaprak} /> : null}
    <Parlak cx={cx - r * 0.38} cy={cy - r * 0.38} rx={r * 0.28} ry={r * 0.14} a={-35} o={0.35} />
  </G>
);

/** Yaprak demeti (taze otlar): yaprak rengi, yaprak biçimi ve sap rengi. */
export const Demet = ({ renk, koyu, sap, bicim = 'oval', n = 9 }: { renk: string; koyu: string; sap: string; bicim?: 'oval' | 'ince' | 'tirtikli' | 'yuvarlak'; n?: number }) => (
  <G>
    <Golge rx={26} />
    {Array.from({ length: n }, (_, i) => {
      const a = -50 + (i * 100) / (n - 1);
      const x = 50 + Math.sin((a * Math.PI) / 180) * 30;
      const y = 50 - Math.cos((a * Math.PI) / 180) * 34;
      const yol =
        bicim === 'ince' ? `M${x} ${y} c-2 4 -2 10 0 14 c2 -4 2 -10 0 -14 Z`
        : bicim === 'yuvarlak' ? `M${x} ${y} m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0`
        : bicim === 'tirtikli' ? `M${x} ${y - 7} l4 3 l-1 4 l4 2 l-4 3 l1 4 l-4 -2 l-4 2 l1 -4 l-4 -3 l4 -2 l-1 -4 Z`
        : `M${x} ${y - 8} C${x + 7} ${y - 4} ${x + 7} ${y + 4} ${x} ${y + 8} C${x - 7} ${y + 4} ${x - 7} ${y - 4} ${x} ${y - 8} Z`;
      return (
        <G key={i}>
          <Path d={`M50 88 Q${50 + (x - 50) * 0.4} ${70} ${x} ${y + 6}`} stroke={sap} strokeWidth={1.6} fill="none" />
          <Path d={yol} fill={i % 2 ? renk : koyu} />
        </G>
      );
    })}
    <Path d="M44 84 L56 84 L54 90 L46 90 Z" fill="#C8A26A" />
  </G>
);
