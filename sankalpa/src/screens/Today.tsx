import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Dawn, Emblem, Mala } from '../art';
import { pathOf } from '../content';
import { MAX_ACTIVE, dayNumber, hasPlus, kept, logDay, reviewDue } from '../logic';
import { useStore } from '../store';
import { Band, Button, H, H2, Small, T, c, f, st } from '../ui';
import type { Go } from '../../App';

export function Welcome({ go }: { go: Go }) {
  const w = Math.min(useWindowDimensions().width, 560);
  return (
    <View style={{ flex: 1, backgroundColor: c.gold }}>
      <Band color={c.gold} style={{ paddingBottom: 8, paddingTop: 30, gap: 10 }}>
        <T style={{ fontFamily: f.b, fontSize: 24, lineHeight: 30 }}>Sankalpa</T>
        <H style={{ fontSize: 42, lineHeight: 43 }}>Make a vow. Live it, a day at a time.</H>
        <T style={{ fontSize: 18.5, lineHeight: 26 }}>Turn a wish into a clear resolve, with a story, a mantra and one small step each day.</T>
      </Band>
      <View style={{ alignItems: 'center', backgroundColor: c.gold }}><Dawn width={w} /></View>
      <Band color={c.peacock} style={{ paddingTop: 12 }}>
        <Button on="dark" label="Make my first sankalpa" onPress={() => go('create')} />
        <T style={{ color: c.white, fontSize: 15.5, lineHeight: 22, textAlign: 'center' }}>No account needed. What you write stays on this device.</T>
      </Band>
      <View style={{ flex: 1, backgroundColor: c.peacock }} />
    </View>
  );
}

export function Today({ go }: { go: Go }) {
  const { s, set, today, vow } = useStore();
  const width = useWindowDimensions().width;
  const [smaller, setSmaller] = useState(false);
  const active = s.vows.filter((v) => v.status === 'active');
  if (!s.vows.length) return <Welcome go={go} />;
  if (!vow || vow.status !== 'active') return (
    <Band>
      <H>Ready for your next vow?</H>
      <T>Your finished vows are kept in Journey.</T>
      {active.map((v) => <Button key={v.id} kind="light" label={v.statement} onPress={() => set((x) => ({ ...x, activeId: v.id }))} />)}
      <Button label="Make a new sankalpa" onPress={() => go('create')} />
    </Band>
  );
  const p = pathOf(vow.pathId), n = dayNumber(vow, today), d = vow.log[today] ?? {};
  const midway = s.draft?.vowId === vow.id && s.draft.date === today && !d.practiced;
  const mark = (acted: boolean) => { set((x) => logDay(x, vow.id, today, { acted })); setSmaller(!acted); };
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.white }}>
      <Band color={p.field} style={{ alignItems: 'center', gap: 12, paddingTop: 18 }}>
        {active.length > 1 ? (
          <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
            {active.map((v) => (
              <Pressable key={v.id} accessibilityRole="button" accessibilityState={{ selected: v.id === vow.id }} accessibilityLabel={`Show vow: ${v.statement}`} onPress={() => set((x) => ({ ...x, activeId: v.id }))}
                style={{ padding: 5, borderRadius: 16, backgroundColor: v.id === vow.id ? 'rgba(255,255,255,.28)' : 'transparent' }}><Emblem id={v.pathId} size={40} /></Pressable>
            ))}
          </View>) : null}
        <Mala id={p.id} done={kept(vow)} total={vow.days} size={Math.min(width * 0.68, 290)} />
        <T style={{ color: c.white, fontFamily: f.m }}>{d.practiced ? `Day ${n} of ${vow.days} is kept` : `Day ${n} of ${vow.days}`}</T>
        <H style={{ color: c.white, textAlign: 'center', fontSize: vow.statement.length > 90 ? 23 : 28, lineHeight: vow.statement.length > 90 ? 28 : 33 }}>{vow.statement}</H>
        {reviewDue(vow)
          ? <Button on="dark" style={{ alignSelf: 'stretch' }} label={kept(vow) >= vow.days ? 'Complete your vow' : 'Look back on your week'} onPress={() => go('review')} />
          : d.practiced ? null : <Button on="dark" style={{ alignSelf: 'stretch' }} label={midway ? 'Continue today’s practice' : 'Begin today’s practice'} onPress={() => go('practice')} />}
      </Band>
      <Band>
        <View style={{ gap: 6 }}>
          <H2>Today’s step</H2>
          <T style={{ fontSize: 19, lineHeight: 27 }}>{vow.action}</T>
        </View>
        {d.acted === undefined || (d.acted === false && !smaller)
          ? <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button style={{ flex: 1 }} label="I did it" onPress={() => mark(true)} />
              {d.acted === undefined ? <Button style={{ flex: 1 }} kind="light" label="Not today" onPress={() => mark(false)} /> : null}
            </View>
          : d.acted
            ? <View style={[st.row, { justifyContent: 'space-between' }]}><T style={{ fontFamily: f.m, color: c.peacock, flex: 1 }}>Done. This is the part that moves things.</T><Button kind="plain" label="Undo" onPress={() => mark(false)} /></View>
            : <View style={{ gap: 10 }}><T>That is all right. Would a smaller step be easier to keep?</T><View style={{ flexDirection: 'row', gap: 10 }}><Button style={{ flex: 1 }} label="Make it smaller" onPress={() => go('adjust')} /><Button style={{ flex: 1 }} kind="light" label="Keep it" onPress={() => setSmaller(false)} /></View></View>}
        <View style={{ height: 1, backgroundColor: c.line }} />
        <View style={{ gap: 4 }}>
          <H2>If it gets hard</H2>
          <T>{vow.obstacle}</T>
          <T style={{ fontFamily: f.m }}>Then I will {vow.plan.replace(/^(then )?(i will|i'll|i’ll)\s+/i, '')}</T>
        </View>
        <Button kind="plain" label="Change my step or plan" onPress={() => go('adjust')} />
        {active.length < MAX_ACTIVE ? <Button kind="light" label={hasPlus(s) ? 'Add another vow' : 'Add another vow with Plus'} onPress={() => go(hasPlus(s) ? 'create' : 'plus')} /> : null}
        <Small style={{ textAlign: 'center' }}>A sankalpa guides your effort. It cannot guarantee a result.</Small>
      </Band>
    </View>
  );
}
