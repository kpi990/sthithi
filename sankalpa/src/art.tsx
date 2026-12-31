import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Line, Path as P, Rect, Stop } from 'react-native-svg';
import { c } from './ui';

const Y = '#F8B61C', D = '#C97A06', W = '#FFFFFF', K = '#3F0B26', L = '#FF8DB4', R = '#D7263D', G1 = '#13A08F';
const petal = (a: number, len: number, w: number, fill: string, key: string) => (
  <P key={key} d={`M0 0 C ${-w} ${-len * 0.4} ${-w * 0.7} ${-len * 0.8} 0 ${-len} C ${w * 0.7} ${-len * 0.8} ${w} ${-len * 0.4} 0 0Z`} fill={fill} transform={`rotate(${a})`} />
);
const Lotus = () => (
  <G transform="translate(50 74)">
    {[-78, 78].map((a) => petal(a, 42, 11, '#C72A68', 'a' + a))}
    {[-52, 52].map((a) => petal(a, 50, 13, '#F0568F', 'b' + a))}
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
        <P d="M50 12 C54 27 84 40 84 64 C84 78 69 84 50 84 C62 72 62 38 50 12Z" fill="#FFD98A" />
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
      <P d="M144 303 L138 334 H162 L156 303Z" fill={c.lotus} /><P d="M150 303 V334 M145 320 L143 334 M155 320 L157 334" stroke="#A91754" strokeWidth={1.6} />
      <G transform="translate(76 76) scale(1.48)"><EmblemShape id={id} /></G>
    </Svg>
  );
}

/** The churned ocean under a low sun, with a lotus carrying a lamp: the opening picture. */
export const Dawn = ({ width }: { width: number }) => (
  <Svg width={width} height={Math.round(width * 0.86)} viewBox="0 0 400 344" preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Defs>
      <LinearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FF6A3D" /><Stop offset="1" stopColor="#E0357A" /></LinearGradient>
      <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0E8A80" /><Stop offset="1" stopColor="#075E5A" /></LinearGradient>
    </Defs>
    {Array.from({ length: 25 }, (_, i) => <P key={i} d="M196 -40 L204 -40 L201 170 L199 170Z" fill="#FFD25E" transform={`rotate(${-90 + i * 7.5} 200 206)`} />)}
    <Circle cx={200} cy={206} r={118} fill="url(#sun)" />
    <P d="M-10 226 L60 150 L108 190 L150 158 L204 226Z" fill="#F0921A" /><P d="M60 150 L108 190 L92 226 H40Z" fill="#DB7A0E" />
    <P d="M410 226 L352 140 L300 196 L272 176 L226 226Z" fill="#F0921A" /><P d="M352 140 L410 226 H330Z" fill="#DB7A0E" />
    <Rect x={0} y={222} width={400} height={122} fill="url(#sea)" />
    {[0, 1, 2, 3].map((r) => (
      <P key={r} d={Array.from({ length: 11 }, (_, i) => `M${i * 44 - 30 + (r % 2) * 22} ${246 + r * 27} q11 -13 22 0 q11 13 22 0`).join(' ')} stroke={r % 2 ? '#F8B61C' : '#7FD6C8'} strokeWidth={2.6} fill="none" opacity={0.75} />
    ))}
    <G transform="translate(98 106) scale(2.04)">
      <G transform="translate(0 4)"><Lotus /></G>
      <P d="M35 66 H65 C64 79 57 83 50 83 C43 83 36 79 35 66Z" fill="#F8B61C" /><P d="M50 83 C57 83 64 79 65 66 H54 C55 74 53 80 50 83Z" fill="#C97A06" />
      <P d="M50 38 C60 51 58 64 50 66 C42 64 40 51 50 38Z" fill="#FFE07A" /><P d="M50 49 C55 56 54 63 50 65 C46 63 45 56 50 49Z" fill="#FF6A3D" />
    </G>
  </Svg>
);
