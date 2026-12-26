// V2 vitrin tabakları: vitrindeki tariflerin kuşbakışı, özgün vektör çizimleri.
// Her çizimde YALNIZCA ilgili tarifin malzemeleri görünür (ör. Mantı: hamur, kıyma, yoğurt, tereyağlı kırmızı biber);
// tabak, tepsi, tahta ve çubuk gibi servis gereçleri dekoratiftir. Fotoğraf eklenirse (gorsel/kayit.ts) çizimin yerine geçer.
import { memo, type ReactElement } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/** Kararlı sözde rastgele sayı (her çizimde aynı yerleşim). */
function rastgele(tohum: number) {
  let s = tohum >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Disk içinde düzgün dağılmış noktalar (altın açı spirali + küçük sapma). */
function diskNoktalari(n: number, r: number, cx = 100, cy = 100, tohum = 1, sapma = 0.35) {
  const rnd = rastgele(tohum);
  return Array.from({ length: n }, (_, i) => {
    const rr = r * Math.sqrt((i + 0.5) / n);
    const a = i * 2.39996 + (rnd() - 0.5) * sapma;
    return { x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a), d: rnd() * 360, s: 0.85 + rnd() * 0.3 };
  });
}

const Golge = () => <Ellipse cx="104" cy="108" rx="90" ry="88" fill="#000000" opacity={0.18} />;

// ── Mantı: bakır sahan, yoğurt, mantılar, tereyağlı kırmızı biber ───────────────────────────────
function Manti() {
  const mantilar = diskNoktalari(46, 54, 100, 100, 7, 0.5);
  const rnd = rastgele(11);
  return (
    <G>
      <Defs>
        <RadialGradient id="vt-bakir" cx="40%" cy="35%" r="75%">
          <Stop offset="0" stopColor="#F0B884" />
          <Stop offset="0.55" stopColor="#C27A3E" />
          <Stop offset="1" stopColor="#7A4420" />
        </RadialGradient>
        <RadialGradient id="vt-bakir-ic" cx="50%" cy="50%" r="55%">
          <Stop offset="0.7" stopColor="#9A5A2A" />
          <Stop offset="1" stopColor="#6A3818" />
        </RadialGradient>
        <RadialGradient id="vt-yogurt" cx="42%" cy="38%" r="70%">
          <Stop offset="0" stopColor="#FFFFFB" />
          <Stop offset="0.8" stopColor="#F2ECDE" />
          <Stop offset="1" stopColor="#E2D8C3" />
        </RadialGradient>
        <LinearGradient id="vt-hamur" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FBEFD2" />
          <Stop offset="1" stopColor="#D7B67E" />
        </LinearGradient>
      </Defs>
      <Golge />
      {/* kulplar */}
      <Rect x="0" y="90" width="16" height="20" rx="8" fill="#8E5226" />
      <Rect x="184" y="90" width="16" height="20" rx="8" fill="#8E5226" />
      <Circle cx="100" cy="100" r="88" fill="url(#vt-bakir)" />
      <Circle cx="100" cy="100" r="80" fill="none" stroke="#E9A672" strokeWidth={1.2} opacity={0.7} />
      <Circle cx="100" cy="100" r="74" fill="url(#vt-bakir-ic)" />
      {/* çekiç izleri */}
      {diskNoktalari(26, 12, 100, 100, 3).map((p, i) => {
        const a = (i / 26) * Math.PI * 2;
        return <Circle key={i} cx={100 + Math.cos(a) * 84} cy={100 + Math.sin(a) * 84} r={2.2} fill="#FFFFFF" opacity={0.12} />;
      })}
      <Path d="M100 40 C134 38 160 62 160 98 C162 134 134 160 98 160 C64 160 40 136 41 100 C42 66 66 42 100 40 Z" fill="url(#vt-yogurt)" />
      {mantilar.map((p, i) => (
        <G key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.d}) scale(${p.s})`}>
          <Rect x="-6.2" y="-5.6" width="12.4" height="11.2" rx="4" fill="url(#vt-hamur)" stroke="#C9A468" strokeWidth={0.6} />
          <Path d="M-3.4 -0.2 C-1 1.4 1 1.4 3.4 -0.2" stroke="#B08850" strokeWidth={0.8} strokeLinecap="round" fill="none" />
          <Circle cx="0" cy="-1.6" r="1.1" fill="#B08850" opacity={0.7} />
        </G>
      ))}
      {/* sarımsaksız yoğurt: mantıların arasına akan beyaz katman */}
      {[[84, 84, 15], [120, 96, 12], [96, 124, 14], [130, 126, 9], [68, 112, 9], [104, 66, 9]].map(([x, y, r], i) => (
        <Path key={i} d={`M${x - r} ${y} C${x - r} ${y - r * 0.9} ${x + r * 0.9} ${y - r} ${x + r} ${y - r * 0.1} C${x + r * 1.1} ${y + r * 0.8} ${x + r * 0.2} ${y + r} ${x - r * 0.5} ${y + r * 0.8} C${x - r * 1.1} ${y + r * 0.6} ${x - r} ${y + r * 0.3} ${x - r} ${y} Z`} fill="#FBF8F0" opacity={0.9} />
      ))}
      {/* tereyağında kızdırılmış kırmızı biber: organik damlalar ve ince akıntılar */}
      {[[78, 80, 9, -20], [112, 86, 7, 30], [92, 116, 8, 10], [126, 118, 6, -40], [66, 106, 5, 60], [100, 98, 6, 0], [116, 62, 4.5, 20], [140, 96, 4.5, 70]].map(([x, y, r, a], i) => (
        <Ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#C8371F" opacity={0.62} transform={`rotate(${a} ${x} ${y})`} />
      ))}
      <Path d="M70 86 C80 80 88 90 98 86 S114 78 122 84" stroke="#B82E18" strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.75} />
      <Path d="M80 118 C90 112 100 122 110 116 S126 110 134 118" stroke="#B82E18" strokeWidth={1.4} strokeLinecap="round" fill="none" opacity={0.7} />
      {Array.from({ length: 70 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd()) * 58;
        return <Circle key={i} cx={100 + Math.cos(a) * r} cy={100 + Math.sin(a) * r} r={0.6 + rnd() * 0.8} fill="#8E1E10" opacity={0.85} />;
      })}
      <Ellipse cx="66" cy="56" rx="24" ry="7" fill="#FFFFFF" opacity={0.22} transform="rotate(-38 66 56)" />
    </G>
  );
}

// ── Hamburger: tahta servis tabağı, yağlı kâğıt, marul, domates, kaşar, susamlı ekmek ───────────
function Hamburger() {
  const susam = diskNoktalari(30, 40, 98, 96, 5, 0.6);
  const marul = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const r = 61 + (i % 2 ? 4 : -2);
    return `${i === 0 ? 'M' : 'L'}${100 + Math.cos(a) * r} ${102 + Math.sin(a) * r}`;
  }).join(' ') + ' Z';
  return (
    <G>
      <Defs>
        <RadialGradient id="vt-tahta" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#D8A86C" />
          <Stop offset="1" stopColor="#8E5E30" />
        </RadialGradient>
        <RadialGradient id="vt-ekmek" cx="40%" cy="34%" r="70%">
          <Stop offset="0" stopColor="#F6C27A" />
          <Stop offset="0.6" stopColor="#D88A3E" />
          <Stop offset="1" stopColor="#9E5420" />
        </RadialGradient>
        <RadialGradient id="vt-marul" cx="50%" cy="50%" r="50%">
          <Stop offset="0.75" stopColor="#8CC152" />
          <Stop offset="1" stopColor="#4E8A2A" />
        </RadialGradient>
      </Defs>
      <Golge />
      <Circle cx="100" cy="100" r="90" fill="url(#vt-tahta)" />
      {[78, 64, 50, 34].map((r) => (
        <Circle key={r} cx="96" cy="104" r={r} fill="none" stroke="#6E4420" strokeWidth={0.7} opacity={0.22} />
      ))}
      <Rect x="40" y="40" width="122" height="122" rx="6" fill="#F4EBDD" opacity={0.95} transform="rotate(14 100 100)" />
      <Path d={marul} fill="url(#vt-marul)" />
      <Circle cx="100" cy="102" r="56" fill="#D8402E" />
      <Circle cx="100" cy="102" r="52" fill="none" stroke="#F07A5E" strokeWidth={1.5} opacity={0.6} />
      <Rect x="54" y="56" width="92" height="92" rx="4" fill="#F5B83A" transform="rotate(32 100 102)" />
      <Path d="M144 120 C150 126 148 136 143 138 C139 136 140 128 144 120 Z" fill="#E9B526" />
      <Circle cx="99" cy="98" r="52" fill="url(#vt-ekmek)" />
      <Ellipse cx="84" cy="80" rx="22" ry="12" fill="#FFF1D6" opacity={0.28} transform="rotate(-30 84 80)" />
      {susam.map((p, i) => (
        <Ellipse key={i} cx={p.x} cy={p.y} rx={2.1} ry={1.1} fill="#FFF4DC" transform={`rotate(${p.d} ${p.x} ${p.y})`} />
      ))}
    </G>
  );
}

// ── Tavuklu Paella: çelik paella tavası, safranlı pirinç, tavuk, karides, biber, domates, bezelye ──
function Paella() {
  const taneler = diskNoktalari(170, 72, 100, 100, 21, 0.8);
  const bezelye = diskNoktalari(22, 64, 100, 100, 33, 1.2);
  return (
    <G>
      <Defs>
        <RadialGradient id="vt-tava" cx="42%" cy="36%" r="72%">
          <Stop offset="0" stopColor="#6A6966" />
          <Stop offset="1" stopColor="#262624" />
        </RadialGradient>
        <RadialGradient id="vt-pirinc" cx="45%" cy="42%" r="62%">
          <Stop offset="0" stopColor="#F7D35A" />
          <Stop offset="0.8" stopColor="#E0A22E" />
          <Stop offset="1" stopColor="#B8761C" />
        </RadialGradient>
        <LinearGradient id="vt-tavuk" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#D98A42" />
          <Stop offset="1" stopColor="#8A4518" />
        </LinearGradient>
      </Defs>
      <Golge />
      <Path d="M8 100 C-2 88 -2 112 8 100 M10 92 C0 92 0 108 10 108" stroke="#3A3A38" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Path d="M190 92 C200 92 200 108 190 108" stroke="#3A3A38" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Circle cx="100" cy="100" r="88" fill="url(#vt-tava)" />
      <Circle cx="100" cy="100" r="80" fill="none" stroke="#8A8984" strokeWidth={1.4} opacity={0.6} />
      <Circle cx="100" cy="100" r="77" fill="url(#vt-pirinc)" />
      {taneler.map((p, i) => (
        <Ellipse key={i} cx={p.x} cy={p.y} rx={2.6} ry={1.1} fill={i % 3 ? '#FBE08A' : '#C98A20'} opacity={0.75} transform={`rotate(${p.d} ${p.x} ${p.y})`} />
      ))}
      {/* biber şeritleri ve domates */}
      {[[70, 74, 30], [132, 128, -20], [128, 70, 60], [72, 132, 110]].map(([x, y, a], i) => (
        <Rect key={i} x={x - 11} y={y - 2.5} width="22" height="5" rx="2.5" fill="#4E9A2E" transform={`rotate(${a} ${x} ${y})`} />
      ))}
      {[[100, 66], [64, 104], [138, 100], [104, 138]].map(([x, y], i) => (
        <Path key={i} d={`M${x - 6} ${y} Q${x} ${y - 8} ${x + 6} ${y} Q${x} ${y + 6} ${x - 6} ${y} Z`} fill="#D8402E" />
      ))}
      {/* tavuk parçaları */}
      {[[84, 92, 20], [118, 108, -30], [96, 122, 70], [120, 82, 140], [76, 118, -60]].map(([x, y, a], i) => (
        <G key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <Path d="M-11 -6 C-4 -11 9 -9 12 -2 C14 6 4 10 -5 9 C-12 8 -15 0 -11 -6 Z" fill="url(#vt-tavuk)" />
          <Path d="M-6 -4 C-1 -7 5 -6 8 -3" stroke="#F2B070" strokeWidth={1.4} strokeLinecap="round" fill="none" opacity={0.7} />
        </G>
      ))}
      {/* karidesler */}
      {[[60, 84, 0], [140, 116, 180], [106, 48, 90], [100, 156, -90], [146, 64, 230]].map(([x, y, a], i) => (
        <G key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <Path d="M-8 6 C-12 -4 -4 -12 6 -10 C12 -8 13 -2 9 0 C4 -3 -2 -2 -2 4 C-2 7 -5 9 -8 6 Z" fill="#F27A4E" />
          <Path d="M-6 0 L-2 -2 M-3 -6 L1 -6 M3 -8 L5 -4" stroke="#FFFFFF" strokeWidth={0.9} opacity={0.6} strokeLinecap="round" />
          <Path d="M-8 6 L-12 9 L-9 10 Z" fill="#E0582E" />
        </G>
      ))}
      {bezelye.map((p, i) => (
        <G key={i}>
          <Circle cx={p.x} cy={p.y} r={2.6} fill="#7CB342" />
          <Circle cx={p.x - 0.8} cy={p.y - 0.8} r={0.9} fill="#C5E1A5" />
        </G>
      ))}
      <Ellipse cx="64" cy="54" rx="22" ry="6" fill="#FFFFFF" opacity={0.14} transform="rotate(-38 64 54)" />
    </G>
  );
}

// ── Kung Pao Tavuk: koyu seramik kase, parlak soslu tavuk, biber, zencefil, pul biber; çubuklar dekor ──
function KungPao() {
  const parcalar = diskNoktalari(18, 46, 100, 102, 41, 0.9);
  const biberler = diskNoktalari(9, 50, 100, 102, 57, 1.4);
  const rnd = rastgele(63);
  return (
    <G>
      <Defs>
        <RadialGradient id="vt-kase" cx="40%" cy="34%" r="74%">
          <Stop offset="0" stopColor="#4A4A50" />
          <Stop offset="1" stopColor="#141416" />
        </RadialGradient>
        <RadialGradient id="vt-sos" cx="45%" cy="40%" r="60%">
          <Stop offset="0" stopColor="#9A4A1A" />
          <Stop offset="1" stopColor="#4A1E08" />
        </RadialGradient>
        <LinearGradient id="vt-kp-tavuk" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#D48A44" />
          <Stop offset="1" stopColor="#7E3C14" />
        </LinearGradient>
      </Defs>
      <Golge />
      <Circle cx="100" cy="100" r="88" fill="url(#vt-kase)" />
      <Circle cx="100" cy="100" r="84" fill="none" stroke="#B3261E" strokeWidth={2} opacity={0.75} />
      <Circle cx="100" cy="102" r="70" fill="#2A2A2E" />
      <Circle cx="100" cy="102" r="64" fill="url(#vt-sos)" />
      {parcalar.map((p, i) => (
        <G key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.d}) scale(${p.s})`}>
          <Rect x="-8" y="-6.5" width="16" height="13" rx="4.5" fill="url(#vt-kp-tavuk)" />
          <Path d="M-5 -3.5 C-1 -5 3 -5 5.5 -3" stroke="#F4C488" strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.75} />
        </G>
      ))}
      {biberler.map((p, i) => (
        <Path key={i} d={`M${p.x - 6} ${p.y - 4} L${p.x + 6} ${p.y - 5} L${p.x + 5} ${p.y + 5} L${p.x - 5} ${p.y + 4} Z`} fill="#4E9A2E" transform={`rotate(${p.d} ${p.x} ${p.y})`} />
      ))}
      {/* zencefil şeritleri */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd()) * 54;
        const x = 100 + Math.cos(a) * r;
        const y = 102 + Math.sin(a) * r;
        return <Rect key={i} x={x - 4} y={y - 0.8} width="8" height="1.6" rx="0.8" fill="#F2DE9A" transform={`rotate(${rnd() * 180} ${x} ${y})`} />;
      })}
      {/* pul biber */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd()) * 58;
        return <Circle key={i} cx={100 + Math.cos(a) * r} cy={102 + Math.sin(a) * r} r={0.8 + rnd() * 0.7} fill="#D7261A" />;
      })}
      <Ellipse cx="80" cy="76" rx="20" ry="5" fill="#FFFFFF" opacity={0.18} transform="rotate(-30 80 76)" />
      {/* çubuklar */}
      <G transform="rotate(-28 150 40)">
        <Rect x="96" y="30" width="112" height="5" rx="2.5" fill="#C9965A" />
        <Rect x="96" y="40" width="112" height="5" rx="2.5" fill="#B5814A" />
      </G>
    </G>
  );
}

// ── Çikolatalı Brownie: arduvaz tabak, dört kare brownie, ceviz içi, çikolata parçaları ──────────
function Brownie() {
  const kareler = [
    { x: 58, y: 58, a: -6 },
    { x: 106, y: 54, a: 8 },
    { x: 56, y: 106, a: 4 },
    { x: 104, y: 104, a: -10 },
  ];
  const rnd = rastgele(77);
  return (
    <G>
      <Defs>
        <LinearGradient id="vt-arduvaz" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3E3838" />
          <Stop offset="1" stopColor="#1A1616" />
        </LinearGradient>
        <LinearGradient id="vt-brownie" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6A3A20" />
          <Stop offset="1" stopColor="#331608" />
        </LinearGradient>
      </Defs>
      <Rect x="18" y="24" width="168" height="158" rx="14" fill="#000000" opacity={0.2} transform="rotate(-8 100 100)" />
      <Rect x="12" y="18" width="168" height="158" rx="14" fill="url(#vt-arduvaz)" transform="rotate(-8 100 100)" />
      {kareler.map((k, i) => (
        <G key={i} transform={`rotate(${k.a} ${k.x + 20} ${k.y + 20})`}>
          <Rect x={k.x + 2} y={k.y + 4} width="40" height="40" rx="4" fill="#000000" opacity={0.35} />
          <Rect x={k.x} y={k.y} width="40" height="40" rx="4" fill="url(#vt-brownie)" />
          {/* çatlak, parlak üst kabuk */}
          <Path d={`M${k.x + 6} ${k.y + 12} L${k.x + 16} ${k.y + 9} L${k.x + 22} ${k.y + 16} L${k.x + 34} ${k.y + 12}`} stroke="#8A5634" strokeWidth={1.2} fill="none" />
          <Path d={`M${k.x + 8} ${k.y + 28} L${k.x + 18} ${k.y + 24} L${k.x + 30} ${k.y + 30}`} stroke="#8A5634" strokeWidth={1.1} fill="none" />
          <Rect x={k.x + 3} y={k.y + 3} width="34" height="6" rx="3" fill="#A06A44" opacity={0.25} />
          {/* ceviz içi */}
          <G transform={`translate(${k.x + 24} ${k.y + 22}) rotate(${i * 50})`}>
            <Path d="M-6 -3 C-6 -8 0 -9 2 -5 C4 -9 9 -7 8 -2 C9 3 4 6 1 4 C-2 7 -7 4 -6 -3 Z" fill="#C08A54" />
            <Path d="M-3 -2 C-1 0 1 0 3 -2 M-2 2 C0 3 2 3 4 1" stroke="#8A5A2E" strokeWidth={0.8} fill="none" />
          </G>
        </G>
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const x = 30 + rnd() * 140;
        const y = 150 + rnd() * 20;
        return <Rect key={i} x={x} y={y} width={2 + rnd() * 2.5} height={1.6 + rnd() * 2} rx="0.6" fill={i % 3 ? '#4A2210' : '#C08A54'} transform={`rotate(${rnd() * 90} ${x} ${y})`} />;
      })}
    </G>
  );
}

const CIZIMLER: Record<string, () => ReactElement> = {
  turk: Manti,
  fastfood: Hamburger,
  akdeniz: Paella,
  asya: KungPao,
  tatli: Brownie,
};

/** Dünya kimliğine göre vitrin tabağı; çizimi olmayan dünyada null döner (çağıran genel tabağa düşer). */
function VitrinTabagiIc({ dunya, boyut }: { dunya: string; boyut: number }) {
  const Cizim = CIZIMLER[dunya];
  if (!Cizim) return null;
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <Cizim />
    </Svg>
  );
}
export const VitrinTabagi = memo(VitrinTabagiIc);
export const vitrinTabagiVar = (dunya: string) => dunya in CIZIMLER;
