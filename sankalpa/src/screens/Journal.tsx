import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { WISDOM, pathOf } from '../content';
import { Entry, affirmations, deleteEntry, journal, sealed } from '../logic';
import { useStore } from '../store';
import { CATEGORIES, asksOf, dayOf, runOf } from '../techniques';
import { Band, Button, Card, Chips, H2, Notice, Small, T, Top, c, f } from '../ui';
import { longDate } from './Player';
import type { Go } from '../../App';

const title = (e: Entry) => (e.run === 'wisdom' && e.path ? pathOf(e.path).story.title : name(e));
const name = (e: Entry) => { const r = runOf(e.run); return !r ? 'A practice' : r.plan && e.day ? `${r.name}. ${r.plan.unit === 'day' ? `Day ${e.day}: ` : ''}${dayOf(r.plan, e.day).h}` : r.name; };
/** The questions and answers, in the order they were asked. */
export function answers(e: Entry): { q: string; a: string }[] {
  const r = runOf(e.run), known = r ? asksOf(r, e.day).filter((a) => e.words[a.id]).map((a) => ({ id: a.id, q: a.label, a: e.words[a.id] })) : [];
  return [...known, ...Object.entries(e.words).filter(([k]) => !known.some((x) => x.id === k)).map(([k, a]) => ({ q: k === 'said' ? 'Affirmations' : k === 'mantra' ? 'Mantra' : k === 'count' ? 'Repetitions' : k === 'minutes' ? 'Minutes' : k === 'passage' ? 'Passage' : k === 'act' ? 'Today I will…' : (e.path && WISDOM[e.path]?.prompt) || '', a }))];
}
export function Journal({ go }: { go: Go }) {
  const { s, set, today } = useStore();
  const [only, setOnly] = useState('all'), [open, setOpen] = useState(''), [ask, setAsk] = useState(''), [n, setN] = useState(30), [msg, setMsg] = useState('');
  const all = journal(s), list = all.filter((e) => only === 'all' || (runOf(e.run)?.category ?? 'write') === only), mine = affirmations(s);
  return (
    <View>
      <Top title="Journal" sub="Your intentions, letters and reflections." />
      <Band style={{ paddingTop: 12 }}>
        <Button label="Write a free page" onPress={() => go('run', 'free')} />
        {msg ? <Notice>{msg}</Notice> : null}
        {mine.length ? <Card><H2>My affirmations</H2>{mine.map((x) => <T key={x} style={{ fontFamily: f.m, color: c.saffron }}>{x}</T>)}</Card> : null}
        {all.length ? <Chips label="Show" value={[only]} onChange={(v) => { setOnly(v); setN(30); }} options={[{ v: 'all', t: 'All' }, ...CATEGORIES.filter((k) => all.some((e) => (runOf(e.run)?.category ?? 'write') === k.id)).map((k) => ({ v: k.id, t: k.name }))]} />
          : <Card><H2>Your first page is waiting</H2><T>Whatever you write in a practice is kept here.</T><Button kind="light" label="Find a practice" onPress={() => go('manifest')} /></Card>}
        {list.slice(0, n).map((e) => {
          const shut = sealed(e, today), show = open === e.id, qa = answers(e);
          return (
            <Card key={e.id}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: show }} aria-expanded={show} onPress={() => { setOpen(show ? '' : e.id); setAsk(''); }} style={{ gap: 2 }}>
                <Small>{longDate(e.date)}</Small>
                <T style={{ fontFamily: f.m }}>{title(e)}</T>
                {shut ? <Small>Sealed until {longDate(e.open!)}.</Small> : show ? null : <T numberOfLines={2}>{qa[0]?.a}</T>}
              </Pressable>
              {show ? <>
                {shut ? <T>You asked to read this later. It is safe here until then.</T> : qa.map((x, i) => <View key={i}>{x.q ? <Small>{x.q}</Small> : null}<T selectable>{x.a}</T></View>)}
                <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                  {shut ? null : <Button style={{ flex: 1 }} kind="light" label="Copy" onPress={() => Clipboard.setStringAsync(qa.map((x) => (x.q ? `${x.q}\n${x.a}` : x.a)).join('\n\n')).then(() => setMsg('Copied. Paste it wherever you like.'), () => setMsg('It could not be copied.'))} />}
                  <Button style={{ flex: 1 }} kind="plain" label="Delete" onPress={() => setAsk(ask === e.id ? '' : e.id)} />
                </View>
                {ask === e.id ? <View style={{ gap: 10 }}><T>Delete this page? It cannot be undone.</T><Button label="Delete this page" onPress={() => { set((x) => deleteEntry(x, e.id)); setAsk(''); setOpen(''); }} /></View> : null}
              </> : null}
            </Card>);
        })}
        {list.length > n ? <Button kind="light" label="Show older pages" onPress={() => setN(n + 30)} /> : null}
        {s.vows.length ? <Button kind="plain" label="Notes from your vows are in My Journey" onPress={() => go('journey')} /> : null}
      </Band>
    </View>
  );
}
