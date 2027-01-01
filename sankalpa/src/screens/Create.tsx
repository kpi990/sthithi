import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Niche } from '../art';
import { PATHS, pathOf } from '../content';
import { FREE_LENGTH, LENGTHS, canCreate, checkVow, hasPlus, needsSupport, newId } from '../logic';
import { FOCUS } from '../techniques';
import { useStore } from '../store';
import { Band, Button, Card, Choice, Field, H2, Top, Notice, Small, T, c, f, st } from '../ui';
import type { Go } from '../../App';

export const Support = () => (
  <View style={{ backgroundColor: c.goldPale, borderRadius: 18, padding: 16, gap: 10 }}>
    <T>It sounds as if you may be in a lot of pain. Please talk to someone now. In India, Tele-MANAS is free, day and night, on 14416. Elsewhere, call your local emergency number.</T>
    <Button label="Call 14416" onPress={() => Linking.openURL('tel:14416').catch(() => {})} />
  </View>
);
export function PathRow({ id, onPress, locked, selected }: { id: string; onPress: () => void; locked?: boolean; selected?: boolean }) {
  const p = pathOf(id);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${p.name}, ${p.deity}. ${p.for}${locked ? '. Part of Plus' : ''}`} onPress={onPress}
      style={({ pressed }) => [st.row, { gap: 16, backgroundColor: c.white, borderRadius: 24, padding: 12, opacity: pressed ? 0.8 : 1, borderWidth: 1.5, borderColor: selected ? c.saffron : c.line }]}>
      <Niche id={id} color={p.field} size={70} />
      <View style={{ flex: 1, gap: 1 }}>
        <T style={{ fontFamily: f.m, fontSize: 14.5, lineHeight: 19, color: p.field }}>{p.deity}</T>
        <H2 accessibilityRole="text">{p.name}</H2>
        <Small>{p.for}</Small>
      </View>
      {locked ? <T style={{ fontFamily: f.m, fontSize: 14, color: c.ink, backgroundColor: c.goldPale, borderRadius: 10, paddingHorizontal: 9, overflow: 'hidden' }}>Plus</T> : null}
    </Pressable>
  );
}

/** Keeps a half-written vow while the person looks at Plus. It lives in memory only. */
type Form = { pathId: string; step: number; statement: string; sign: string; obstacle: string; plan: string; action: string; days: number; rounds: number };
let kept: Form | null = null;
export const forgetForm = () => { kept = null; };
/** Carries words from a practice into a new vow. The person still chooses the path. */
export const startForm = (statement: string, action: string) => { kept = { pathId: '', step: 0, statement, sign: '', obstacle: '', plan: '', action, days: FREE_LENGTH, rounds: 108 }; };

function Full({ go, limit }: { go: Go; limit: boolean }) {
  return (
    <View>
      <Top title={limit ? 'Three vows are under way' : 'You have a vow under way'} left={<Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => go('today')} />} />
      <Band style={{ paddingTop: 12 }}>
        <T>{limit ? 'Three is plenty to keep well. Finish one, or set one down in My Journey, before you begin another.' : 'One vow, kept well, is a good way to begin. You can start another when it is complete, or set it down in My Journey.'}</T>
        <Button label="Go to my vow" onPress={() => go('today')} />
        {limit ? null : <Button kind="light" label="Keep more than one with Plus" onPress={() => go('plus')} />}
      </Band>
    </View>
  );
}

export function Create(props: { go: Go; preset?: string }) {
  const { s } = useStore();
  const room = canCreate(s, 'ganesha', FREE_LENGTH);
  return room === 'ok' ? <Form {...props} /> : <Full go={props.go} limit={room === 'limit'} />;
}

function Form({ go, preset }: { go: Go; preset?: string }) {
  const { s, set, today } = useStore();
  const plus = hasPlus(s);
  const [was] = useState(() => (kept && (!preset || preset === kept.pathId) ? kept : null));
  const [pathId, setPath] = useState(was?.pathId ?? preset ?? '');
  const [step, setStep] = useState(was?.step ?? (preset ? 1 : 0));
  const [statement, setStatement] = useState(was?.statement ?? ''), [sign, setSign] = useState(was?.sign ?? '');
  const [obstacle, setObstacle] = useState(was?.obstacle ?? ''), [plan, setPlan] = useState(was?.plan ?? ''), [action, setAction] = useState(was?.action ?? '');
  const [days, setDays] = useState(was?.days ?? FREE_LENGTH), [rounds, setRounds] = useState(was?.rounds ?? 108);
  const done = useRef(false);
  useEffect(() => { if (!done.current) kept = { pathId, step, statement, sign, obstacle, plan, action, days, rounds }; });
  const fits = (id: string) => FOCUS.some((x) => x.path === id && s.focus.includes(x.id)); // paths that suit the chosen focus come first
  const p = pathOf(pathId);
  const hints = checkVow(statement);
  const support = [statement, sign, obstacle, plan, action].some(needsSupport);
  const ready = [!!pathId, statement.trim().length > 2 && !support, !!(obstacle.trim() && plan.trim() && action.trim()) && !support, true][step];

  const finish = () => {
    if (done.current) return;
    if (canCreate(s, pathId, days) !== 'ok') return go('plus');
    done.current = true;
    forgetForm();
    const id = newId();
    set((x) => ({
      ...x, activeId: id, draft: null,
      vows: [...x.vows, { id, pathId, statement: statement.trim(), sign: sign.trim(), obstacle: obstacle.trim(), plan: plan.trim(), action: action.trim(), days, rounds, start: today, status: 'active', log: {}, reviews: [], at: Date.now() }],
    }));
    go('today');
  };

  return (
    <View>
    <Top title={['What is this vow for?', 'Say your sankalpa', 'Prepare for the hard part', 'Choose your days'][step]} color={step ? p.tint : c.pale} line={`${step ? p.field : c.saffron}2A`}
      left={<Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => (step ? setStep(step - 1) : go('today'))} />}
      right={<View accessible accessibilityLabel={`Step ${step + 1} of 4`} style={{ flexDirection: 'row', gap: 6 }}>{[0, 1, 2, 3].map((i) => <View key={i} style={{ width: i === step ? 26 : 9, height: 9, borderRadius: 5, backgroundColor: i <= step ? c.saffron : c.white }} />)}</View>}
      art={step ? <Niche id={p.id} color={p.field} size={74} /> : null} />
    <Band style={{ paddingTop: 12 }}>
      {step === 0 && <>
        {[...PATHS].sort((a, b) => Number(fits(b.id)) - Number(fits(a.id))).map((x) => {
          const locked = !x.free && !plus;
          return <PathRow key={x.id} id={x.id} locked={locked} selected={x.id === pathId} onPress={() => { if (locked) return go('plus'); setPath(x.id); setStep(1); }} />;
        })}
      </>}

      {step === 1 && <>
        <T>A sankalpa is a resolve you hold in your heart and act on. Write it in the present, as something you do.</T>
        <Field label="My sankalpa" value={statement} onChangeText={setStatement} placeholder={p.example} autoFocus={false} />
        {support ? <Support /> : hints.length ? <View style={{ gap: 8 }} accessibilityLiveRegion="polite">{hints.map((h) => <Notice key={h.id}>{h.text}</Notice>)}</View> : null}
        <Field label="How will you know it is happening?" hint="One thing you could see, count or show someone. Optional." value={sign} onChangeText={setSign} />
        <Card style={{ gap: 6 }}>
          <H2>Before you go on, ask yourself</H2>
          {['Is it true to who I am?', 'Can my own effort move it?', 'Does it harm no one, including me?'].map((q) => <View key={q} style={st.row}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c.gold }} /><T style={{ flex: 1 }}>{q}</T></View>)}
        </Card>
        {p.care ? <Small>{p.care}</Small> : null}
      </>}

      {step === 2 && <>
        <T>Picturing success feels good, but the plan for what gets in the way is what carries you through.</T>
        {support ? <Support /> : null}
        <Field label="What in you is most likely to get in the way?" value={obstacle} onChangeText={setObstacle} placeholder="I feel tired after work and put it off" />
        <Field label="When that happens, I will…" value={plan} onChangeText={setPlan} placeholder="do just five minutes, then decide" />
        <Field label="My small step each day" hint="Small enough for your worst day." value={action} onChangeText={setAction} placeholder={p.exampleAction} />
      </>}

      {step === 3 && <>
        <T>Vows are often kept for a fixed run of days, and customs vary between families and teachers. Here a missed day does not break yours. You carry on from where you stopped.</T>
        <Choice label="Number of days" value={days} onChange={(v) => (v !== FREE_LENGTH && !plus ? go('plus') : setDays(v))}
          options={LENGTHS.map((d) => ({ v: d, t: `${d} days`, sub: d === FREE_LENGTH ? 'A first vow' : plus ? (d === 21 ? 'Three weeks' : 'A full cycle') : 'Plus' }))} />
        <H2>Repetitions of the mantra</H2>
        <Choice label="Repetitions" value={rounds} onChange={setRounds} options={[{ v: 27, t: '27', sub: 'About 3 min' }, { v: 54, t: '54', sub: 'About 5 min' }, { v: 108, t: '108', sub: 'A full mala' }]} />
        <View style={{ backgroundColor: p.field, borderRadius: 24, padding: 20, gap: 8, alignItems: 'center' }}>
          <H2 accessibilityRole="text" style={{ color: c.white, textAlign: 'center' }}>{statement.trim()}</H2>
          <T style={{ color: c.white, textAlign: 'center' }}>Each day: {action.trim()}</T>
        </View>
      </>}

      {step > 0 ? <Button label={step === 3 ? 'Make this vow' : 'Continue'} disabled={!ready} onPress={() => (step === 3 ? finish() : setStep(step + 1))} /> : null}
    </Band>
    </View>
  );
}
