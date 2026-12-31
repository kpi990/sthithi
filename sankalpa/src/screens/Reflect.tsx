import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Closing, Gear, Mala, Niche } from '../art';
import { pathOf } from '../content';
import { Direction, Vow, acted, activeDays, addReview, hasPlus, journal, kept, localDate, needsSupport, streak, updateVow } from '../logic';
import { useStore } from '../store';
import { Band, Button, Card, Choice, Field, H, H2, Notice, Small, T, Top, c, f, st } from '../ui';
import { Support } from './Create';
import type { Go } from '../../App';

const advice: Record<Direction, string> = {
  closer: 'Good. Keep the step as it is. Changing what works is rarely needed.',
  same: 'Practice may be steady while the step is too vague or too easy to skip. Make it more specific, or fix a time for it.',
  further: 'Look at the obstacle first. Has it changed? Choose a smaller step and a clearer answer to what gets in the way.',
};

export function Review({ go, adjust }: { go: Go; adjust?: boolean }) {
  const { set, today, vow } = useStore();
  const [dir, setDir] = useState<Direction | null>(null), [learned, setLearned] = useState('');
  const [obstacle, setO] = useState(vow?.obstacle ?? ''), [plan, setP] = useState(vow?.plan ?? ''), [action, setA] = useState(vow?.action ?? '');
  if (!vow) return null;
  const end = !adjust && kept(vow) >= vow.days, p = pathOf(vow.pathId);
  const changes = { obstacle: obstacle.trim(), plan: plan.trim(), action: action.trim() };
  const support = [learned, obstacle, plan, action].some(needsSupport);
  const ok = !support && !!(changes.obstacle && changes.plan && changes.action) && (adjust || !!dir);
  const save = () => {
    set((x) => adjust ? updateVow(x, vow.id, (v) => ({ ...v, ...changes })) : addReview(x, vow.id, { date: today, day: kept(vow), direction: dir!, learned: learned.trim() }, changes));
    go(end ? 'journey' : 'today');
  };
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      {end ? <Band color={c.saffron} kolam="#FFFFFF1C" frieze={c.ground} style={{ alignItems: 'center' }}>
        <Mala id={p.id} done={vow.days} total={vow.days} size={240} />
        <H style={{ color: c.white, textAlign: 'center' }}>You kept all {vow.days} days</H>
        <T style={{ color: c.white, textAlign: 'center' }}>Offer thanks to whoever helped you, seen and unseen.</T>
        <Closing />
      </Band> : <Top title={adjust ? 'Adjust your plan' : 'Look back on your week'} color={p.tint} line={`${p.field}2A`} left={<Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => go('today')} />} art={<Niche id={p.id} color={p.field} size={74} />} />}
      <Band style={{ paddingTop: 12 }}>
        {adjust ? null : <>
          <T style={{ fontFamily: f.m }}>“{vow.statement}”</T>
          <T>{kept(vow)} days practised, {acted(vow)} steps taken.{vow.sign ? ` You said you would know by this: ${vow.sign}` : ''}</T>
          <H2>Honestly, where are you now?</H2>
          <Choice label="Progress" value={dir} onChange={setDir} options={[{ v: 'closer', t: 'Closer' }, { v: 'same', t: 'About the same' }, { v: 'further', t: 'Further away' }]} />
          {dir && !end ? <Notice>{advice[dir]}</Notice> : null}
          <Field label="What did you learn?" hint="Optional." value={learned} onChangeText={setLearned} maxLength={1000} />
        </>}
        {support ? <Support /> : null}
        {end ? null : <>
          <Field label="My small step each day" value={action} onChangeText={setA} />
          <Field label="What gets in the way" value={obstacle} onChangeText={setO} />
          <Field label="When that happens, I will…" value={plan} onChangeText={setP} />
        </>}
        <Button disabled={!ok} label={end ? 'Complete this vow' : 'Save'} onPress={save} />
      </Band>
    </View>
  );
}

const nice = (d: string) => { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };
const words: Record<Direction, string> = { closer: 'Closer', same: 'About the same', further: 'Further away' };

function Calendar({ v, today }: { v: Vow; today: string }) {
  const [y, m, d] = v.start.split('-').map(Number), [ty, tm, td] = today.split('-').map(Number);
  const past = Math.max(1, Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / 864e5) + 1);
  const n = Math.min(past, 84), from = past - n;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {Array.from({ length: n }, (_, i) => {
          const key = localDate(new Date(y, m - 1, d + from + i)), x = v.log[key];
          return <View key={key} accessible accessibilityLabel={`${nice(key)}: ${x?.practiced ? 'practised' : 'no practice'}${x?.acted ? ', step taken' : ''}`}
            style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: x?.practiced ? pathOf(v.pathId).field : c.pale }}>
            {x?.acted ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.gold }} /> : null}
          </View>;
        })}
      </View>
      <Small>A filled circle is a day practised. A gold centre is a step taken.</Small>
    </View>
  );
}

/** Every vow with its days, reviews and notes. Shown in Journey and on the account page. */
export function VowList({ go }: { go: Go }) {
  const { s, set, today } = useStore();
  const [open, setOpen] = useState(s.activeId), [ending, setEnding] = useState(false);
  return (
    <>
      {[...s.vows].reverse().map((v) => {
        const show = open === v.id;
        const notes = Object.entries(v.log).filter(([, d]) => d.note).sort((a, b) => (a[0] < b[0] ? 1 : -1));
        return (
          <Card key={v.id} style={{ gap: 14 }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: show }} aria-expanded={show} onPress={() => { setOpen(show ? null : v.id); setEnding(false); }} style={st.row}>
              <Niche id={v.pathId} color={pathOf(v.pathId).field} size={54} />
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: f.m }}>{v.statement}</T>
                <Small>{kept(v)} of {v.days} days, {acted(v)} steps. {v.status === 'complete' ? 'Completed.' : v.status === 'ended' ? 'Set down.' : `Since ${nice(v.start)}.`}</Small>
              </View>
            </Pressable>
            {show ? <>
              {v.status === 'active' ? <Calendar v={v} today={today} /> : null}
              {v.reviews.map((r) => <View key={r.date + r.day}><T style={{ fontFamily: f.m }}>After {r.day} days: {words[r.direction]}</T>{r.learned ? <T>{r.learned}</T> : null}</View>)}
              {notes.length ? <H2>Notes</H2> : null}
              {(hasPlus(s) ? notes : notes.slice(0, 7)).map(([d, x]) => <View key={d}><Small>{nice(d)}</Small><T>{x.note}</T></View>)}
              {!hasPlus(s) && notes.length > 7 ? <Button kind="plain" label={`See ${notes.length - 7} older notes with Plus`} onPress={() => go('plus')} /> : null}
              {v.status === 'active' ? (ending
                ? <View style={{ gap: 10 }}><T>Set this vow down? Your notes stay here.</T><View style={{ flexDirection: 'row', gap: 10 }}>
                    <Button style={{ flex: 1 }} label="Set it down" onPress={() => { set((x) => ({ ...updateVow(x, v.id, (q) => ({ ...q, status: 'ended' })), draft: null })); setEnding(false); }} />
                    <Button style={{ flex: 1 }} kind="light" label="Keep going" onPress={() => setEnding(false)} /></View></View>
                : <Button kind="plain" label="Set this vow down" onPress={() => setEnding(true)} />) : null}
            </> : null}
          </Card>);
      })}
    </>
  );
}
export const Total = ({ n, t }: { n: number; t: string }) => <View style={{ flex: 1, alignItems: 'center', backgroundColor: c.mist, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 4 }}><T style={{ fontFamily: f.b, fontSize: 26, lineHeight: 32, color: c.saffron }}>{n}</T><Small style={{ textAlign: 'center' }}>{t}</Small></View>;
const MARKS = [1, 7, 21, 41, 90, 180, 365];
export function Journey({ go }: { go: Go }) {
  const { s, today } = useStore(), days = activeDays(s).length, row = streak(s, today), done = journal(s).length, next = MARKS.find((m) => m > days);
  return (
    <View>
    <Top title="My Journey" sub={days ? 'What you practised, and how you kept it.' : 'Your vows, notes and weekly reviews will gather here.'} right={<Gear onPress={() => go('options')} />} />
    <Band style={{ paddingTop: 12 }}>
      {days ? <>
        <View style={{ flexDirection: 'row', gap: 10 }}><Total n={days} t={days === 1 ? 'day in all' : 'days in all'} /><Total n={row} t="in a row" /><Total n={done} t={done === 1 ? 'journal page' : 'journal pages'} /></View>
        <Card>
          <H2>Milestones</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{MARKS.map((m) => <View key={m} accessible accessibilityLabel={`${m} ${m === 1 ? 'day' : 'days'}, ${days >= m ? 'reached' : 'not reached yet'}`} style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: days >= m ? c.saffron : c.pale }}><T style={{ fontFamily: f.m, color: days >= m ? c.white : c.soft }}>{m}</T></View>)}</View>
          <Small>{next ? `${next - days} more ${next - days === 1 ? 'day' : 'days'} of practice to ${next}. ` : ''}Days in all never reset. If you miss a day, carry on from here.</Small>
        </Card></> : null}
      {s.vows.length ? <><H2>Your vows</H2><VowList go={go} /></> : <Button label="Make my first sankalpa" onPress={() => go('create')} />}
    </Band>
    </View>
  );
}
