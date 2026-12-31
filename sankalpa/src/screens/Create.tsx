import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Emblem } from '../art';
import { PATHS, pathOf } from '../content';
import { FREE_LENGTH, LENGTHS, canCreate, checkVow, hasPlus, needsSupport } from '../logic';
import { useStore } from '../store';
import { Band, Button, Choice, Field, H, H2, Notice, Small, T, c, f, st } from '../ui';
import type { Go } from '../../App';

export const Support = () => (
  <View style={{ backgroundColor: '#FFF0C9', borderRadius: 14, padding: 16, gap: 10 }}>
    <T>It sounds as if you may be in a lot of pain. Please talk to someone now. In India, Tele-MANAS is free, day and night, on 14416. Elsewhere, call your local emergency number.</T>
    <Button label="Call 14416" onPress={() => Linking.openURL('tel:14416').catch(() => {})} />
  </View>
);
export function PathRow({ id, onPress, locked, selected }: { id: string; onPress: () => void; locked?: boolean; selected?: boolean }) {
  const p = pathOf(id);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${p.name}, ${p.deity}. ${p.for}${locked ? '. Part of Plus' : ''}`} onPress={onPress}
      style={({ pressed }) => [st.row, { backgroundColor: p.field, borderRadius: 20, padding: 14, opacity: pressed ? 0.85 : 1, borderWidth: 3, borderColor: selected ? c.ink : p.field }]}>
      <Emblem id={id} size={68} />
      <View style={{ flex: 1 }}>
        <H2 accessibilityRole="text" style={{ color: c.white }}>{p.name}</H2>
        <T style={{ color: c.white, fontSize: 15.5, lineHeight: 21 }}>{p.for}</T>
      </View>
      {locked ? <T style={{ fontFamily: f.m, fontSize: 14, color: c.ink, backgroundColor: c.gold, borderRadius: 10, paddingHorizontal: 9, overflow: 'hidden' }}>Plus</T> : null}
    </Pressable>
  );
}

export function Create({ go, preset }: { go: Go; preset?: string }) {
  const { s, set, today } = useStore();
  const plus = hasPlus(s);
  const [pathId, setPath] = useState(preset ?? '');
  const [step, setStep] = useState(preset ? 1 : 0);
  const [statement, setStatement] = useState(''), [sign, setSign] = useState('');
  const [obstacle, setObstacle] = useState(''), [plan, setPlan] = useState(''), [action, setAction] = useState('');
  const [days, setDays] = useState(FREE_LENGTH), [rounds, setRounds] = useState(108);
  const p = pathOf(pathId);
  const hints = checkVow(statement);
  const support = [statement, sign, obstacle, plan, action].some(needsSupport);
  const ready = [!!pathId, statement.trim().length > 2 && !support, !!(obstacle.trim() && plan.trim() && action.trim()) && !support, true][step];

  const finish = () => {
    if (canCreate(s, pathId, days) !== 'ok') return go('plus');
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    set((x) => ({
      ...x, activeId: id, draft: null,
      vows: [...x.vows, { id, pathId, statement: statement.trim(), sign: sign.trim(), obstacle: obstacle.trim(), plan: plan.trim(), action: action.trim(), days, rounds, start: today, status: 'active', log: {}, reviews: [] }],
    }));
    go('today');
  };

  return (
    <Band>
      <View style={[st.row, { justifyContent: 'space-between' }]}>
        <Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => (step ? setStep(step - 1) : go('today'))} />
        <Small>Step {step + 1} of 4</Small>
      </View>

      {step === 0 && <>
        <H>What is this vow for?</H>
        {PATHS.map((x) => {
          const locked = !x.free && !plus;
          return <PathRow key={x.id} id={x.id} locked={locked} selected={x.id === pathId} onPress={() => { if (locked) return go('plus'); setPath(x.id); setStep(1); }} />;
        })}
      </>}

      {step === 1 && <>
        <H>Say your sankalpa</H>
        <T>A sankalpa is a resolve you hold in your heart and act on. Write it in the present, as something you do.</T>
        <Field label="My sankalpa" value={statement} onChangeText={setStatement} placeholder={p.example} autoFocus={false} />
        {support ? <Support /> : hints.length ? <View style={{ gap: 8 }} accessibilityLiveRegion="polite">{hints.map((h) => <Notice key={h.id}>{h.text}</Notice>)}</View> : null}
        <Field label="How will you know it is happening?" hint="One thing you could see, count or show someone. Optional." value={sign} onChangeText={setSign} />
        <View style={{ gap: 4 }}>
          <H2>Before you go on, ask yourself</H2>
          <T>Is it true to who I am? Can my own effort move it? Does it harm no one, including me?</T>
        </View>
        {p.care ? <Small>{p.care}</Small> : null}
      </>}

      {step === 2 && <>
        <H>Prepare for the hard part</H>
        <T>Picturing success feels good, but the plan for what gets in the way is what carries you through.</T>
        {support ? <Support /> : null}
        <Field label="What in you is most likely to get in the way?" value={obstacle} onChangeText={setObstacle} placeholder="I feel tired after work and put it off" />
        <Field label="When that happens, I will…" value={plan} onChangeText={setPlan} placeholder="do just five minutes, then decide" />
        <Field label="My small step each day" hint="Small enough for your worst day." value={action} onChangeText={setAction} placeholder={p.exampleAction} />
      </>}

      {step === 3 && <>
        <H>Choose your days</H>
        <T>Vows are often kept for a fixed run of days, and customs vary between families and teachers. Here a missed day does not break yours. You carry on from where you stopped.</T>
        <Choice label="Number of days" value={days} onChange={(v) => (v !== FREE_LENGTH && !plus ? go('plus') : setDays(v))}
          options={LENGTHS.map((d) => ({ v: d, t: `${d} days`, sub: d === FREE_LENGTH ? 'A first vow' : plus ? (d === 21 ? 'Three weeks' : 'A full cycle') : 'Plus' }))} />
        <H2>Repetitions of the mantra</H2>
        <Choice label="Repetitions" value={rounds} onChange={setRounds} options={[{ v: 27, t: '27', sub: 'About 3 min' }, { v: 54, t: '54', sub: 'About 5 min' }, { v: 108, t: '108', sub: 'A full mala' }]} />
        <View style={{ backgroundColor: p.field, borderRadius: 22, padding: 20, gap: 8, alignItems: 'center' }}>
          <Emblem id={p.id} size={84} />
          <H2 accessibilityRole="text" style={{ color: c.white, textAlign: 'center' }}>{statement.trim()}</H2>
          <T style={{ color: c.white, textAlign: 'center' }}>Each day: {action.trim()}</T>
        </View>
      </>}

      {step > 0 ? <Button label={step === 3 ? 'Make this vow' : 'Continue'} disabled={!ready} onPress={() => (step === 3 ? finish() : setStep(step + 1))} /> : null}
    </Band>
  );
}
