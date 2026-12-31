import React, { useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text as RNText, TextInput, TextInputProps, TextProps, View, ViewStyle } from 'react-native';

export const c = { gold: '#F8B61C', ink: '#3F0B26', white: '#FFFFFF', peacock: '#075E5A', night: '#06312F', lotus: '#E0357A', line: '#E8D9DF', soft: '#7A5568' };
export const f = { r: 'Anek400', m: 'Anek600', b: 'Anek800' };

export const T = ({ style, ...p }: TextProps) => <RNText {...p} style={[{ fontFamily: f.r, fontSize: 17, lineHeight: 25, color: c.ink }, style]} />;
export const H = ({ style, ...p }: TextProps) => <RNText accessibilityRole="header" {...p} style={[{ fontFamily: f.b, fontSize: 34, lineHeight: 37, color: c.ink }, style]} />;
export const H2 = ({ style, ...p }: TextProps) => <RNText accessibilityRole="header" {...p} style={[{ fontFamily: f.b, fontSize: 21, lineHeight: 26, color: c.ink }, style]} />;
export const Small = ({ style, ...p }: TextProps) => <T {...p} style={[{ fontSize: 14.5, lineHeight: 21, color: c.soft }, style]} />;

type B = { label: string; onPress: () => void; kind?: 'main' | 'light' | 'plain'; disabled?: boolean; on?: 'light' | 'dark'; style?: StyleProp<ViewStyle> };
export function Button({ label, onPress, kind = 'main', disabled, on = 'light', style }: B) {
  const dark = on === 'dark';
  const bg = kind === 'main' ? (dark ? c.gold : c.ink) : kind === 'light' ? (dark ? 'rgba(255,255,255,.14)' : c.white) : 'transparent';
  const fg = kind === 'main' ? (dark ? c.ink : c.white) : dark ? c.white : c.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [st.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }, kind === 'light' && !dark && { borderWidth: 1.5, borderColor: c.ink }, style]}>
      <RNText style={{ fontFamily: f.m, fontSize: 17.5, color: fg, textAlign: 'center', textDecorationLine: kind === 'plain' ? 'underline' : 'none' }}>{label}</RNText>
    </Pressable>
  );
}

export function Field({ label, hint, value, onChangeText, ...p }: TextInputProps & { label: string; hint?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 5 }}>
      <RNText style={{ fontFamily: f.m, fontSize: 17, lineHeight: 23, color: c.ink }}>{label}</RNText>
      {hint ? <Small>{hint}</Small> : null}
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} multiline maxLength={400} placeholderTextColor="#8B6C7B"
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} {...p}
        style={[st.input, { borderColor: focus ? c.lotus : '#A98A99' }, p.style]} />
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
            style={[st.choice, sel && { backgroundColor: c.ink, borderColor: c.ink }]}>
            <RNText style={{ fontFamily: f.m, fontSize: 16, color: sel ? c.white : c.ink, textAlign: 'center' }}>{o.t}</RNText>
            {o.sub ? <RNText style={{ fontFamily: f.r, fontSize: 13.5, color: sel ? c.white : c.soft, textAlign: 'center' }}>{o.sub}</RNText> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
/** Full-width band: the ground colour reaches the screen edges, the content stays in one readable column. */
export const Band = ({ color = c.white, children, style }: { color?: string; children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={{ backgroundColor: color }}><View style={[st.col, style]}>{children}</View></View>
);
export const Notice = ({ children }: { children: React.ReactNode }) => (
  <View style={{ backgroundColor: '#FFF0C9', borderRadius: 14, padding: 14 }}><T style={{ fontSize: 15.5, lineHeight: 22 }}>{children}</T></View>
);

export const st = StyleSheet.create({
  col: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 24, gap: 16 },
  btn: { minHeight: 54, borderRadius: 27, paddingHorizontal: 22, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  input: { fontFamily: f.r, fontSize: 17, lineHeight: 24, color: c.ink, backgroundColor: c.white, borderWidth: 1.5, borderRadius: 14, padding: 13, minHeight: 78, textAlignVertical: 'top' },
  choice: { flex: 1, minHeight: 54, borderRadius: 14, borderWidth: 1.5, borderColor: '#A98A99', alignItems: 'center', justifyContent: 'center', padding: 8, backgroundColor: c.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
