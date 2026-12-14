// Özgün SVG gastronomi illüstrasyonları (statik parçalar).
// Stil: düz ama tonlu boyama, ince mürekkep çizgileri yok denecek kadar az, yumuşak ışık vurguları.
// Her parça 100x100 (tabak 200x200) görünüm kutusunda çizilir; "boyut" ile ölçeklenir.
import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

type P = { boyut?: number };

export function Domates({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="g-dom" cx="38%" cy="36%" r="72%">
          <Stop offset="0" stopColor="#F27B57" />
          <Stop offset="0.55" stopColor="#D5432A" />
          <Stop offset="1" stopColor="#962818" />
        </RadialGradient>
      </Defs>
      <Path d="M50 22 C74 22 88 38 88 58 C88 78 71 90 50 90 C29 90 12 78 12 58 C12 38 26 22 50 22 Z" fill="url(#g-dom)" />
      <Path d="M50 27 C45 42 45 70 50 88 M31 32 C24 46 25 70 34 84 M69 32 C76 46 75 70 66 84" stroke="#7E1F12" strokeOpacity={0.16} strokeWidth={1.4} fill="none" />
      <Ellipse cx="33" cy="43" rx="10" ry="5" fill="#FFFFFF" opacity={0.26} transform="rotate(-32 33 43)" />
      <Path d="M50 29 L43 16 L48 25 L38 22 L47 30 L36 34 L50 32 L61 36 L53 29 L64 22 L52 25 L58 15 Z" fill="#3E6A33" />
      <Path d="M50 27 C50 20 52 14 57 10" stroke="#3E6A33" strokeWidth={3} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function Yaprak({ boyut = 64, renk1 = '#80A55B', renk2 = '#3C6830' }: P & { renk1?: string; renk2?: string }) {
  const id = `g-yap-${renk1.slice(1)}`;
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={renk1} />
          <Stop offset="1" stopColor={renk2} />
        </LinearGradient>
      </Defs>
      <Path d="M50 6 C77 21 85 52 66 78 C60 86 54 90 50 95 C46 90 40 86 34 78 C15 52 23 21 50 6 Z" fill={`url(#${id})`} />
      <Path d="M50 13 L50 93" stroke="#24401D" strokeOpacity={0.45} strokeWidth={1.6} />
      <Path
        d="M50 33 C58 29 66 29 72 33 M50 33 C42 29 34 29 28 33 M50 51 C60 47 68 49 74 53 M50 51 C40 47 32 49 26 53 M50 69 C58 65 64 67 68 71 M50 69 C42 65 36 67 32 71"
        stroke="#24401D"
        strokeOpacity={0.3}
        strokeWidth={1.2}
        fill="none"
        strokeLinecap="round"
      />
      <Path d="M40 22 C34 34 32 46 34 58" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Sarimsak({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="g-sar" cx="40%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#FFF9EE" />
          <Stop offset="1" stopColor="#DCCBA9" />
        </RadialGradient>
      </Defs>
      <Path d="M50 18 C54 28 72 36 76 56 C80 78 66 90 50 90 C34 90 20 78 24 56 C28 36 46 28 50 18 Z" fill="url(#g-sar)" />
      <Path d="M50 23 C44 40 40 64 44 88 M50 23 C56 40 60 64 56 88 M36 40 C30 56 30 74 36 86 M64 40 C70 56 70 74 64 86" stroke="#B9A27A" strokeOpacity={0.55} strokeWidth={1.2} fill="none" />
      <Path d="M50 19 C49 12 50 8 53 4" stroke="#AE9670" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <Path d="M44 90 L41 96 M50 90 L50 97 M56 90 L59 96" stroke="#AE9670" strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

export function Biber({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="g-bib" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#EC5C3E" />
          <Stop offset="1" stopColor="#A02815" />
        </LinearGradient>
      </Defs>
      <Path d="M30 30 C46 26 58 34 66 48 C76 66 82 80 93 91 C74 89 57 78 46 64 C36 52 28 42 30 30 Z" fill="url(#g-bib)" />
      <Path d="M38 36 C48 36 56 44 62 55" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M31 30 C24 25 21 30 23 36 C26 41 33 38 31 30 Z" fill="#3E6A33" />
      <Path d="M26 30 C20 22 15 18 9 16" stroke="#3E6A33" strokeWidth={3.5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function LimonDilimi({ boyut = 64 }: P) {
  const dilimler = Array.from({ length: 9 }, (_, i) => (i * 360) / 9);
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Circle cx="50" cy="50" r="44" fill="#E2AE27" />
      <Circle cx="50" cy="50" r="40" fill="#F8EFC6" />
      <Circle cx="50" cy="50" r="35" fill="#F1CD4C" />
      {dilimler.map((a) => (
        <Path key={a} d={`M50 50 L${50 + 36 * Math.cos((a * Math.PI) / 180)} ${50 + 36 * Math.sin((a * Math.PI) / 180)}`} stroke="#F8EFC6" strokeWidth={2.6} strokeLinecap="round" />
      ))}
      <Circle cx="50" cy="50" r="4" fill="#F8EFC6" />
      <Ellipse cx="36" cy="34" rx="8" ry="3.5" fill="#FFFFFF" opacity={0.35} transform="rotate(-35 36 34)" />
    </Svg>
  );
}

export function Karabiber({ boyut = 64 }: P) {
  const taneler = [
    [40, 44, 9],
    [58, 40, 8],
    [50, 60, 9.5],
    [68, 58, 7],
    [32, 62, 7.5],
  ];
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="g-kar" cx="35%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#5E4A3C" />
          <Stop offset="1" stopColor="#1C1511" />
        </RadialGradient>
      </Defs>
      {taneler.map(([x, y, r]) => (
        <G key={`${x}-${y}`}>
          <Circle cx={x} cy={y} r={r} fill="url(#g-kar)" />
          <Path d={`M${x - r * 0.5} ${y - r * 0.1} C${x - r * 0.2} ${y + r * 0.3} ${x + r * 0.2} ${y + r * 0.3} ${x + r * 0.5} ${y}`} stroke="#000" strokeOpacity={0.35} strokeWidth={0.8} fill="none" />
          <Circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.22} fill="#FFFFFF" opacity={0.25} />
        </G>
      ))}
    </Svg>
  );
}

export function Zeytin({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="g-zey" cx="35%" cy="35%" r="75%">
          <Stop offset="0" stopColor="#8D9A4A" />
          <Stop offset="1" stopColor="#3A431D" />
        </RadialGradient>
      </Defs>
      <Path d="M58 22 C74 8 92 14 94 20 C80 22 70 26 60 30 Z" fill="#5E7A3C" />
      <Ellipse cx="46" cy="58" rx="22" ry="30" fill="url(#g-zey)" transform="rotate(-28 46 58)" />
      <Ellipse cx="38" cy="48" rx="6" ry="10" fill="#FFFFFF" opacity={0.22} transform="rotate(-28 38 48)" />
      <Path d="M56 32 C58 26 60 24 64 22" stroke="#4E3A22" strokeWidth={2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function Mantar({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="g-man" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#C49770" />
          <Stop offset="1" stopColor="#8E6644" />
        </LinearGradient>
      </Defs>
      <Path d="M40 52 C40 68 37 81 42 89 L58 89 C63 81 60 68 60 52 Z" fill="#F1E6D2" />
      <Path d="M44 58 C44 70 43 80 46 86" stroke="#D6C6A8" strokeWidth={1.4} fill="none" />
      <Path d="M12 54 C12 29 31 15 50 15 C69 15 88 29 88 54 C70 59 30 59 12 54 Z" fill="url(#g-man)" />
      <Path d="M18 53 C34 57 66 57 82 53" stroke="#EAD9C0" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Ellipse cx="36" cy="30" rx="10" ry="4" fill="#FFFFFF" opacity={0.2} transform="rotate(-20 36 30)" />
    </Svg>
  );
}

export function Taneler({ boyut = 64, renk = '#E6D3A8', golge = '#C2A878' }: P & { renk?: string; golge?: string }) {
  const t: [number, number, number][] = [
    [30, 40, 20], [44, 34, -30], [58, 42, 60], [70, 36, 10], [36, 56, -50], [50, 52, 30], [64, 58, -15],
    [42, 70, 70], [56, 68, -40], [72, 52, 45], [28, 64, 15], [50, 26, -10],
  ];
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      {t.map(([x, y, a]) => (
        <Ellipse key={`${x}-${y}`} cx={x} cy={y} rx={6} ry={3.4} fill={renk} stroke={golge} strokeWidth={0.8} transform={`rotate(${a} ${x} ${y})`} />
      ))}
    </Svg>
  );
}

export function Yumurta({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="g-yum" cx="38%" cy="35%" r="75%">
          <Stop offset="0" stopColor="#FFF8EA" />
          <Stop offset="1" stopColor="#E0CBA6" />
        </RadialGradient>
      </Defs>
      <Path d="M50 10 C70 10 84 40 84 60 C84 80 69 92 50 92 C31 92 16 80 16 60 C16 40 30 10 50 10 Z" fill="url(#g-yum)" />
      <Ellipse cx="38" cy="36" rx="7" ry="12" fill="#FFFFFF" opacity={0.45} transform="rotate(-18 38 36)" />
    </Svg>
  );
}

export function Peynir({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Path d="M18 36 L50 20 L82 36 L50 52 Z" fill="#FFFBF1" />
      <Path d="M18 36 L50 52 L50 86 L18 70 Z" fill="#EFE5CF" />
      <Path d="M82 36 L50 52 L50 86 L82 70 Z" fill="#E0D2B4" />
      <Path d="M28 50 L30 51 M36 62 L38 63 M62 60 L64 59 M70 48 L72 47" stroke="#CDBE9C" strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function Damla({ boyut = 64, renk = '#B8361F' }: P & { renk?: string }) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Path d="M50 8 C62 30 78 46 78 64 C78 80 66 92 50 92 C34 92 22 80 22 64 C22 46 38 30 50 8 Z" fill={renk} />
      <Path d="M38 58 C36 66 38 74 44 79" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function EtDilimi({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Path d="M18 46 C16 28 36 16 56 18 C78 20 90 36 86 56 C82 76 62 86 42 82 C26 79 20 64 18 46 Z" fill="#B9453E" />
      <Path d="M22 46 C20 32 37 22 55 24 C74 26 84 38 80 55 C77 71 61 79 44 76 C31 73 24 61 22 46 Z" fill="#CE5B50" />
      <Path d="M34 38 C44 44 52 40 62 46 M38 58 C48 54 58 60 70 56 M46 30 C50 34 56 32 60 36" stroke="#F4D3C8" strokeOpacity={0.75} strokeWidth={2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function Balik({ boyut = 64 }: P) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="g-bal" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7D969C" />
          <Stop offset="0.6" stopColor="#B9C8C8" />
          <Stop offset="1" stopColor="#E7ECE6" />
        </LinearGradient>
      </Defs>
      <Path d="M8 50 C24 30 52 26 72 40 L90 28 C86 40 86 60 90 72 L72 60 C52 74 24 70 8 50 Z" fill="url(#g-bal)" />
      <Path d="M30 46 C34 50 34 54 30 58 M40 44 C44 49 44 55 40 60 M50 44 C54 49 54 55 50 60" stroke="#5F7A82" strokeOpacity={0.35} strokeWidth={1.2} fill="none" />
      <Circle cx="20" cy="47" r="2.6" fill="#22313A" />
    </Svg>
  );
}

/** Yükselen buhar: üç kıvrımlı çizgi. Animasyonu sahneler.tsx yapar. */
export function BuharCizgisi({ boyut = 40, renk = '#FFFFFF' }: P & { renk?: string }) {
  return (
    <Svg width={boyut} height={boyut * 2.4} viewBox="0 0 40 96">
      <Path d="M20 94 C8 78 32 66 20 50 C8 34 32 22 20 4" stroke={renk} strokeWidth={3.4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

// ── Tabak ───────────────────────────────────────────────────────────────────────
export type TabakTuru = 'corba' | 'anaYemek' | 'salata' | 'meze' | 'pilav' | 'makarna' | 'kahvalti' | 'tatli' | 'hamurIsi' | 'atistirmalik' | 'bos';

/**
 * Kuşbakışı, katmanlı tabak kompozisyonu.
 * katman: 'tam' (tabak + yemek), 'zemin' (yalnızca tabak), 'icerik' (yalnızca yemek; 3B paralaks için ayrı katman).
 */
function TabakIc({ boyut = 200, tur = 'anaYemek', koyu = false, katman = 'tam' }: P & { tur?: TabakTuru; koyu?: boolean; katman?: 'tam' | 'zemin' | 'icerik' }) {
  const k = koyu ? 'k' : 'a';
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id={`g-tab-${k}`} cx="42%" cy="38%" r="70%">
          <Stop offset="0" stopColor={koyu ? '#34302A' : '#FFFEFA'} />
          <Stop offset="0.8" stopColor={koyu ? '#24211D' : '#F0E8DA'} />
          <Stop offset="1" stopColor={koyu ? '#1A1815' : '#E1D5C0'} />
        </RadialGradient>
        <RadialGradient id={`g-tab-ic-${k}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0.7" stopColor="#000000" stopOpacity={0} />
          <Stop offset="1" stopColor="#000000" stopOpacity={koyu ? 0.25 : 0.09} />
        </RadialGradient>
        <RadialGradient id="g-yem-golge" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#3A2410" stopOpacity={0.28} />
          <Stop offset="1" stopColor="#3A2410" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {katman !== 'icerik' ? (
        <G>
          <Ellipse cx="108" cy="112" rx="92" ry="89" fill="#1A120A" opacity={koyu ? 0.45 : 0.12} />
          <Circle cx="100" cy="100" r="90" fill={`url(#g-tab-${k})`} />
          <Circle cx="100" cy="100" r="89.5" stroke={koyu ? '#45403A' : '#D3C4AA'} strokeWidth={1} fill="none" />
          <Circle cx="100" cy="100" r="84" stroke={koyu ? '#3A3630' : '#E9DFCC'} strokeWidth={2.4} fill="none" />
          {/* el yapımı seramik benekleri */}
          {Array.from({ length: 22 }, (_, i) => {
            const a = i * 2.39996;
            const r = 70 + (i % 5) * 3.4;
            return <Circle key={i} cx={100 + r * Math.cos(a)} cy={100 + r * Math.sin(a)} r={0.7} fill={koyu ? '#5A544A' : '#C9B998'} opacity={0.6} />;
          })}
          <Circle cx="100" cy="100" r="66" fill={koyu ? '#2A2722' : '#F7F1E6'} />
          <Circle cx="100" cy="100" r="66" fill={`url(#g-tab-ic-${k})`} />
          <Circle cx="100" cy="100" r="66" stroke={koyu ? '#3E3A33' : '#E3D7C2'} strokeWidth={0.8} fill="none" />
        </G>
      ) : null}
      {katman !== 'zemin' && tur !== 'bos' ? (
        <G>
          <Ellipse cx="104" cy="106" rx="52" ry="48" fill="url(#g-yem-golge)" />
          <TabakIcerigi tur={tur} />
        </G>
      ) : null}
      {katman !== 'icerik' ? <Ellipse cx="62" cy="48" rx="26" ry="9" fill="#FFFFFF" opacity={koyu ? 0.06 : 0.5} transform="rotate(-38 62 48)" /> : null}
    </Svg>
  );
}
/** Tabak çizimi ağırdır (katmanlı içerik); aynı tür/boyutta yeniden çizilmez. */
export const Tabak = memo(TabakIc);

/** Damarlı ot yaprağı (yeşillik). */
function Yesillik({ x, y, a = 0, s = 1, renk = '#4E7A38' }: { x: number; y: number; a?: number; s?: number; renk?: string }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <Path d="M0 -9 C6 -5 7 4 0 10 C-7 4 -6 -5 0 -9 Z" fill={renk} />
      <Path d="M0 -7 L0 8 M0 -2 L3 -4 M0 2 L-3 0 M0 5 L3 3" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={0.6} fill="none" />
    </G>
  );
}
/** Pul biber / karabiber serpintisi. */
function Serpinti({ n, cx, cy, r, renk }: { n: number; cx: number; cy: number; r: number; renk: string }) {
  return (
    <G>
      {Array.from({ length: n }, (_, i) => {
        const rr = r * Math.sqrt((i + 0.5) / n);
        const a = i * 2.39996 + 0.7;
        return <Path key={i} d={`M${cx + rr * Math.cos(a)} ${cy + rr * Math.sin(a)} l1.6 -0.8 l0.6 1.6 z`} fill={renk} />;
      })}
    </G>
  );
}
/** Yağ damlaları (parlak halka). */
function YagDamla({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={r} fill="#F2B640" opacity={0.75} />
      <Circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#FFFFFF" opacity={0.7} />
    </G>
  );
}

function TabakIcerigi({ tur }: { tur: TabakTuru }) {
  switch (tur) {
    case 'bos':
      return null;
    case 'corba':
      return (
        <G>
          <Defs>
            <RadialGradient id="g-cor" cx="45%" cy="42%" r="62%">
              <Stop offset="0" stopColor="#EE8A4A" />
              <Stop offset="0.7" stopColor="#C9532C" />
              <Stop offset="1" stopColor="#9E3A1E" />
            </RadialGradient>
          </Defs>
          <Circle cx="100" cy="100" r="58" fill="url(#g-cor)" />
          <Circle cx="100" cy="100" r="58" stroke="#7E2A12" strokeOpacity={0.35} strokeWidth={2} fill="none" />
          <Path d="M70 96 C82 80 112 78 124 94 C134 108 118 124 102 120 C88 116 92 102 106 102 C112 102 114 108 110 110" stroke="#F7E7CF" strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.85} />
          <Path d="M66 104 C74 112 86 116 96 114" stroke="#F2B640" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.9} />
          {[[82, 84, 2.6], [120, 88, 2], [130, 112, 2.4], [78, 120, 1.8], [112, 128, 2.2], [96, 76, 1.6]].map(([x, y, r]) => <YagDamla key={`${x}${y}`} x={x} y={y} r={r} />)}
          <Serpinti n={18} cx={100} cy={100} r={44} renk="#6E1C0E" />
          <Yesillik x={112} y={110} a={30} s={0.95} />
          <Yesillik x={104} y={116} a={-40} s={0.75} renk="#5E8A42" />
          <Yesillik x={92} y={78} a={-20} s={0.7} />
          <Path d="M140 66 C146 70 148 76 144 80 C140 76 138 70 140 66 Z" fill="#F1CD4C" stroke="#E2AE27" strokeWidth={1} />
        </G>
      );
    case 'salata':
      return (
        <G>
          {[[80, 86, -30, '#6F9A4A'], [118, 80, 40, '#4E7A38'], [126, 112, 110, '#87AE5C'], [84, 122, -120, '#4E7A38'], [104, 100, 10, '#9DBB6E'], [96, 70, 80, '#6F9A4A'], [70, 104, -70, '#87AE5C'], [134, 94, 150, '#3E6A2C'], [102, 132, 200, '#6F9A4A']].map(([x, y, a, r]) => (
            <Yesillik key={`${x}${y}`} x={x as number} y={y as number} a={a as number} s={2.5} renk={r as string} />
          ))}
          {[[110, 120], [90, 96], [124, 94]].map(([x, y]) => (
            <G key={`d${x}`}>
              <Circle cx={x} cy={y} r={9.5} fill="#C8321E" />
              <Circle cx={x} cy={y} r={7} fill="#E8553A" />
              {[0, 120, 240].map((a) => <Ellipse key={a} cx={x + 3.6 * Math.cos((a * Math.PI) / 180)} cy={y + 3.6 * Math.sin((a * Math.PI) / 180)} rx={2} ry={1.2} fill="#F7C9A0" />)}
              <Circle cx={x - 3} cy={y - 3} r={1.6} fill="#FFFFFF" opacity={0.5} />
            </G>
          ))}
          {[[76, 80], [116, 136], [134, 74]].map(([x, y]) => (
            <G key={`s${x}`}>
              <Circle cx={x} cy={y} r={8.4} fill="#4E8A34" />
              <Circle cx={x} cy={y} r={7} fill="#E9F0D2" />
              {[0, 72, 144, 216, 288].map((a) => <Circle key={a} cx={x + 3.4 * Math.cos((a * Math.PI) / 180)} cy={y + 3.4 * Math.sin((a * Math.PI) / 180)} r={0.9} fill="#C9DD9A" />)}
            </G>
          ))}
          {[[96, 112], [112, 92], [84, 108], [120, 118]].map(([x, y]) => <Ellipse key={`z${x}`} cx={x} cy={y} rx={4} ry={3} fill="#3A2A30" />)}
          <Path d="M72 120 C90 128 112 126 130 116" stroke="#F2D070" strokeWidth={1.6} strokeDasharray="1 4" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'meze':
      return (
        <G>
          <Circle cx="80" cy="86" r="27" fill="#E2D6C2" />
          <Circle cx="80" cy="86" r="24" fill="#E6CC98" />
          <Path d="M64 86 C70 74 90 74 96 88 C90 96 74 98 68 92" stroke="#C98A2B" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <YagDamla x={80} y={86} r={3} />
          <Serpinti n={8} cx={80} cy={86} r={14} renk="#9E2A16" />
          <Circle cx="122" cy="88" r="25" fill="#E2D6C2" />
          <Circle cx="122" cy="88" r="22" fill="#FBF7EE" />
          <Path d="M110 90 C116 82 128 82 134 90" stroke="#E2D9C8" strokeWidth={2} fill="none" />
          {[[116, 80], [126, 94], [130, 82], [118, 94]].map(([x, y]) => <Yesillik key={`h${x}${y}`} x={x} y={y} a={x * 3} s={0.55} />)}
          <Circle cx="100" cy="126" r="25" fill="#E2D6C2" />
          <Circle cx="100" cy="126" r="22" fill="#C45032" />
          {[[94, 120], [106, 130], [100, 124], [92, 132]].map(([x, y]) => <Circle key={`c${x}${y}`} cx={x} cy={y} r={2.4} fill="#8A4E2A" />)}
          <Path d="M88 124 C96 116 108 118 112 128" stroke="#F0B64A" strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'pilav':
      return (
        <G>
          <Path d="M50 104 C52 74 78 60 102 60 C128 60 150 76 150 104 C150 128 128 142 100 142 C72 142 48 128 50 104 Z" fill="#EFE3C6" />
          <Path d="M58 108 C60 84 80 70 102 70 C124 70 140 84 142 106" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={6} fill="none" strokeLinecap="round" />
          {Array.from({ length: 70 }, (_, i) => {
            const r = 42 * Math.sqrt((i + 0.5) / 70);
            const a = i * 2.39996;
            const x = 100 + r * Math.cos(a);
            const y = 101 + r * 0.84 * Math.sin(a);
            return <Ellipse key={i} cx={x} cy={y} rx={4.2} ry={1.8} fill={i % 7 ? '#FFFCF3' : '#E8D7AE'} stroke="#D6C59E" strokeWidth={0.45} transform={`rotate(${(i * 67) % 180} ${x} ${y})`} />;
          })}
          {[[86, 90], [112, 116], [120, 92], [80, 116]].map(([x, y]) => <Ellipse key={`s${x}`} cx={x} cy={y} rx={2.6} ry={1.4} fill="#9A6A2E" transform={`rotate(${x} ${x} ${y})`} />)}
          <Yesillik x={118} y={86} a={20} />
          <Yesillik x={124} y={92} a={70} s={0.7} renk="#5E8A42" />
          <Yesillik x={84} y={118} a={-40} s={0.8} />
        </G>
      );
    case 'makarna':
      // Çatalla sarılmış makarna yuvası + sos + rendelenmiş peynir
      return (
        <G>
          <Ellipse cx="100" cy="102" rx="50" ry="44" fill="#E9C46A" />
          {Array.from({ length: 16 }, (_, i) => {
            const r = 46 - i * 2.7;
            return <Ellipse key={i} cx={100 + (i % 3) - 1} cy={102 + (i % 2)} rx={r} ry={r * 0.86} fill="none" stroke={i % 2 ? '#F3D98A' : '#DDB04E'} strokeWidth={2.6} transform={`rotate(${i * 23} 100 102)`} />;
          })}
          <Path d="M78 96 C84 82 104 78 118 86 C128 92 126 110 112 116 C98 122 80 114 78 96 Z" fill="#C8432A" opacity={0.92} />
          <Path d="M86 94 C92 86 104 84 112 90" stroke="#E87A5A" strokeWidth={3} fill="none" strokeLinecap="round" />
          {[[92, 100], [104, 96], [110, 106], [98, 110], [86, 104]].map(([x, y], i) => <Rect key={i} x={x} y={y} width={4} height={1.6} rx={0.6} fill="#FFF3C8" transform={`rotate(${i * 40} ${x} ${y})`} />)}
          <Yesillik x={112} y={88} a={30} />
          <Yesillik x={118} y={94} a={80} s={0.7} renk="#5E8A42" />
        </G>
      );
    case 'kahvalti':
      return (
        <G>
          <Defs>
            <RadialGradient id="g-sar" cx="40%" cy="38%" r="60%">
              <Stop offset="0" stopColor="#FFD066" />
              <Stop offset="1" stopColor="#E88A14" />
            </RadialGradient>
          </Defs>
          <Path d="M60 92 C58 74 76 66 90 70 C102 66 114 76 110 92 C114 108 98 116 86 112 C70 116 60 106 60 92 Z" fill="#FFFDF7" stroke="#EADFC8" strokeWidth={1} />
          <Circle cx="86" cy="90" r="12.5" fill="url(#g-sar)" />
          <Circle cx="82" cy="86" r="3.6" fill="#FFFFFF" opacity={0.6} />
          <Path d="M98 114 C96 98 112 92 124 96 C136 94 146 104 142 118 C144 132 130 138 118 134 C104 138 98 128 98 114 Z" fill="#FFFDF7" stroke="#EADFC8" strokeWidth={1} />
          <Circle cx="120" cy="114" r="11.5" fill="url(#g-sar)" />
          <Circle cx="116" cy="110" r="3.2" fill="#FFFFFF" opacity={0.6} />
          <Path d="M60 92 C62 100 66 106 72 110 M140 108 C142 114 142 120 140 124" stroke="#E6B87A" strokeOpacity={0.6} strokeWidth={2} fill="none" />
          <Serpinti n={14} cx={102} cy={102} r={40} renk="#A3281A" />
          <Yesillik x={70} y={76} a={-30} s={0.8} />
          <Yesillik x={136} y={88} a={40} s={0.7} />
        </G>
      );
    case 'hamurIsi':
      return (
        <G>
          <Defs>
            <LinearGradient id="g-hamur" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#E8B45E" />
              <Stop offset="1" stopColor="#B87430" />
            </LinearGradient>
          </Defs>
          {/* iki dilim katmanlı börek/pide */}
          <Path d="M58 86 C66 70 96 66 112 72 L106 116 C88 120 66 116 58 106 Z" fill="url(#g-hamur)" />
          <Path d="M62 92 C76 86 94 84 108 86 M60 100 C76 96 94 96 107 98 M60 108 C76 106 92 106 106 108" stroke="#8E5420" strokeOpacity={0.45} strokeWidth={1.6} fill="none" />
          <Path d="M64 80 C78 74 96 72 108 76" stroke="#FFF2CF" strokeOpacity={0.55} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <Path d="M98 96 C108 84 134 82 146 94 L140 132 C124 138 104 134 96 124 Z" fill="url(#g-hamur)" />
          <Path d="M100 106 C114 100 130 100 142 104 M98 114 C112 110 128 110 141 114 M98 122 C112 120 126 120 140 124" stroke="#8E5420" strokeOpacity={0.45} strokeWidth={1.6} fill="none" />
          <Path d="M104 94 C116 88 130 88 140 94" stroke="#FFF2CF" strokeOpacity={0.55} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          {Array.from({ length: 16 }, (_, i) => {
            const a = i * 2.39996;
            const r = 18 * Math.sqrt((i + 0.5) / 16);
            return <Ellipse key={i} cx={(i % 2 ? 84 : 120) + r * Math.cos(a)} cy={(i % 2 ? 90 : 110) + r * 0.5 * Math.sin(a)} rx={1.4} ry={0.8} fill={i % 3 ? '#2A1A10' : '#F6E7C2'} />;
          })}
          <Yesillik x={70} y={124} a={-40} s={0.85} />
        </G>
      );
    case 'atistirmalik':
      return (
        <G>
          <Defs>
            <LinearGradient id="g-kiz" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#F4C95E" />
              <Stop offset="1" stopColor="#C98A2E" />
            </LinearGradient>
          </Defs>
          {/* çıtır çubuklar + sos kasesi */}
          {[[-28, 70, 82], [-14, 78, 76], [6, 88, 74], [22, 98, 78], [-36, 64, 96], [14, 80, 92], [30, 94, 96]].map(([a, x, y], i) => (
            <G key={i} transform={`rotate(${a} ${x} ${y + 20})`}>
              <Rect x={x} y={y} width={9} height={42} rx={2.5} fill="url(#g-kiz)" />
              <Rect x={x + 1.5} y={y + 2} width={2.2} height={36} rx={1} fill="#FFF4D2" opacity={0.5} />
            </G>
          ))}
          <Circle cx="128" cy="118" r="20" fill="#E9DFCC" />
          <Circle cx="128" cy="118" r="16" fill="#C9432A" />
          <Circle cx="122" cy="112" r="4" fill="#FFFFFF" opacity={0.35} />
          <Serpinti n={8} cx={128} cy={118} r={12} renk="#6E1A10" />
          <Yesillik x={84} y={132} a={20} s={0.8} />
        </G>
      );
    case 'tatli':
      return (
        <G>
          <Circle cx="100" cy="100" r="42" fill="#C98E4E" />
          <Circle cx="100" cy="100" r="36" fill="#F3DDB2" />
          <Circle cx="100" cy="100" r="36" stroke="#E6C48E" strokeWidth={3} fill="none" />
          <Path d="M72 100 C84 82 116 82 128 100 C116 112 86 114 78 104" stroke="#8E4E1E" strokeWidth={3} fill="none" strokeLinecap="round" />
          {[[86, 90], [112, 92], [96, 112], [118, 108]].map(([x, y]) => <Ellipse key={`f${x}`} cx={x} cy={y} rx={3} ry={1.6} fill="#6E9A3A" transform={`rotate(${x} ${x} ${y})`} />)}
          <Circle cx="112" cy="84" r="5" fill="#B33A3A" />
          <Circle cx="110" cy="82" r="1.6" fill="#FFFFFF" opacity={0.6} />
        </G>
      );
    default:
      return (
        <G>
          <Defs>
            <LinearGradient id="g-et" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#B85A34" />
              <Stop offset="1" stopColor="#7A3018" />
            </LinearGradient>
          </Defs>
          <Path d="M54 112 C50 88 70 70 96 70 C124 70 148 84 146 110 C144 132 122 142 98 140 C74 140 58 132 54 112 Z" fill="#E6D0A0" />
          {Array.from({ length: 40 }, (_, i) => {
            const r = 40 * Math.sqrt((i + 0.5) / 40);
            const a = i * 2.39996;
            return <Circle key={i} cx={100 + r * Math.cos(a)} cy={106 + r * 0.8 * Math.sin(a)} r={1.3} fill={i % 3 ? '#C9AE76' : '#F4E6C4'} />;
          })}
          <Ellipse cx="92" cy="100" rx="22" ry="12.5" fill="url(#g-et)" transform="rotate(-18 92 100)" />
          <Path d="M74 98 L108 92 M76 104 L110 98" stroke="#4A1A0C" strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />
          <Ellipse cx="116" cy="112" rx="21" ry="12" fill="url(#g-et)" transform="rotate(22 116 112)" />
          <Path d="M100 104 L130 116 M98 110 L128 122" stroke="#4A1A0C" strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M82 94 C88 90 96 90 100 92" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d="M68 124 C90 134 118 130 136 118" stroke="#D9A23A" strokeWidth={3} strokeLinecap="round" fill="none" />
          {[[78, 128, 2.2], [126, 126, 1.8]].map(([x, y, r]) => <YagDamla key={`y${x}`} x={x} y={y} r={r} />)}
          <Yesillik x={126} y={84} a={40} s={1.15} />
          <Yesillik x={132} y={92} a={90} s={0.8} renk="#5E8A42" />
          <Yesillik x={76} y={112} a={-50} />
          <G>
            <Circle cx="104" cy="126" r={7} fill="#C8321E" />
            <Circle cx="104" cy="126" r={5} fill="#E8553A" />
            <Circle cx="102" cy="124" r={1.4} fill="#FFFFFF" opacity={0.55} />
          </G>
          <Serpinti n={10} cx={100} cy={104} r={34} renk="#2A1A10" />
        </G>
      );
  }
}

/** Kategori simgesi (emoji yerine): küçük tabak + kategoriye özgü içerik. */
export function KategoriTabagi({ kategori, boyut = 44, koyu = false }: { kategori: string; boyut?: number; koyu?: boolean }) {
  return <Tabak boyut={boyut} tur={kategoriTuru(kategori)} koyu={koyu} />;
}

export function kategoriTuru(kategori: string): TabakTuru {
  switch (kategori) {
    case 'Çorba':
      return 'corba';
    case 'Salata':
      return 'salata';
    case 'Meze':
      return 'meze';
    case 'Pilav':
      return 'pilav';
    case 'Makarna':
      return 'makarna';
    case 'Kahvaltı':
      return 'kahvalti';
    case 'Tatlı':
      return 'tatli';
    case 'Hamur İşi':
      return 'hamurIsi';
    case 'Atıştırmalık':
      return 'atistirmalik';
    default:
      return 'anaYemek';
  }
}

/** Tencere (kuşbakışı): tarif oluşturma animasyonunun merkezi. */
export function Tencere({ boyut = 180, koyu = false }: P & { koyu?: boolean }) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="g-ten" cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor={koyu ? '#3A453C' : '#3B4A40'} />
          <Stop offset="1" stopColor={koyu ? '#121813' : '#1A231D'} />
        </RadialGradient>
        <RadialGradient id="g-ten-ic" cx="50%" cy="45%" r="55%">
          <Stop offset="0" stopColor="#E08A45" />
          <Stop offset="1" stopColor="#A9471F" />
        </RadialGradient>
      </Defs>
      <Rect x="4" y="92" width="36" height="16" rx="8" fill="#14281D" />
      <Rect x="160" y="92" width="36" height="16" rx="8" fill="#14281D" />
      <Circle cx="100" cy="100" r="74" fill="url(#g-ten)" />
      <Circle cx="100" cy="100" r="62" fill="url(#g-ten-ic)" />
      <Path d="M66 98 C78 82 108 80 122 96" stroke="#F3C064" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} />
      <Ellipse cx="74" cy="66" rx="20" ry="6" fill="#FFFFFF" opacity={0.12} transform="rotate(-35 74 66)" />
    </Svg>
  );
}
