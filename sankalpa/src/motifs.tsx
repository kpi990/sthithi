import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** Kolam: the looped dot drawing made at a threshold each morning. One path, so it stays cheap to draw. */
export function Kolam({ color, rows = 7, width: w }: { color: string; rows?: number; width?: number }) {
  const screen = useWindowDimensions().width, width = w ?? screen, s = 52, cols = Math.ceil(width / s) + 1;
  let d = '', dots = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const X = x * s, Y = y * s, k = s / 2;
    dots += `M${X + k - 2} ${Y + k}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0`;
    // each dot sits in a loop that crosses into the next one
    d += `M${X} ${Y + k}C${X + 8} ${Y + 4} ${X + k - 4} ${Y + 8} ${X + k} ${Y}M${X + k} ${Y}C${X + k + 4} ${Y + 8} ${X + s - 8} ${Y + 4} ${X + s} ${Y + k}M${X + s} ${Y + k}C${X + s - 8} ${Y + s - 4} ${X + k + 4} ${Y + s - 8} ${X + k} ${Y + s}M${X + k} ${Y + s}C${X + k - 4} ${Y + s - 8} ${X + 8} ${Y + s - 4} ${X} ${Y + k}`;
  }
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      <Svg style={{ flexShrink: 0 }} width={width} height={rows * s} viewBox={`0 0 ${width} ${rows * s}`}><Path d={d} stroke={color} strokeWidth={1.4} fill="none" /><Path d={dots} fill={color} /></Svg>
    </View>
  );
}
/** Lotus-petal moulding from the base of a temple wall. It takes the colour of whatever comes next. */
export function Frieze({ color, line = '#F2B04A', width: w }: { color: string; line?: string; width?: number }) {
  const screen = useWindowDimensions().width, width = w ?? screen, n = Math.max(1, Math.round(width / 26)), p = width / n;
  const petal = (x: number, a: number, top: number) => `M${x + a} 20C${x + a - 1} 11 ${x + p / 2 - 3} 8 ${x + p / 2} ${top}C${x + p / 2 + 3} 8 ${x + p - a + 1} 11 ${x + p - a} 20`;
  const all = Array.from({ length: n }, (_, i) => i * p);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <Svg width={width} height={20} viewBox={`0 0 ${width} 20`}><Path d={all.map((x) => petal(x, 0, 1) + 'Z').join('')} fill={color} /><Path d={all.map((x) => petal(x, 6, 9)).join('')} fill="none" stroke={line} strokeWidth={1.3} /></Svg>
    </View>
  );
}
