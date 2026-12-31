import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { Mala, Mandala, Niche, SoundButton, useStill } from '../art';
import { Track, ring, useSound } from '../sound';
import { pathOf } from '../content';
import { affirmations, cardsFor, dayNumber, logDay, needsSupport } from '../logic';
import { useStore } from '../store';
import { Band, Button, Field, H, H2, Small, T, c, f, st } from '../ui';
import { Support } from './Create';
import type { Go } from '../../App';

export const tap = (big = false) => { if (Platform.OS !== 'web') (big ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)).catch(() => {}); };
const D = (p: React.ComponentProps<typeof T>) => <T {...p} style={[{ color: c.white, textAlign: 'center' }, p.style]} />;

/** Keeps the screen on during the parts where nobody touches it. */
export function useAwake() {
  useEffect(() => { activateKeepAwakeAsync('practice').catch(() => {}); return () => { Promise.resolve(deactivateKeepAwake('practice')).catch(() => {}); }; }, []);
}
export function Breath({ onDone, breaths = 6 }: { onDone: () => void; breaths?: number }) {
  const [n, setN] = useState(0); // half-breaths completed
  useAwake();
  const still = useStill();
  const scale = useRef(new Animated.Value(0.6)).current;
  const total = breaths * 2;
  useEffect(() => {
    if (n >= total) return;
    if (!still) Animated.timing(scale, { toValue: n % 2 ? 0.6 : 1, duration: n % 2 ? 5800 : 3900, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }).start();
    const t = setTimeout(() => setN(n + 1), n % 2 ? 6000 : 4000);
    return () => clearTimeout(t);
  }, [n, still, scale, total]);
  const over = n >= total;
  return (
    <>
      <H style={{ color: c.white, textAlign: 'center' }}>Settle</H>
      <D>Sit comfortably, with your back easy and upright.</D>
      <View style={{ height: 310, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ position: 'absolute', transform: [{ scale: still ? 1 : scale }] }}><Mandala size={310} /></Animated.View>
        <View style={{ position: 'absolute', width: 164, height: 164, borderRadius: 82, backgroundColor: c.saffron }} />
        <T accessibilityLiveRegion="polite" style={{ color: c.white, fontFamily: f.d, fontSize: 23, lineHeight: 34 }}>{over ? 'Good' : n % 2 ? 'Breathe out' : 'Breathe in'}</T>
        <D style={{ fontSize: 15.5 }}>{over ? `${breaths} slow breaths` : `Breath ${Math.floor(n / 2) + 1} of ${breaths}`}</D>
      </View>
      <Button on="dark" kind={over ? 'main' : 'light'} label={over ? 'Continue' : 'Skip ahead'} onPress={onDone} />
    </>
  );
}

const TRACKS: [Track | null, number][] = [['aum', 0.8], ['music', 0.8], ['music', 0.6], ['drone', 0.7], ['music', 0.35], [null, 0]];
export function Practice({ go }: { go: Go }) {
  const { s, set, today, vow } = useStore();
  const width = useWindowDimensions().width;
  const date = useRef(today).current; // a practice that crosses midnight still counts for the day it began
  const saved = s.draft && vow && s.draft.vowId === vow.id && s.draft.date === date ? s.draft : null;
  const [step, setStep] = useState(saved?.step ?? 0), [beads, setBeads] = useState(saved?.beads ?? 0);
  const [note, setNote] = useState(vow?.log[date]?.note ?? ''), [help, setHelp] = useState(false);
  const id = vow?.id, [track, volume] = TRACKS[step];
  useSound(vow && !s.quiet ? track : null, volume);
  useEffect(() => { if (id && step < 5) set((x) => ({ ...x, draft: { vowId: id, date, step, beads } })); }, [id, step, beads, date, set]);
  if (!vow) return null;
  const p = pathOf(vow.pathId), day = dayNumber(vow, date), next = () => setStep((x) => x + 1);
  const full = beads >= vow.rounds;
  const count = () => { if (full) return; tap(beads + 1 === vow.rounds); setBeads((b) => Math.min(vow.rounds, b + 1)); };
  const finish = () => { set((x) => ({ ...logDay(x, vow.id, date, { practiced: true, note: note.trim() || undefined }), draft: null })); if (!s.quiet) ring(); setStep(5); };

  return (
    <View style={{ flexGrow: 1, backgroundColor: c.night }}>
      <Band color={c.night} kolam="#FFFFFF12" rows={step === 1 ? 7 : 26} style={{ gap: 20, paddingTop: 14 }}>
        {step < 5 ? (
          <View style={[st.row, { justifyContent: 'space-between' }]}>
            <Button on="dark" kind="plain" style={{ paddingHorizontal: 0 }} label={step ? 'Back' : 'Close'} onPress={() => (step ? setStep(step - 1) : go('today'))} />
            <View accessible accessibilityLabel={`Part ${step + 1} of 5`} style={{ flexDirection: 'row', gap: 6 }}>{[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ width: 22, height: 5, borderRadius: 3, backgroundColor: i <= step ? c.gold : 'rgba(255,255,255,.25)' }} />)}</View>
            <SoundButton on={!s.quiet} onPress={() => set((x) => ({ ...x, quiet: !x.quiet }))} />
          </View>) : null}

        {step === 0 && <Breath onDone={next} />}

        {step === 1 && <>
          <View style={{ alignItems: 'center' }}><Niche id={p.id} color={p.field} size={138} /></View>
          {day === 1 ? <>
            <H style={{ color: c.white }}>{p.story.title}</H>
            {p.story.parts.map((x) => <T key={x} style={{ color: c.white, fontSize: 18.5, lineHeight: 28 }}>{x}</T>)}
            <T style={{ color: c.gold, fontFamily: f.m, fontSize: 19, lineHeight: 27 }}>{p.story.lesson}</T>
            <Small style={{ color: '#F0CDB4' }}>{p.story.source}</Small>
          </> : <>
            <H style={{ color: c.white, textAlign: 'center' }}>{p.thoughts[(day - 1) % 7]}</H>
            <D>{p.story.lesson}</D>
          </>}
          <Button on="dark" label="Continue" onPress={next} />
        </>}

        {step === 2 && <>
          <D>Say it aloud, or in your heart, three times.</D>
          <H style={{ color: c.gold, textAlign: 'center', marginVertical: 26 }}>{vow.statement}</H>
          {vow.sign ? <D>Picture this for a moment: {vow.sign}</D> : <D>Picture one ordinary moment when this is true.</D>}
          {affirmations(s).length ? <D style={{ color: c.gold }}>{cardsFor(s, date, 1)[0]}</D> : null}
          <D>Now remember what may get in the way, and your answer to it: {vow.plan}</D>
          <Button on="dark" label="I have said it" onPress={next} />
        </>}

        {step === 3 && <>
          <View style={{ gap: 4 }}>
            <T style={{ color: c.gold, fontFamily: f.s, fontSize: 30, lineHeight: 48, textAlign: 'center' }}>{p.mantra.script}</T>
            <D style={{ fontFamily: f.m, fontSize: 19 }}>{p.mantra.roman}</D>
          </View>
          <Pressable onPress={count} disabled={full} accessibilityRole="button" accessibilityLabel={full ? 'All repetitions complete' : `Count one repetition, ${beads} of ${vow.rounds}`} style={({ pressed }) => ({ alignItems: 'center', opacity: pressed ? 0.88 : 1, paddingVertical: 4 })}>
            <Mala id={p.id} done={beads} total={vow.rounds} size={Math.min(width - 60, 310)} />
            <T style={{ color: c.white, fontFamily: f.b, fontSize: 36, lineHeight: 42 }}>{beads}<T style={{ color: '#F0CDB4', fontSize: 18 }}> of {vow.rounds}</T></T>
            <D>{full ? 'Rest here for a breath' : 'Tap once for each repetition'}</D>
          </Pressable>
          {full ? <Button on="dark" label="Continue" onPress={next} /> : (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button on="dark" kind="light" style={{ flex: 1 }} label="Undo one" disabled={!beads} onPress={() => setBeads(Math.max(0, beads - 1))} />
              <Button on="dark" kind="light" style={{ flex: 1 }} label="I used my mala" onPress={() => setBeads(vow.rounds)} />
            </View>)}
          <Button on="dark" kind="plain" label={help ? 'Hide help' : 'How do I say this?'} onPress={() => setHelp(!help)} />
          {help ? <View style={{ gap: 10 }}>
            <D style={{ fontFamily: f.m }}>{p.mantra.say}</D>
            <D>{p.mantra.meaning}</D>
            <D style={{ fontSize: 15.5 }}>Say it softly or silently, at an easy pace. With beads, many people hold the mala in the right hand, move it with the thumb over the middle finger, and turn back at the large meru bead without crossing it. If your teacher or family does it differently, follow them.</D>
          </View> : null}
        </>}

        {step === 4 && <>
          <H style={{ color: c.white }}>Your step today</H>
          <View style={{ backgroundColor: c.goldPale, borderRadius: 24, padding: 18 }}><H2 accessibilityRole="text">{vow.action}</H2></View>
          <T style={{ color: c.white }}>Decide when and where you will do it. Then write a line, if you like.</T>
          <View style={{ backgroundColor: c.white, borderRadius: 20, padding: 16 }}><Field label="Today I noticed, or I am grateful for…" value={note} onChangeText={setNote} maxLength={1000} /></View>
          {needsSupport(note) ? <Support /> : null}
          <Button on="dark" label="Finish today’s practice" onPress={finish} />
        </>}

        {step === 5 && <View style={{ alignItems: 'center', gap: 18, paddingTop: 30 }}>
          <Mala id={p.id} done={day} total={vow.days} size={Math.min(width - 60, 310)} />
          <H style={{ color: c.white, textAlign: 'center' }}>{day >= vow.days ? 'Every day is kept' : `Day ${day} is kept`}</H>
          <D>Now go and do your step. Come back and mark it when it is done.</D>
          <Button on="dark" style={{ alignSelf: 'stretch' }} label="Back to today" onPress={() => go('today')} />
        </View>}
      </Band>
    </View>
  );
}
