import React, { useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text as RNText, TextInput, TextInputProps, TextProps, View, ViewStyle } from 'react-native';
import { Frieze, Kolam } from './motifs';

// Path colours live in content.ts. They are close in depth so they sit together, and all carry white text.
export const c = { gold: '#F2B04A', ink: '#3B1A0E', white: '#FFFFFF', ground: '#FFF7F0', saffron: '#B34700', night: '#4A1D08', lotus: '#B53D64', pale: '#FFE4CE', goldPale: '#FDEBC4', mist: '#FFEBDB', line: '#F3DDCB', soft: '#75574A', edge: '#B08F7C' };
export const f = { r: 'Anek400', m: 'Anek600', b: 'Anek800', d: 'Yatra', s: 'Tiro' };

export const T = ({ style, ...p }: TextProps) => <RNText {...p} style={[{ fontFamily: f.r, fontSize: 17, lineHeight: 25, color: c.ink }, style]} />;
export const H = ({ style, ...p }: TextProps) => <RNText accessibilityRole="header" {...p} style={[{ fontFamily: f.d, fontSize: 29.5, lineHeight: 40, color: c.ink }, style]} />;
export const H2 = ({ style, ...p }: TextProps) => <RNText accessibilityRole="header" {...p} style={[{ fontFamily: f.d, fontSize: 20, lineHeight: 29, color: c.ink }, style]} />;
export const Small = ({ style, ...p }: TextProps) => <T {...p} style={[{ fontSize: 14.5, lineHeight: 21, color: c.soft }, style]} />;

type B = { label: string; onPress: () => void; kind?: 'main' | 'light' | 'plain'; disabled?: boolean; on?: 'light' | 'dark'; style?: StyleProp<ViewStyle> };
export function Button({ label, onPress, kind = 'main', disabled, on = 'light', style }: B) {
  const dark = on === 'dark';
  const bg = kind === 'main' ? (dark ? c.gold : c.saffron) : kind === 'light' ? (dark ? 'rgba(255,255,255,.14)' : c.white) : 'transparent';
  const fg = kind === 'main' ? (dark ? c.ink : c.white) : dark ? c.white : c.saffron;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [st.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }, kind === 'light' && !dark && { borderWidth: 1.5, borderColor: c.saffron }, style]}>
      <RNText style={{ fontFamily: f.m, fontSize: 17.5, color: fg, textAlign: 'center', textDecorationLine: 'none' }}>{label}</RNText>
    </Pressable>
  );
}

export function Field({ label, hint, value, onChangeText, ...p }: TextInputProps & { label: string; hint?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 5 }}>
      <RNText style={{ fontFamily: f.m, fontSize: 17, lineHeight: 23, color: c.ink }}>{label}</RNText>
      {hint ? <Small>{hint}</Small> : null}
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} multiline maxLength={400} placeholderTextColor="#7A5F53"
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} {...p}
        style={[st.input, { borderColor: focus ? c.saffron : c.edge }, p.style]} />
    </View>
  );
}

export function Choice({ options, value, onChange, label }: { label: string; options: { v: any; t: string; sub?: string }[]; value: any; onChange: (v: any) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', gap: 8 }}>
      {options.map((o) => {
        const sel = o.v === value;
        return (
          <Pressable key={String(o.v)} accessibilityRole="radio" accessibilityState={{ checked: sel }} aria-checked={sel} onPress={() => onChange(o.v)}
            style={[st.choice, sel && { backgroundColor: c.mist, borderColor: c.saffron }]}>
            <RNText style={{ fontFamily: f.m, fontSize: 16, color: sel ? c.saffron : c.ink, textAlign: 'center' }}>{o.t}</RNText>
            {o.sub ? <RNText style={{ fontFamily: f.r, fontSize: 13.5, color: sel ? c.saffron : c.soft, textAlign: 'center' }}>{o.sub}</RNText> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
/** Full-width band: the ground colour reaches the screen edges, the content stays in one readable column. */
export const Band = ({ color = c.ground, children, style, kolam, frieze, rows }: { color?: string; children: React.ReactNode; style?: StyleProp<ViewStyle>; kolam?: string; frieze?: string; rows?: number }) => (
  <View style={{ backgroundColor: color, overflow: 'hidden' }}>
    {kolam ? <Kolam color={kolam} rows={rows} /> : null}
    <View style={[st.col, style, frieze ? { paddingBottom: 38 } : null]}>{children}</View>
    {frieze ? <Frieze color={frieze} /> : null}
  </View>
);
/** The top of a page: threshold kolam behind the title, lotus petals where it meets the content. */
export const Top = ({ title, sub, left, right, color = c.pale, line = '#B347002E', art }: { title: string; sub?: string; left?: React.ReactNode; right?: React.ReactNode; color?: string; line?: string; art?: React.ReactNode }) => (
  <Band color={color} kolam={line} frieze={c.ground} style={{ paddingTop: left ? 8 : 24, gap: 8 }}>
    {left || right ? <View style={[st.row, { justifyContent: 'space-between', minHeight: 48 }]}>{left ?? <View />}{right}</View> : null}
    <View style={[st.row, { gap: 16 }]}><View style={{ flex: 1, gap: 6 }}><H>{title}</H>{sub ? <T>{sub}</T> : null}</View>{art}</View>
  </Band>
);
export const Card = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ backgroundColor: c.white, borderRadius: 24, borderWidth: 1, borderColor: c.line, padding: 18, gap: 12 }, style]}>{children}</View>;
export const Tag = ({ children }: { children: string }) => <T style={{ fontFamily: f.m, fontSize: 14, color: c.ink, backgroundColor: c.goldPale, borderRadius: 10, paddingHorizontal: 9, overflow: 'hidden' }}>{children}</T>;
/** Choices that wrap onto more lines. `many` lets the person pick more than one. */
export function Chips({ options, value, onChange, label, many }: { label: string; many?: boolean; options: { v: string; t: string }[]; value: string[]; onChange: (v: string) => void }) {
  return (
    <View accessibilityRole={many ? undefined : 'radiogroup'} accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => {
        const on = value.includes(o.v);
        return <Pressable key={o.v} accessibilityRole={many ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(o.v)} style={{ minHeight: 46, justifyContent: 'center', borderRadius: 23, borderWidth: 1.5, paddingHorizontal: 16, borderColor: on ? c.saffron : c.edge, backgroundColor: on ? c.saffron : c.white }}>
          <RNText style={{ fontFamily: f.m, fontSize: 16, color: on ? c.white : c.ink }}>{o.t}</RNText></Pressable>;
      })}
    </View>
  );
}
export const Notice = ({ children }: { children: React.ReactNode }) => (
  <View style={{ backgroundColor: c.goldPale, borderRadius: 14, padding: 14 }}><T style={{ fontSize: 15.5, lineHeight: 22 }}>{children}</T></View>
);

export const st = StyleSheet.create({
  col: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 24, gap: 16 },
  btn: { minHeight: 54, borderRadius: 18, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  input: { fontFamily: f.r, fontSize: 17, lineHeight: 24, color: c.ink, backgroundColor: c.white, borderWidth: 1.5, borderRadius: 14, padding: 13, minHeight: 78, textAlignVertical: 'top' },
  choice: { flex: 1, minHeight: 54, borderRadius: 14, borderWidth: 1.5, borderColor: c.edge, alignItems: 'center', justifyContent: 'center', padding: 8, backgroundColor: c.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
