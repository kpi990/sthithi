// Plays any technique from its data: breathe, read, write, picture, say, act. What the person writes becomes a journal entry.
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Closing, Emblem, Mandala } from '../art';
import { Entry, addEntry, addMonths, canRun, cardsFor, needsSupport, saveWork, workFor } from '../logic';
import { useStore } from '../store';
import { CATEGORIES, Step, runOf } from '../techniques';
import { Band, Button, Field, H, Small, T, c, f, st } from '../ui';
import { Support, startForm } from './Create';
import { Breath, tap } from './Practice';
import type { Go } from '../../App';

const D = (p: React.ComponentProps<typeof T>) => <T {...p} style={[{ color: c.white, textAlign: 'center' }, p.style]} />;
const Title = ({ children }: { children: string }) => <H style={{ color: c.white, textAlign: 'center' }}>{children}</H>;
export const longDate = (d: string) => { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };

/** A guided picture: one line at a time over the mandala. It moves on by itself, or when the person asks. */
function Picture({ x, onDone }: { x: Extract<Step, { k: 'picture' }>; onDone: () => void }) {
  const [n, setN] = useState(0), last = n >= x.lines.length - 1;
  useEffect(() => { if (last) return; const t = setTimeout(() => setN(n + 1), x.secs * 1000); return () => clearTimeout(t); }, [n, last, x.secs]);
  return (
    <>
      <Title>{x.h}</Title>
      <D style={{ fontSize: 15.5 }}>Close your eyes between the lines, if you like.</D>
      <View style={{ minHeight: 320, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', opacity: 0.4 }}><Mandala size={320} /></View>
        <T accessibilityLiveRegion="polite" style={{ color: c.white, fontFamily: f.m, fontSize: 21, lineHeight: 32, textAlign: 'center', paddingHorizontal: 8 }}>{x.lines[n]}</T>
      </View>
      <View accessible accessibilityLabel={`Line ${n + 1} of ${x.lines.length}`} style={{ flexDirection: 'row', gap: 6, justifyContent: 'center' }}>{x.lines.map((l, i) => <View key={l} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: i <= n ? c.gold : 'rgba(255,255,255,.25)' }} />)}</View>
      <Button on="dark" kind={last ? 'main' : 'light'} label={last ? 'Continue' : 'Next line'} onPress={() => (last ? onDone() : setN(n + 1))} />
    </>
  );
}

export function Player({ go, id }: { go: Go; id: string }) {
  const { s, set, today, vow } = useStore();
  const run = runOf(id)!, date = useRef(today).current; // a practice that crosses midnight counts for the day it began
  const [was] = useState(() => workFor(s, id, today));
  const [step, setStep] = useState(was?.step ?? 0), [words, setWords] = useState<Record<string, string>>(was?.words ?? {}), [open, setOpen] = useState(was?.open);
  const [over, setOver] = useState(false), [cards] = useState(() => cardsFor(s, today, 3));
  const x = run.steps[step], n = run.steps.length, locked = !canRun(s, id);

  // Save the draft shortly after the typing stops, and at once when the person leaves.
  const latest = useRef<() => void>(() => {});
  latest.current = () => { if (!over && !locked && (step || Object.keys(words).length)) set((q) => saveWork(q, { run: id, date, step, words, open })); };
  useEffect(() => { const t = setTimeout(() => latest.current(), 500); return () => clearTimeout(t); }, [step, words, open]);
  useEffect(() => () => latest.current(), []);

  if (locked) return <Band color={c.night} style={{ paddingTop: 40, minHeight: 600 }}><Title>{run.name}</Title><D>This practice is part of Plus.</D><Button on="dark" label="See what Plus adds" onPress={() => go('plus')} /><Button on="dark" kind="plain" label="Back" onPress={() => go('manifest')} /></Band>;

  const say = (k: string) => (t: string) => setWords((w) => ({ ...w, [k]: t }));
  const has = (k: string) => !!words[k]?.trim();
  const ready = x.k === 'write' ? x.ask.every((a) => a.optional || has(a.id) || (a.vow && !(a.id in words) && !!vow)) : x.k === 'choose' ? has(x.id) : x.k === 'act' ? has('act') : x.k === 'open' ? !!open : true;
  const next = () => {
    let w = words;
    if (x.k === 'write') for (const a of x.ask) if (a.vow && !(a.id in words) && vow) w = { ...w, [a.id]: vow.statement };
    if (w !== words) setWords(w);
    if (step < n - 1) return setStep(step + 1);
    const kept = Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    if (run.steps.some((q) => q.k === 'cards') && !kept.said) kept.said = cards.slice(0, (run.steps.find((q) => q.k === 'cards') as Extract<Step, { k: 'cards' }>).n).join('\n');
    const e: Omit<Entry, 'id' | 'at'> = { run: id, date, words: kept, ...(open ? { open } : {}) };
    setOver(true); tap(true);
    set((q) => addEntry(q, e));
  };
  const written = x.k === 'write' ? x.ask.map((a) => words[a.id] ?? '') : x.k === 'act' ? [words.act ?? ''] : [];

  return (
    <View style={{ flexGrow: 1, backgroundColor: c.night }}>
      <Band color={c.night} kolam="#FFFFFF12" rows={26} style={{ gap: 20, paddingTop: 14 }}>
        {over ? <View style={{ alignItems: 'center', gap: 18, paddingTop: 30 }}>
          <View style={{ width: 280, height: 280, alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute' }}><Mandala size={280} /></View><Emblem id={CATEGORIES.find((q) => q.id === run.category)!.emblem} size={120} /></View>
          <Title>Practice complete</Title>
          <D>{run.done}</D>
          {id === 'evening' || id === 'reset' ? <Closing /> : null}
          {open ? <D>It opens on {longDate(open)}.</D> : null}
          {words.act ? <View style={{ alignSelf: 'stretch', backgroundColor: c.goldPale, borderRadius: 24, padding: 18, gap: 4 }}><Small>Your step today</Small><T style={{ fontFamily: f.m }}>{words.act.trim()}</T></View> : null}
          {id === 'sankalpa' && !s.vows.some((v) => v.status === 'active') ? <Button on="dark" kind="light" style={{ alignSelf: 'stretch' }} label="Keep it as a daily vow" onPress={() => { startForm(words.vow?.trim() ?? '', words.act?.trim() ?? ''); go('create'); }} /> : null}
          <Button on="dark" style={{ alignSelf: 'stretch' }} label="Back to today" onPress={() => go('today')} />
          <Button on="dark" kind="plain" label="See it in my Journal" onPress={() => go('journal')} />
        </View> : <>
          <View style={[st.row, { justifyContent: 'space-between' }]}>
            <Button on="dark" kind="plain" style={{ paddingHorizontal: 0 }} label={step ? 'Back' : 'Close'} onPress={() => (step ? setStep(step - 1) : go(id === 'morning' || id === 'evening' ? 'today' : id === 'free' ? 'journal' : 'manifest'))} />
            <View accessible accessibilityLabel={`Part ${step + 1} of ${n}`} style={{ flexDirection: 'row', gap: 5 }}>{run.steps.map((_, i) => <View key={i} style={{ width: n > 6 ? 16 : 22, height: 5, borderRadius: 3, backgroundColor: i <= step ? c.gold : 'rgba(255,255,255,.25)' }} />)}</View>
          </View>
          {x.k === 'breath' ? <Breath key={step} breaths={x.n} onDone={next} /> : x.k === 'picture' ? <Picture key={step} x={x} onDone={next} /> : <>
            <Title>{x.h}</Title>
            {x.k === 'read' ? x.text.map((t) => <D key={t} style={{ fontSize: 18.5, lineHeight: 28 }}>{t}</D>) : 'text' in x && x.text ? <D>{x.text as string}</D> : null}
            {x.k === 'say' ? <View style={{ gap: 20, marginVertical: 22 }}>{x.from.filter(has).map((k) => <T key={k} style={{ color: c.gold, fontFamily: f.d, fontSize: 25, lineHeight: 38, textAlign: 'center' }}>{words[k].trim()}</T>)}<D>{x.times > 1 ? `${x.times} times, without hurry.` : 'Without hurry.'}</D></View> : null}
            {x.k === 'cards' ? <View style={{ gap: 14 }}>{cards.slice(0, x.n).map((t) => <View key={t} style={{ backgroundColor: c.goldPale, borderRadius: 24, padding: 22 }}><T style={{ fontFamily: f.d, fontSize: 21, lineHeight: 32, textAlign: 'center' }}>{t}</T></View>)}</View> : null}
            {x.k === 'choose' ? <View accessibilityRole="radiogroup" accessibilityLabel={x.h} style={{ gap: 10 }}>{x.options.map((o) => <Button key={o} on="dark" kind={words[x.id] === o ? 'main' : 'light'} label={o} onPress={() => say(x.id)(o)} />)}</View> : null}
            {x.k === 'open' ? <View style={{ gap: 10 }}>{[1, 6, 12].map((m) => { const d = addMonths(date, m); return <Button key={m} on="dark" kind={open === d ? 'main' : 'light'} label={`${m === 1 ? 'In one month' : m === 6 ? 'In six months' : 'In one year'}, ${longDate(d)}`} onPress={() => setOpen(d)} />; })}</View> : null}
            {x.k === 'write' || x.k === 'act' ? <View style={{ backgroundColor: c.ground, borderRadius: 24, padding: 16, gap: 16 }}>
              {x.k === 'write' ? x.ask.map((a) => <Field key={a.id} label={a.label} hint={a.hint} placeholder={a.eg} value={words[a.id] ?? (a.vow && vow ? vow.statement : '')} onChangeText={say(a.id)} maxLength={x.long ? 10000 : 1000} style={x.long ? { minHeight: 240 } : undefined} />)
                : <Field label={x.label} hint={x.hint} placeholder={x.eg} value={words.act ?? ''} onChangeText={say('act')} />}
            </View> : null}
            {written.some(needsSupport) ? <Support /> : null}
            <Button on="dark" disabled={!ready} label={step === n - 1 ? 'Finish' : x.k === 'say' ? 'I have said it' : 'Continue'} onPress={next} />
          </>}
        </>}
      </Band>
    </View>
  );
}
