import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { accounts, useAccount } from '../account';
import { Dawn, Emblem, Mala } from '../art';
import { pathOf } from '../content';
import { BRAND } from '../legal';
import { MAX_ACTIVE, dayNumber, hasPlus, kept, logDay, reviewDue } from '../logic';
import { useStore } from '../store';
import { Band, Button, Card, H, H2, Small, T, c, f, st } from '../ui';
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
      <Button label="Make my first sankalpa" onPress={() => go('create')} />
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

export function Today({ go }: { go: Go }) {
  const { s, set, today, vow } = useStore();
  const width = useWindowDimensions().width;
  const [smaller, setSmaller] = useState(false);
  const active = s.vows.filter((v) => v.status === 'active');
  if (!s.vows.length) return <Welcome go={go} />;
  if (!vow || vow.status !== 'active') return (
    <Band kolam="#B347001F" style={{ paddingTop: 40 }}>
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
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={c.saffron} rows={12} kolam="#FFFFFF1C" frieze={c.ground} style={{ alignItems: 'center', gap: 12, paddingTop: 18 }}>
        {active.length > 1 ? (
          <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
            {active.map((v) => (
              <Pressable key={v.id} accessibilityRole="button" accessibilityState={{ selected: v.id === vow.id }} accessibilityLabel={`Show vow: ${v.statement}`} onPress={() => set((x) => ({ ...x, activeId: v.id }))}
                style={{ padding: 5, borderRadius: 16, backgroundColor: v.id === vow.id ? 'rgba(255,255,255,.28)' : 'transparent' }}><Emblem id={v.pathId} size={40} /></Pressable>
            ))}
          </View>) : null}
        <Mala id={p.id} done={kept(vow)} total={vow.days} size={Math.min(width * 0.68, 290)} />
        <T style={{ color: c.white, fontFamily: f.m }}>{d.practiced ? `Day ${n} of ${vow.days} is kept` : `Day ${n} of ${vow.days}`}</T>
        <H style={{ color: c.white, textAlign: 'center', fontSize: vow.statement.length > 90 ? 20.5 : 24, lineHeight: vow.statement.length > 90 ? 30 : 35 }}>{vow.statement}</H>
        {reviewDue(vow)
          ? <Button on="dark" style={{ alignSelf: 'stretch' }} label={kept(vow) >= vow.days ? 'Complete your vow' : 'Look back on your week'} onPress={() => go('review')} />
          : d.practiced ? null : <Button on="dark" style={{ alignSelf: 'stretch' }} label={midway ? 'Continue today’s practice' : 'Begin today’s practice'} onPress={() => go('practice')} />}
      </Band>
      <Band style={{ paddingTop: 12 }}>
        <Card>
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
            ? <View style={[st.row, { justifyContent: 'space-between' }]}><T style={{ fontFamily: f.m, color: c.saffron, flex: 1 }}>Done. This is the part that moves things.</T><Button kind="plain" label="Undo" onPress={() => mark(false)} /></View>
            : <View style={{ gap: 10 }}><T>That is all right. Would a smaller step be easier to keep?</T><View style={{ flexDirection: 'row', gap: 10 }}><Button style={{ flex: 1 }} label="Make it smaller" onPress={() => go('adjust')} /><Button style={{ flex: 1 }} kind="light" label="Keep it" onPress={() => setSmaller(false)} /></View></View>}
        </Card>
        <Card style={{ gap: 4 }}>
          <H2>If it gets hard</H2>
          <T>{vow.obstacle}</T>
          <T style={{ fontFamily: f.m }}>Then I will {vow.plan.replace(/^(then )?(i will|i'll|i’ll)\s+/i, '')}</T>
          <Button kind="plain" label="Change my step or plan" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => go('adjust')} />
        </Card>
        {active.length < MAX_ACTIVE ? <Button kind="light" label={hasPlus(s) ? 'Add another vow' : 'Add another vow with Plus'} onPress={() => go(hasPlus(s) ? 'create' : 'plus')} /> : null}
        <Small style={{ textAlign: 'center' }}>A sankalpa guides your effort. It cannot guarantee a result.</Small>
      </Band>
    </View>
  );
}
