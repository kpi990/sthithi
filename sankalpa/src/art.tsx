import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Line, Path as P, Rect, Stop } from 'react-native-svg';
import { c } from './ui';

const Y = '#F2B04A', D = '#C47A2C', W = '#FFFFFF', K = '#3A1230', L = '#F0AABD', R = '#C0504A', G1 = '#4BA295';
const petal = (a: number, len: number, w: number, fill: string, key: string) => (
  <P key={key} d={`M0 0 C ${-w} ${-len * 0.4} ${-w * 0.7} ${-len * 0.8} 0 ${-len} C ${w * 0.7} ${-len * 0.8} ${w} ${-len * 0.4} 0 0Z`} fill={fill} transform={`rotate(${a})`} />
);
const Lotus = () => (
  <G transform="translate(50 74)">
    {[-78, 78].map((a) => petal(a, 42, 11, '#B8486D', 'a' + a))}
    {[-52, 52].map((a) => petal(a, 50, 13, '#DB7898', 'b' + a))}
    {[-27, 27].map((a) => petal(a, 56, 14, L, 'c' + a))}
    {petal(0, 60, 15, W, 'd')}
    <Ellipse cx={0} cy={3} rx={30} ry={5} fill={G1} />
  </G>
);

/** Emblems stand in for each deity by a traditional attribute, not by a face. Drawn in a 100 × 100 box. */
export function EmblemShape({ id }: { id: string }) {
  switch (id) {
    case 'ganesha': return ( // modak on a leaf
      <G>
        <Ellipse cx={50} cy={83} rx={38} ry={8} fill={G1} />
        <P d="M50 12 C54 27 84 40 84 64 C84 78 69 84 50 84 C31 84 16 78 16 64 C16 40 46 27 50 12Z" fill={W} />
        <P d="M50 12 C54 27 84 40 84 64 C84 78 69 84 50 84 C62 72 62 38 50 12Z" fill="#F9DDAA" />
        {['M50 14 C42 34 27 46 28 78', 'M50 14 C47 38 42 54 43 83', 'M50 14 C54 38 59 54 58 83', 'M50 14 C58 34 73 46 72 78'].map((d) => <P key={d} d={d} stroke={D} strokeWidth={2.4} fill="none" />)}
      </G>);
    case 'hanuman': return ( // gada
      <G transform="rotate(38 50 50)">
        <Rect x={46} y={44} width={8} height={48} rx={3} fill={Y} /><Rect x={51} y={44} width={3} height={48} fill={D} />
        <Circle cx={50} cy={94} r={6} fill={Y} />
        <Circle cx={50} cy={27} r={23} fill={Y} />
        <P d="M50 4 A23 23 0 0 1 50 50 C62 38 62 16 50 4Z" fill={D} />
        <P d="M28 22 H72 M28 32 H72" stroke={K} strokeWidth={2.4} />
        <P d="M44 5 L50 -6 L56 5Z" fill={Y} /><Rect x={40} y={48} width={20} height={6} rx={3} fill={W} />
      </G>);
    case 'dhruva': return ( // the pole star inside the discus
      <G>
        {Array.from({ length: 24 }, (_, i) => <P key={i} d="M47 6 L50 -1 L53 6Z" fill={Y} transform={`rotate(${i * 15} 50 50)`} />)}
        <Circle cx={50} cy={50} r={41} fill="none" stroke={Y} strokeWidth={6} />
        <P d="M50 14 L57 43 L86 50 L57 57 L50 86 L43 57 L14 50 L43 43Z" fill={W} />
        <P d="M50 14 L50 50 L43 43Z M86 50 L50 50 L57 43Z M50 86 L50 50 L57 57Z M14 50 L50 50 L43 57Z" fill="#BFD4FF" />
      </G>);
    case 'saraswati': return ( // veena
      <G transform="rotate(-38 50 50)">
        <Circle cx={18} cy={62} r={14} fill={D} /><Circle cx={16} cy={60} r={10} fill={Y} />
        <Rect x={0} y={44} width={92} height={9} rx={4} fill={W} /><Rect x={0} y={50} width={92} height={3} fill="#C9E6E2" />
        <P d="M58 48 C58 26 98 26 98 48 C98 72 58 72 58 48Z" fill={Y} /><P d="M58 48 C58 72 98 72 98 48Z" fill={D} />
        <Circle cx={78} cy={48} r={6} fill={K} />
        {[46, 48.5, 51].map((y) => <Line key={y} x1={4} x2={92} y1={y} y2={y} stroke={K} strokeWidth={0.9} />)}
        {[20, 28, 36, 44, 52].map((x) => <Rect key={x} x={x} y={42} width={2} height={12} fill={D} />)}
      </G>);
    case 'parvati': return ( // crescent holding a lotus
      <G>
        <P d="M12 38 A41 41 0 1 0 88 38 A36 32 0 0 1 12 38Z" fill={Y} />
        <G transform="translate(20 -2) scale(.6)"><Lotus /></G>
      </G>);
    case 'shiva': return ( // trishula, crescent and damaru
      <G>
        <Rect x={47} y={26} width={6} height={72} rx={3} fill={Y} />
        <P d="M50 0 C57 11 56 22 53 34 H47 C44 22 43 11 50 0Z" fill={W} />
        <P d="M24 8 C16 32 30 46 50 46 C70 46 84 32 76 8 C74 27 66 37 50 37 C34 37 26 27 24 8Z" fill={W} />
        <P d="M34 56 H66 L54 65 L66 74 H34 L46 65Z" fill={R} /><Rect x={32} y={54} width={36} height={4} rx={2} fill={Y} /><Rect x={32} y={72} width={36} height={4} rx={2} fill={Y} />
      </G>);
    case 'durga': return ( // the three eyes
      <G>
        <P d="M50 6 C61 18 61 32 50 43 C39 32 39 18 50 6Z" fill={W} /><Circle cx={50} cy={25} r={6} fill={K} />
        {[0, 1].map((m) => (
          <G key={m} transform={m ? 'translate(100 0) scale(-1 1)' : undefined}>
            <P d="M2 60 C12 44 34 46 46 66 C32 76 12 76 2 60Z" fill={W} /><Circle cx={25} cy={60} r={8.5} fill={K} /><Circle cx={22.5} cy={57} r={2.4} fill={W} />
            <P d="M0 50 C12 34 34 36 47 56" stroke={Y} strokeWidth={4} fill="none" strokeLinecap="round" />
          </G>))}
        <Circle cx={50} cy={86} r={5} fill={Y} />
      </G>);
    default: return <Lotus />;
  }
}
export const Emblem = ({ id, size = 64 }: { id: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="-6 -8 112 116" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><EmblemShape id={id} /></Svg>
);

/** A mala of `total` beads with the meru at the foot. Beads fill as the count or the days go by. */
export function Mala({ done, total, id, size, on = c.gold, off = 'rgba(255,255,255,.28)' }: { done: number; total: number; id: string; size: number; on?: string; off?: string }) {
  const r = 132, bead = Math.min(11, (Math.PI * r * 0.86) / total + (total > 60 ? 0.2 : 0));
  return (
    <Svg width={size} height={size * 1.13} viewBox="0 0 300 340" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={150} cy={150} r={r} fill="none" stroke={off} strokeWidth={1.5} />
      {Array.from({ length: total }, (_, i) => {
        const a = Math.PI / 2 + 0.16 + ((i + 0.5) / total) * (Math.PI * 2 - 0.32);
        const now = i === done - 1;
        return <Circle key={i} cx={150 + r * Math.cos(a)} cy={150 + r * Math.sin(a)} r={now ? bead * 1.35 : bead} fill={i < done ? on : off} />;
      })}
      <Circle cx={150} cy={284} r={13} fill={c.lotus} /><Rect x={143} y={296} width={14} height={7} rx={2} fill={on} />
      <P d="M144 303 L138 334 H162 L156 303Z" fill={c.lotus} /><P d="M150 303 V334 M145 320 L143 334 M155 320 L157 334" stroke="#8E2F52" strokeWidth={1.6} />
      <G transform="translate(76 76) scale(1.48)"><EmblemShape id={id} /></G>
    </Svg>
  );
}

/** A niche in a temple wall: the cusped arch that holds each path's emblem. */
export const ARCH = 'M4 120 V52 C4 45 11 45 12 38 C9 29 20 29 22 21 C24 12 36 17 40 10 C44 7 48 6 50 0 C52 6 56 7 60 10 C64 17 76 12 78 21 C80 29 91 29 88 38 C89 45 96 45 96 52 V120Z';
export const Niche = ({ id, color, size = 72 }: { id: string; color: string; size?: number }) => (
  <Svg width={size} height={size * 1.2} viewBox="0 0 100 120" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <P d={ARCH} fill={color} /><P d={ARCH} fill="none" stroke={Y} strokeWidth={2} transform="translate(7 9) scale(.86 .925)" />
    <G transform="translate(21 41) scale(.58)"><EmblemShape id={id} /></G>
  </Svg>
);

/** The opening picture: dawn over the ocean, seen through a temple arch, with a lotus carrying a lamp. */
export const Dawn = ({ width }: { width: number }) => (
  <Svg width={width} height={Math.round(width * 1.06)} viewBox="0 0 350 371" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Defs>
      <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FBE3BD" /><Stop offset="1" stopColor="#F4B7A3" /></LinearGradient>
      <LinearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#EE8F66" /><Stop offset="1" stopColor="#D15C78" /></LinearGradient>
      <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#4BA295" /><Stop offset="1" stopColor="#0F6464" /></LinearGradient>
      <ClipPath id="arch"><P d={ARCH} transform="scale(3.5 3.0917)" /></ClipPath>
    </Defs>
    <G clipPath="url(#arch)">
      <Rect x={0} y={0} width={350} height={371} fill="url(#sky)" />
      <P d={Array.from({ length: 25 }, (_, i) => { const a = (-180 + i * 7.5) * Math.PI / 180, q = 0.016; return `M${175 + 100 * Math.cos(a)} ${234 + 100 * Math.sin(a)}L${175 + 330 * Math.cos(a - q)} ${234 + 330 * Math.sin(a - q)}L${175 + 330 * Math.cos(a + q)} ${234 + 330 * Math.sin(a + q)}Z`; }).join('')} fill="#FDF0D6" />
      <Circle cx={175} cy={234} r={96} fill="url(#sun)" />
      <P d="M-10 250 L48 178 L92 214 L128 190 L176 250Z" fill="#D58A78" /><P d="M48 178 L92 214 L80 250 H30Z" fill="#BE6F69" />
      <P d="M360 250 L306 170 L262 218 L236 204 L190 250Z" fill="#D58A78" /><P d="M306 170 L360 250 H288Z" fill="#BE6F69" />
      <Rect x={0} y={246} width={350} height={126} fill="url(#sea)" />
      {[0, 1, 2, 3].map((r) => <P key={r} d={Array.from({ length: 10 }, (_, i) => `M${i * 44 - 30 + (r % 2) * 22} ${270 + r * 27} q11 -11 22 0 q11 11 22 0`).join(' ')} stroke={r % 2 ? '#F2CE8F' : '#A9D8CF'} strokeWidth={2.2} fill="none" />)}
      <G transform="translate(80 134) scale(1.9)">
        <G transform="translate(0 4)"><Lotus /></G>
        <P d="M35 66 H65 C64 79 57 83 50 83 C43 83 36 79 35 66Z" fill={Y} /><P d="M50 83 C57 83 64 79 65 66 H54 C55 74 53 80 50 83Z" fill={D} />
        <P d="M50 38 C60 51 58 64 50 66 C42 64 40 51 50 38Z" fill="#FBE3A6" /><P d="M50 49 C55 56 54 63 50 65 C46 63 45 56 50 49Z" fill="#E57A4F" />
      </G>
    </G>
    <P d={ARCH} transform="scale(3.5 3.0917)" fill="none" stroke={Y} strokeWidth={1.4} />
  </Svg>
);

export function TabIcon({ name, color }: { name: string; color: string }) {
  const p = { stroke: color, strokeWidth: 1.9, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'today' ? <><P d="M3 14 H23 C22 20 18 22 13 22 C8 22 4 20 3 14Z" {...p} /><P d="M13 3 C16.500 7 16 10.500 13 11 C10 10.500 9.500 7 13 3Z" {...p} /></> : null}
      {name === 'paths' ? <><P d="M5 23 V12 C5 9 8 9.500 8.500 7 C10 6.500 12 5.500 13 2.500 C14 5.500 16 6.500 17.500 7 C18 9.500 21 9 21 12 V23Z" {...p} /><P d="M10 23 V16 C10 14 12 13.500 13 12 C14 13.500 16 14 16 16 V23" {...p} /></> : null}
      {name === 'journey' ? <>{Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + 0.35 + (i * (Math.PI * 2 - 0.7)) / 9; return <Circle key={i} cx={13 + 8.6 * Math.cos(a)} cy={11 + 8.6 * Math.sin(a)} r={1.8} fill={color} />; })}<P d="M13 19.500 V24.500 M10.800 24.500 L13 20 L15.200 24.500" {...p} /></> : null}
      {name === 'options' ? <><P d="M3 8 H12 M19 8 H23 M3 18 H7 M14 18 H23" {...p} /><Circle cx={15.5} cy={8} r={3.2} {...p} /><Circle cx={10.5} cy={18} r={3.2} {...p} /></> : null}
    </Svg>
  );
}
