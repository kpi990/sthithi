import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ARCH, Mala, Niche, TabIcon } from '../art';
import { PATHS } from '../content';
import { Frieze, Kolam } from '../motifs';
import { Button, Card, Choice, Field, H, H2, Notice, Small, T, c, f, st } from '../ui';

const W = 1440, PAD = 80;
const Sec = ({ title, note, children, color = c.ground }: { title: string; note: string; children: React.ReactNode; color?: string }) => (
  <View style={{ backgroundColor: color, paddingHorizontal: PAD, paddingVertical: 56, gap: 28 }}>
    <View style={{ gap: 6 }}><H>{title}</H><T style={{ maxWidth: 760 }}>{note}</T></View>{children}
  </View>
);
const Row = ({ children, gap = 24 }: { children: React.ReactNode; gap?: number }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>{children}</View>;
const lum = (h: string) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const COLORS: [string, string, string, string, string][] = [
  ['Dawn', c.ground, c.ink, 'Page ground', 'First light on the water'], ['Shell white', c.white, c.ink, 'Cards and fields', 'The conch'],
  ['Sandalwood', c.ink, c.white, 'Text', 'Temple wood'], ['Saffron', c.saffron, c.white, 'Main actions', 'The colour of renunciation'],
  ['Ember', c.night, c.white, 'Daily practice', 'The lamp-lit inner room'], ['Marigold', c.gold, c.ink, 'Progress, actions on dark', 'Temple garlands'],
  ['Lotus', c.lotus, c.white, 'Small accents', 'Lakshmi’s flower'], ['Apricot', c.pale, c.ink, 'Page headers', ''], ['Marigold pale', c.goldPale, c.ink, 'Hints and notes', ''], ['Saffron mist', c.mist, c.ink, 'Selected state', ''],
];
const MEAN: Record<string, string> = { ganesha: 'Modak, his favourite sweet', hanuman: 'Gada, the mace', dhruva: 'Discus and the pole star', lakshmi: 'Lotus', saraswati: 'Veena', parvati: 'Crescent and lotus', shiva: 'Trident and drum', durga: 'The three eyes' };
const no = () => {};

export function DesignSystem() {
  return (
    <View style={{ width: W, backgroundColor: c.ground }}>
      <View style={{ backgroundColor: c.saffron, paddingHorizontal: PAD, paddingTop: 72, paddingBottom: 92, flexDirection: 'row', alignItems: 'center', gap: 60, overflow: 'hidden' }}>
        <Kolam color="#FFFFFF14" rows={9} width={W} />
        <View style={{ flex: 1, gap: 14 }}>
          <H style={{ color: c.white, fontSize: 54, lineHeight: 70 }}>Sankora design system</H>
          <T style={{ color: c.white, fontSize: 20, lineHeight: 30, maxWidth: 640 }}>A temple at dawn, made modern: quiet space, one clear action per screen, and ornament only where it carries meaning.</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 14 }}>{['ganesha', 'dhruva', 'lakshmi'].map((id) => <Niche key={id} id={id} color={PATHS.find((p) => p.id === id)!.field} size={130} rim={c.goldPale} />)}</View>
        <Frieze color={c.ground} width={W} />
      </View>

      <Sec title="Colour" note="Dawn and white cover most of a screen. Saffron marks what to press. Marigold marks what is kept. The ratio beside each name is text contrast; 4.5 is the usual minimum for body text.">
        <Row gap={16}>
          {COLORS.map(([n, bg, fg, use, from]) => (
            <View key={n} style={{ width: 243, height: 172, borderRadius: 24, backgroundColor: bg, padding: 18, justifyContent: 'space-between', borderWidth: 1, borderColor: c.line }}>
              <View><T style={{ color: fg, fontFamily: f.m }}>{n}</T><T style={{ color: fg, fontSize: 14.5, lineHeight: 20 }}>{from}</T></View>
              <View><T style={{ color: fg, fontSize: 14.5, lineHeight: 20 }}>{use}</T><T style={{ color: fg, fontSize: 14.5, lineHeight: 20 }}>{bg}   {contrast(bg, fg).toFixed(1)}</T></View>
            </View>))}
        </Row>
      </Sec>

      <Sec color={c.white} title="The eight paths" note="Path colours are close in depth and strength, so any two sit well together. Each deity is shown by a traditional attribute in a temple niche, never by a drawn face.">
        <Row gap={16}>
          {PATHS.map((p) => (
            <View key={p.id} style={{ width: 308, borderRadius: 24, backgroundColor: p.tint, padding: 16, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              <Niche id={p.id} color={p.field} size={92} />
              <View style={{ flex: 1 }}><T style={{ fontFamily: f.m, fontSize: 15, color: p.field }}>{p.deity}</T><H2>{p.name}</H2><Small style={{ color: c.ink }}>{MEAN[p.id]}</Small><Small style={{ color: c.ink }}>{p.field}  {p.tint}</Small></View>
            </View>))}
        </Row>
      </Sec>

      <Sec title="Type" note="Yatra One carries titles and vows. Its strokes come from hand-painted Indian railway signs. Tiro Devanagari Sanskrit sets the mantras. Anek Devanagari does the reading and the interface. All three cover Devanagari, so Hindi can follow without new fonts.">
        <View style={{ flexDirection: 'row', gap: 60 }}>
          <View style={{ flex: 1, gap: 16 }}>
            <View><Small>Title, Yatra One 29.5 / 40</Small><H>Make a vow. Live it, a day at a time.</H></View>
            <View><Small>Section, Yatra One 20 / 29</Small><H2>Before you go on, ask yourself</H2></View>
            <View><Small>Mantra, Tiro 30 / 48</Small><H style={{ fontFamily: f.s, fontSize: 30, lineHeight: 48, color: c.saffron }}>ॐ नमो भगवते वासुदेवाय</H></View>
          </View>
          <View style={{ flex: 1, gap: 16 }}>
            <View><Small>Body, Anek Regular 17 / 25</Small><T>A sankalpa is a resolve you hold in your heart and act on.</T></View>
            <View><Small>Label, Anek SemiBold 17 / 23</Small><T style={{ fontFamily: f.m }}>My small step each day</T></View>
            <View><Small>Count and price, Anek ExtraBold 36 / 42</Small><T style={{ fontFamily: f.b, fontSize: 36, lineHeight: 42 }}>41  ₹999</T></View>
            <View><Small>Support, Anek Regular 14.5 / 21</Small><Small>Small enough for your worst day.</Small></View>
          </View>
        </View>
      </Sec>

      <Sec color={c.white} title="Motifs" note="Each motif has one job. If it has no job on a screen, leave it out.">
        <Row>
          <Card style={{ width: 302 }}><View style={{ height: 210, alignItems: 'center', justifyContent: 'center' }}><Svg width={150} height={180} viewBox="0 0 100 120"><Path d={ARCH} fill={c.pale} /><Path d={ARCH} fill="none" stroke={c.gold} strokeWidth={2} transform="translate(7 9) scale(.86 .925)" /></Svg></View><H2>Temple arch</H2><T>Frames a picture or an emblem. Marks a path you can enter.</T></Card>
          <Card style={{ width: 302 }}><View style={{ height: 210, borderRadius: 16, overflow: 'hidden', backgroundColor: c.pale }}><Kolam color="#B3470055" rows={5} width={264} /></View><H2>Kolam</H2><T>The threshold drawing. Faint, behind a page header or a quiet screen, never behind long text.</T></Card>
          <Card style={{ width: 302 }}><View style={{ height: 210, borderRadius: 16, overflow: 'hidden', backgroundColor: c.saffron }}><Frieze color={c.white} width={264} /></View><H2>Lotus moulding</H2><T>Ends a header and opens the content below it.</T></Card>
          <Card style={{ width: 302 }}><View style={{ height: 210, borderRadius: 16, backgroundColor: c.night, alignItems: 'center', justifyContent: 'center' }}><Mala id="lakshmi" done={8} total={11} size={170} /></View><H2>Mala</H2><T>Shows progress: one bead for each day, or for each repetition of the mantra.</T></Card>
        </Row>
      </Sec>

      <Sec title="Components" note="Touch targets are at least 48 high. State is shown by words or shape as well as colour.">
        <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
          <Card style={{ flex: 1 }}><H2>Buttons</H2><Button label="Main action" onPress={no} /><Button kind="light" label="Second choice" onPress={no} /><Button kind="plain" label="Quiet action" onPress={no} /><Button disabled label="Not ready yet" onPress={no} /></Card>
          <Card style={{ flex: 1, backgroundColor: c.night }}><H2 style={{ color: c.white }}>On dark</H2><Button on="dark" label="Main action" onPress={no} /><Button on="dark" kind="light" label="Second choice" onPress={no} /><Button on="dark" kind="plain" label="Quiet action" onPress={no} /><View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center' }}>{[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ width: 22, height: 5, borderRadius: 3, backgroundColor: i < 3 ? c.gold : 'rgba(255,255,255,.25)' }} />)}</View></Card>
          <Card style={{ flex: 1 }}><H2>Fields and hints</H2><Field label="My sankalpa" hint="Write it in the present." value="I want to get fit" onChangeText={no} /><Notice>Say it as something you do.</Notice></Card>
        </View>
        <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
          <Card style={{ flex: 1 }}><H2>Choices</H2><Choice label="Days" value={11} onChange={no} options={[{ v: 11, t: '11 days', sub: 'A first vow' }, { v: 21, t: '21 days', sub: 'Plus' }, { v: 41, t: '41 days', sub: 'Plus' }]} /></Card>
          <Card style={{ flex: 1 }}><H2>Navigation</H2><View style={{ flexDirection: 'row' }}>{[['today', 'Today'], ['manifest', 'Manifest'], ['paths', 'Wisdom'], ['journal', 'Journal'], ['journey', 'My Journey']].map(([k, l], i) => <View key={k} style={{ flex: 1, alignItems: 'center', gap: 2 }}><View style={{ backgroundColor: i ? c.white : c.mist, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 2 }}><TabIcon name={k} color={i ? c.soft : c.saffron} /></View><T style={{ fontFamily: f.m, fontSize: 13.5, lineHeight: 18, color: i ? c.soft : c.saffron }}>{l}</T></View>)}</View></Card>
          <Card style={{ flex: 1 }}><H2>Shape and space</H2><View style={[st.row, { justifyContent: 'space-between' }]}>{[['Field', 14], ['Button', 18], ['Card', 24]].map(([l, r]) => <View key={l} style={{ alignItems: 'center', gap: 6 }}><View style={{ width: 92, height: 54, borderRadius: r as number, backgroundColor: c.mist, borderWidth: 1.5, borderColor: c.saffron }} /><Small>{l} {r}</Small></View>)}</View><Small>Screen margin 20. Gap between blocks 16.</Small></Card>
        </View>
      </Sec>

      <Sec color={c.white} title="Voice" note="Warm, plain and honest.">
        <View style={{ flexDirection: 'row', gap: 24 }}>
          <Card style={{ flex: 1, backgroundColor: c.mist }}><H2>We say</H2><T>Day 9 is kept.</T><T>That is all right. Would a smaller step be easier to keep?</T><T>A sankalpa guides your effort. It cannot guarantee a result.</T></Card>
          <Card style={{ flex: 1, backgroundColor: c.goldPale }}><H2>We never say</H2><T>Your wish will come true.</T><T>You broke your streak.</T><T>Pay now to unlock your blessing.</T></Card>
        </View>
      </Sec>
    </View>
  );
}
