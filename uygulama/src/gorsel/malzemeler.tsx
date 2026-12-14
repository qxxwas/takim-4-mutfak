// Katalogdaki her malzeme için özgün (M001–M119 bu dosyada, M120–M312 malzemeler2.tsx'te), yarı gerçekçi SVG illüstrasyon.
// Her çizim 100x100 görünüm kutusundadır; tonlu boyama (radyal/doğrusal geçiş), ışık vurgusu ve yumuşak zemin gölgesi içerir.
// Aynı kategorideki malzemeler ayrı çizimlerle temsil edilir; hiçbir görsel iki malzemede tekrar kullanılmaz.
import type { ReactElement } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { C, Golge, Kase, Parlak, Yigin, lg, rg } from './cizimTemel';
import { MALZEME_CIZIMLERI2 } from './malzemeler2';

// ── Sebzeler ───────────────────────────────────────────────────────────────────
const Domates = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m1', [[0, '#F58A64'], [0.55, '#D63F27'], [1, '#8E2414']])}>
    <Golge />
    <Path d="M50 24 C75 24 89 40 89 60 C89 80 72 90 50 90 C28 90 11 80 11 60 C11 40 25 24 50 24 Z" fill="url(#m1)" />
    <Path d="M50 29 C45 44 45 72 50 88 M31 33 C24 47 25 72 34 86 M69 33 C76 47 75 72 66 86" stroke="#7E1F12" strokeOpacity={0.15} strokeWidth={1.4} fill="none" />
    <Parlak cx={33} cy={44} rx={10} ry={5} a={-32} o={0.3} />
    <Path d="M50 31 L43 18 L48 27 L37 24 L47 32 L35 36 L50 34 L62 38 L53 31 L65 24 L52 27 L58 17 Z" fill="#3E6A33" />
    <Path d="M50 29 C50 22 52 15 57 11" stroke="#3E6A33" strokeWidth={3} strokeLinecap="round" fill="none" />
  </C>
);
const Sogan = ({ b }: { b: number }) => (
  <C b={b} defs={<>{rg('m2', [[0, '#F4C978'], [0.6, '#C8822F'], [1, '#7A4514']])}</>}>
    <Golge />
    <Path d="M50 16 C56 30 84 42 84 64 C84 82 68 91 50 91 C32 91 16 82 16 64 C16 42 44 30 50 16 Z" fill="url(#m2)" />
    <Path d="M50 20 C42 40 38 66 44 90 M50 20 C58 40 62 66 56 90 M34 40 C26 54 26 76 34 88 M66 40 C74 54 74 76 66 88" stroke="#6E3A10" strokeOpacity={0.35} strokeWidth={1} fill="none" />
    <Parlak cx={36} cy={52} rx={6} ry={13} a={-12} o={0.28} />
    <Path d="M50 17 C48 10 49 6 52 2 M50 17 C53 11 57 8 60 6" stroke="#8C5A22" strokeWidth={2} strokeLinecap="round" fill="none" />
    <Path d="M44 91 L41 96 M50 91 L50 97 M56 91 L59 96 M47 91 L45 97" stroke="#B48A55" strokeWidth={1} strokeLinecap="round" />
  </C>
);
const Havuc = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m8', [[0, '#F7943A'], [1, '#D8601A']], '1', '0')}>
    <Golge cx={46} rx={30} />
    <Path d="M70 22 C78 26 80 32 76 38 L26 88 C22 92 16 88 18 84 Z" fill="url(#m8)" />
    <Path d="M60 38 L54 36 M50 50 L44 47 M40 62 L35 60 M32 72 L28 70 M64 44 L68 47 M54 56 L58 59 M44 68 L47 71" stroke="#B4480F" strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round" />
    <Path d="M66 28 C58 40 46 54 30 78" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <Path d="M72 26 C74 14 70 8 66 4 M74 26 C82 18 88 16 94 16 M75 28 C86 26 92 30 96 36 M73 24 C76 12 82 8 88 6" stroke="#4E8A36" strokeWidth={3} strokeLinecap="round" fill="none" />
  </C>
);
const Ispanak = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('m15a', [[0, '#3F7A3A'], [1, '#1E4A22']], '1', '1')}{lg('m15b', [[0, '#5A9A48'], [1, '#2C5E2A']], '1', '1')}</>}>
    <Golge rx={28} />
    <Path d="M50 88 L50 66" stroke="#8DB46C" strokeWidth={3} strokeLinecap="round" />
    <Path d="M48 70 C20 66 10 40 22 22 C34 8 54 20 52 44 C51 56 50 64 48 70 Z" fill="url(#m15a)" />
    <Path d="M52 70 C80 64 90 38 78 22 C68 10 48 18 50 42 C50 54 50 62 52 70 Z" fill="url(#m15b)" />
    <Path d="M48 68 C40 50 32 36 26 26 M52 68 C60 50 68 36 76 26" stroke="#A6C98A" strokeOpacity={0.7} strokeWidth={1.4} fill="none" />
    <Path d="M38 50 L30 46 M42 40 L34 34 M62 50 L70 46 M58 40 L66 34" stroke="#A6C98A" strokeOpacity={0.45} strokeWidth={1} />
    <Path d="M26 30 C24 40 26 50 32 58" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={3} strokeLinecap="round" fill="none" />
  </C>
);
const Sarimsak = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m14', [[0, '#FFFBF2'], [1, '#D9C7A2']], '40%', '40%')}>
    <Golge />
    <Path d="M50 18 C54 28 72 36 76 56 C80 78 66 90 50 90 C34 90 20 78 24 56 C28 36 46 28 50 18 Z" fill="url(#m14)" />
    <Path d="M50 23 C44 40 40 64 44 88 M50 23 C56 40 60 64 56 88 M36 40 C30 56 30 74 36 86 M64 40 C70 56 70 74 64 86" stroke="#B9A27A" strokeOpacity={0.55} strokeWidth={1.2} fill="none" />
    <Path d="M50 30 C46 44 46 60 50 72" stroke="#C99CB8" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" fill="none" />
    <Path d="M50 19 C49 12 50 8 53 4" stroke="#AE9670" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    <Path d="M44 90 L41 96 M50 90 L50 97 M56 90 L59 96" stroke="#AE9670" strokeWidth={1.4} strokeLinecap="round" />
  </C>
);
const Biber = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m19', [[0, '#8CC44E'], [0.6, '#4E9A2C'], [1, '#2F6E1C']], '1', '1')}>
    <Golge cx={52} rx={32} />
    <Path d="M24 26 C40 24 52 34 60 48 C70 66 76 78 88 90 C70 88 54 76 42 62 C32 50 22 38 24 26 Z" fill="url(#m19)" />
    <Path d="M32 32 C44 34 52 44 58 56" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Path d="M26 26 C20 22 18 26 20 31 C22 35 28 33 26 26 Z" fill="#3B6A26" />
    <Path d="M22 26 C16 18 12 15 7 14" stroke="#4C7A2A" strokeWidth={3.4} strokeLinecap="round" fill="none" />
  </C>
);
const Patlican = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m23', [[0, '#8A5AA8'], [0.5, '#4A2366'], [1, '#22102F']], '35%', '40%')}>
    <Golge rx={28} />
    <Path d="M44 30 C62 26 80 44 82 64 C84 82 70 92 54 90 C36 88 26 74 28 58 C30 46 34 34 44 30 Z" fill="url(#m23)" />
    <Parlak cx={44} cy={52} rx={5} ry={14} a={-25} o={0.32} />
    <Path d="M38 34 C42 24 54 24 58 30 C54 32 50 36 48 40 C44 36 40 34 38 34 Z" fill="#4E7A2E" />
    <Path d="M36 32 C30 28 28 30 26 34 M60 30 C66 30 66 34 64 36" stroke="#4E7A2E" strokeWidth={3} strokeLinecap="round" fill="none" />
    <Path d="M48 26 C46 18 48 12 52 8" stroke="#5E8A3A" strokeWidth={4} strokeLinecap="round" fill="none" />
  </C>
);
const Salatalik = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('m27', [[0, '#5E9A3E'], [1, '#22521E']])}{rg('m27s', [[0, '#F2F7DA'], [1, '#C9DD9A']], '50%', '50%')}</>}>
    <Golge rx={34} />
    <Rect x="10" y="38" width="62" height="26" rx="13" fill="url(#m27)" transform="rotate(-18 41 51)" />
    {[[22, 50], [32, 44], [44, 42], [56, 36], [28, 58], [40, 54], [52, 50], [62, 44]].map(([x, y], i) => (
      <Circle key={i} cx={x} cy={y} r={1.2} fill="#C7E39A" opacity={0.8} />
    ))}
    <Path d="M18 48 C34 40 52 34 66 30" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Circle cx="74" cy="70" r="17" fill="#3E7A2C" />
    <Circle cx="74" cy="70" r="15" fill="url(#m27s)" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <Ellipse key={a} cx={74 + 7 * Math.cos((a * Math.PI) / 180)} cy={70 + 7 * Math.sin((a * Math.PI) / 180)} rx={1.8} ry={1} fill="#E9F0C8" stroke="#A9C47A" strokeWidth={0.4} transform={`rotate(${a} ${74 + 7 * Math.cos((a * Math.PI) / 180)} ${70 + 7 * Math.sin((a * Math.PI) / 180)})`} />
    ))}
  </C>
);
const Maydanoz = ({ b }: { b: number }) => {
  const yaprak = (x: number, y: number, a: number, s = 1) => (
    <Path d="M0 0 C-6 -4 -9 -12 -4 -16 C-2 -12 0 -14 0 -18 C2 -14 4 -12 6 -16 C10 -10 6 -4 0 0 Z" fill="#3F8A36" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />
  );
  return (
    <C b={b}>
      <Golge rx={22} />
      <Path d="M50 90 C50 70 46 50 36 32 M50 90 C52 66 58 46 68 30 M50 90 C50 64 50 44 50 24" stroke="#6FA84E" strokeWidth={2} strokeLinecap="round" fill="none" />
      {yaprak(36, 32, -30, 1.3)}
      {yaprak(28, 42, -70, 1)}
      {yaprak(68, 30, 30, 1.3)}
      {yaprak(76, 42, 70, 1)}
      {yaprak(50, 24, 0, 1.4)}
      {yaprak(42, 50, -50, 0.9)}
      {yaprak(58, 50, 50, 0.9)}
    </C>
  );
};
const Semizotu = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m29', [[0, '#9CCB6A'], [1, '#4E8A34']], '40%', '35%')}>
    <Golge rx={26} />
    <Path d="M50 88 C48 72 40 58 28 48 M50 88 C54 70 62 56 74 46 M50 88 C50 70 50 50 52 34" stroke="#B4503E" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    {[[28, 48], [22, 40], [34, 42], [74, 46], [80, 38], [68, 40], [52, 34], [46, 26], [58, 26], [40, 60], [62, 58], [52, 18]].map(([x, y], i) => (
      <G key={i}>
        <Ellipse cx={x} cy={y} rx={5.4} ry={4} fill="url(#m29)" transform={`rotate(${i * 37} ${x} ${y})`} />
        <Circle cx={x - 1.5} cy={y - 1.2} r={1.3} fill="#FFFFFF" opacity={0.45} />
      </G>
    ))}
  </C>
);
const Kabak = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m31', [[0, '#7EAF4E'], [0.5, '#4C8A32'], [1, '#2C5E22']])}>
    <Golge rx={36} />
    <Path d="M14 64 C14 52 30 40 60 34 C80 30 92 36 90 46 C88 56 72 64 44 72 C24 78 14 74 14 64 Z" fill="url(#m31)" />
    <Path d="M20 62 C40 54 62 46 86 40 M22 68 C44 60 66 52 88 46" stroke="#D9E8A8" strokeOpacity={0.45} strokeWidth={1.2} strokeDasharray="3 3" fill="none" />
    <Path d="M24 58 C44 50 64 42 82 38" stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={2.6} strokeLinecap="round" fill="none" />
    <Path d="M88 40 C94 36 96 30 94 26" stroke="#5E7A2E" strokeWidth={4} strokeLinecap="round" fill="none" />
    <Circle cx="15" cy="65" r="3.6" fill="#E9C24A" />
  </C>
);
const Mantar = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m36', [[0, '#C9A07A'], [1, '#8A6240']])}>
    <Golge rx={30} />
    <Path d="M40 52 C40 68 37 81 42 89 L58 89 C63 81 60 68 60 52 Z" fill="#F1E6D2" />
    <Path d="M44 58 C44 70 43 80 46 86" stroke="#D6C6A8" strokeWidth={1.4} fill="none" />
    <Path d="M12 54 C12 29 31 15 50 15 C69 15 88 29 88 54 C70 59 30 59 12 54 Z" fill="url(#m36)" />
    <Path d="M18 53 C34 57 66 57 82 53" stroke="#EAD9C0" strokeWidth={3} strokeLinecap="round" fill="none" />
    {[[34, 30], [56, 26], [70, 38], [44, 42], [26, 44]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={2.4} ry={1.4} fill="#E8D4B8" opacity={0.6} />)}
    <Parlak cx={36} cy={28} rx={10} ry={4} a={-20} o={0.22} />
  </C>
);
const BalKabagi = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m37', [[0, '#FFB45A'], [0.6, '#E7782A'], [1, '#A84612']], '40%', '40%')}>
    <Golge rx={36} />
    {[[30, 22], [50, 26], [70, 22]].map(([cx, rx], i) => (
      <Ellipse key={i} cx={cx} cy={60} rx={rx} ry={28} fill="url(#m37)" />
    ))}
    <Path d="M40 36 C36 50 36 72 40 86 M60 36 C64 50 64 72 60 86" stroke="#9A3E10" strokeOpacity={0.35} strokeWidth={1.4} fill="none" />
    <Parlak cx={46} cy={46} rx={4} ry={10} a={-10} o={0.3} />
    <Path d="M50 34 C48 26 50 20 56 16 L58 20 C54 22 53 28 54 34 Z" fill="#6E5A2E" />
    <Path d="M56 22 C66 16 76 20 80 28 C72 26 64 26 58 28 Z" fill="#5E8A3A" />
  </C>
);
const KirmiziLahana = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m40', [[0, '#B06AB0'], [1, '#5A2464']], '50%', '50%')}>
    <Golge rx={34} />
    <Path d="M12 56 C12 34 30 18 50 18 C70 18 88 34 88 56 C88 76 70 88 50 88 C30 88 12 76 12 56 Z" fill="url(#m40)" />
    <Path d="M18 56 C18 38 32 24 50 24 C68 24 82 38 82 56 C82 74 68 82 50 82 C32 82 18 74 18 56 Z" fill="#F4E6F0" />
    <Path
      d="M24 56 C24 42 36 30 50 30 C62 30 74 40 74 52 C74 62 64 70 54 68 C44 66 40 58 44 50 C48 42 58 44 60 52 M28 64 C34 74 44 78 54 76 M34 38 C40 46 38 56 32 60 M66 72 C72 66 78 62 78 54 M22 50 C26 40 30 34 38 30 M62 28 C70 32 76 38 80 46 M40 74 C46 70 50 72 52 76 M58 36 C64 40 66 46 64 50"
      stroke="#7A2E80"
      strokeWidth={3.4}
      strokeLinecap="round"
      fill="none"
    />
    <Path d="M50 46 L50 82" stroke="#E9D2E4" strokeWidth={3} />
  </C>
);
const Enginar = ({ b }: { b: number }) => {
  // Alttan üste daralan sıralar halinde, uçları mora çalan sivri yapraklar
  const siralar = [
    { y: 80, n: 5, w: 13, h: 20, r: '#5E7A3A' },
    { y: 68, n: 5, w: 12, h: 19, r: '#6E8C44' },
    { y: 56, n: 4, w: 12, h: 18, r: '#7E9C4E' },
    { y: 45, n: 3, w: 11, h: 16, r: '#8EAA5A' },
    { y: 35, n: 2, w: 10, h: 14, r: '#9CB466' },
  ];
  return (
    <C b={b} defs={rg('m42', [[0, '#A8C070'], [1, '#4E6A30']], '45%', '40%')}>
      <Golge rx={28} />
      <Rect x="45" y="82" width="10" height="12" rx="3" fill="#6E8A44" />
      <Path d="M22 74 C20 52 34 26 50 22 C66 26 80 52 78 74 C70 86 30 86 22 74 Z" fill="url(#m42)" />
      {siralar.map((s, si) =>
        Array.from({ length: s.n }, (_, i) => {
          const x = 50 + (i - (s.n - 1) / 2) * s.w * 1.25;
          return (
            <G key={`${si}-${i}`}>
              <Path d={`M${x - s.w / 2} ${s.y} C${x - s.w / 2} ${s.y - s.h * 0.6} ${x - 1} ${s.y - s.h} ${x} ${s.y - s.h} C${x + 1} ${s.y - s.h} ${x + s.w / 2} ${s.y - s.h * 0.6} ${x + s.w / 2} ${s.y} C${x + 2} ${s.y + 2} ${x - 2} ${s.y + 2} ${x - s.w / 2} ${s.y} Z`} fill={s.r} stroke="#3E5626" strokeWidth={0.7} />
              <Path d={`M${x - 2.4} ${s.y - s.h + 4} C${x - 1} ${s.y - s.h + 1} ${x + 1} ${s.y - s.h + 1} ${x + 2.4} ${s.y - s.h + 4}`} stroke="#8A4E86" strokeWidth={2} fill="none" strokeLinecap="round" />
              <Path d={`M${x} ${s.y - 2} L${x} ${s.y - s.h + 5}`} stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={1.4} />
            </G>
          );
        })
      )}
    </C>
  );
};

// ── Süt ürünleri, protein ──────────────────────────────────────────────────────
const Tereyagi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('m3a', [[0, '#FFF1A8'], [1, '#F2CF5A']])}{lg('m3b', [[0, '#F4D46A'], [1, '#D9AE34']])}</>}>
    <Golge rx={36} />
    <Path d="M10 66 L26 82 L92 70 L92 60 L26 72 L10 56 Z" fill="#F7F1E4" stroke="#DCCFB5" strokeWidth={0.8} />
    <Path d="M18 46 L60 36 L84 50 L42 60 Z" fill="url(#m3a)" />
    <Path d="M18 46 L42 60 L42 76 L18 62 Z" fill="url(#m3b)" />
    <Path d="M42 60 L84 50 L84 66 L42 76 Z" fill="#E8BE48" />
    <Path d="M56 46 C62 40 70 40 72 46 C70 44 64 44 60 48" fill="#FFF3B8" stroke="#E0B848" strokeWidth={0.8} />
    <Path d="M24 48 L52 41" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={1.6} strokeLinecap="round" />
  </C>
);
const BeyazPeynir = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m12', [[0, '#FFFFFF'], [1, '#EDE6D6']])}>
    <Golge rx={36} />
    <Path d="M14 50 L56 38 L88 48 L46 62 Z" fill="url(#m12)" />
    <Path d="M14 50 L46 62 L46 80 L16 68 C13 62 15 56 14 50 Z" fill="#EFE7D5" />
    <Path d="M46 62 L88 48 L86 66 C84 70 86 72 82 72 L46 80 Z" fill="#E2D8C2" />
    {[[30, 50], [52, 46], [66, 52], [40, 54], [72, 47]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.3} fill="#D9CFB8" />)}
    <Path d="M86 66 C90 70 90 74 86 76 M16 68 C12 72 14 76 18 76" stroke="#E2D8C2" strokeWidth={2} fill="none" />
    <Circle cx="90" cy="80" r="3" fill="#F3EDE0" />
    <Circle cx="10" cy="80" r="2.4" fill="#F3EDE0" />
  </C>
);
const Yogurt = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m25', [[0, '#FFFFFF'], [1, '#EDE9E0']], '45%', '40%')}>
    <Kase id="m25k" renk="#4F7FA6" koyu="#2F5A80" ic={<G>
      <Path d="M14 57 C18 42 34 36 50 36 C66 36 82 42 86 57 C70 62 30 62 14 57 Z" fill="url(#m25)" />
      <Path d="M30 50 C40 40 60 40 66 48 C60 44 46 44 40 50 C46 48 54 48 56 52" stroke="#DCD6CA" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Parlak cx={38} cy={44} rx={8} ry={2.6} a={-8} o={0.8} />
    </G>} />
  </C>
);
const Yumurta = ({ b }: { b: number }) => (
  <C b={b} defs={<>{rg('m11', [[0, '#FFF8EC'], [1, '#D9C29C']], '38%', '35%')}{rg('m11b', [[0, '#F7E3C4'], [1, '#C79E6A']], '38%', '35%')}</>}>
    <Golge rx={34} />
    <Path d="M64 22 C80 22 90 44 90 58 C90 74 80 84 66 84 C52 84 42 74 42 58 C42 44 50 22 64 22 Z" fill="url(#m11b)" />
    <Path d="M38 26 C56 26 68 50 68 64 C68 80 56 90 40 90 C24 90 12 80 12 64 C12 50 22 26 38 26 Z" fill="url(#m11)" />
    <Parlak cx={28} cy={48} rx={6} ry={11} a={-18} o={0.55} />
  </C>
);
const Kiyma = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m16', [[0, '#E0786E'], [1, '#9E3A34']], '40%', '35%')}>
    <Golge rx={36} />
    <Path d="M8 74 L92 74 L86 84 L14 84 Z" fill="#E9E1D2" />
    <Path d="M14 72 C12 52 30 34 52 34 C74 34 90 52 86 72 Z" fill="url(#m16)" />
    {Array.from({ length: 70 }, (_, i) => {
      const x = 18 + ((i * 37) % 66);
      const y = 40 + ((i * 23) % 30);
      return <Path key={i} d={`M${x} ${y} c1.5 -1 3 -0.5 3 1`} stroke={i % 3 ? '#F1B6A8' : '#7E2420'} strokeWidth={1.2} strokeLinecap="round" fill="none" />;
    })}
    <Parlak cx={36} cy={44} rx={9} ry={3} a={-20} o={0.2} />
  </C>
);
const TavukGogsu = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m18', [[0, '#FBD9CC'], [0.6, '#EDB2A0'], [1, '#C98674']], '40%', '35%')}>
    <Golge rx={36} />
    <Path d="M14 58 C10 40 28 24 50 24 C74 24 92 38 88 54 C84 70 62 82 40 80 C24 78 16 70 14 58 Z" fill="url(#m18)" />
    <Path d="M24 50 C40 46 58 46 78 50 M22 60 C40 56 60 58 76 62 M30 40 C44 36 60 36 72 40 M32 70 C44 68 56 70 66 72" stroke="#D98E7C" strokeOpacity={0.55} strokeWidth={1.2} fill="none" />
    <Path d="M30 34 C40 30 52 30 62 32" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" fill="none" />
  </C>
);
const TavukBut = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m32', [[0, '#F0B070'], [0.6, '#C8743A'], [1, '#8A4418']], '40%', '35%')}>
    <Golge rx={34} />
    <Path d="M58 58 L82 82" stroke="#F4EBDC" strokeWidth={7} strokeLinecap="round" />
    <Circle cx="84" cy="80" r="5" fill="#F4EBDC" />
    <Circle cx="80" cy="85" r="5" fill="#F4EBDC" />
    <Path d="M22 26 C38 14 62 22 66 42 C70 58 60 68 48 66 C30 64 12 44 22 26 Z" fill="url(#m32)" />
    <Path d="M28 30 C36 24 48 24 54 30" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" fill="none" />
    {[[34, 40], [44, 50], [52, 40], [40, 32], [56, 54]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1} fill="#7A3A12" opacity={0.5} />)}
  </C>
);
const Levrek = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m34', [[0, '#5E7480'], [0.45, '#AFC0C4'], [1, '#EEF2EE']])}>
    <Golge rx={40} />
    <Path d="M8 52 C22 34 50 30 72 42 L92 30 C88 42 88 60 92 72 L72 60 C50 74 22 70 8 52 Z" fill="url(#m34)" />
    <Path d="M36 38 L44 28 L54 36 Z M40 66 L46 74 L52 66 Z" fill="#7E929A" />
    <Path d="M14 52 C30 50 50 50 70 50" stroke="#3E5260" strokeOpacity={0.5} strokeWidth={1} fill="none" />
    <Path d="M28 46 C32 50 32 54 28 58 M38 44 C42 49 42 55 38 60 M48 44 C52 49 52 55 48 60 M58 46 C61 50 61 54 58 58" stroke="#5F7A82" strokeOpacity={0.35} strokeWidth={1} fill="none" />
    <Path d="M22 46 C24 50 24 54 22 58" stroke="#3E5260" strokeWidth={1.6} fill="none" />
    <Circle cx="15" cy="49" r="2.6" fill="#1E2A32" />
    <Circle cx="14.4" cy="48.4" r="0.8" fill="#FFFFFF" />
  </C>
);

// ── Tahıllar, bakliyat ─────────────────────────────────────────────────────────
const Un = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m4', [[0, '#E8D3A8'], [1, '#B89A64']])}>
    <Golge rx={36} />
    <Path d="M22 34 C20 26 28 22 30 28 C34 22 40 26 42 22 C46 26 54 20 58 26 C62 22 70 26 72 22 C76 26 80 30 78 36 L82 84 C70 90 30 90 18 84 Z" fill="url(#m4)" />
    <Path d="M28 40 L26 82 M50 40 L50 86 M70 40 L74 82" stroke="#9A7C48" strokeOpacity={0.3} strokeWidth={1} />
    <Path d="M22 36 C40 42 60 42 78 36" stroke="#8A6C3A" strokeWidth={2} fill="none" />
    <Path d="M28 36 C34 22 66 22 72 36 C60 40 40 40 28 36 Z" fill="#FBF8F1" />
    <Circle cx="40" cy="58" r="10" fill="none" stroke="#8A6C3A" strokeOpacity={0.5} strokeWidth={1.4} />
    <Path d="M36 58 C38 52 42 52 44 58 C42 64 38 64 36 58" fill="#C9A84C" opacity={0.7} />
    {[[86, 82], [90, 76], [12, 80], [92, 86]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.6} fill="#FBF8F1" />)}
  </C>
);
const Tuz = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m5', [[0, '#FFFFFF'], [1, '#DCE2E6']])}>
    <Golge rx={36} />
    <Path d="M10 82 C16 60 34 46 50 46 C66 46 84 60 90 82 Z" fill="url(#m5)" />
    {Array.from({ length: 26 }, (_, i) => {
      const x = 18 + ((i * 29) % 64);
      const y = 56 + ((i * 17) % 24);
      const s = 2.2 + (i % 3);
      return <Rect key={i} x={x} y={y} width={s} height={s} fill="#FFFFFF" stroke="#BCC6CC" strokeWidth={0.5} transform={`rotate(${i * 23} ${x} ${y})`} />;
    })}
    <Path d="M62 40 L86 16" stroke="#B88A5A" strokeWidth={5} strokeLinecap="round" />
    <Ellipse cx="56" cy="46" rx="10" ry="6" fill="#C89A68" transform="rotate(-45 56 46)" />
    <Ellipse cx="56" cy="45" rx="7" ry="3.6" fill="#F7F9FA" transform="rotate(-45 56 45)" />
  </C>
);
const Makarna = ({ b }: { b: number }) => {
  const kalem = (x: number, y: number, a: number, k: string) => (
    <G transform={`translate(${x} ${y}) rotate(${a})`}>
      <Path d="M-18 -7 L14 -9 L18 9 L-14 7 Z" fill={k} />
      {[-12, -6, 0, 6, 12].map((t) => <Path key={t} d={`M${t - 1} -8 L${t + 2} 8`} stroke="#C9973A" strokeOpacity={0.55} strokeWidth={1} />)}
      <Ellipse cx="16" cy="0" rx="2.4" ry="9" fill="#C9973A" />
      <Ellipse cx="16" cy="0" rx="1.2" ry="5.6" fill="#8A6020" />
    </G>
  );
  return (
    <C b={b}>
      <Golge rx={34} />
      {kalem(40, 66, -20, '#F2C66A')}
      {kalem(58, 48, 30, '#F5CE78')}
      {kalem(38, 38, -60, '#EFC060')}
    </C>
  );
};
const Pirinc = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="m17k" renk="#2F5E80" koyu="#1E3E58" ic={<Yigin renk="#F7F2E4" golge="#D9CFB4" nokta="#FFFFFF" tur="tane" n={60} />} />
  </C>
);
const Bulgur = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="m20k" renk="#C98A4A" koyu="#8E5A26" ic={<Yigin renk="#D9AE5E" golge="#A67A2E" nokta="#EBC77C" n={80} />} />
  </C>
);
const Kuskus = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m33s', [[0, '#C9A06A'], [1, '#8E6438']])}>
    <Golge rx={34} />
    <Path d="M86 20 L58 50" stroke="url(#m33s)" strokeWidth={6} strokeLinecap="round" />
    <Ellipse cx="42" cy="62" rx="30" ry="20" fill="#B8864E" />
    <Ellipse cx="42" cy="60" rx="26" ry="15" fill="#F4E2A8" />
    {Array.from({ length: 70 }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / 70);
      const a = i * 2.39996;
      return <Circle key={i} cx={42 + r * 24 * Math.cos(a)} cy={58 + r * 12 * Math.sin(a)} r={1.4} fill={i % 4 ? '#F9EBBA' : '#E2C57C'} />;
    })}
  </C>
);
const KirmiziMercimek = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="m7k" renk="#E9DFCF" koyu="#BFAE92" ic={<Yigin renk="#E07A34" golge="#B4561C" nokta="#F2934A" n={70} />} />
  </C>
);
const YesilMercimek = ({ b }: { b: number }) => {
  const t: [number, number, number][] = [[30, 42, 10], [44, 36, -20], [58, 42, 30], [70, 38, -10], [36, 56, 40], [50, 52, 0], [64, 56, -30], [42, 70, 20], [56, 68, -15], [74, 54, 15], [26, 66, -40], [52, 26, 35], [62, 26, -5], [80, 46, 25]];
  return (
    <C b={b} defs={rg('m38', [[0, '#9A9A5A'], [1, '#5A5A2C']], '40%', '35%')}>
      <Golge rx={32} />
      {t.map(([x, y, a], i) => (
        <G key={i} transform={`rotate(${a} ${x} ${y})`}>
          <Ellipse cx={x} cy={y} rx={7} ry={6} fill="url(#m38)" />
          <Ellipse cx={x} cy={y} rx={7} ry={1.6} fill="#4A4A22" opacity={0.5} />
          <Circle cx={x - 2} cy={y - 2} r={1.4} fill="#FFFFFF" opacity={0.3} />
        </G>
      ))}
    </C>
  );
};
const Barbunya = ({ b }: { b: number }) => {
  const t: [number, number, number][] = [[34, 40, 20], [56, 34, -30], [70, 52, 40], [44, 58, -10], [28, 68, 30], [58, 70, -20], [74, 30, 10]];
  return (
    <C b={b} defs={rg('m30', [[0, '#F2DCCB'], [1, '#C99A86']], '40%', '35%')}>
      <Golge rx={34} />
      {t.map(([x, y, a], i) => (
        <G key={i} transform={`rotate(${a} ${x} ${y})`}>
          <Path d={`M${x - 11} ${y} C${x - 11} ${y - 8} ${x + 11} ${y - 9} ${x + 11} ${y} C${x + 11} ${y + 7} ${x + 2} ${y + 6} ${x} ${y + 3} C${x - 2} ${y + 6} ${x - 11} ${y + 7} ${x - 11} ${y} Z`} fill="url(#m30)" />
          <Path d={`M${x - 6} ${y - 3} l3 1 M${x + 1} ${y - 4} l3 2 M${x + 5} ${y + 1} l2 1 M${x - 4} ${y + 2} l3 0`} stroke="#9E3A3A" strokeWidth={1.4} strokeLinecap="round" />
          <Ellipse cx={x - 4} cy={y - 3} rx={3} ry={1.2} fill="#FFFFFF" opacity={0.4} />
        </G>
      ))}
    </C>
  );
};
const Nohut = ({ b }: { b: number }) => {
  const t: [number, number][] = [[32, 44], [50, 38], [68, 44], [40, 60], [60, 60], [28, 72], [50, 76], [72, 72], [58, 26]];
  return (
    <C b={b} defs={rg('m35', [[0, '#F6E0B0'], [1, '#C9A062']], '38%', '35%')}>
      <Golge rx={32} />
      {t.map(([x, y], i) => (
        <G key={i}>
          <Circle cx={x} cy={y} r={9} fill="url(#m35)" />
          <Path d={`M${x + 3} ${y - 8} C${x + 6} ${y - 11} ${x + 9} ${y - 9} ${x + 8} ${y - 6}`} stroke="#B48A4E" strokeWidth={1.4} fill="none" strokeLinecap="round" />
          <Path d={`M${x - 4} ${y + 2} C${x} ${y + 5} ${x + 4} ${y + 4} ${x + 6} ${y}`} stroke="#B48A4E" strokeOpacity={0.5} strokeWidth={0.9} fill="none" />
          <Circle cx={x - 3} cy={y - 3} r={2.2} fill="#FFFFFF" opacity={0.35} />
        </G>
      ))}
    </C>
  );
};

// ── Baharatlar ─────────────────────────────────────────────────────────────────
const Karabiber = ({ b }: { b: number }) => {
  const t = [[40, 44, 9], [58, 40, 8], [50, 60, 9.5], [68, 58, 7], [32, 62, 7.5], [46, 76, 6.5], [62, 74, 6]];
  return (
    <C b={b} defs={rg('m6', [[0, '#6A5444'], [1, '#1C1511']], '35%', '30%', '75%')}>
      <Golge rx={28} />
      {t.map(([x, y, r]) => (
        <G key={`${x}-${y}`}>
          <Circle cx={x} cy={y} r={r} fill="url(#m6)" />
          <Path d={`M${x - r * 0.6} ${y - r * 0.1} C${x - r * 0.2} ${y + r * 0.35} ${x + r * 0.25} ${y + r * 0.3} ${x + r * 0.6} ${y} M${x - r * 0.3} ${y - r * 0.6} C${x} ${y - r * 0.3} ${x + r * 0.3} ${y - r * 0.4} ${x + r * 0.4} ${y - r * 0.7}`} stroke="#000" strokeOpacity={0.4} strokeWidth={0.8} fill="none" />
          <Circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.22} fill="#FFFFFF" opacity={0.25} />
        </G>
      ))}
    </C>
  );
};
const Kimyon = ({ b }: { b: number }) => (
  <C b={b} defs={lg('m10s', [[0, '#C9A06A'], [1, '#8E6438']])}>
    <Golge rx={34} />
    <Path d="M14 22 L40 50" stroke="url(#m10s)" strokeWidth={6} strokeLinecap="round" />
    <Ellipse cx="58" cy="64" rx="30" ry="19" fill="#B8864E" />
    <Ellipse cx="58" cy="62" rx="26" ry="14" fill="#8A7040" />
    {Array.from({ length: 34 }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / 34);
      const a = i * 2.39996;
      const x = 58 + r * 22 * Math.cos(a);
      const y = 60 + r * 10 * Math.sin(a);
      return (
        <G key={i} transform={`rotate(${(i * 61) % 180} ${x} ${y})`}>
          <Ellipse cx={x} cy={y} rx={4} ry={1.4} fill="#A88C54" />
          <Path d={`M${x - 3} ${y} L${x + 3} ${y}`} stroke="#6E5628" strokeWidth={0.5} />
        </G>
      );
    })}
  </C>
);
const PulBiber = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="m26k" renk="#F2EADB" koyu="#C9B89A" ic={<Yigin renk="#B8321C" golge="#E8C46A" nokta="#D9482A" tur="pul" n={90} />} />
  </C>
);

// ── Meyve, yağ, soslar ─────────────────────────────────────────────────────────
const Limon = ({ b }: { b: number }) => (
  <C b={b} defs={<>{rg('m24', [[0, '#FFF08A'], [0.6, '#F2C92A'], [1, '#C99A10']], '38%', '35%')}</>}>
    <Golge rx={36} />
    <Path d="M14 54 C12 46 18 40 24 40 C34 28 56 28 66 40 C72 40 78 46 76 54 C78 62 72 68 66 68 C56 80 34 80 24 68 C18 68 12 62 14 54 Z" fill="url(#m24)" />
    {[[30, 50], [40, 44], [52, 46], [62, 52], [36, 60], [50, 62]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#C99A10" opacity={0.6} />)}
    <Parlak cx={34} cy={46} rx={9} ry={3.4} a={-12} o={0.45} />
    <Path d="M66 40 C70 30 80 26 90 28 C86 36 78 40 66 40 Z" fill="#4E8A36" />
    <Circle cx="78" cy="78" r="14" fill="#E2AE27" />
    <Circle cx="78" cy="78" r="12.4" fill="#F8EFC6" />
    <Circle cx="78" cy="78" r="10.6" fill="#F1CD4C" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <Path key={a} d={`M78 78 L${78 + 11 * Math.cos((a * Math.PI) / 180)} ${78 + 11 * Math.sin((a * Math.PI) / 180)}`} stroke="#F8EFC6" strokeWidth={1.4} />
    ))}
  </C>
);
const Zeytinyagi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('m9', [[0, '#E9D06A', 0.95], [1, '#9A8A22', 0.95]], '1', '0')}{lg('m9c', [[0, '#FFFFFF', 0.5], [1, '#FFFFFF', 0.05]], '1', '0')}</>}>
    <Golge rx={26} />
    <Path d="M42 12 L58 12 L58 26 C70 32 74 44 74 56 L74 82 C74 88 70 92 64 92 L36 92 C30 92 26 88 26 82 L26 56 C26 44 30 32 42 26 Z" fill="url(#m9)" />
    <Path d="M42 12 L58 12 L58 26 C70 32 74 44 74 56 L74 82 C74 88 70 92 64 92 L36 92 C30 92 26 88 26 82 L26 56 C26 44 30 32 42 26 Z" fill="url(#m9c)" />
    <Rect x="40" y="4" width="20" height="10" rx="2" fill="#3E5A26" />
    <Path d="M32 50 C32 40 36 34 42 30" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Ellipse cx="50" cy="66" rx="16" ry="12" fill="#F7F1DE" opacity={0.85} />
    <Path d="M40 70 C46 62 54 60 62 62" stroke="#5E7A3C" strokeWidth={1.4} fill="none" />
    <Ellipse cx="46" cy="66" rx="3" ry="2" fill="#5E7A3C" transform="rotate(-30 46 66)" />
    <Ellipse cx="54" cy="63" rx="3" ry="2" fill="#5E7A3C" transform="rotate(20 54 63)" />
    <Circle cx="58" cy="69" r="2.4" fill="#4A5526" />
  </C>
);
const Salca = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('m21', [[0, '#C8361C'], [1, '#7E1A0C']])}{lg('m21c', [[0, '#FFFFFF', 0.45], [1, '#FFFFFF', 0.05]], '1', '0')}</>}>
    <Golge rx={30} />
    <Rect x="24" y="32" width="52" height="58" rx="10" fill="url(#m21)" />
    <Rect x="24" y="32" width="52" height="58" rx="10" fill="url(#m21c)" />
    <Rect x="22" y="20" width="56" height="14" rx="4" fill="#C9A23A" />
    <Path d="M22 26 L78 26" stroke="#9E7A1E" strokeWidth={1} />
    <Path d="M30 40 C30 56 30 70 32 82" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Rect x="32" y="50" width="36" height="24" rx="4" fill="#F7F1E4" />
    <Circle cx="50" cy="62" r="7" fill="#D8432A" />
    <Path d="M50 55 L48 52 M50 55 L53 52" stroke="#3E6A33" strokeWidth={1.6} strokeLinecap="round" />
  </C>
);
const Tahin = ({ b }: { b: number }) => (
  <C b={b} defs={rg('m39', [[0, '#E9C99A'], [1, '#B8894E']], '45%', '40%')}>
    <Kase id="m39k" renk="#3E3A34" koyu="#1E1B17" ic={<G>
      <Path d="M14 57 C18 44 34 40 50 40 C66 40 82 44 86 57 C70 62 30 62 14 57 Z" fill="url(#m39)" />
      <Path d="M28 52 C40 46 56 46 70 52" stroke="#F2DDB8" strokeWidth={1.6} fill="none" />
      <Parlak cx={40} cy={48} rx={9} ry={2.4} a={-6} o={0.5} />
    </G>} />
    <Path d="M70 6 C68 18 66 30 64 44" stroke="#C99A60" strokeWidth={4} strokeLinecap="round" />
    <Ellipse cx="72" cy="6" rx="8" ry="4" fill="#B8894E" transform="rotate(-10 72 6)" />
  </C>
);

// ── Tarif arşivi genişlemesiyle eklenen 28 malzeme (M043–M070) ───────────────────
const Patates = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n43', [[0, '#E9C98A'], [0.6, '#C49A55'], [1, '#8A6330']])}>
    <Golge rx={32} />
    <Path d="M20 54 C18 36 36 26 54 28 C74 30 86 42 84 60 C82 78 64 88 46 86 C30 84 22 70 20 54 Z" fill="url(#n43)" />
    {[[36, 44], [58, 40], [70, 62], [44, 70], [30, 60], [60, 76]].map(([x, y], i) => (
      <Ellipse key={i} cx={x} cy={y} rx={2.2} ry={1.4} fill="#7A5528" opacity={0.55} />
    ))}
    <Parlak cx={40} cy={40} rx={12} ry={5} a={-20} o={0.3} />
  </C>
);
const Sut = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n44', [[0, '#FFFFFF'], [1, '#DCE6EE']], '1', '0')}{lg('n44b', [[0, '#3E7BB8'], [1, '#2A5A8E']], '1', '0')}</>}>
    <Golge rx={24} />
    <Path d="M32 30 L50 16 L68 30 L68 88 L32 88 Z" fill="url(#n44)" stroke="#B9C8D6" strokeWidth={1} />
    <Path d="M50 16 L50 30 M32 30 L68 30" stroke="#B9C8D6" strokeWidth={1} />
    <Rect x="32" y="50" width="36" height="22" fill="url(#n44b)" />
    <Path d="M38 62 C42 56 46 66 50 60 C54 54 58 64 62 58" stroke="#FFFFFF" strokeWidth={2} fill="none" strokeLinecap="round" />
    <Rect x="46" y="10" width="8" height="6" rx="1.5" fill="#3E7BB8" />
    <Path d="M36 34 L36 84" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const Seker = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n45', [[0, '#FFFFFF'], [1, '#E6E1D8']], '45%', '40%')}>
    <Kase id="n45k" renk="#6A8FB0" koyu="#3E5E7C" ic={<Yigin renk="url(#n45)" golge="#D9D2C4" nokta="#FFFFFF" n={60} />} />
    {[[76, 20], [82, 28], [70, 26]].map(([x, y], i) => <Rect key={i} x={x} y={y} width={6} height={6} rx={1} fill="#FBFAF6" stroke="#D7CFBF" strokeWidth={0.6} transform={`rotate(${i * 20} ${x} ${y})`} />)}
  </C>
);
const Kasar = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n46', [[0, '#F7D774'], [1, '#E0AE2E']], '1', '1')}{lg('n46y', [[0, '#FBE59A'], [1, '#EEC550']])}</>}>
    <Golge rx={34} />
    <Path d="M12 60 L62 30 L90 46 L90 70 L40 92 L12 76 Z" fill="url(#n46)" />
    <Path d="M12 60 L40 76 L90 46 L62 30 Z" fill="url(#n46y)" />
    <Path d="M40 76 L40 92" stroke="#C8901E" strokeWidth={1} />
    {[[30, 82, 3], [60, 80, 2.2], [74, 64, 2.6], [50, 52, 2], [66, 44, 1.6]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#D19A22" opacity={0.7} />)}
    <Path d="M20 62 L60 38" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2} strokeLinecap="round" />
  </C>
);
const Nane = ({ b }: { b: number }) => (
  <C b={b} defs={lg('n47', [[0, '#7AA35A'], [1, '#3E6A30']], '1', '1')}>
    <Kase id="n47k" renk="#E9DFCF" koyu="#C8B9A1" ic={<Yigin renk="#6E8F4C" golge="#3E5A2A" nokta="#93B46A" n={70} tur="pul" />} />
    <Path d="M70 28 C78 14 92 14 94 20 C90 30 80 34 70 28 Z" fill="url(#n47)" />
    <Path d="M70 28 C78 24 86 20 94 20" stroke="#A9C98A" strokeWidth={1} fill="none" />
  </C>
);
const Kekik = ({ b }: { b: number }) => (
  <C b={b} defs={lg('n48', [[0, '#8C9A5A'], [1, '#56602E']], '1', '1')}>
    <Golge rx={26} />
    <Path d="M50 90 C50 70 46 48 40 18" stroke="#6B5A3A" strokeWidth={2} fill="none" strokeLinecap="round" />
    <Path d="M50 90 C54 66 60 44 70 22" stroke="#6B5A3A" strokeWidth={2} fill="none" strokeLinecap="round" />
    {Array.from({ length: 14 }, (_, i) => {
      const y = 24 + i * 4.6;
      const sol = i % 2 === 0;
      const x = sol ? 42 + i * 0.5 : 66 - i * 1.1;
      return <Ellipse key={i} cx={x + (sol ? -4 : 4)} cy={y} rx={4} ry={2.2} fill="url(#n48)" transform={`rotate(${sol ? -35 : 35} ${x} ${y})`} />;
    })}
  </C>
);
const Tarcin = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n49', [[0, '#B5703A'], [1, '#6E3A16']], '0', '1')}{lg('n49i', [[0, '#8A4C22'], [1, '#5A2E10']])}</>}>
    <Golge rx={34} />
    {[[-12, 0], [-4, 10], [6, -6]].map(([a, dy], i) => (
      <G key={i} transform={`rotate(${a} 50 ${56 + dy})`}>
        <Rect x="14" y={48 + dy} width="72" height="14" rx="7" fill="url(#n49)" />
        <Ellipse cx="86" cy={55 + dy} rx="5" ry="7" fill="url(#n49i)" />
        <Path d={`M84 ${51 + dy} C88 ${53 + dy} 88 ${57 + dy} 84 ${59 + dy}`} stroke="#C88A55" strokeWidth={0.8} fill="none" />
        <Path d={`M20 ${51 + dy} L80 ${51 + dy}`} stroke="#E0A070" strokeOpacity={0.5} strokeWidth={1.4} />
      </G>
    ))}
  </C>
);
const Ceviz = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n50', [[0, '#D9A868'], [0.6, '#A86E34'], [1, '#6E4218']], '40%', '35%')}>
    <Golge rx={30} />
    <Path d="M50 20 C70 20 84 34 82 54 C80 74 66 86 50 86 C34 86 20 74 18 54 C16 34 30 20 50 20 Z" fill="url(#n50)" />
    <Path d="M50 22 C46 36 54 46 50 56 C46 66 54 76 50 86" stroke="#5E3612" strokeWidth={2} fill="none" />
    <Path d="M30 38 C38 42 34 50 40 56 M70 38 C62 42 66 50 60 56 M28 64 C36 62 38 70 44 72 M72 64 C64 62 62 70 56 72" stroke="#6E4218" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
    <Parlak cx={36} cy={34} rx={8} ry={4} a={-30} o={0.3} />
  </C>
);
const Irmik = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n51', [[0, '#F6E3A8'], [1, '#D9B560']], '45%', '40%')}>
    <Kase id="n51k" renk="#F3EEE4" koyu="#CFC4AE" ic={<Yigin renk="url(#n51)" golge="#C9A24A" nokta="#F2D98A" n={90} />} />
    <Path d="M74 30 L90 14" stroke="#A8865A" strokeWidth={3} strokeLinecap="round" />
    <Ellipse cx="72" cy="33" rx="7" ry="4" fill="#BC9A68" transform="rotate(-45 72 33)" />
  </C>
);
const Nisasta = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n52', [[0, '#F5C542'], [1, '#D89A1A']], '1', '0')}{rg('n52t', [[0, '#FFFFFF'], [1, '#EFEAE0']])}</>}>
    <Golge rx={28} />
    <Rect x="26" y="20" width="48" height="68" rx="6" fill="url(#n52)" />
    <Rect x="26" y="20" width="48" height="10" rx="4" fill="#B57A10" />
    <Ellipse cx="50" cy="56" rx="16" ry="18" fill="url(#n52t)" />
    <Path d="M44 46 C48 50 48 62 44 68 M50 44 C54 50 54 62 50 70 M56 46 C60 50 60 62 56 68" stroke="#E5B82E" strokeWidth={2} fill="none" />
    <Path d="M30 26 L30 84" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2.4} />
  </C>
);
const Kakao = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n53', [[0, '#8A5A3A'], [1, '#4A2A16']], '45%', '40%')}>
    <Kase id="n53k" renk="#F2EBDD" koyu="#CDBFA6" ic={<Yigin renk="url(#n53)" golge="#3A1E0E" nokta="#6E4228" n={50} />} />
    <Path d="M66 22 C72 12 86 12 90 20 C88 30 74 32 66 22 Z" fill="#7A4A26" />
    <Path d="M70 20 C76 18 82 18 88 20" stroke="#A8724A" strokeWidth={1} fill="none" />
  </C>
);
const Kabartma = ({ b }: { b: number }) => (
  <C b={b} defs={lg('n54', [[0, '#FFFFFF'], [1, '#E3E9F2']], '1', '0')}>
    <Golge rx={24} />
    <Path d="M28 26 L72 26 L68 88 L32 88 Z" fill="url(#n54)" stroke="#C8D2E0" strokeWidth={1} />
    <Path d="M28 26 L34 18 L66 18 L72 26" fill="#2E5FA8" />
    <Circle cx="50" cy="58" r="11" fill="#2E5FA8" />
    {[[46, 54], [54, 56], [50, 62]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2} fill="#FFFFFF" />)}
    <Path d="M34 32 L36 82" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={2} />
  </C>
);
const Sirke = ({ b }: { b: number }) => (
  <C b={b} defs={lg('n55', [[0, '#9C2A3A', 0.85], [1, '#5E1220', 0.95]], '1', '0')}>
    <Golge rx={20} />
    <Path d="M42 8 L58 8 L58 22 C58 28 68 32 68 42 L68 86 C68 89 66 90 63 90 L37 90 C34 90 32 89 32 86 L32 42 C32 32 42 28 42 22 Z" fill="url(#n55)" />
    <Rect x="40" y="4" width="20" height="8" rx="2" fill="#2E2A26" />
    <Rect x="36" y="52" width="28" height="22" rx="3" fill="#F4EEE2" />
    <Circle cx="46" cy="63" r="3" fill="#6E2A6A" /><Circle cx="52" cy="60" r="3" fill="#6E2A6A" /><Circle cx="52" cy="66" r="3" fill="#6E2A6A" />
    <Path d="M37 40 L37 84" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const SoyaSosu = ({ b }: { b: number }) => (
  <C b={b} defs={lg('n56', [[0, '#3A2414'], [1, '#160C06']], '1', '0')}>
    <Golge rx={22} />
    <Path d="M44 14 L56 14 L56 26 C64 30 70 38 70 48 L70 86 C70 89 68 90 65 90 L35 90 C32 90 30 89 30 86 L30 48 C30 38 36 30 44 26 Z" fill="url(#n56)" />
    <Rect x="42" y="6" width="16" height="10" rx="2" fill="#C8302A" />
    <Path d="M36 56 L64 56 L64 76 L36 76 Z" fill="#F2E6CC" />
    <Path d="M42 66 C46 60 54 60 58 66" stroke="#C8302A" strokeWidth={2.4} fill="none" />
    <Path d="M35 46 L35 84" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const Krema = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n57', [[0, '#FFFFFF'], [1, '#E6ECEF']], '1', '0')}{rg('n57i', [[0, '#FFFDF6'], [1, '#F1E8D4']])}</>}>
    <Golge rx={26} />
    <Path d="M26 34 L74 34 L70 88 L30 88 Z" fill="url(#n57)" stroke="#C9D3DA" strokeWidth={1} />
    <Ellipse cx="50" cy="34" rx="24" ry="7" fill="url(#n57i)" stroke="#D9CFB8" strokeWidth={0.8} />
    <Path d="M38 32 C42 26 50 24 54 28 C58 22 64 26 62 32" fill="#FFFDF6" stroke="#E6DCC6" strokeWidth={0.8} />
    <Rect x="32" y="52" width="36" height="16" rx="3" fill="#7AA8C8" />
    <Path d="M32 40 L34 84" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={2} />
  </C>
);
const YesilSogan = ({ b }: { b: number }) => (
  <C b={b} defs={lg('n58', [[0, '#7FBF4E'], [1, '#3E8030']], '0', '1')}>
    <Golge rx={30} />
    {[-10, 0, 10].map((dx, i) => (
      <G key={i}>
        <Path d={`M${50 + dx} 88 C${48 + dx} 62 ${46 + dx * 2} 34 ${40 + dx * 3} 8`} stroke="url(#n58)" strokeWidth={5} strokeLinecap="round" fill="none" />
        <Ellipse cx={50 + dx} cy={84} rx={5} ry={6} fill="#F4F2E6" stroke="#D8D2BC" strokeWidth={0.8} />
        <Path d={`M${48 + dx} 90 L${46 + dx} 96 M${52 + dx} 90 L${54 + dx} 96`} stroke="#CFC6A6" strokeWidth={1} />
      </G>
    ))}
  </C>
);
const Dereotu = ({ b }: { b: number }) => (
  <C b={b}>
    <Golge rx={26} />
    <Path d="M50 92 L50 30" stroke="#5E8A3A" strokeWidth={2.4} strokeLinecap="round" />
    {Array.from({ length: 9 }, (_, i) => {
      const y = 30 + i * 6.5;
      const u = 26 - i * 1.6;
      return (
        <G key={i}>
          <Path d={`M50 ${y} C${44 - u / 3} ${y - 6} ${40 - u / 2} ${y - 10} ${50 - u} ${y - 12}`} stroke="#6FA64A" strokeWidth={1.2} fill="none" />
          <Path d={`M50 ${y} C${56 + u / 3} ${y - 6} ${60 + u / 2} ${y - 10} ${50 + u} ${y - 12}`} stroke="#6FA64A" strokeWidth={1.2} fill="none" />
          <Path d={`M${46 - u / 2} ${y - 6} l-4 -4 M${54 + u / 2} ${y - 6} l4 -4`} stroke="#8CC060" strokeWidth={0.9} />
        </G>
      );
    })}
  </C>
);
const Marul = ({ b }: { b: number }) => (
  <C b={b} defs={<>{rg('n60', [[0, '#D9F0A8'], [0.7, '#8CC458'], [1, '#4E8A30']], '50%', '60%')}</>}>
    <Golge rx={34} />
    <Path d="M14 62 C10 40 26 22 42 30 C46 16 62 14 66 28 C82 22 94 40 86 60 C84 78 66 90 50 90 C32 90 16 80 14 62 Z" fill="url(#n60)" />
    <Path d="M50 88 L50 42 M50 70 C40 62 30 56 22 52 M50 70 C60 62 72 56 80 52 M50 54 C44 46 38 40 34 36 M50 54 C56 46 62 40 66 36" stroke="#F2F8E2" strokeOpacity={0.8} strokeWidth={1.6} fill="none" />
    <Path d="M18 58 C24 52 22 46 28 44 M82 56 C76 52 78 46 72 44" stroke="#3E7A28" strokeWidth={1} fill="none" />
  </C>
);
const Sucuk = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n61', [[0, '#A8402A'], [1, '#6A1E12']], '0', '1')}{rg('n61i', [[0, '#C8563E'], [1, '#8A2A1A']], '50%', '50%')}</>}>
    <Golge rx={36} />
    <Path d="M10 60 C10 36 30 22 50 24 L70 26 C70 34 66 40 60 44 C40 44 26 50 24 66 Z" fill="url(#n61)" />
    <Path d="M16 52 C22 40 36 32 54 30" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Path d="M70 26 L76 20" stroke="#E9D9B0" strokeWidth={2} strokeLinecap="round" />
    {[[46, 74], [72, 70]].map(([x, y], i) => (
      <G key={i}>
        <Ellipse cx={x} cy={y} rx={12} ry={9} fill="#5A1A0E" />
        <Ellipse cx={x} cy={y - 1} rx={11} ry={8} fill="url(#n61i)" />
        {[[-4, -2], [3, -3], [-1, 2], [5, 2], [-6, 2]].map(([dx, dy], j) => <Circle key={j} cx={x + dx} cy={y - 1 + dy} r={1.1} fill="#F4E0C8" />)}
      </G>
    ))}
  </C>
);
const TonBaligi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n62', [[0, '#D8DEE4'], [0.5, '#9AA6B2'], [1, '#6A7682']], '0', '1')}{rg('n62i', [[0, '#F2CBA8'], [1, '#D49A6E']], '50%', '50%')}</>}>
    <Golge rx={34} />
    <Ellipse cx="50" cy="68" rx="36" ry="14" fill="url(#n62)" />
    <Rect x="14" y="48" width="72" height="20" fill="url(#n62)" />
    <Ellipse cx="50" cy="48" rx="36" ry="14" fill="#B8C2CC" />
    <Ellipse cx="50" cy="48" rx="31" ry="11" fill="url(#n62i)" />
    {[[40, 46], [54, 44], [62, 50], [46, 52], [34, 50]].map(([x, y], i) => <Path key={i} d={`M${x - 5} ${y} q5 -3 10 0`} stroke="#B8794A" strokeWidth={1} fill="none" />)}
    <Rect x="16" y="56" width="68" height="8" fill="#2E6AA8" />
  </C>
);
const Misir = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n63', [[0, '#FFE680'], [1, '#E8B320']], '40%', '35%')}>
    <Kase id="n63k" renk="#3E7A8A" koyu="#22505C" ic={<Yigin renk="#F2C230" golge="#C89418" nokta="url(#n63)" n={36} tur="tane" />} />
    {[[74, 18], [82, 26], [70, 28]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={4} ry={3.2} fill="url(#n63)" stroke="#C89418" strokeWidth={0.6} />)}
  </C>
);
const KuruFasulye = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n64', [[0, '#FFFFFF'], [1, '#E2D9C6']], '40%', '35%')}>
    <Kase id="n64k" renk="#B5603A" koyu="#7E3A1E" ic={<Yigin renk="#EDE5D3" golge="#C9BCA0" nokta="url(#n64)" n={34} tur="tane" />} />
    {[[72, 22, 20], [82, 30, -30]].map(([x, y, a], i) => (
      <Path key={i} d={`M${x - 6} ${y} C${x - 6} ${y - 5} ${x + 6} ${y - 5} ${x + 6} ${y} C${x + 6} ${y + 4} ${x + 1} ${y + 2} ${x} ${y + 4} C${x - 2} ${y + 2} ${x - 6} ${y + 4} ${x - 6} ${y} Z`} fill="url(#n64)" stroke="#C9BCA0" strokeWidth={0.6} transform={`rotate(${a} ${x} ${y})`} />
    ))}
  </C>
);
const Lavas = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n65', [[0, '#F7E8C8'], [1, '#E2C690']], '50%', '45%')}>
    <Golge rx={36} />
    <Ellipse cx="54" cy="64" rx="38" ry="22" fill="#D9BC86" />
    <Ellipse cx="50" cy="58" rx="38" ry="22" fill="url(#n65)" />
    {[[34, 54], [52, 50], [66, 60], [44, 66], [58, 70], [28, 62], [72, 52]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={3.4} ry={2} fill="#B8864A" opacity={0.55} />)}
    <Path d="M18 52 C34 40 66 38 84 50" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2} fill="none" />
  </C>
);
const Bezelye = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n66', [[0, '#9ACB5A'], [1, '#4E8A2C']], '1', '1')}{rg('n66t', [[0, '#C6EA8A'], [1, '#5E9A30']], '35%', '35%')}</>}>
    <Golge rx={34} />
    <Path d="M10 56 C24 34 64 26 90 38 C80 60 40 74 10 56 Z" fill="url(#n66)" />
    <Path d="M14 56 C30 50 60 42 86 40" stroke="#3E6E22" strokeWidth={1} fill="none" />
    {[24, 38, 52, 66, 78].map((x, i) => <Circle key={i} cx={x} cy={54 - i * 3} r={6} fill="url(#n66t)" />)}
    <Path d="M90 38 C94 34 96 30 95 26" stroke="#5E8A3A" strokeWidth={2} strokeLinecap="round" fill="none" />
  </C>
);
const Sehriye = ({ b }: { b: number }) => (
  <C b={b}>
    <Golge rx={32} />
    <Path d="M30 30 L70 30 L74 88 L26 88 Z" fill="#E9D27A" opacity={0.25} />
    {Array.from({ length: 22 }, (_, i) => {
      const x = 30 + i * 1.9;
      return <Path key={i} d={`M${x} 88 C${x + 4} 70 ${x - 4} 50 ${x + 2} 30`} stroke={i % 3 ? '#E8C860' : '#D2A838'} strokeWidth={1.2} fill="none" />;
    })}
    <Rect x="26" y="52" width="48" height="12" rx="2" fill="#C8302A" />
    <Path d="M30 58 L70 58" stroke="#F2E2B0" strokeWidth={1} />
  </C>
);
const Kori = ({ b }: { b: number }) => (
  <C b={b} defs={rg('n68', [[0, '#F6C440'], [1, '#C88A10']], '45%', '40%')}>
    <Kase id="n68k" renk="#2E3A4A" koyu="#141C26" ic={<Yigin renk="url(#n68)" golge="#A86E08" nokta="#F2B428" n={60} />} />
    <Path d="M74 14 C80 18 82 26 78 32 C72 30 68 22 74 14 Z" fill="#E09A2A" />
    <Path d="M86 22 C90 26 90 32 86 36 C82 32 82 26 86 22 Z" fill="#C86A1E" />
  </C>
);
const Feslegen = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n69a', [[0, '#5EAA4A'], [1, '#2A6A26']], '1', '1')}{lg('n69b', [[0, '#7CC060'], [1, '#3A7A30']], '1', '1')}</>}>
    <Golge rx={30} />
    <Path d="M50 92 L50 50" stroke="#6E9A4A" strokeWidth={3} strokeLinecap="round" />
    <Path d="M50 56 C30 58 14 46 18 30 C30 24 46 34 50 56 Z" fill="url(#n69a)" />
    <Path d="M50 56 C70 58 86 46 82 30 C70 24 54 34 50 56 Z" fill="url(#n69b)" />
    <Path d="M50 50 C42 40 44 22 50 10 C56 22 58 40 50 50 Z" fill="url(#n69b)" />
    <Path d="M50 54 C38 46 28 38 22 32 M50 54 C62 46 72 38 78 32 M50 48 L50 16" stroke="#B4DA96" strokeOpacity={0.7} strokeWidth={1} fill="none" />
  </C>
);
const Bal = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('n70', [[0, '#F7B92E', 0.92], [1, '#C8780A', 0.96]], '1', '0')}{lg('n70c', [[0, '#FFFFFF', 0.5], [1, '#FFFFFF', 0.05]], '1', '0')}</>}>
    <Golge rx={28} />
    <Path d="M26 34 C26 28 30 26 36 26 L64 26 C70 26 74 28 74 34 L76 80 C76 86 72 90 66 90 L34 90 C28 90 24 86 24 80 Z" fill="url(#n70)" />
    <Path d="M26 34 C26 28 30 26 36 26 L64 26 C70 26 74 28 74 34 L76 80 C76 86 72 90 66 90 L34 90 C28 90 24 86 24 80 Z" fill="url(#n70c)" />
    <Rect x="28" y="16" width="44" height="12" rx="3" fill="#8A5A2A" />
    <Path d="M28 22 L72 22" stroke="#6A4018" strokeWidth={1} />
    <Path d="M40 48 l6 -3.5 l6 3.5 l0 7 l-6 3.5 l-6 -3.5 Z M52 48 l6 -3.5 l6 3.5 l0 7 l-6 3.5 l-6 -3.5 Z M46 58 l6 -3.5 l6 3.5 l0 7 l-6 3.5 l-6 -3.5 Z" fill="none" stroke="#FFF1C2" strokeOpacity={0.75} strokeWidth={1.2} />
    <Path d="M32 36 L32 82" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" />
  </C>
);

// ── 500 tariflik sürümle eklenen malzemeler (M071–M119) ────────────────────────
const KuzuEti = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q71', [[0, '#E0806E'], [0.6, '#B3463A'], [1, '#7A2420']])}>
    <Golge rx={36} />
    <Path d="M60 40 L88 18" stroke="#F4EBDC" strokeWidth={8} strokeLinecap="round" />
    <Path d="M60 40 L88 18" stroke="#D9CBB2" strokeWidth={2} strokeLinecap="round" />
    <Path d="M14 58 C12 40 30 30 48 32 C64 34 72 46 70 60 C68 76 52 86 36 84 C22 82 16 72 14 58 Z" fill="#F3E4CC" />
    <Path d="M20 58 C19 44 32 37 47 39 C60 41 65 50 63 61 C61 73 49 79 37 78 C27 77 21 69 20 58 Z" fill="url(#q71)" />
    <Path d="M28 52 C36 48 46 48 54 54 M30 64 C38 62 48 64 54 68" stroke="#F3E4CC" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
    <Parlak cx={32} cy={46} rx={8} ry={3} a={-20} o={0.3} />
  </C>
);
const DanaKusbasi = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q72', [[0, '#C9584A'], [0.7, '#8E2A22'], [1, '#5E1612']])}>
    <Golge rx={38} />
    {[[14, 52, -8], [44, 56, 6], [30, 30, -4], [60, 30, 10]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x + 14} ${y + 13})`}>
        <Rect x={x} y={y} width={28} height={26} rx={6} fill="url(#q72)" />
        <Path d={`M${x + 4} ${y + 9} C${x + 12} ${y + 5} ${x + 18} ${y + 13} ${x + 25} ${y + 9} M${x + 6} ${y + 18} C${x + 12} ${y + 15} ${x + 18} ${y + 21} ${x + 23} ${y + 18}`} stroke="#F2D9C8" strokeOpacity={0.55} strokeWidth={1.2} fill="none" />
        <Path d={`M${x + 4} ${y + 4} L${x + 16} ${y + 3}`} stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" />
      </G>
    ))}
  </C>
);
const Somon = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q73', [[0, '#FFA27A'], [1, '#E0603A']], '1', '1')}>
    <Golge rx={38} />
    <Path d="M10 56 C14 40 36 32 60 34 C78 36 90 44 90 54 C90 66 74 74 52 74 C30 74 12 68 10 56 Z" fill="#C9C2BA" />
    <Path d="M10 54 C14 38 36 30 60 32 C78 34 90 42 90 52 C88 62 72 68 52 68 C30 68 12 64 10 54 Z" fill="url(#q73)" />
    {[24, 36, 48, 60, 72].map((x, i) => <Path key={i} d={`M${x} ${36 - i * 0.5} C${x - 6} ${46} ${x - 4} ${58} ${x + 2} ${66}`} stroke="#FFE2D2" strokeOpacity={0.85} strokeWidth={1.8} fill="none" />)}
    <Parlak cx={40} cy={40} rx={12} ry={3} a={-8} o={0.35} />
  </C>
);
const Karides = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q74', [[0, '#FFB08A'], [1, '#E25A36']], '1', '1')}>
    <Golge rx={30} />
    <Path d="M70 30 C86 42 84 70 62 82 C48 90 30 86 24 74 C34 78 46 76 54 68 C64 58 64 42 54 34 C58 28 64 26 70 30 Z" fill="url(#q74)" />
    {[[60, 34, 68, 44], [64, 46, 74, 52], [62, 58, 72, 66], [54, 66, 60, 78], [44, 72, 46, 82]].map(([x1, y1, x2, y2], i) => <Path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 4} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#B8401E" strokeOpacity={0.5} strokeWidth={1.2} fill="none" />)}
    <Path d="M24 74 L12 66 L16 78 L10 86 L24 80 Z" fill="#E86A40" />
    <Path d="M58 30 C46 20 30 18 18 22 M60 30 C52 16 40 10 28 8" stroke="#C8502C" strokeWidth={1} fill="none" />
    <Circle cx="62" cy="32" r="1.8" fill="#2A140C" />
    <Parlak cx={72} cy={46} rx={3} ry={9} a={-10} o={0.35} />
  </C>
);
const Hamsi = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q75', [[0, '#3E5868'], [0.5, '#9FB4BC'], [1, '#EEF3F2']])}>
    <Golge rx={38} />
    {[24, 46, 68].map((y, i) => (
      <G key={i} transform={`rotate(${-8 + i * 6} 50 ${y})`}>
        <Path d={`M10 ${y} C24 ${y - 8} 52 ${y - 9} 76 ${y - 3} L90 ${y - 9} C88 ${y - 2} 88 ${y + 2} 90 ${y + 9} L76 ${y + 3} C52 ${y + 9} 24 ${y + 8} 10 ${y} Z`} fill="url(#q75)" />
        <Path d={`M16 ${y} L74 ${y}`} stroke="#5E8A9A" strokeOpacity={0.5} strokeWidth={0.8} />
        <Circle cx={15} cy={y - 1.5} r={1.4} fill="#1E2A32" />
      </G>
    ))}
  </C>
);
const KuruMaya = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q76', [[0, '#F6E27A'], [1, '#D9A92E']], '1', '1')}>
    <Golge rx={28} />
    <Path d="M24 18 L76 18 L78 86 L22 86 Z" fill="url(#q76)" />
    <Path d="M24 18 L28 12 L32 18 L36 12 L40 18 L44 12 L48 18 L52 12 L56 18 L60 12 L64 18 L68 12 L72 18 L76 12 L76 18 Z" fill="#E8C24A" />
    <Rect x="30" y="34" width="40" height="26" rx="4" fill="#FFFDF4" />
    <Ellipse cx="50" cy="47" rx="12" ry="7" fill="#E6C892" />
    {Array.from({ length: 14 }, (_, i) => <Circle key={i} cx={42 + (i % 7) * 2.6} cy={44 + Math.floor(i / 7) * 4} r={0.9} fill="#A8743A" />)}
    <Path d="M28 22 L28 82" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
  </C>
);
const Yufka = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q77', [[0, '#FBF1D8'], [1, '#E3CC9A']])}>
    <Golge rx={40} />
    <Ellipse cx="50" cy="66" rx="40" ry="18" fill="#D9C08A" />
    <Ellipse cx="50" cy="63" rx="40" ry="18" fill="url(#q77)" />
    <Path d="M10 63 C10 50 40 44 50 46 C62 44 90 52 90 63 C80 54 60 50 50 56 C40 50 20 54 10 63 Z" fill="#F6E7C4" stroke="#E0C893" strokeWidth={0.8} />
    <Path d="M50 56 C56 44 70 38 82 42 C76 48 64 54 50 56 Z" fill="#FBF3DE" stroke="#E0C893" strokeWidth={0.8} />
    {[[30, 66], [62, 70], [72, 60], [40, 74]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.6} fill="#D2A75E" opacity={0.6} />)}
  </C>
);
const GaletaUnu = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q78k" renk="#6E8F4C" koyu="#46602E" ic={<Yigin renk="#D9A45A" golge="#A8702E" nokta="#EEC27A" n={90} tur="pul" />} />
  </C>
);
const Mozzarella = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q79', [[0, '#FFFFFF'], [0.7, '#F4F0E6'], [1, '#D9D2C0']])}>
    <Golge rx={34} />
    <Circle cx="42" cy="58" r="26" fill="url(#q79)" />
    <Circle cx="70" cy="66" r="16" fill="url(#q79)" />
    <Parlak cx={34} cy={46} rx={8} ry={4} a={-30} o={0.7} />
    <Path d="M56 26 C66 16 80 18 82 24 C76 32 64 34 56 26 Z" fill="#4E7A38" />
    <Path d="M56 26 C66 24 74 22 82 24" stroke="#A9C98A" strokeWidth={0.8} fill="none" />
  </C>
);
const Parmesan = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q80', [[0, '#F6E6A8'], [1, '#E2C46A']], '1', '1')}>
    <Golge rx={34} />
    <Path d="M12 70 L80 24 L88 32 L88 58 L20 88 Z" fill="url(#q80)" />
    <Path d="M80 24 L88 32 L88 58 L80 52 Z" fill="#B88A3A" />
    <Path d="M12 70 L20 88 L88 58 L80 52 Z" fill="#E8D08A" />
    {Array.from({ length: 22 }, (_, i) => <Circle key={i} cx={24 + (i * 23) % 52} cy={56 + ((i * 37) % 20) - (i % 9) * 2} r={0.8} fill="#C9A24A" opacity={0.8} />)}
    <Path d="M20 68 L76 30" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={2} strokeLinecap="round" />
  </C>
);
const Susam = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q81k" renk="#1E3E58" koyu="#122A3E" ic={<Yigin renk="#EAD9AE" golge="#C9B07A" nokta="#FFF6DC" n={70} tur="tane" />} />
  </C>
);
const Zencefil = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q82', [[0, '#F0D59E'], [0.7, '#C9A061'], [1, '#8E6A34']])}>
    <Golge rx={38} />
    <Path d="M12 62 C10 50 22 46 30 50 C32 40 44 36 50 44 C56 34 70 34 72 44 C82 42 92 50 88 60 C86 70 74 72 66 68 C60 76 46 78 40 70 C30 76 14 74 12 62 Z" fill="url(#q82)" />
    <Path d="M20 58 C26 56 30 58 34 60 M46 52 C50 54 52 58 52 62 M64 50 C68 54 70 58 70 62 M78 56 C80 60 80 62 78 64" stroke="#8E6A34" strokeOpacity={0.5} strokeWidth={1} fill="none" />
    <Ellipse cx="88" cy="58" rx="3" ry="5" fill="#F6E7B4" />
    <Parlak cx={30} cy={54} rx={6} ry={2.4} a={-20} o={0.35} />
  </C>
);
const HindistanCeviziSutu = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q83', [[0, '#9A6A44'], [1, '#5A3A20']])}>
    <Golge rx={38} />
    <Path d="M10 56 C10 76 26 88 46 88 C66 88 82 76 82 56 Z" fill="url(#q83)" />
    {Array.from({ length: 12 }, (_, i) => <Path key={i} d={`M${16 + i * 5.5} ${60 + (i % 3) * 6} l3 4`} stroke="#3E2814" strokeOpacity={0.6} strokeWidth={0.8} />)}
    <Ellipse cx="46" cy="56" rx="36" ry="12" fill="#F7F4EC" />
    <Ellipse cx="46" cy="56" rx="28" ry="8" fill="#FFFFFF" />
    <Path d="M70 40 C78 30 90 32 90 40 C90 50 80 52 74 48" fill="#FFFDF8" stroke="#E6DED0" strokeWidth={0.8} />
    <Parlak cx={34} cy={54} rx={10} ry={2.4} a={-4} o={0.6} />
  </C>
);
const Tofu = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q84', [[0, '#FFFDF4'], [1, '#EDE6D2']], '1', '1')}>
    <Golge rx={36} />
    <Path d="M16 44 L52 30 L86 42 L86 72 L50 88 L16 74 Z" fill="#E1D8BE" />
    <Path d="M16 44 L52 30 L86 42 L50 56 Z" fill="url(#q84)" />
    <Path d="M50 56 L50 88 L16 74 L16 44 Z" fill="#F4EEDC" />
    {[[30, 62], [40, 70], [28, 72], [62, 66], [72, 58]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#CFC4A6" />)}
    <Path d="M24 44 L50 34" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={2} strokeLinecap="round" />
  </C>
);
const Avokado = ({ b }: { b: number }) => (
  <C b={b} defs={<>{rg('q85', [[0, '#E6EBA0'], [0.6, '#BCCB62'], [1, '#7A9A30']])}{rg('q85c', [[0, '#B07A4A'], [1, '#6A4024']])}</>}>
    <Golge rx={30} />
    <Path d="M50 10 C64 10 70 28 76 44 C84 64 78 90 50 90 C22 90 16 64 24 44 C30 28 36 10 50 10 Z" fill="#3E5A22" />
    <Path d="M50 15 C61 15 66 30 71 45 C78 63 73 85 50 85 C27 85 22 63 29 45 C34 30 39 15 50 15 Z" fill="url(#q85)" />
    <Circle cx="50" cy="60" r="14" fill="url(#q85c)" />
    <Parlak cx={45} cy={55} rx={4} ry={3} a={-30} o={0.4} />
  </C>
);
const Elma = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q86', [[0, '#F46A5A'], [0.6, '#C8261E'], [1, '#7E140E']])}>
    <Golge rx={30} />
    <Path d="M50 30 C40 22 18 24 16 48 C14 72 32 90 44 88 C48 87 52 87 56 88 C68 90 86 72 84 48 C82 24 60 22 50 30 Z" fill="url(#q86)" />
    <Path d="M50 30 C50 22 52 16 56 12" stroke="#5A3A1A" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    <Path d="M54 18 C62 8 76 10 78 16 C72 24 60 24 54 18 Z" fill="#5E8A3E" />
    <Parlak cx={30} cy={46} rx={6} ry={10} a={-20} o={0.35} />
  </C>
);
const Muz = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q87', [[0, '#FBE37A'], [1, '#E0B02A']], '1', '1')}>
    <Golge rx={38} />
    <Path d="M14 40 C18 70 46 86 80 78 C88 76 90 70 84 68 C56 72 32 60 24 36 C22 30 14 30 14 40 Z" fill="url(#q87)" />
    <Path d="M20 42 C28 62 50 74 80 72" stroke="#C99A1E" strokeOpacity={0.6} strokeWidth={1.2} fill="none" />
    <Path d="M14 40 L12 30 L18 32 Z" fill="#5A4A1A" />
    <Path d="M84 68 L90 72 L86 76 Z" fill="#3E2E10" />
    <Path d="M22 46 C30 60 44 68 60 70" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2.4} strokeLinecap="round" fill="none" />
  </C>
);
const Portakal = ({ b }: { b: number }) => (
  <C b={b} defs={<>{rg('q88', [[0, '#FFC062'], [0.6, '#F08A1E'], [1, '#B4560A']])}{rg('q88i', [[0, '#FFD58A'], [1, '#F59A2E']], '50%', '50%', '50%')}</>}>
    <Golge rx={36} />
    <Circle cx="40" cy="54" r="30" fill="url(#q88)" />
    {Array.from({ length: 26 }, (_, i) => { const r = 24 * Math.sqrt((i + 0.5) / 26); const a = i * 2.39996; return <Circle key={i} cx={40 + r * Math.cos(a)} cy={54 + r * Math.sin(a)} r={0.7} fill="#C8640E" opacity={0.5} />; })}
    <Parlak cx={28} cy={42} rx={8} ry={4} a={-30} o={0.35} />
    <Circle cx="72" cy="72" r="17" fill="#FFF2D6" />
    <Circle cx="72" cy="72" r="14" fill="url(#q88i)" />
    {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <Path key={i} d={`M72 72 L${72 + 13 * Math.cos(a)} ${72 + 13 * Math.sin(a)}`} stroke="#FFF2D6" strokeWidth={1.2} />; })}
  </C>
);
const NarEksisi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('q89', [[0, '#7A1A2A', 0.95], [1, '#3A0A14', 0.98]], '1', '0')}{lg('q89c', [[0, '#FFFFFF', 0.4], [1, '#FFFFFF', 0.03]], '1', '0')}</>}>
    <Golge rx={24} />
    <Path d="M43 10 L57 10 L57 30 C66 34 70 42 70 52 L70 84 C70 89 66 92 61 92 L39 92 C34 92 30 89 30 84 L30 52 C30 42 34 34 43 30 Z" fill="url(#q89)" />
    <Path d="M43 10 L57 10 L57 30 C66 34 70 42 70 52 L70 84 C70 89 66 92 61 92 L39 92 C34 92 30 89 30 84 L30 52 C30 42 34 34 43 30 Z" fill="url(#q89c)" />
    <Rect x="41" y="4" width="18" height="8" rx="2" fill="#C9A23A" />
    <Rect x="34" y="56" width="32" height="22" rx="3" fill="#F7F1E4" />
    <Circle cx="50" cy="67" r="7" fill="#C2283A" />
    <Path d="M47 60 L50 57 L53 60" stroke="#C2283A" strokeWidth={1.6} fill="none" />
    <Path d="M35 44 L35 84" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const Sumak = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q90k" renk="#E9DFCF" koyu="#C8B9A1" ic={<Yigin renk="#7A1E2E" golge="#4E0E1A" nokta="#A8344A" n={80} tur="pul" />} />
  </C>
);
const Zerdecal = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q91', [[0, '#F2B04A'], [1, '#B4641A']])}>
    <Kase id="q91k" renk="#2F5E80" koyu="#1E3E58" ic={<Yigin renk="#F2A81E" golge="#C8780A" nokta="#FFC844" n={60} />} />
    <Path d="M66 24 C72 18 84 18 90 24 C92 28 88 32 84 30 C78 28 72 30 68 30 C64 30 62 26 66 24 Z" fill="url(#q91)" />
  </C>
);
const MisirUnu = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q92', [[0, '#FBE07A'], [1, '#E0AE2E']], '1', '0')}>
    <Kase id="q92k" renk="#B4562E" koyu="#7E3A1A" ic={<Yigin renk="#F6D66E" golge="#E0B444" nokta="#FFF0A8" n={50} />} />
    <G transform="rotate(35 80 24)">
      <Ellipse cx="80" cy="24" rx="7" ry="16" fill="url(#q92)" />
      {Array.from({ length: 12 }, (_, i) => <Circle key={i} cx={77 + (i % 2) * 6} cy={12 + Math.floor(i / 2) * 4.4} r={1.6} fill="#F6C848" stroke="#C99A1E" strokeWidth={0.4} />)}
    </G>
  </C>
);
const Pirasa = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q93', [[0, '#F6F4E4'], [0.55, '#DDE8B0'], [1, '#4E8A3A']], '1', '0')}>
    <Golge rx={42} />
    <G transform="rotate(-24 50 54)">
      <Rect x="8" y="46" width="62" height="16" rx="8" fill="url(#q93)" />
      <Path d="M64 46 L92 32 L94 40 L70 52 Z M64 62 L94 70 L90 76 L66 60 Z M66 50 L96 52 L94 58 L66 56 Z" fill="#3E7A30" />
      <Path d="M10 50 L4 46 M10 54 L2 54 M10 58 L4 62" stroke="#D9CFB4" strokeWidth={1} strokeLinecap="round" />
      <Path d="M14 50 L60 50" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} strokeLinecap="round" />
    </G>
  </C>
);
const Karnabahar = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q94', [[0, '#FFFDF2'], [1, '#E6DCB8']], '45%', '40%', '60%')}>
    <Golge rx={36} />
    <Path d="M10 66 C14 44 30 50 30 70 Z M90 66 C86 44 70 50 70 70 Z M30 80 C26 62 40 60 50 76 C60 60 74 62 70 80 Z" fill="#5E8A3E" />
    {[[50, 46, 14], [34, 54, 12], [66, 54, 12], [42, 66, 11], [58, 66, 11], [50, 34, 10], [30, 42, 9], [70, 42, 9]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="url(#q94)" stroke="#E0D5AE" strokeWidth={0.6} />)}
    {Array.from({ length: 30 }, (_, i) => { const r = 26 * Math.sqrt((i + 0.5) / 30); const a = i * 2.39996; return <Circle key={i} cx={50 + r * Math.cos(a)} cy={52 + r * 0.8 * Math.sin(a)} r={0.9} fill="#D9CDA0" />; })}
  </C>
);
const Brokoli = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q95', [[0, '#7AB05A'], [1, '#2E5E22']])}>
    <Golge rx={30} />
    <Path d="M44 90 L46 58 L38 50 M56 90 L54 58 L62 50 M50 90 L50 54" stroke="#9AC07A" strokeWidth={6} strokeLinecap="round" fill="none" />
    {[[50, 34, 15], [32, 42, 13], [68, 42, 13], [40, 52, 11], [60, 52, 11], [50, 22, 10]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="url(#q95)" />)}
    {Array.from({ length: 36 }, (_, i) => { const r = 28 * Math.sqrt((i + 0.5) / 36); const a = i * 2.39996; return <Circle key={i} cx={50 + r * Math.cos(a)} cy={38 + r * 0.6 * Math.sin(a)} r={1.3} fill="#2A5220" opacity={0.6} />; })}
    <Parlak cx={40} cy={30} rx={6} ry={3} a={-20} o={0.25} />
  </C>
);
const BeyazLahana = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q96', [[0, '#F2F6D8'], [0.6, '#C8DC94'], [1, '#86A85A']])}>
    <Golge rx={36} />
    <Circle cx="50" cy="54" r="34" fill="url(#q96)" />
    <Path d="M50 20 C40 34 38 60 46 88 M50 20 C62 36 64 62 56 88 M18 44 C32 46 44 54 50 70 M82 44 C68 46 56 54 50 70" stroke="#F8FBEA" strokeWidth={1.6} fill="none" />
    <Path d="M16 56 C18 34 36 20 54 22 C38 30 26 42 16 56 Z" fill="#A9C478" opacity={0.8} />
    <Parlak cx={62} cy={36} rx={8} ry={4} a={30} o={0.3} />
  </C>
);
const TazeFasulye = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q97', [[0, '#8EC060'], [1, '#4E8A30']], '1', '1')}>
    <Golge rx={38} />
    {[[-30, 0], [-22, 8], [-14, 16], [-36, 18], [-18, -6]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 50) translate(0 ${d})`}>
        <Path d="M10 50 C30 44 70 44 90 50 C70 54 30 54 10 50 Z" fill="url(#q97)" />
        {[26, 40, 54, 68].map((x) => <Ellipse key={x} cx={x} cy={49.5} rx={3.2} ry={1.4} fill="#A6D07A" opacity={0.7} />)}
        <Path d="M90 50 L95 49" stroke="#3E6A26" strokeWidth={1.2} strokeLinecap="round" />
      </G>
    ))}
  </C>
);
const Kereviz = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q98', [[0, '#EFE6C8'], [0.7, '#C9B88A'], [1, '#8E7A4E']])}>
    <Golge rx={34} />
    <Path d="M42 32 L34 8 M50 32 L50 6 M58 32 L68 10" stroke="#5E8A3E" strokeWidth={4} strokeLinecap="round" />
    <Path d="M30 8 C26 2 38 0 36 8 Z M46 6 C44 0 56 0 54 6 Z M64 10 C64 2 76 4 72 12 Z" fill="#4E7A30" />
    <Path d="M20 58 C18 38 34 30 50 30 C68 30 84 40 80 60 C78 80 64 90 50 90 C34 90 22 78 20 58 Z" fill="url(#q98)" />
    {[[34, 50], [60, 46], [44, 70], [66, 70], [30, 66], [54, 58]].map(([x, y], i) => <Path key={i} d={`M${x} ${y} c2 -2 4 -1 5 1`} stroke="#7A6A3E" strokeOpacity={0.6} strokeWidth={1} fill="none" />)}
    <Path d="M36 84 L32 92 M50 90 L50 96 M62 86 L66 94" stroke="#8E7A4E" strokeWidth={1} strokeLinecap="round" />
  </C>
);
const Findik = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q99', [[0, '#D4925A'], [0.7, '#9A5A2A'], [1, '#5E3414']])}>
    <Golge rx={36} />
    {[[30, 60], [58, 66], [46, 42], [72, 44]].map(([x, y], i) => (
      <G key={i}>
        <Path d={`M${x} ${y - 16} C${x + 12} ${y - 14} ${x + 14} ${y + 6} ${x} ${y + 12} C${x - 14} ${y + 6} ${x - 12} ${y - 14} ${x} ${y - 16} Z`} fill="url(#q99)" />
        <Path d={`M${x - 10} ${y + 2} C${x - 4} ${y + 12} ${x + 4} ${y + 12} ${x + 10} ${y + 2} C${x + 6} ${y + 14} ${x - 6} ${y + 14} ${x - 10} ${y + 2} Z`} fill="#E6C894" />
        <Parlak cx={x - 4} cy={y - 6} rx={2.4} ry={4.4} a={-10} o={0.35} />
      </G>
    ))}
  </C>
);
const Badem = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q100', [[0, '#D9A06A'], [1, '#9A5E30']], '1', '1')}>
    <Golge rx={36} />
    {[[30, 50, -30], [52, 62, 20], [64, 40, -10], [40, 72, 60], [74, 66, 40]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Path d={`M${x} ${y - 16} C${x + 10} ${y - 8} ${x + 10} ${y + 8} ${x} ${y + 12} C${x - 10} ${y + 8} ${x - 10} ${y - 8} ${x} ${y - 16} Z`} fill="url(#q100)" />
        <Path d={`M${x - 3} ${y - 8} C${x - 1} ${y - 2} ${x - 1} ${y + 4} ${x - 3} ${y + 8} M${x + 3} ${y - 6} C${x + 4} ${y} ${x + 4} ${y + 4} ${x + 2} ${y + 8}`} stroke="#7A4420" strokeOpacity={0.5} strokeWidth={0.8} fill="none" />
      </G>
    ))}
  </C>
);
const KuruUzum = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q101k" renk="#E9DFCF" koyu="#C8B9A1" ic={<Yigin renk="#5A2E3A" golge="#2E1420" nokta="#7A4250" n={40} tur="tane" />} />
  </C>
);
const YulafEzmesi = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q102k" renk="#5E8A3E" koyu="#3A5E24" ic={<Yigin renk="#E2CC98" golge="#B49A62" nokta="#F2E2B8" n={60} tur="tane" />} />
  </C>
);
const Cilek = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q103', [[0, '#FF6A5A'], [0.6, '#D8222E'], [1, '#8A0E1A']])}>
    <Golge rx={28} />
    <Path d="M50 90 C30 80 16 56 20 40 C24 28 38 26 50 30 C62 26 76 28 80 40 C84 56 70 80 50 90 Z" fill="url(#q103)" />
    {Array.from({ length: 22 }, (_, i) => { const r = 24 * Math.sqrt((i + 0.5) / 22); const a = i * 2.39996; return <Ellipse key={i} cx={50 + r * Math.cos(a)} cy={56 + r * 1.1 * Math.sin(a)} rx={0.9} ry={1.4} fill="#F6D86A" />; })}
    <Path d="M50 32 L36 22 L44 30 L32 32 L46 34 L50 26 L54 34 L68 32 L56 30 L64 22 Z" fill="#3E7A30" />
    <Path d="M50 30 L50 18" stroke="#3E7A30" strokeWidth={2.2} strokeLinecap="round" />
    <Parlak cx={34} cy={46} rx={4} ry={8} a={-20} o={0.3} />
  </C>
);
const KremPeynir = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q104', [[0, '#FFFFFF'], [1, '#E4EAF0']], '1', '0')}>
    <Golge rx={34} />
    <Path d="M18 46 L82 46 L78 84 C78 88 74 90 70 90 L30 90 C26 90 22 88 22 84 Z" fill="url(#q104)" stroke="#CAD4DE" strokeWidth={1} />
    <Ellipse cx="50" cy="46" rx="32" ry="10" fill="#FFFDF6" stroke="#E6DED0" strokeWidth={0.8} />
    <Path d="M30 44 C38 38 46 46 52 40 C58 36 66 42 70 44" stroke="#EDE4D0" strokeWidth={2} fill="none" />
    <Rect x="28" y="60" width="44" height="14" rx="3" fill="#4E86B4" />
    <Path d="M66 30 L88 20" stroke="#C9D3DA" strokeWidth={4} strokeLinecap="round" />
    <Path d="M24 50 L26 84" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={2} />
  </C>
);
const BitterCikolata = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q105', [[0, '#6A3A22'], [1, '#3A1A0E']], '1', '1')}>
    <Golge rx={38} />
    <G transform="rotate(-14 50 54)">
      <Rect x="14" y="26" width="72" height="56" rx="4" fill="#2E5E8A" />
      <Rect x="14" y="26" width="72" height="30" rx="4" fill="url(#q105)" />
      {[0, 1, 2, 3].map((c) => <Rect key={c} x={17 + c * 17} y={29} width={14} height={11} rx={1.5} fill="#5A2E18" stroke="#2A1208" strokeWidth={0.6} />)}
      {[0, 1, 2, 3].map((c) => <Rect key={`b${c}`} x={17 + c * 17} y={42} width={14} height={11} rx={1.5} fill="#5A2E18" stroke="#2A1208" strokeWidth={0.6} />)}
      <Path d="M14 56 L86 56" stroke="#E6D5B0" strokeWidth={2} />
      <Rect x="30" y="64" width="40" height="10" rx="2" fill="#F2E6CC" />
      <Path d="M18 31 L80 31" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={1.4} />
    </G>
  </C>
);
const SiyahZeytin = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q106', [[0, '#5A4A5A'], [0.6, '#241A24'], [1, '#0E080E']])}>
    <Golge rx={34} />
    <Path d="M62 22 C74 12 88 16 90 22 C82 30 70 30 62 22 Z" fill="#6E8A4A" />
    <Path d="M62 22 C72 20 80 20 90 22" stroke="#A9C08A" strokeWidth={0.8} fill="none" />
    {[[32, 54, -20], [54, 62, 15], [42, 76, 0], [68, 78, 30], [60, 40, -10]].map(([x, y, a], i) => (
      <G key={i} transform={`rotate(${a} ${x} ${y})`}>
        <Ellipse cx={x} cy={y} rx={11} ry={14} fill="url(#q106)" />
        <Ellipse cx={x - 3} cy={y - 5} rx={2.4} ry={4} fill="#FFFFFF" opacity={0.3} />
      </G>
    ))}
  </C>
);
const AycicekYagi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('q107', [[0, '#FBE66A', 0.9], [1, '#E8B81E', 0.92]], '1', '0')}{lg('q107c', [[0, '#FFFFFF', 0.55], [1, '#FFFFFF', 0.04]], '1', '0')}</>}>
    <Golge rx={24} />
    <Path d="M42 10 L58 10 L58 22 C66 26 70 34 70 42 L70 86 C70 90 67 92 63 92 L37 92 C33 92 30 90 30 86 L30 42 C30 34 34 26 42 22 Z" fill="url(#q107)" />
    <Path d="M42 10 L58 10 L58 22 C66 26 70 34 70 42 L70 86 C70 90 67 92 63 92 L37 92 C33 92 30 90 30 86 L30 42 C30 34 34 26 42 22 Z" fill="url(#q107c)" />
    <Rect x="40" y="3" width="20" height="9" rx="2" fill="#D9A21E" />
    <Rect x="33" y="50" width="34" height="28" rx="4" fill="#FFFDF2" />
    {Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return <Ellipse key={i} cx={50 + 6.5 * Math.cos(a)} cy={64 + 6.5 * Math.sin(a)} rx={3.4} ry={1.6} fill="#F6C21E" transform={`rotate(${(a * 180) / Math.PI} ${50 + 6.5 * Math.cos(a)} ${64 + 6.5 * Math.sin(a)})`} />; })}
    <Circle cx="50" cy="64" r="4" fill="#6A4214" />
    <Path d="M35 30 L35 84" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const Pastirma = ({ b }: { b: number }) => (
  <C b={b} defs={lg('q108', [[0, '#A8403A'], [1, '#6E1E1A']], '1', '1')}>
    <Golge rx={40} />
    {[[-14, 0], [-4, 10], [6, 20]].map(([a, d], i) => (
      <G key={i} transform={`rotate(${a} 50 50) translate(${d - 10} ${d - 8})`}>
        <Path d="M16 40 C30 30 64 28 84 36 C86 46 84 54 82 60 C62 54 32 56 14 62 C12 54 12 46 16 40 Z" fill="url(#q108)" />
        <Path d="M16 40 C30 30 64 28 84 36 L84 40 C64 33 32 35 16 44 Z" fill="#C2502A" />
        <Path d="M14 62 C32 56 62 54 82 60 L82 64 C62 58 32 60 14 66 Z" fill="#C2502A" />
        <Path d="M24 48 C40 44 58 44 74 46" stroke="#F2D2C2" strokeOpacity={0.45} strokeWidth={1.2} fill="none" />
      </G>
    ))}
  </C>
);
const Kinoa = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q109k" renk="#8A5A7A" koyu="#5E3A52" ic={<Yigin renk="#E8D6B0" golge="#B8925E" nokta="#F6EAD0" n={110} />} />
  </C>
);
const Ekmek = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q110', [[0, '#E8B062'], [0.6, '#C07A30'], [1, '#7E4614']], '45%', '30%')}>
    <Golge rx={40} />
    <Path d="M10 62 C8 40 28 28 50 28 C72 28 92 40 90 62 C90 76 80 82 50 82 C20 82 10 76 10 62 Z" fill="url(#q110)" />
    {[30, 46, 62].map((x, i) => <Path key={i} d={`M${x - 6} ${44 + i * 2} C${x} ${38 + i * 2} ${x + 6} ${40 + i * 2} ${x + 10} ${46 + i * 2}`} stroke="#F6DCA4" strokeWidth={3} strokeLinecap="round" fill="none" />)}
    <Path d="M16 64 C30 74 70 74 84 64" stroke="#7E4614" strokeOpacity={0.35} strokeWidth={1.4} fill="none" />
    <Parlak cx={34} cy={36} rx={12} ry={3} a={-12} o={0.3} />
  </C>
);
const LorPeyniri = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q111', [[0, '#FFFFFF'], [1, '#EDE6D2']])}>
    <Golge rx={38} />
    <Ellipse cx="50" cy="72" rx="40" ry="14" fill="#7AA8C8" />
    <Ellipse cx="50" cy="70" rx="36" ry="11" fill="#E6EEF4" />
    {Array.from({ length: 34 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 34); const a = i * 2.39996; return <Circle key={i} cx={50 + r * 26 * Math.cos(a)} cy={60 + r * 9 * Math.sin(a) - (1 - r) * 18} r={4.2 - r * 1.6} fill="url(#q111)" stroke="#E0D8C2" strokeWidth={0.4} />; })}
  </C>
);
const UzumPekmezi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('q112', [[0, '#4A1E14', 0.95], [1, '#1E0A06', 0.98]], '1', '0')}{lg('q112c', [[0, '#FFFFFF', 0.35], [1, '#FFFFFF', 0.03]], '1', '0')}</>}>
    <Golge rx={28} />
    <Path d="M26 34 C26 28 30 26 36 26 L64 26 C70 26 74 28 74 34 L76 80 C76 86 72 90 66 90 L34 90 C28 90 24 86 24 80 Z" fill="url(#q112)" />
    <Path d="M26 34 C26 28 30 26 36 26 L64 26 C70 26 74 28 74 34 L76 80 C76 86 72 90 66 90 L34 90 C28 90 24 86 24 80 Z" fill="url(#q112c)" />
    <Rect x="28" y="16" width="44" height="12" rx="3" fill="#6E8A3A" />
    <Rect x="32" y="46" width="36" height="28" rx="4" fill="#F7F1E4" />
    {[[46, 54], [54, 54], [42, 61], [50, 61], [58, 61], [46, 68], [54, 68]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3.6} fill="#6A2A5A" />)}
    <Path d="M50 50 C52 46 56 46 58 48" stroke="#5E8A3E" strokeWidth={1.4} fill="none" />
    <Path d="M32 36 L32 82" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" />
  </C>
);
const FistikEzmesi = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('q113', [[0, '#D9944A'], [1, '#9A5A1E']], '1', '0')}{lg('q113c', [[0, '#FFFFFF', 0.45], [1, '#FFFFFF', 0.03]], '1', '0')}</>}>
    <Golge rx={30} />
    <Rect x="22" y="30" width="56" height="60" rx="10" fill="url(#q113)" />
    <Rect x="22" y="30" width="56" height="60" rx="10" fill="url(#q113c)" />
    <Rect x="20" y="18" width="60" height="14" rx="4" fill="#C8322A" />
    <Path d="M20 24 L80 24" stroke="#8E1E18" strokeWidth={1} />
    <Rect x="30" y="48" width="40" height="26" rx="4" fill="#FFF6E2" />
    <Path d="M42 54 C36 56 36 64 42 66 C44 66 46 64 50 64 C54 64 56 66 58 66 C64 64 64 56 58 54 C56 54 54 56 50 56 C46 56 44 54 42 54 Z" fill="#D9A462" stroke="#9A6A2E" strokeWidth={0.6} />
    <Path d="M28 38 L28 84" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
  </C>
);
const Roka = ({ b }: { b: number }) => {
  const yaprak = (x: number, y: number, a: number, s: number, renk: string, k: number) => (
    <G key={k} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <Path d="M0 0 L0 -40 M0 -36 C-6 -38 -10 -34 -8 -30 C-4 -30 -2 -32 0 -32 C2 -32 4 -30 8 -30 C10 -34 6 -38 0 -36 M0 -24 C-10 -26 -14 -20 -12 -16 C-6 -16 -2 -20 0 -20 C2 -20 6 -16 12 -16 C14 -20 10 -26 0 -24 M0 -12 C-8 -12 -12 -6 -10 -4 C-4 -4 -2 -8 0 -8 C2 -8 4 -4 10 -4 C12 -6 8 -12 0 -12" fill={renk} stroke={renk} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d="M0 0 L0 -40" stroke="#A9C98A" strokeWidth={0.8} />
    </G>
  );
  return (
    <C b={b}>
      <Golge rx={34} />
      {yaprak(40, 88, -24, 1.4, '#3E6A2A', 0)}
      {yaprak(56, 88, 18, 1.5, '#4E7E34', 1)}
      {yaprak(48, 90, -2, 1.6, '#5E8E3E', 2)}
    </C>
  );
};
const Biberiye = ({ b }: { b: number }) => (
  <C b={b}>
    <Golge rx={34} />
    <G transform="rotate(-30 50 50)">
      <Path d="M50 92 L50 10" stroke="#6E5A3A" strokeWidth={2.2} strokeLinecap="round" />
      {Array.from({ length: 18 }, (_, i) => {
        const y = 16 + i * 4.2;
        const s = i % 2 ? 1 : -1;
        return <Path key={i} d={`M50 ${y} C${50 + s * 6} ${y - 1} ${50 + s * 12} ${y - 4} ${50 + s * 15} ${y - 8}`} stroke={i % 3 ? '#4E6E44' : '#6E8E62'} strokeWidth={2.6} strokeLinecap="round" fill="none" />;
      })}
    </G>
  </C>
);
const CorekOtu = ({ b }: { b: number }) => (
  <C b={b}>
    <Kase id="q116k" renk="#C98A4A" koyu="#8E5A26" ic={<Yigin renk="#2A2422" golge="#0E0A08" nokta="#4A4240" n={80} tur="tane" />} />
  </C>
);
const PirincEristesi = ({ b }: { b: number }) => (
  <C b={b} defs={rg('q117', [[0, '#FFFFFF'], [1, '#E8E2D4']])}>
    <Golge rx={36} />
    <Ellipse cx="50" cy="60" rx="36" ry="24" fill="url(#q117)" />
    {Array.from({ length: 14 }, (_, i) => <Path key={i} d={`M${16 + i * 2} ${58 + (i % 3)} C${30 + i} ${36 + i * 2} ${70 - i} ${36 + i * 2} ${84 - i * 2} ${58 - (i % 3)}`} stroke="#E0D8C4" strokeWidth={1} fill="none" />)}
    {Array.from({ length: 12 }, (_, i) => <Path key={`a${i}`} d={`M${18 + i * 2} ${62} C${32 + i} ${82 - i} ${68 - i} ${82 - i} ${82 - i * 2} ${62}`} stroke="#D9D0BA" strokeWidth={1} fill="none" />)}
    <Rect x="44" y="34" width="12" height="52" rx="2" fill="#C2402A" opacity={0.85} />
    <Parlak cx={32} cy={50} rx={8} ry={3} a={-20} o={0.6} />
  </C>
);
const Hardal = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('q118', [[0, '#FFE24A'], [1, '#E0A80E']], '1', '0')}</>}>
    <Golge rx={22} />
    <Path d="M46 4 L54 4 L56 14 L44 14 Z" fill="#C8322A" />
    <Path d="M40 14 L60 14 L62 22 L38 22 Z" fill="#E04A2E" />
    <Path d="M34 24 C34 22 36 22 38 22 L62 22 C64 22 66 22 66 24 L70 84 C70 89 66 92 61 92 L39 92 C34 92 30 89 30 84 Z" fill="url(#q118)" />
    <Rect x="36" y="48" width="28" height="22" rx="3" fill="#FFFFFF" opacity={0.9} />
    <Path d="M42 60 C46 54 54 54 58 60" stroke="#C8322A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <Path d="M36 28 L35 84" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2.4} strokeLinecap="round" />
  </C>
);
const Mayonez = ({ b }: { b: number }) => (
  <C b={b} defs={<>{lg('q119', [[0, '#FFFCEE'], [1, '#F1E8C8']], '1', '0')}{lg('q119c', [[0, '#FFFFFF', 0.6], [1, '#FFFFFF', 0.05]], '1', '0')}</>}>
    <Golge rx={30} />
    <Rect x="22" y="30" width="56" height="60" rx="10" fill="url(#q119)" stroke="#E2D6B0" strokeWidth={0.8} />
    <Rect x="22" y="30" width="56" height="60" rx="10" fill="url(#q119c)" />
    <Rect x="20" y="18" width="60" height="14" rx="4" fill="#2E6A9A" />
    <Path d="M20 24 L80 24" stroke="#1E4A6E" strokeWidth={1} />
    <Rect x="28" y="50" width="44" height="22" rx="4" fill="#2E6A9A" />
    <Ellipse cx="50" cy="61" rx="9" ry="6" fill="#FFF6D2" />
    <Ellipse cx="50" cy="62" rx="4" ry="3" fill="#F6C83A" />
    <Path d="M28 38 L28 84" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" />
  </C>
);

/** Kimlik → çizim. Katalogdaki 310 malzemenin tamamı (src/data/malzemeler.json); M120 sonrası malzemeler2.tsx'ten gelir. */
export const MALZEME_CIZIMLERI: Record<string, (p: { b: number }) => ReactElement> = {
  M001: Domates, M002: Sogan, M003: Tereyagi, M004: Un, M005: Tuz, M006: Karabiber, M007: KirmiziMercimek, M008: Havuc,
  M009: Zeytinyagi, M010: Kimyon, M011: Yumurta, M012: BeyazPeynir, M013: Makarna, M014: Sarimsak, M015: Ispanak, M016: Kiyma,
  M017: Pirinc, M018: TavukGogsu, M019: Biber, M020: Bulgur, M021: Salca, M023: Patlican, M024: Limon, M025: Yogurt,
  M026: PulBiber, M027: Salatalik, M028: Maydanoz, M029: Semizotu, M030: Barbunya, M031: Kabak, M032: TavukBut, M033: Kuskus,
  M034: Levrek, M035: Nohut, M036: Mantar, M037: BalKabagi, M038: YesilMercimek, M039: Tahin, M040: KirmiziLahana, M042: Enginar,
  M043: Patates, M044: Sut, M045: Seker, M046: Kasar, M047: Nane, M048: Kekik, M049: Tarcin, M050: Ceviz,
  M051: Irmik, M052: Nisasta, M053: Kakao, M054: Kabartma, M055: Sirke, M056: SoyaSosu, M057: Krema, M058: YesilSogan,
  M059: Dereotu, M060: Marul, M061: Sucuk, M062: TonBaligi, M063: Misir, M064: KuruFasulye, M065: Lavas, M066: Bezelye,
  M067: Sehriye, M068: Kori, M069: Feslegen, M070: Bal,
  M071: KuzuEti, M072: DanaKusbasi, M073: Somon, M074: Karides, M075: Hamsi, M076: KuruMaya, M077: Yufka, M078: GaletaUnu,
  M079: Mozzarella, M080: Parmesan, M081: Susam, M082: Zencefil, M083: HindistanCeviziSutu, M084: Tofu, M085: Avokado, M086: Elma,
  M087: Muz, M088: Portakal, M089: NarEksisi, M090: Sumak, M091: Zerdecal, M092: MisirUnu, M093: Pirasa, M094: Karnabahar,
  M095: Brokoli, M096: BeyazLahana, M097: TazeFasulye, M098: Kereviz, M099: Findik, M100: Badem, M101: KuruUzum, M102: YulafEzmesi,
  M103: Cilek, M104: KremPeynir, M105: BitterCikolata, M106: SiyahZeytin, M107: AycicekYagi, M108: Pastirma, M109: Kinoa, M110: Ekmek,
  M111: LorPeyniri, M112: UzumPekmezi, M113: FistikEzmesi, M114: Roka, M115: Biberiye, M116: CorekOtu, M117: PirincEristesi, M118: Hardal,
  M119: Mayonez,
  ...MALZEME_CIZIMLERI2,
};
