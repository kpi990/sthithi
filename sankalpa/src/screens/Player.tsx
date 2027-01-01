// Plays any technique from its data: breathe, read, write, picture, say, act. What the person writes becomes a journal entry.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Closing, Emblem, Mala, Mandala, SoundButton } from '../art';
import { PATHS } from '../content';
import { Entry, addEntry, addMonths, canRun, cardsFor, dayIndex, hasPlus, needsSupport, saveWork, standOf, workFor } from '../logic';
import { Track, ring, useSound } from '../sound';
import { useStore } from '../store';
import { CATEGORIES, PASSAGES, Run, Step, asksOf, dayOf, runOf, stepsOf } from '../techniques';
import { Band, Button, Choice, Field, H, Small, T, c, f, st } from '../ui';
import { Support, startForm } from './Create';
import { Breath, tap, useAwake } from './Practice';
import type { Go } from '../../App';

const D = (p: React.ComponentProps<typeof T>) => <T {...p} style={[{ color: c.white, textAlign: 'center' }, p.style]} />;
const Title = ({ children }: { children: string }) => <H style={{ color: c.white, textAlign: 'center' }}>{children}</H>;
export const longDate = (d: string) => { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };

/** A guided picture: one line at a time over the mandala. It moves on by itself, or when the person asks. */
function Picture({ x, onDone }: { x: Extract<Step, { k: 'picture' }>; onDone: () => void }) {
  useAwake();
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

/** A quiet timer. It runs by the clock, so it stays right even if the phone was busy. */
function Sit({ x, onDone, quiet }: { x: Extract<Step, { k: 'sit' }>; quiet: boolean; onDone: (minutes: number) => void }) {
  useAwake();
  const [min, setMin] = useState(x.minutes[Math.min(1, x.minutes.length - 1)]), [from, setFrom] = useState(0), [now, setNow] = useState(0);
  const left = from ? Math.max(0, Math.ceil((from + min * 60_000 - now) / 1000)) : min * 60, over = !!from && left === 0;
  useEffect(() => { if (!from || over) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, [from, over]);
  useEffect(() => { if (over) { tap(true); if (!quiet) ring(); } }, [over, quiet]);
  return (
    <>
      <Title>{x.h}</Title><D>{x.text}</D>
      <View style={{ height: 310, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute' }}><Mandala size={310} /></View>
        <View style={{ position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: c.saffron }} />
        <T accessibilityRole="timer" style={{ color: c.white, fontFamily: f.d, fontSize: 30, lineHeight: 42 }}>{over ? 'Good' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</T>
      </View>
      {from || x.minutes.length < 2 ? null : <Choice label="Minutes" value={min} onChange={setMin} options={x.minutes.map((m) => ({ v: m, t: `${m} min` }))} />}
      {!from ? <Button on="dark" label="Start" onPress={() => { setNow(Date.now()); setFrom(Date.now()); }} />
        : <Button on="dark" kind={over ? 'main' : 'light'} label={over ? 'Continue' : 'End here'} onPress={() => onDone(over ? min : Math.floor((min * 60 - left) / 60))} />}
    </>
  );
}

/** The question an earlier answer belongs to. */
const asked = (run: Run, k: string) => { for (let d = 1; d <= (run.plan?.days ?? 1); d++) { const a = asksOf(run, d).find((q) => q.id === k); if (a) return a.label; } return ''; };
type Put = (k: string) => (t: string) => void;
/** Writes one line again and again, on the screen or on paper. */
function Lines({ x, line, words, put, onDone }: { x: Extract<Step, { k: 'lines' }>; line: string; words: Record<string, string>; put: Put; onDone: () => void }) {
  const done = Math.min(x.times, Number(words._n) || 0), [text, setText] = useState('');
  return (
    <>
      <Title>{x.h}</Title>
      <T style={{ color: c.gold, fontFamily: f.d, fontSize: 24, lineHeight: 36, textAlign: 'center' }}>{line}</T>
      <View accessible accessibilityLabel={`${done} of ${x.times} written`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>{Array.from({ length: x.times }, (_, i) => <View key={i} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: i < done ? c.gold : 'rgba(255,255,255,.25)' }} />)}</View>
      {done < x.times ? <>
        <View style={{ backgroundColor: c.ground, borderRadius: 24, padding: 16 }}><Field label={`Line ${done + 1} of ${x.times}`} value={text} onChangeText={setText} /></View>
        <Button on="dark" disabled={!text.trim()} label="Written" onPress={() => { tap(); setText(''); put('_n')(String(done + 1)); }} />
        <Button on="dark" kind="plain" label="I wrote them on paper" onPress={() => put('_n')(String(x.times))} />
      </> : <Button on="dark" label="Continue" onPress={onDone} />}
    </>
  );
}
/** Mantra repetition with a mala. The person may bring their own mantra. */
function Japa({ x, words, put, onDone, all }: { x: Extract<Step, { k: 'japa' }>; words: Record<string, string>; put: Put; all: boolean; onDone: () => void }) {
  useAwake();
  const width = useWindowDimensions().width, list = PATHS.filter((p) => p.free || all), p = list.find((q) => q.id === words._m), own = words._m === 'own';
  const rounds = Number(words._r) || 27, beads = Number(words._b) || 0, going = words._go === '1', full = beads >= rounds;
  if (!going) return (
    <>
      <Title>{x.h}</Title>
      <D>If you have been given a mantra, use that one.</D>
      <View accessibilityRole="radiogroup" accessibilityLabel={x.h} style={{ gap: 10 }}>{[...list.map((q) => ({ id: q.id, t: `${q.mantra.roman}, ${q.deity}` })), { id: 'own', t: 'My own mantra' }].map((q) => <Button key={q.id} on="dark" kind={words._m === q.id ? 'main' : 'light'} label={q.t} onPress={() => put('_m')(q.id)} />)}</View>
      {p ? <View style={{ gap: 4 }}><T style={{ color: c.gold, fontFamily: f.s, fontSize: 28, lineHeight: 46, textAlign: 'center' }}>{p.mantra.script}</T><D>{p.mantra.say}</D><D>{p.mantra.meaning}</D></View> : null}
      {own ? <View style={{ backgroundColor: c.ground, borderRadius: 24, padding: 16 }}><Field label="My mantra" hint="Leave it out if it is private." value={words._own ?? ''} onChangeText={put('_own')} maxLength={200} /></View> : null}
      <Choice label="Repetitions" value={rounds} onChange={(v) => put('_r')(String(v))} options={[27, 54, 108].map((v) => ({ v, t: String(v) }))} />
      <Button on="dark" disabled={!p && !own} label="Begin the round" onPress={() => put('_go')('1')} />
    </>);
  const name = p ? p.mantra.roman : words._own?.trim() || 'My own mantra';
  return (
    <>
      {p ? <T style={{ color: c.gold, fontFamily: f.s, fontSize: 30, lineHeight: 48, textAlign: 'center' }}>{p.mantra.script}</T> : null}
      <D style={{ fontFamily: f.m, fontSize: 19 }}>{name}</D>
      <Pressable onPress={() => { if (full) return; tap(beads + 1 === rounds); put('_b')(String(beads + 1)); }} disabled={full} accessibilityRole="button" accessibilityLabel={full ? 'All repetitions complete' : `Count one repetition, ${beads} of ${rounds}`} style={({ pressed }) => ({ alignItems: 'center', opacity: pressed ? 0.88 : 1 })}>
        <Mala id={p?.id ?? 'lotus'} done={beads} total={rounds} size={Math.min(width - 60, 310)} />
        <T style={{ color: c.white, fontFamily: f.b, fontSize: 36, lineHeight: 42 }}>{beads}<T style={{ color: '#F0CDB4', fontSize: 18 }}> of {rounds}</T></T>
        <D>{full ? 'Rest here for a breath' : 'Tap once for each repetition'}</D>
      </Pressable>
      {full ? <Button on="dark" label="Continue" onPress={() => { put('mantra')(name); put('count')(String(rounds)); onDone(); }} /> : <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button on="dark" kind="light" style={{ flex: 1 }} label="Undo one" disabled={!beads} onPress={() => put('_b')(String(beads - 1))} />
        <Button on="dark" kind="light" style={{ flex: 1 }} label="I used my mala" onPress={() => put('_b')(String(rounds))} /></View>}
    </>
  );
}

/** What plays behind each kind of step. Practices about silence, and the one that asks for a recording, stay silent. */
export function soundFor(run: Run, x: Step, steps: Step[]): [Track | null, number] {
  if (run.id === 'voice' || steps.some((q) => q.k === 'sit' && q.sound === 'quiet')) return [null, 0];
  switch (x.k) {
    case 'breath': return ['aum', 0.8];
    case 'sit': return [x.sound === 'drone' ? 'drone' : 'aum', 0.8];
    case 'japa': return ['drone', 0.7];
    case 'picture': case 'read': case 'say': case 'cards': case 'passage': return ['music', 0.8];
    default: return ['music', 0.35];
  }
}

export function Player({ go, id }: { go: Go; id: string }) {
  const { s, set, today, vow } = useStore();
  const [run] = useState(() => runOf(id)!); // stays the same even if a correction arrives meanwhile
  const date = useRef(today).current; // a practice that crosses midnight counts for the day it began
  const [at] = useState(() => standOf(s, id, today)), part = run.plan ? dayOf(run.plan, at.day) : null, steps = stepsOf(run, at.day);
  const [was] = useState(() => { const w = workFor(s, id, today); return w && (w.day ?? 1) === at.day ? w : undefined; });
  const [step, setStep] = useState(was?.step ?? 0), [words, setWords] = useState<Record<string, string>>(was?.words ?? {}), [open, setOpen] = useState(was?.open);
  const [over, setOver] = useState(false), [cards] = useState(() => cardsFor(s, today, 3));
  const x = steps[step], n = steps.length, locked = !canRun(s, id), wait = !locked && !at.ready;
  const [track, volume] = soundFor(run, x, steps);
  useSound(over || locked || wait || s.quiet ? null : track, volume);

  // Save the draft shortly after the typing stops, and at once when the person leaves.
  const latest = useRef<() => void>(() => {});
  latest.current = () => { if (!over && !locked && !wait && (step || Object.keys(words).length)) set((q) => saveWork(q, { run: id, date, step, words, open, ...(run.plan ? { day: at.day } : {}) })); };
  useEffect(() => { const t = setTimeout(() => latest.current(), 500); return () => clearTimeout(t); }, [step, words, open]);
  useEffect(() => () => latest.current(), []);

  if (locked) return <Band color={c.night} style={{ paddingTop: 40, minHeight: 600 }}><Title>{run.name}</Title><D>This practice is part of Plus.</D><Button on="dark" label="See what Plus adds" onPress={() => go('plus')} /><Button on="dark" kind="plain" label="Back" onPress={() => go('manifest')} /></Band>;

  if (wait) return <Band color={c.night} style={{ paddingTop: 40, minHeight: 600 }}><Title>{run.name}</Title><D>{at.under ? `You have done today’s part. Day ${at.day} opens tomorrow.` : 'You have finished. You can begin again tomorrow.'}</D><Button on="dark" label="Back to today" onPress={() => go('today')} /></Band>;

  const say = (k: string) => (t: string) => setWords((w) => ({ ...w, [k]: t }));
  const has = (k: string) => !!words[k]?.trim(), val = (k: string) => (words[k] ?? at.words[k] ?? '').trim();
  const ready = x.k === 'write' ? x.ask.every((a) => a.optional || has(a.id) || (a.vow && !(a.id in words) && !!vow)) : x.k === 'choose' ? has(x.id) : x.k === 'act' ? has('act') : x.k === 'open' ? !!open : true;
  const next = (more?: Record<string, string>) => {
    let w = more ? { ...words, ...more } : words;
    if (x.k === 'write') for (const a of x.ask) if (a.vow && !(a.id in words) && vow) w = { ...w, [a.id]: vow.statement };
    if (w !== words) setWords(w);
    if (step < n - 1) return setStep(step + 1);
    const kept = Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v.trim()]).filter(([k, v]) => v && !k.startsWith('_')));
    if (steps.some((q) => q.k === 'passage')) kept.passage = `${passage.text} (${passage.source})`;
    if (steps.some((q) => q.k === 'cards') && !kept.said) kept.said = cards.slice(0, (steps.find((q) => q.k === 'cards') as Extract<Step, { k: 'cards' }>).n).join('\n');
    const e: Omit<Entry, 'id' | 'at'> = { run: id, date, words: kept, ...(open ? { open } : {}), ...(run.plan ? { day: at.day } : {}) };
    setOver(true); tap(true); if (!s.quiet && track) ring();
    set((q) => addEntry(q, e));
  };
  const passage = PASSAGES[dayIndex(date) % PASSAGES.length];
  const written = x.k === 'write' ? x.ask.map((a) => words[a.id] ?? '') : x.k === 'act' ? [words.act ?? ''] : [];

  return (
    <View style={{ flexGrow: 1, backgroundColor: c.night }}>
      <Band color={c.night} kolam="#FFFFFF12" rows={26} style={{ gap: 20, paddingTop: 14 }}>
        {over ? <View style={{ alignItems: 'center', gap: 18, paddingTop: 30 }}>
          <View style={{ width: 280, height: 280, alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute' }}><Mandala size={280} /></View><Emblem id={CATEGORIES.find((q) => q.id === run.category)!.emblem} size={120} /></View>
          <Title>{run.plan?.unit === 'day' ? (at.day >= run.plan.days ? `All ${run.plan.days} days are complete` : `Day ${at.day} is complete`) : 'Practice complete'}</Title>
          <D>{run.done}</D>
          {id === 'evening' || id === 'reset' || (run.plan && at.day >= run.plan.days) ? <Closing /> : null}
          {open ? <D>It opens on {longDate(open)}.</D> : null}
          {words.act ? <View style={{ alignSelf: 'stretch', backgroundColor: c.goldPale, borderRadius: 24, padding: 18, gap: 4 }}><Small>Your step today</Small><T style={{ fontFamily: f.m }}>{words.act.trim()}</T></View> : null}
          {id === 'sankalpa' && !s.vows.some((v) => v.status === 'active') ? <Button on="dark" kind="light" style={{ alignSelf: 'stretch' }} label="Keep it as a daily vow" onPress={() => { startForm(words.vow?.trim() ?? '', words.act?.trim() ?? ''); go('create'); }} /> : null}
          <Button on="dark" style={{ alignSelf: 'stretch' }} label="Back to today" onPress={() => go('today')} />
          <Button on="dark" kind="plain" label="See it in my Journal" onPress={() => go('journal')} />
        </View> : <>
          <View style={[st.row, { justifyContent: 'space-between' }]}>
            <Button on="dark" kind="plain" style={{ paddingHorizontal: 0 }} label={step ? 'Back' : 'Close'} onPress={() => (step ? setStep(step - 1) : go(id === 'morning' || id === 'evening' ? 'today' : id === 'free' ? 'journal' : 'manifest'))} />
            <View accessible accessibilityLabel={`Part ${step + 1} of ${n}`} style={{ flexDirection: 'row', gap: 5 }}>{steps.map((_, i) => <View key={i} style={{ width: n > 8 ? 9 : n > 6 ? 14 : 22, height: 5, borderRadius: 3, backgroundColor: i <= step ? c.gold : 'rgba(255,255,255,.25)' }} />)}</View>
            {track ? <SoundButton on={!s.quiet} onPress={() => set((q) => ({ ...q, quiet: !q.quiet }))} /> : <View style={{ width: 48 }} />}
          </View>
          {part && !step ? <D style={{ color: c.gold, fontFamily: f.m }}>{run.plan!.unit === 'day' ? `Day ${at.day} of ${run.plan!.days}: ${part.h}` : part.h}</D> : null}
          {x.k === 'breath' ? <Breath key={step} breaths={x.n} onDone={() => next()} /> : x.k === 'picture' ? <Picture key={step} x={x} onDone={() => next()} />
            : x.k === 'sit' ? <Sit key={step} x={x} quiet={!!s.quiet} onDone={(m) => next(m ? { minutes: String(m) } : undefined)} />
            : x.k === 'lines' ? <Lines key={step} x={x} line={val(x.from)} words={words} put={say} onDone={() => next()} />
            : x.k === 'japa' ? <Japa key={step} x={x} words={words} put={say} all={hasPlus(s)} onDone={() => next()} /> : <>
            <Title>{x.h}</Title>
            {x.k === 'read' ? x.text.map((t) => <D key={t} style={{ fontSize: 18.5, lineHeight: 28 }}>{t}</D>) : 'text' in x && x.text ? <D>{x.text as string}</D> : null}
            {x.k === 'say' ? <View style={{ gap: 20, marginVertical: 22 }}>{x.from.filter(val).map((k) => <T key={k} style={{ color: c.gold, fontFamily: f.d, fontSize: 25, lineHeight: 38, textAlign: 'center' }}>{val(k)}</T>)}<D>{x.times > 1 ? `${x.times} times, without hurry.` : 'Without hurry.'}</D></View> : null}
            {x.k === 'cards' ? <View style={{ gap: 14 }}>{cards.slice(0, x.n).map((t) => <View key={t} style={{ backgroundColor: c.goldPale, borderRadius: 24, padding: 22 }}><T style={{ fontFamily: f.d, fontSize: 21, lineHeight: 32, textAlign: 'center' }}>{t}</T></View>)}</View> : null}
            {x.k === 'passage' ? <View style={{ gap: 14, marginVertical: 14 }}><T style={{ color: c.gold, fontSize: 21, lineHeight: 33, textAlign: 'center' }}>{passage.text}</T><D style={{ fontSize: 15.5 }}>{passage.source}, in our own simple words</D></View> : null}
            {x.k === 'write' && x.show?.some(val) ? <View style={{ borderLeftWidth: 3, borderColor: c.gold, paddingLeft: 14, gap: 8 }}>{x.show.filter(val).map((k) => <View key={k}><T style={{ color: '#F0CDB4', fontSize: 15 }}>{asked(run, k)}</T><T style={{ color: c.white, fontFamily: f.m }}>{val(k)}</T></View>)}</View> : null}
            {x.k === 'choose' ? <View accessibilityRole="radiogroup" accessibilityLabel={x.h} style={{ gap: 10 }}>{x.options.map((o) => <Button key={o} on="dark" kind={words[x.id] === o ? 'main' : 'light'} label={o} onPress={() => say(x.id)(o)} />)}</View> : null}
            {x.k === 'open' ? <View style={{ gap: 10 }}>{[1, 6, 12].map((m) => { const d = addMonths(date, m); return <Button key={m} on="dark" kind={open === d ? 'main' : 'light'} label={`${m === 1 ? 'In one month' : m === 6 ? 'In six months' : 'In one year'}, ${longDate(d)}`} onPress={() => setOpen(d)} />; })}</View> : null}
            {x.k === 'write' || x.k === 'act' ? <View style={{ backgroundColor: c.ground, borderRadius: 24, padding: 16, gap: 16 }}>
              {x.k === 'write' ? x.ask.map((a) => <Field key={a.id} label={a.label} hint={a.hint} placeholder={a.eg} value={words[a.id] ?? (a.vow && vow ? vow.statement : '')} onChangeText={say(a.id)} maxLength={x.long ? 10000 : 1000} style={x.long ? { minHeight: 240 } : undefined} />)
                : <Field label={x.label} hint={x.hint} placeholder={x.eg} value={words.act ?? ''} onChangeText={say('act')} />}
            </View> : null}
            {written.some(needsSupport) ? <Support /> : null}
            <Button on="dark" disabled={!ready} label={step === n - 1 ? 'Finish' : x.k === 'say' ? 'I have said it' : 'Continue'} onPress={() => next()} />
          </>}
        </>}
      </Band>
    </View>
  );
}
