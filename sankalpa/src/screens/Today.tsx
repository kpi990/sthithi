import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { accounts, useAccount } from '../account';
import { Closing, Gear, Dawn, Emblem, Mala, Mandala } from '../art';
import { pathOf } from '../content';
import { BRAND } from '../legal';
import { MAX_ACTIVE, addMonths, dayNumber, hasPlus, journal, kept, logDay, patchEntry, pickFor, reviewDue } from '../logic';
import { useStore } from '../store';
import { Band, Button, Card, H, H2, Small, T, c, f, st } from '../ui';
import { TechniqueRow, UnderWay } from './Manifest';
import { longDate } from './Player';
import type { Go } from '../../App';

export function Welcome({ go }: { go: Go }) {
  const { user } = useAccount();
  const w = Math.min(useWindowDimensions().width - 48, 400);
  return (
    <Band kolam="#B347001F" rows={32} style={{ paddingTop: 26, gap: 14 }}>
      <View style={{ alignItems: 'center' }}>
        <T accessibilityRole="header" accessibilityLabel={BRAND.name} style={{ fontFamily: f.d, fontSize: 34, lineHeight: 44, letterSpacing: 5, paddingLeft: 5, color: c.saffron }}>{BRAND.name.toUpperCase()}</T>
        <T style={{ fontFamily: f.m, fontSize: 11.5, lineHeight: 18, letterSpacing: 1.4, color: c.soft, textTransform: 'uppercase', textAlign: 'center' }}>{BRAND.line}</T>
      </View>
      <View style={{ alignItems: 'center' }}><Dawn width={w} /></View>
      <H style={{ fontSize: 28, lineHeight: 41, textAlign: 'center', marginTop: 4 }}>{BRAND.tagline}</H>
      <T style={{ textAlign: 'center' }}>Turn what you seek into a vow, and live it one day at a time.</T>
      <Button label="Begin" onPress={() => go('focus')} />
      {accounts && !user ? <Button kind="plain" label="I already have an account" onPress={() => go('account')} /> : null}
      <Small style={{ textAlign: 'center' }}>No account needed. What you write stays on this device.</Small>
      <Card style={{ marginTop: 10, gap: 16 }}>
        {BRAND.ideas.map((x, i) => (
          <View key={x.name} style={[st.row, { alignItems: 'flex-start', gap: 14 }]}>
            <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: c.mist }}><T accessible={false} style={{ fontFamily: f.d, fontSize: 19, lineHeight: 26, color: c.saffron }}>{i + 1}</T></View>
            <View style={{ flex: 1 }}><H2>{x.name}</H2><T>{x.text} {x.how}</T></View>
          </View>
        ))}
      </Card>
    </Band>
  );
}

/** The Daily Sankora Ritual: a morning, one step in the day and an evening. */
function Ritual({ go }: { go: Go }) {
  const { s, set, today, vow } = useStore();
  const [smaller, setSmaller] = useState(false);
  const v = vow?.status === 'active' ? vow : null, d = v?.log[today] ?? {}, mine = journal(s).filter((e) => e.date === today);
  const morning = v ? !!d.practiced : mine.some((e) => e.run === 'morning'), evening = mine.some((e) => e.run === 'evening' || e.run === 'night');
  const steps = mine.filter((e) => e.words.act).reverse(), day = (!v || !!d.acted) && steps.every((e) => e.did) && !!(v || steps.length);
  const mark = (acted: boolean) => { set((x) => logDay(x, v!.id, today, { acted })); setSmaller(!acted); };
  const part = (n: string, sub: string, done: boolean, body: React.ReactNode) => (
    <View style={[st.row, { alignItems: 'flex-start', gap: 14 }]}>
      <View accessible accessibilityLabel={done ? 'Done' : 'Not done yet'} style={{ width: 30, height: 30, borderRadius: 15, marginTop: 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: done ? c.saffron : c.edge, backgroundColor: done ? c.saffron : c.white }}>{done ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.gold }} /> : null}</View>
      <View style={{ flex: 1, gap: 8 }}><View><H2>{n}</H2><Small>{sub}</Small></View>{body}</View>
    </View>);
  const tick = (key: string, text: string, did: boolean, yes: () => void, undo: () => void) => (
    <View key={key} style={{ gap: 8 }}><T style={{ fontFamily: f.m }}>{text}</T>
      {did ? <View style={[st.row, { justifyContent: 'space-between' }]}><T style={{ color: c.saffron, flex: 1 }}>Done.</T><Button kind="plain" label="Undo" onPress={undo} /></View> : <Button label="I did it" onPress={yes} />}</View>);
  return (
    <Card style={{ gap: 20 }}>
      <H2>Your daily ritual</H2>
      {part('Morning', v ? 'Breath, story, sankalpa and mantra' : 'Sankalpa, affirmation and a picture of the day', morning,
        morning || v ? null : <Button label="Begin the morning" onPress={() => go('run', 'morning')} />)}
      {part('Through the day', 'One step that matches your intention', day, <View style={{ gap: 14 }}>
        {v ? <>
          <T style={{ fontSize: 19, lineHeight: 27 }}>{v.action}</T>
          {d.acted === undefined || (d.acted === false && !smaller)
            ? <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button style={{ flex: 1 }} label="I did it" onPress={() => mark(true)} />
                {d.acted === undefined ? <Button style={{ flex: 1 }} kind="light" label="Not today" onPress={() => mark(false)} /> : null}
              </View>
            : d.acted
              ? <View style={[st.row, { justifyContent: 'space-between' }]}><T style={{ fontFamily: f.m, color: c.saffron, flex: 1 }}>Done. This is the part that moves things.</T><Button kind="plain" label="Undo" onPress={() => mark(false)} /></View>
              : <View style={{ gap: 10 }}><T>That is all right. Would a smaller step be easier to keep?</T><View style={{ flexDirection: 'row', gap: 10 }}><Button style={{ flex: 1 }} label="Make it smaller" onPress={() => go('adjust')} /><Button style={{ flex: 1 }} kind="light" label="Keep it" onPress={() => setSmaller(false)} /></View></View>}
        </> : steps.length ? null : <T>Your step will appear here after a practice.</T>}
        {steps.map((e) => tick(e.id, e.words.act, !!e.did, () => set((x) => patchEntry(x, e.id, { did: true })), () => set((x) => patchEntry(x, e.id, { did: false }))))}
      </View>)}
      {part('Evening', 'Gratitude and a short reflection', evening, evening ? null : <Button kind="light" label="Begin the evening" onPress={() => go('run', 'evening')} />)}
    </Card>
  );
}

export function Today({ go }: { go: Go }) {
  const { s, set, today, vow } = useStore();
  const width = useWindowDimensions().width;
  const active = s.vows.filter((v) => v.status === 'active');
  if (!s.vows.length && !s.focus.length && !journal(s).length) return <Welcome go={go} />;
  const live = vow?.status === 'active' ? vow : null, pick = pickFor(s, today);
  const letter = journal(s).find((e) => e.open && e.open <= today && e.open > addMonths(today, -1));
  const rest = <>
    {letter ? <Card><H2>A letter from you</H2><T>You wrote it on {longDate(letter.date)}. Today it can be opened.</T><Button label="Open my Journal" onPress={() => go('journal')} /></Card> : null}
    <Ritual go={go} />
    <UnderWay go={go} />
    <Card style={{ gap: 6 }}><H2>One more, if you have time</H2><TechniqueRow plain t={pick} go={go} /></Card>
  </>;
  if (!live) return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={c.saffron} rows={12} kolam="#FFFFFF1C" frieze={c.ground} style={{ alignItems: 'center', gap: 12, paddingTop: 8 }}>
        <View style={{ alignSelf: 'stretch', alignItems: 'flex-end' }}><Gear color={c.white} onPress={() => go('options')} /></View>
        <View style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginTop: -30 }}><View style={{ position: 'absolute' }}><Mandala size={200} /></View><Emblem id="lakshmi" size={104} /></View>
        <H style={{ color: c.white, textAlign: 'center', fontSize: 24, lineHeight: 35 }}>{s.vows.length ? 'Ready for your next vow?' : 'What you seek begins with what you choose today.'}</H>
        {s.vows.length ? <T style={{ color: c.white, textAlign: 'center' }}>Your finished vows are kept in My Journey.</T> : null}
        {s.vows.length && !active.length ? <Closing /> : null}
        <Button on="dark" style={{ alignSelf: 'stretch' }} label={s.vows.length ? 'Make a new sankalpa' : 'Make my first sankalpa'} onPress={() => go('create')} />
        {active.map((v) => <Button key={v.id} on="dark" kind="light" style={{ alignSelf: 'stretch' }} label={v.statement} onPress={() => set((x) => ({ ...x, activeId: v.id }))} />)}
      </Band>
      <Band style={{ paddingTop: 12 }}>{rest}</Band>
    </View>
  );
  const p = pathOf(live.pathId), n = dayNumber(live, today), d = live.log[today] ?? {};
  const midway = s.draft?.vowId === live.id && s.draft.date === today && !d.practiced;
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={c.saffron} rows={12} kolam="#FFFFFF1C" frieze={c.ground} style={{ alignItems: 'center', gap: 12, paddingTop: 8 }}>
        <View style={[st.row, { alignSelf: 'stretch', justifyContent: 'space-between' }]}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {active.length > 1 ? active.map((v) => (
              <Pressable key={v.id} accessibilityRole="button" accessibilityState={{ selected: v.id === live.id }} accessibilityLabel={`Show vow: ${v.statement}`} onPress={() => set((x) => ({ ...x, activeId: v.id }))}
                style={{ padding: 5, borderRadius: 16, backgroundColor: v.id === live.id ? 'rgba(255,255,255,.28)' : 'transparent' }}><Emblem id={v.pathId} size={40} /></Pressable>
            )) : null}
          </View>
          <Gear color={c.white} onPress={() => go('options')} />
        </View>
        <Mala id={p.id} done={kept(live)} total={live.days} size={Math.min(width * 0.68, 290)} />
        <T style={{ color: c.white, fontFamily: f.m }}>{d.practiced ? `Day ${n} of ${live.days} is kept` : `Day ${n} of ${live.days}`}</T>
        <H style={{ color: c.white, textAlign: 'center', fontSize: live.statement.length > 90 ? 20.5 : 24, lineHeight: live.statement.length > 90 ? 30 : 35 }}>{live.statement}</H>
        {reviewDue(live)
          ? <Button on="dark" style={{ alignSelf: 'stretch' }} label={kept(live) >= live.days ? 'Complete your vow' : 'Look back on your week'} onPress={() => go('review')} />
          : d.practiced ? null : <Button on="dark" style={{ alignSelf: 'stretch' }} label={midway ? 'Continue today’s practice' : 'Begin today’s practice'} onPress={() => go('practice')} />}
      </Band>
      <Band style={{ paddingTop: 12 }}>
        {rest}
        <Card style={{ gap: 4 }}>
          <H2>If it gets hard</H2>
          <T>{live.obstacle}</T>
          <T style={{ fontFamily: f.m }}>Then I will {live.plan.replace(/^(then )?(i will|i'll|i’ll)\s+/i, '')}</T>
          <Button kind="plain" label="Change my step or plan" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => go('adjust')} />
        </Card>
        {active.length < MAX_ACTIVE ? <Button kind="light" label={hasPlus(s) ? 'Add another vow' : 'Add another vow with Plus'} onPress={() => go(hasPlus(s) ? 'create' : 'plus')} /> : null}
        <Small style={{ textAlign: 'center' }}>A sankalpa guides your effort. It cannot guarantee a result.</Small>
      </Band>
    </View>
  );
}
