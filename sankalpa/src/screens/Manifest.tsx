import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Emblem, Niche } from '../art';
import { canRun, hasPlus, journal, pickFor, standOf, suggested, underWay, workFor } from '../logic';
import { useStore } from '../store';
import { CATEGORIES, FOCUS, FocusId, MAX_FOCUS, Plan, Technique, dayOf, isNew, TECHNIQUES, techniqueOf } from '../techniques';
import { Band, Button, Card, Chips, H, H2, Notice, Small, T, Tag, Top, c, f, st } from '../ui';
import type { Go } from '../../App';

const cat = (t: Technique) => CATEGORIES.find((x) => x.id === t.category)!;
const span = (t: Technique) => (t.plan?.unit === 'day' ? `daily for ${t.plan.days} days` : t.often.toLowerCase());
/** Programmes that are under way, with the next day to do. */
export function UnderWay({ go }: { go: Go }) {
  const { s, today } = useStore(), list = underWay(s, today).filter((x) => canRun(s, x.t.id));
  return list.length ? <Card><H2>Under way</H2>{list.map(({ t, at }) => <View key={t.id} style={{ gap: 8 }}><T style={{ fontFamily: f.m }}>{t.name}</T><Small>{t.plan!.unit === 'part' ? dayOf(t.plan!, at.day).h : `Day ${at.day} of ${t.plan!.days}${at.ready ? `: ${dayOf(t.plan!, at.day).h}` : ' opens tomorrow'}`}</Small>{at.ready ? <Button kind="light" label="Continue" onPress={() => go('run', t.id)} /> : null}</View>)}</Card> : null;
}
export function TechniqueRow({ t, go, plain }: { t: Technique; go: Go; plain?: boolean }) {
  const { s, today } = useStore(), locked = !canRun(s, t.id), k = cat(t);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${t.name}. ${t.about} ${t.minutes} minutes${isNew(t, today) ? '. New' : ''}${locked ? '. Part of Plus' : ''}`} onPress={() => go('technique', t.id)}
      style={({ pressed }) => [st.row, { gap: 14, opacity: pressed ? 0.8 : 1 }, plain ? { paddingVertical: 8 } : { backgroundColor: c.white, borderRadius: 24, borderWidth: 1.5, borderColor: c.line, padding: 14 }]}>
      <Niche id={k.emblem} color={k.field} size={54} />
      <View style={{ flex: 1, gap: 1 }}><T style={{ fontFamily: f.m }}>{t.name}</T><Small>{t.about}</Small><Small style={{ color: c.saffron }}>{t.minutes} min, {span(t)}</Small></View>
      <View style={{ gap: 4 }}>{isNew(t, today) ? <Tag>New</Tag> : null}{locked ? <Tag>Plus</Tag> : null}</View>
    </Pressable>
  );
}

export function Manifest({ go }: { go: Go }) {
  const { s, today } = useStore(), [open, setOpen] = useState<string>(''), fresh = TECHNIQUES.filter((t) => isNew(t, today)).reverse();
  return (
    <View>
      <Top title="Manifest" sub="Short practices that turn what you seek into what you do." />
      <Band style={{ paddingTop: 12 }}>
        <Card>
          <H2>{s.focus.length ? 'Chosen for you' : 'What matters to you now?'}</H2>
          {s.focus.length ? <>
            <Small>For {FOCUS.filter((x) => s.focus.includes(x.id)).map((x) => x.name.toLowerCase()).join(', ')}.</Small>
            {suggested(s).slice(0, 4).map((t) => <TechniqueRow key={t.id} plain t={t} go={go} />)}
            <Button kind="plain" label="Change my focus" onPress={() => go('focus')} />
          </> : <><T>Choose up to three areas, and Sankora will suggest where to begin.</T><Button label="Choose my focus" onPress={() => go('focus')} /></>}
        </Card>
        <UnderWay go={go} />
        {fresh.length ? <Card><H2>New in Sankora</H2>{fresh.slice(0, 6).map((t) => <TechniqueRow key={t.id} plain t={t} go={go} />)}</Card> : null}
        <H2>All {TECHNIQUES.length} techniques</H2>
        {CATEGORIES.map((k) => {
          const list = TECHNIQUES.filter((t) => t.category === k.id), on = open === k.id;
          return (
            <Card key={k.id} style={{ gap: 6 }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} aria-expanded={on} onPress={() => setOpen(on ? '' : k.id)} style={st.row}>
                <Niche id={k.emblem} color={k.field} size={60} />
                <View style={{ flex: 1 }}><H2 accessibilityRole="text">{k.name}</H2><Small>{k.for}. {list.length} techniques.</Small></View>
              </Pressable>
              {on ? list.map((t) => <TechniqueRow key={t.id} plain t={t} go={go} />) : null}
            </Card>);
        })}
        <Small style={{ textAlign: 'center' }}>These practices help you choose, focus and act. They cannot guarantee a result.</Small>
      </Band>
    </View>
  );
}

/** The shape of a programme, in a few lines. */
const outline = (p: Plan): [string, string][] => {
  const last = p.days, short = last <= 10;
  if (short) return Array.from({ length: last }, (_, i) => [p.unit === 'day' ? `Day ${i + 1}` : `Part ${i + 1}`, dayOf(p, i + 1).h]);
  return [['Day 1', p.start.h], ['Most days', p.each.map((x) => x.h).join(', ')], ...(p.weekly ? [['Each week', p.weekly.h] as [string, string]] : []), ...(p.month ? [['Each month', p.month.h] as [string, string]] : []), [`Day ${last}`, p.end.h]];
};
const WHAT: Record<Technique['steps'][number]['k'], string> = { breath: 'Settle with slow breaths', read: '', write: '', choose: '', picture: '', say: '', cards: '', act: '', open: '', sit: '', lines: '', japa: '', passage: '' };
export function TechniquePage({ go, id }: { go: Go; id: string }) {
  const { s, today } = useStore(), t = techniqueOf(id)!, k = cat(t), locked = !canRun(s, id);
  const at = standOf(s, id, today), wait = !locked && !!t.plan && !at.ready;
  const times = journal(s).filter((e) => e.run === id).length;
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={k.field} kolam="#FFFFFF1C" frieze={c.ground} style={{ paddingTop: 10 }}>
        <Button on="dark" kind="plain" label="All practices" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => go('manifest')} />
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Emblem id={k.emblem} size={110} />
          <H style={{ color: c.white, textAlign: 'center' }}>{t.name}</H>
          <T style={{ color: c.white, textAlign: 'center' }}>{t.about}</T>
          <T style={{ color: c.white, fontFamily: f.m, fontSize: 15.5 }}>{t.minutes} minutes, {t.level.toLowerCase()}, {span(t)}</T>
        </View>
      </Band>
      <Band>
        {wait ? <Notice>{at.under ? `You have done today’s part. Day ${at.day} opens tomorrow.` : 'You have finished. You can begin again tomorrow.'}</Notice>
          : <Button label={locked ? 'Open this practice with Plus' : workFor(s, id, today) ? 'Continue where I left off' : at.under ? (t.plan!.unit === 'day' ? `Continue with day ${at.day}` : 'Continue with the next part') : 'Begin'} onPress={() => (locked ? go('plus') : go('run', id))} />}
        {times ? <Small style={{ textAlign: 'center' }}>You have done this {times === 1 ? 'once' : `${times} times`}.</Small> : null}
        <Card><H2>What you will do</H2>
          {t.plan ? <>{outline(t.plan).map(([d, h]) => <View key={d} style={{ flexDirection: 'row', gap: 12 }}><T style={{ fontFamily: f.m, color: c.saffron, width: 104 }}>{d}</T><T style={{ flex: 1 }}>{h}</T></View>)}{t.plan.unit === 'day' ? <Small>One part a day. If you miss a day, you carry on from where you were.</Small> : null}</> : t.steps.map((x, i) => <View key={i} style={[st.row, { alignItems: 'flex-start' }]}><T style={{ fontFamily: f.d, color: c.saffron, width: 20 }}>{i + 1}</T><T style={{ flex: 1 }}>{'h' in x ? x.h : WHAT[x.k]}</T></View>)}
        </Card>
        <Card><H2>Where it comes from</H2><T>{t.basis}</T>
          {t.sources?.map((x) => <Button key={x.url} kind="plain" label={x.label} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => Linking.openURL(x.url).catch(() => {})} />)}
        </Card>
        {t.care ? <Small>{t.care}</Small> : null}
      </Band>
    </View>
  );
}

/** Asked once at the start, and open to change at any time. */
export function Focus({ go }: { go: Go }) {
  const { s, set, today } = useStore();
  const [pick, setPick] = useState<FocusId[]>(s.focus), [first] = useState(!s.vows.length && !s.entries.length), [ready, setReady] = useState(false);
  const save = () => { set((x) => ({ ...x, focus: pick })); if (first) setReady(true); else go('manifest'); };
  if (ready) {
    const t = pickFor(s, today);
    return (
      <View>
        <Top title="A good place to start" sub="Choose one. The other will be waiting for you." left={<Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => setReady(false)} />} />
        <Band style={{ paddingTop: 12 }}>
          <Card><H2>Make your first sankalpa</H2><T>A vow in your own words, kept for eleven days with a story, a mantra and one small step.</T><Button label="Make my first sankalpa" onPress={() => go('create')} /></Card>
          <H2>Or try one practice now</H2>
          <TechniqueRow t={t} go={go} />
          <Button kind="plain" label="Just show me around" onPress={() => { set((x) => ({ ...x, met: true })); go('today'); }} />
        </Band>
      </View>);
  }
  return (
    <View>
      <Top title="What matters to you now?" sub="Choose up to three. You can change this at any time." left={<Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => go(first ? 'today' : 'manifest')} />} />
      <Band style={{ paddingTop: 12, gap: 22 }}>
        <Chips many label="Focus areas" value={pick} options={FOCUS.map((x) => ({ v: x.id, t: x.name }))} onChange={(v) => setPick((p) => (p.includes(v as FocusId) ? p.filter((q) => q !== v) : p.length < MAX_FOCUS ? [...p, v as FocusId] : p))} />
        <Small accessibilityLiveRegion="polite">{pick.length} of {MAX_FOCUS} chosen. Your choice stays on this device.</Small>
        <Button disabled={!pick.length} label="Continue" onPress={save} />
        {first ? <Button kind="plain" label="Skip this" onPress={() => { setPick([]); setReady(true); }} /> : null}
        {hasPlus(s) ? null : <Small>Suggestions may include practices that are part of Plus. The first one for each area is free.</Small>}
      </Band>
    </View>
  );
}
