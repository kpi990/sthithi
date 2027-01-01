import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path as P, RadialGradient, Rect, Stop } from 'react-native-svg';
import { CLOSING } from './content';
import { T, c, f } from './ui';

const gold = 'url(#gold)', pearl = 'url(#pearl)', rose = 'url(#rose)', wine = 'url(#wine)', wood = 'url(#wood)';
const LINE = '#FFDF9E', BROWN = '#7A3A12', K = '#3B1A0E';
const quiet = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
const n1 = (x: number) => Math.round(x * 10) / 10;

/** Soft light and shade shared by every drawing, so they all look lit by the same lamp. */
const Shades = () => (
  <Defs>
    <LinearGradient id="gold" x1="0" y1="0" x2="0.4" y2="1"><Stop offset="0" stopColor="#FFE7AE" /><Stop offset="0.5" stopColor="#F5B955" /><Stop offset="1" stopColor="#D07F28" /></LinearGradient>
    <LinearGradient id="pearl" x1="0" y1="0" x2="0.3" y2="1"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor="#FFDDBB" /></LinearGradient>
    <LinearGradient id="rose" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFD9D2" /><Stop offset="1" stopColor="#E97F7C" /></LinearGradient>
    <LinearGradient id="wine" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#F2958A" /><Stop offset="1" stopColor="#B8405A" /></LinearGradient>
    <LinearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#E29A4E" /><Stop offset="1" stopColor="#8F4A1B" /></LinearGradient>
    <RadialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><Stop offset="0" stopColor="#FFE6A8" stopOpacity="0.85" /><Stop offset="0.45" stopColor="#FFC069" stopOpacity="0.32" /><Stop offset="1" stopColor="#FFB04D" stopOpacity="0" /></RadialGradient>
  </Defs>
);

/** A ring of `n` petals from radius `a` to `b`, drawn as one path around 0,0. */
const ring = (n: number, a: number, b: number, w: number, turn = 0) => Array.from({ length: n }, (_, i) => {
  const t = ((i + turn) / n) * Math.PI * 2 - Math.PI / 2, h = b - a, q = (d: number, r: number) => `${n1(Math.cos(t + d) * r)} ${n1(Math.sin(t + d) * r)}`;
  return `M${q(0, a)}C${q(-w, a + h * 0.3)} ${q(-w * 0.8, a + h * 0.72)} ${q(0, b)}C${q(w * 0.8, a + h * 0.72)} ${q(w, a + h * 0.3)} ${q(0, a)}Z`;
}).join('');
const dots = (n: number, r: number, s: number, turn = 0) => Array.from({ length: n }, (_, i) => {
  const t = ((i + turn) / n) * Math.PI * 2 - Math.PI / 2;
  return `M${n1(Math.cos(t) * r - s)} ${n1(Math.sin(t) * r)}a${s} ${s} 0 1 0 ${s * 2} 0a${s} ${s} 0 1 0 ${-s * 2} 0`;
}).join('');

const petal = (a: number, len: number, w: number, fill: string) => (
  <P key={`${a}${len}`} d={`M0 0C${-w} ${n1(-len * 0.35)} ${n1(-w * 0.85)} ${n1(-len * 0.72)} 0 ${-len}C${n1(w * 0.85)} ${n1(-len * 0.72)} ${w} ${n1(-len * 0.35)} 0 0Z`} fill={fill} stroke="#FFF1E2" strokeOpacity={0.55} strokeWidth={0.7} transform={`rotate(${a})`} />
);
const Lotus = () => (
  <G transform="translate(50 74)">
    <Ellipse cx={0} cy={4} rx={44} ry={7} fill="none" stroke={LINE} strokeOpacity={0.45} strokeWidth={1} /><Ellipse cx={0} cy={4} rx={32} ry={4.5} fill={LINE} fillOpacity={0.35} />
    {[-82, 82, -60, 60].map((a) => petal(a, 46, 12, wine))}
    {[-38, 38, -16, 16].map((a) => petal(a, 57, 13, wine))}
    {[-70, 70, -47, 47].map((a) => petal(a, 42, 12, rose))}
    {[-24, 24, 0].map((a) => petal(a, 53, 14, rose))}
    {[-34, 34].map((a) => petal(a, 34, 11, pearl))}
    {petal(0, 38, 13, pearl)}
  </G>
);

/** Emblems stand in for each deity by a traditional attribute, not by a face. Drawn in a 100 × 100 box. */
export function EmblemShape({ id }: { id: string }) {
  switch (id) {
    case 'ganesha': return ( // modak on a brass plate
      <G>
        <Ellipse cx={50} cy={84} rx={43} ry={9} fill={gold} /><Ellipse cx={50} cy={81.5} rx={35} ry={5.5} fill={BROWN} fillOpacity={0.35} />
        <P d="M50 8C53 26 84 38 85 62C86 78 70 85 50 85C30 85 14 78 15 62C16 38 47 26 50 8Z" fill={pearl} />
        <P d="M50 12C40 34 23 44 25 77M50 12C46 38 38 52 40 84M50 12C54 38 62 52 60 84M50 12C60 34 77 44 75 77" stroke="#E3A05E" strokeWidth={1.8} strokeLinecap="round" fill="none" />
        <P d="M23 58C24 48 31 42 37 36" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" />
      </G>);
    case 'hanuman': return ( // gada
      <G transform="rotate(38 50 50)">
        <Rect x={46} y={46} width={8} height={46} rx={4} fill={gold} /><Circle cx={50} cy={95} r={6} fill={gold} />
        <Rect x={42} y={62} width={16} height={4} rx={2} fill={pearl} /><Rect x={42} y={80} width={16} height={4} rx={2} fill={pearl} />
        <P d="M50 -9C55 -3 56 0 54 4H46C44 0 45 -3 50 -9Z" fill={pearl} />
        <Ellipse cx={50} cy={26} rx={25} ry={23} fill={gold} />
        <P d="M50 3C36 12 36 40 50 49M50 3C64 12 64 40 50 49M26 20C38 26 62 26 74 20M26 32C38 38 62 38 74 32" stroke={BROWN} strokeOpacity={0.55} strokeWidth={1.8} fill="none" />
        <P d="M31 21C33 14 37 10 42 8" stroke="#FFF8E6" strokeWidth={3} strokeLinecap="round" fill="none" />
        <Rect x={38} y={47} width={24} height={6} rx={3} fill={pearl} />
      </G>);
    case 'dhruva': return ( // the pole star inside the discus
      <G transform="translate(50 50)">
        <P d={ring(24, 38, 51, 0.12)} fill={gold} /><P d={ring(16, 20, 40, 0.17)} fill={LINE} fillOpacity={0.16} stroke={LINE} strokeOpacity={0.6} strokeWidth={0.7} />
        <Circle cx={0} cy={0} r={39} fill="none" stroke={gold} strokeWidth={3.5} />
        <P d="M0 -25C2 -8 8 -2 25 0C8 2 2 8 0 25C-2 8 -8 2 -25 0C-8 -2 -2 -8 0 -25Z" fill={LINE} transform="rotate(45)" />
        <P d="M0 -37C3 -9 9 -3 37 0C9 3 3 9 0 37C-3 9 -9 3 -37 0C-9 -3 -3 -9 0 -37Z" fill={pearl} /><Circle cx={0} cy={0} r={5} fill="#FFFFFF" />
      </G>);
    case 'saraswati': return ( // veena
      <G transform="rotate(-38 50 50)">
        <Circle cx={17} cy={63} r={14} fill={wood} /><P d="M8 60C9 55 13 52 17 52" stroke="#FFE7AE" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <P d="M-4 41C-10 41 -10 53 -3 53L2 52V43Z" fill={gold} />
        <Rect x={0} y={43} width={94} height={10} rx={5} fill={pearl} />
        <P d="M54 48C54 24 101 22 101 48C101 74 54 72 54 48Z" fill={wood} /><P d="M59 48C59 30 96 28 96 48C96 68 59 66 59 48Z" fill={gold} />
        <P d={dots(12, 13.5, 1.1)} transform="translate(77 48)" fill={BROWN} fillOpacity={0.6} /><Circle cx={77} cy={48} r={6.5} fill={BROWN} />
        <P d="M4 45.5H92M4 48H92M4 50.5H92" stroke={K} strokeOpacity={0.7} strokeWidth={0.8} />
        <P d="M20 42V54M28 42V54M36 42V54M44 42V54M52 42V54" stroke={BROWN} strokeWidth={1.8} strokeLinecap="round" />
      </G>);
    case 'parvati': return ( // crescent holding a lotus
      <G>
        <P d="M9 36A42 42 0 1 0 91 36A37 34 0 0 1 9 36Z" fill={gold} /><P d="M15 52C20 72 34 84 50 85" stroke="#FFF5DC" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <G transform="translate(18 -6) scale(.64)"><Lotus /></G>
      </G>);
    case 'shiva': return ( // trishula, crescent and damaru
      <G>
        <Rect x={47} y={30} width={6} height={70} rx={3} fill={gold} />
        <P d="M50 -4C59 10 57 24 53 38H47C43 24 41 10 50 -4Z" fill={pearl} />
        <P d="M21 4C27 12 28 18 27 24C29 36 38 41 50 41C62 41 71 36 73 24C72 18 73 12 79 4C87 22 82 36 72 44C66 49 58 50 50 50C42 50 34 49 28 44C18 36 13 22 21 4Z" fill={pearl} />
        <P d="M33 57C40 62 44 64 47 67C44 70 40 72 33 77H67C60 72 56 70 53 67C56 64 60 62 67 57Z" fill={wine} /><Ellipse cx={50} cy={57} rx={18} ry={3.4} fill={gold} /><Ellipse cx={50} cy={77} rx={18} ry={3.4} fill={gold} />
        <P d="M53 67C62 66 68 68 71 72" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" fill="none" /><Circle cx={72} cy={73} r={2.4} fill={gold} />
      </G>);
    case 'durga': return ( // the three eyes, half closed in calm
      <G>
        <P d="M50 2C63 15 63 30 50 43C37 30 37 15 50 2Z" fill={pearl} /><Circle cx={50} cy={23} r={6.5} fill={K} /><Circle cx={48.2} cy={20.5} r={1.8} fill="#FFFFFF" />
        {[0, 1].map((m) => (
          <G key={m} transform={m ? 'translate(100 0) scale(-1 1)' : undefined}>
            <P d="M0 65C12 55 34 55 47 69C36 79 12 79 0 65Z" fill={pearl} /><P d="M15.5 58.5A9.5 9.5 0 0 0 34.5 60.5C28 57.5 21 57 15.5 58.5Z" fill={K} /><Circle cx={22} cy={61.5} r={1.8} fill="#FFFFFF" />
            <P d="M-3 65C10 51 36 51 48 69" stroke={K} strokeWidth={2.6} fill="none" strokeLinecap="round" /><P d="M-1 52C11 40 33 41 45 55" stroke={gold} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          </G>))}
        <P d={ring(8, 2.5, 8, 0.3)} transform="translate(50 90)" fill={gold} />
      </G>);
    case 'krishna': return ( // bansuri and a peacock feather
      <G>
        <G transform="rotate(20 56 40)"><P d="M56 92C55 66 55 44 56 22" stroke={gold} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <P d="M56 -6C76 2 82 26 74 44C69 55 62 62 56 70C50 62 43 55 38 44C30 26 36 2 56 -6Z" fill="#2F8F6B" /><P d="M56 2C70 9 74 27 68 40C64 48 60 52 56 57C52 52 48 48 44 40C38 27 42 9 56 2Z" fill={gold} />
          <Ellipse cx={56} cy={28} rx={10.5} ry={13} fill="#1F7FA8" /><Ellipse cx={56} cy={31} rx={6} ry={7.5} fill={K} /><Circle cx={54} cy={28} r={1.8} fill="#FFFFFF" />
          <P d="M40 20L32 15M37 32L29 30M40 46L32 47M72 20L80 15M75 32L83 30M72 46L80 47" stroke="#7CCBA5" strokeWidth={1.8} strokeLinecap="round" /></G>
        <G transform="rotate(-24 50 70)"><Rect x={-2} y={65} width={104} height={11} rx={5.5} fill={wood} /><Rect x={-2} y={66} width={104} height={3} rx={1.5} fill="#FFE7AE" fillOpacity={0.5} />
          {[7, 84, 93].map((x) => <Rect key={x} x={x} y={64} width={3.4} height={13} rx={1.4} fill={gold} />)}{[22, 42, 50, 58, 66, 74].map((x) => <Ellipse key={x} cx={x} cy={70.5} rx={2.6} ry={2.2} fill={K} />)}</G>
      </G>);
    case 'arjuna': return ( // the bow, drawn towards one point
      <G transform="rotate(-45 50 50)">
        <P d="M30 -2C58 10 72 30 72 50C72 70 58 90 30 102" stroke={gold} strokeWidth={7} strokeLinecap="round" fill="none" /><P d="M33 1C58 13 69 32 69 50C69 68 58 87 33 99" stroke="#FFF5DC" strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <Rect x={66} y={39} width={11} height={22} rx={5} fill={wine} /><P d="M30 -2L10 50L30 102" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" fill="none" />
        <Rect x={10} y={48} width={84} height={4} rx={2} fill={pearl} /><P d="M90 40L112 50L90 60L95 50Z" fill={gold} /><P d="M10 50L2 42H17L25 50L17 58H2Z" fill={rose} />
      </G>);
    case 'rama': return ( // the sandals on the throne
      <G>
        <P d="M8 74H92L86 88H14Z" fill={wine} /><Rect x={4} y={68} width={92} height={8} rx={4} fill={gold} /><P d="M16 88V98M84 88V98" stroke={gold} strokeWidth={6} strokeLinecap="round" />
        {[0, 1].map((m) => <G key={m} transform={m ? 'translate(100 0) scale(-1 1)' : undefined}>
          <P d="M31 2C44 2 49 15 47 29C45 39 43 45 44 54C45 63 39 68 31 68C23 68 18 62 19 53C20 44 16 38 15 27C13 13 20 2 31 2Z" fill={wood} /><P d="M31 6C41 6 45 17 43 28C41 38 39 45 40 53C41 60 37 64 31 64C25 64 22 60 23 53C24 44 20 38 19 27C17 15 22 6 31 6Z" fill={gold} />
          <Circle cx={34} cy={18} r={5.4} fill={pearl} /><Circle cx={34} cy={18} r={2.2} fill={BROWN} /><P d={ring(6, 1.5, 6, 0.4)} transform="translate(31 52)" fill={BROWN} fillOpacity={0.6} /></G>)}
      </G>);
    case 'murugan': return ( // the vel, a leaf-shaped spear
      <G>
        <Circle cx={50} cy={32} r={42} fill="url(#glow)" /><Rect x={46.5} y={58} width={7} height={44} rx={3.5} fill={gold} />
        <P d="M50 -8C66 12 78 30 73 46C69 57 59 60 50 66C41 60 31 57 27 46C22 30 34 12 50 -8Z" fill={pearl} /><P d="M50 4C60 19 68 32 65 43C62 51 56 53 50 57C44 53 38 51 35 43C32 32 40 19 50 4Z" fill={gold} /><P d="M50 -4V60" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
        <Circle cx={50} cy={38} r={6} fill={wine} /><P d="M36 68H64" stroke={gold} strokeWidth={6} strokeLinecap="round" /><Circle cx={50} cy={76} r={4.6} fill={pearl} />
      </G>);
    case 'surya': return ( // the sun as a wheel with twelve rays
      <G transform="translate(50 50)">
        <Circle cx={0} cy={0} r={54} fill="url(#glow)" /><P d={ring(12, 27, 52, 0.15)} fill={gold} /><P d={ring(12, 27, 42, 0.12, 0.5)} fill={pearl} />
        <Circle cx={0} cy={0} r={28} fill={wood} /><Circle cx={0} cy={0} r={24} fill={gold} /><P d={ring(12, 7, 22, 0.2)} fill={BROWN} fillOpacity={0.5} /><Circle cx={0} cy={0} r={8} fill={pearl} /><Circle cx={0} cy={0} r={3.2} fill={wine} />
      </G>);
    case 'annapurna': return ( // a full bowl and the ladle
      <G>
        <G transform="rotate(38 74 30)"><Rect x={71} y={-10} width={6} height={56} rx={3} fill={gold} /><Ellipse cx={74} cy={50} rx={12} ry={9} fill={gold} /></G>
        <P d="M14 52C16 34 32 24 50 24C68 24 84 34 86 52Z" fill={pearl} /><P d={`${dots(7, 8, 1.3)}${dots(11, 15, 1.3)}`} transform="translate(48 40)" fill="#E3A05E" />
        <P d="M5 50H95C95 74 76 90 50 90C24 90 5 74 5 50Z" fill={gold} /><Rect x={2} y={47} width={96} height={7} rx={3.5} fill={wood} /><P d="M15 64C25 80 38 84 50 84" stroke="#FFF5DC" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <P d={ring(8, 2.5, 9, 0.3)} transform="translate(50 70)" fill={BROWN} fillOpacity={0.7} /><Rect x={32} y={89} width={36} height={8} rx={4} fill={gold} />
      </G>);
    case 'lamp': return ( // a brass diya
      <G>
        <Circle cx={50} cy={34} r={36} fill="url(#glow)" />
        <P d="M50 4C66 22 65 42 50 50C35 42 34 22 50 4Z" fill={gold} /><P d="M50 20C58 31 57 42 50 47C43 42 42 31 50 20Z" fill="#FFF8E6" />
        <P d="M6 50C22 55 78 55 94 50C93 72 74 84 50 84C26 84 7 72 6 50Z" fill={wood} /><Ellipse cx={50} cy={51.5} rx={44} ry={5.5} fill={gold} /><Ellipse cx={50} cy={51.5} rx={33} ry={3.2} fill={BROWN} />
        <P d="M16 62C30 69 70 69 84 62" stroke={LINE} strokeWidth={2} strokeLinecap="round" fill="none" /><P d="M36 84H64L70 93H30Z" fill={gold} />
      </G>);
    case 'steps': return ( // the steps of a stepwell, with the sun at the top
      <G>
        <Circle cx={50} cy={22} r={30} fill="url(#glow)" /><Circle cx={50} cy={22} r={13} fill={pearl} /><P d={ring(12, 16, 25, 0.16)} transform="translate(50 22)" fill={gold} />
        {[0, 1, 2, 3].map((i) => <G key={i}><Rect x={36 - i * 12} y={46 + i * 12} width={28 + i * 24} height={12} fill={i % 2 ? wood : gold} /><Rect x={36 - i * 12} y={46 + i * 12} width={28 + i * 24} height={2.6} fill="#FFF1D0" /></G>)}
      </G>);
    case 'leaf': return ( // a peepal leaf on the water
      <G>
        <Ellipse cx={50} cy={86} rx={44} ry={7} fill="none" stroke={LINE} strokeOpacity={0.6} strokeWidth={1.4} /><Ellipse cx={50} cy={86} rx={28} ry={4} fill={LINE} fillOpacity={0.4} />
        <G transform="rotate(18 50 46)"><P d="M50 84C48 90 46 94 42 98" stroke={BROWN} strokeWidth={2.6} strokeLinecap="round" fill="none" /><P d="M50 -4C52 12 58 18 70 26C88 38 86 66 66 74C58 77 53 77 50 84C47 77 42 77 34 74C14 66 12 38 30 26C42 18 48 12 50 -4Z" fill={gold} />
          <P d="M50 4V82M50 34C58 32 66 34 72 38M50 34C42 32 34 34 28 38M50 52C58 49 67 50 74 54M50 52C42 49 33 50 26 54M50 67C56 64 61 64 66 66M50 67C44 64 39 64 34 66" stroke={BROWN} strokeOpacity={0.6} strokeWidth={1.7} strokeLinecap="round" fill="none" /></G>
      </G>);
    default: return <Lotus />;
  }
}
export const Emblem = ({ id, size = 64 }: { id: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="-6 -8 112 116" {...quiet}><Shades /><EmblemShape id={id} /></Svg>
);

/** The still mandala: petals inside petals, lightest at the heart. `part` lets the two halves turn against each other. */
const Rings = ({ part, line = LINE }: { part: 'out' | 'in' | 'halo'; line?: string }) => (
  <G stroke={line} strokeWidth={0.9}>
    {part === 'out' ? <>
      <P d={ring(32, 112, 146, 0.105)} fill={line} fillOpacity={0.05} strokeOpacity={0.32} /><P d={ring(32, 96, 132, 0.12, 0.5)} fill={line} fillOpacity={0.07} strokeOpacity={0.42} />
      <P d={ring(24, 76, 116, 0.16)} fill={line} fillOpacity={0.08} strokeOpacity={0.5} /><P d={dots(32, 141, 1.3, 0.5)} fill={line} fillOpacity={0.7} strokeOpacity={0} />
    </> : null}
    {part === 'in' ? <>
      <P d={ring(16, 52, 94, 0.25, 0.5)} fill={line} fillOpacity={0.1} strokeOpacity={0.55} /><P d={ring(16, 38, 76, 0.24)} fill={line} fillOpacity={0.12} strokeOpacity={0.6} />
      <P d={ring(12, 20, 56, 0.34)} fill={line} fillOpacity={0.14} strokeOpacity={0.65} /><P d={dots(16, 84, 1.5)} fill={line} fillOpacity={0.8} strokeOpacity={0} />
    </> : null}
    {part === 'halo' ? <><P d={ring(24, 88, 122, 0.15)} fill={line} fillOpacity={0.06} strokeOpacity={0.38} /><P d={ring(24, 70, 104, 0.16, 0.5)} fill={line} fillOpacity={0.08} strokeOpacity={0.45} /></> : null}
  </G>
);

/** True when the person's device asks for less movement. */
export function useStill() {
  const [still, setStill] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
    const s = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => s.remove();
  }, []);
  return still;
}
/** One very slow turn, about two minutes long. Nothing flashes, and it rests when less movement is asked for. */
export function Turning({ size, back, children }: { size: number; back?: boolean; children: React.ReactNode }) {
  const still = useStill(), v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) { v.setValue(0); return; }
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: back ? 150000 : 110000, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
    a.start();
    return () => a.stop();
  }, [still, back, v]);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, transform: still ? [] : [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', back ? '-360deg' : '360deg'] }) }] }}>{children}</Animated.View>;
}
/** A glowing mandala whose two halves drift in opposite directions. */
export const Mandala = ({ size }: { size: number }) => (
  <View pointerEvents="none" style={{ width: size, height: size }}>
    <Svg width={size} height={size} viewBox="-150 -150 300 300" style={{ position: 'absolute' }} {...quiet}><Shades /><Circle cx={0} cy={0} r={148} fill="url(#glow)" /></Svg>
    <Turning size={size}><Svg width={size} height={size} viewBox="-150 -150 300 300" {...quiet}><Rings part="out" /></Svg></Turning>
    <Turning size={size} back><Svg width={size} height={size} viewBox="-150 -150 300 300" {...quiet}><Rings part="in" /></Svg></Turning>
  </View>
);

/** A mala of `total` beads with the meru at the foot. Beads fill as the count or the days go by. */
export function Mala({ done, total, id, size, on = gold, off = 'rgba(255,255,255,.26)' }: { done: number; total: number; id: string; size: number; on?: string; off?: string }) {
  const r = 132, bead = Math.min(11, (Math.PI * r * 0.86) / total + (total > 60 ? 0.2 : 0));
  return (
    <View style={{ width: size, height: size * 1.13 }}>
      <Turning size={size}><Svg width={size} height={size} viewBox="0 0 300 300" {...quiet}><Shades /><Circle cx={150} cy={150} r={122} fill="url(#glow)" /><G transform="translate(150 150)"><Rings part="halo" /></G></Svg></Turning>
      <Svg width={size} height={size * 1.13} viewBox="0 0 300 340" {...quiet}>
        <Shades />
        <Circle cx={150} cy={150} r={r} fill="none" stroke={off} strokeWidth={1.5} />
        {Array.from({ length: total }, (_, i) => {
          const a = Math.PI / 2 + 0.16 + ((i + 0.5) / total) * (Math.PI * 2 - 0.32);
          const now = i === done - 1;
          return <Circle key={i} cx={n1(150 + r * Math.cos(a))} cy={n1(150 + r * Math.sin(a))} r={n1(now ? bead * 1.35 : bead)} fill={i < done ? on : off} />;
        })}
        <Circle cx={150} cy={284} r={13} fill={gold} /><Rect x={143} y={296} width={14} height={7} rx={2} fill={pearl} />
        <P d="M144 303C143 316 140 326 137 335H163C160 326 157 316 156 303Z" fill={rose} /><P d="M150 304V334M146 316L143.5 334M154 316L156.5 334" stroke="#C8505F" strokeWidth={1.2} strokeLinecap="round" />
        <G transform="translate(80 80) scale(1.4)"><EmblemShape id={id} /></G>
      </Svg>
    </View>
  );
}

/** A niche in a temple wall: the cusped arch that holds each path's emblem, lit from within. */
export const ARCH = 'M4 120V52C4 45 11 45 12 38C9 29 20 29 22 21C24 12 36 17 40 10C44 7 48 6 50 0C52 6 56 7 60 10C64 17 76 12 78 21C80 29 91 29 88 38C89 45 96 45 96 52V120Z';
export const Niche = ({ id, color, size = 72, rim }: { id: string; color: string; size?: number; rim?: string }) => (
  <Svg width={size} height={size * 1.2} viewBox="0 0 100 120" {...quiet}>
    <Shades />
    <P d={ARCH} fill={color} stroke={rim} strokeWidth={rim ? 3 : 0} />
    <Circle cx={50} cy={70} r={42} fill="url(#glow)" />
    <G transform="translate(50 70)" stroke={LINE} strokeWidth={0.6}><P d={ring(16, 28, 41, 0.24)} fill={LINE} fillOpacity={0.1} strokeOpacity={0.6} /></G>
    <P d={ARCH} fill="none" stroke={gold} strokeWidth={2} transform="translate(7 9) scale(.86 .925)" />
    <G transform="translate(19 39) scale(.62)"><EmblemShape id={id} /></G>
  </Svg>
);

/** The opening picture: a mandala sun over still water at dawn, seen through a temple arch, with a lotus carrying a lamp. */
export const Dawn = ({ width }: { width: number }) => (
  <Svg width={width} height={Math.round(width * 1.06)} viewBox="0 0 350 371" {...quiet}>
    <Shades />
    <Defs>
      <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#F08A3C" /><Stop offset="0.55" stopColor="#FFC387" /><Stop offset="1" stopColor="#FFE9CC" /></LinearGradient>
      <LinearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFF6DC" /><Stop offset="1" stopColor="#FFC774" /></LinearGradient>
      <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFC98F" /><Stop offset="0.35" stopColor="#EE8450" /><Stop offset="1" stopColor="#9C3414" /></LinearGradient>
      <LinearGradient id="far" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#F3A06E" /><Stop offset="1" stopColor="#FFD9B0" /></LinearGradient>
      <LinearGradient id="near" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#D9683F" /><Stop offset="1" stopColor="#F9B27F" /></LinearGradient>
      <ClipPath id="arch"><P d={ARCH} transform="scale(3.5 3.0917)" /></ClipPath>
    </Defs>
    <G clipPath="url(#arch)">
      <Rect x={0} y={0} width={350} height={260} fill="url(#sky)" />
      <G transform="translate(175 168)">
        <Circle cx={0} cy={0} r={170} fill="url(#glow)" />
        <G transform="scale(1.08)"><Rings part="out" line="#FFF6DF" /><Rings part="in" line="#FFF6DF" /></G>
        <Circle cx={0} cy={0} r={56} fill="url(#sun)" />
      </G>
      <P d="M-10 246C20 214 44 190 66 188C88 190 104 214 130 222C150 228 164 240 176 246C190 238 206 226 226 220C250 212 266 184 290 182C312 184 332 214 360 246Z" fill="url(#far)" />
      <P d="M-10 248C10 226 26 212 40 212C62 214 78 238 112 248Z M360 248C344 224 326 206 310 206C288 208 272 236 238 248Z" fill="url(#near)" />
      <Rect x={0} y={246} width={350} height={126} fill="url(#sea)" />
      <G fill="none" stroke="#FFE7BE">
        {[[62, 6, 0.75], [92, 13, 0.6], [124, 22, 0.48], [158, 33, 0.36], [194, 46, 0.26], [232, 61, 0.18]].map(([x, y, o]) => <Ellipse key={x} cx={175} cy={291} rx={x} ry={y} strokeOpacity={o} strokeWidth={1.8} />)}
      </G>
      <Ellipse cx={175} cy={291} rx={110} ry={34} fill="url(#glow)" />
      <G transform="translate(80 146) scale(1.9)">
        <Lotus />
        <Circle cx={50} cy={44} r={26} fill="url(#glow)" />
        <P d="M36 61H64C63 72 57 76 50 76C43 76 37 72 36 61Z" fill={gold} /><Ellipse cx={50} cy={61} rx={14} ry={2.6} fill={BROWN} />
        <P d="M50 34C59 46 57 58 50 60.5C43 58 41 46 50 34Z" fill="#FFF3CC" /><P d="M50 45C54.5 51 54 57 50 59.5C46 57 45.5 51 50 45Z" fill="#F28A3A" />
      </G>
    </G>
    <P d={ARCH} transform="scale(3.5 3.0917)" fill="none" stroke={gold} strokeWidth={1.6} />
  </Svg>
);

/** Tab icons: a soft shape behind a clear line, so the picture reads at a glance. */
export function TabIcon({ name, color }: { name: string; color: string }) {
  const p = { stroke: color, strokeWidth: 1.7, fill: color, fillOpacity: 0.16, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26" {...quiet}>
      {name === 'today' ? <><P d="M2.5 14.5C6 16 20 16 23.5 14.5C22.5 20.5 18.5 23 13 23C7.5 23 3.5 20.5 2.5 14.5Z" {...p} /><P d="M13 2.5C17 7 16.5 11 13 12.3C9.5 11 9 7 13 2.5Z" {...p} fillOpacity={0.3} /></> : null}
      {name === 'paths' ? <><P d="M13 21C8.5 18 8.5 9.5 13 4C17.5 9.5 17.5 18 13 21Z" {...p} fillOpacity={0.3} /><P d="M13 21C7.5 21 4 16.5 4.5 9.5C7 10.3 8.7 11.3 10 12.8M13 21C18.5 21 22 16.5 21.5 9.5C19 10.3 17.3 11.3 16 12.8" {...p} /><P d="M7 23.5H19" {...p} /></> : null}
      {name === 'manifest' ? <><P d="M13 1.8C13.9 8.6 17.4 12.1 24.2 13C17.4 13.9 13.9 17.4 13 24.2C12.1 17.4 8.6 13.9 1.8 13C8.6 12.1 12.1 8.6 13 1.8Z" {...p} fillOpacity={0.3} /><Circle cx={21} cy={5} r={1.6} fill={color} /><Circle cx={5} cy={21} r={1.6} fill={color} /></> : null}
      {name === 'journal' ? <><P d="M5 3.5H18.5A2.5 2.5 0 0 1 21 6V22.5H7.5A2.5 2.5 0 0 1 5 20Z" {...p} /><P d="M5 20A2.5 2.5 0 0 1 7.5 17.8H21M9.5 8H16.5M9.5 12H14" {...p} fill="none" /></> : null}
      {name === 'journey' ? <><Circle cx={13} cy={10.5} r={3.6} {...p} strokeWidth={1.3} /><P d={dots(11, 8.4, 1.55, 0.5)} transform="translate(13 10.5)" fill={color} /><P d="M13 19.5L10.8 24.5H15.2Z" {...p} /></> : null}
      {name === 'options' ? <><P d="M3 8H11.5M19.5 8H23M3 18H6.5M14.5 18H23" {...p} /><Circle cx={15.5} cy={8} r={3.6} {...p} /><Circle cx={10.5} cy={18} r={3.6} {...p} /></> : null}
    </Svg>
  );
}
/** Turns the sound of a practice on or off. */
export const SoundButton = ({ on, onPress }: { on: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="switch" accessibilityLabel="Sound" accessibilityState={{ checked: on }} aria-checked={on} onPress={onPress} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
    <Svg width={26} height={26} viewBox="0 0 26 26" {...quiet}><P d="M3 10H7.5L13 5V21L7.5 16H3Z" fill={LINE} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" /><P d={on ? 'M16.5 9.5C18.3 11.5 18.3 14.5 16.5 16.5M19.5 6.5C23 10 23 16 19.5 19.5' : 'M17 10L23 16M23 10L17 16'} stroke={LINE} strokeWidth={1.9} strokeLinecap="round" fill="none" /></Svg>
  </Pressable>
);
/** The closing words, for dark and saffron grounds. */
export const Closing = () => (
  <View accessible accessibilityLabel={`${CLOSING.roman}. ${CLOSING.meaning}`} style={{ alignItems: 'center', gap: 2 }}>
    <T style={{ color: '#FFE3A8', fontFamily: f.s, fontSize: 27, lineHeight: 44, textAlign: 'center' }}>{CLOSING.script}</T>
    <T style={{ color: c.white, fontFamily: f.m, textAlign: 'center' }}>{CLOSING.roman}</T>
    <T style={{ color: c.white, textAlign: 'center' }}>{CLOSING.meaning}</T>
  </View>
);
/** Opens Settings from the pages people visit most. */
export const Gear = ({ onPress, color = c.saffron }: { onPress: () => void; color?: string }) => <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={onPress} style={{ width: 48, height: 48, alignItems: 'flex-end', justifyContent: 'center' }}><TabIcon name="options" color={color} /></Pressable>;
