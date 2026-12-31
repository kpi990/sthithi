import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Emblem, Niche } from '../art';
import { pathOf } from '../content';
import { canRun, hasPlus, journal, pickFor, suggested, workFor } from '../logic';
import { useStore } from '../store';
import { CATEGORIES, FOCUS, FocusId, MAX_FOCUS, Technique, TECHNIQUES, techniqueOf } from '../techniques';
import { Band, Button, Card, Chips, H, H2, Small, T, Tag, Top, c, f, st } from '../ui';
import type { Go } from '../../App';

const cat = (t: Technique) => CATEGORIES.find((x) => x.id === t.category)!;
export function TechniqueRow({ t, go, plain }: { t: Technique; go: Go; plain?: boolean }) {
  const { s } = useStore(), locked = !canRun(s, t.id), k = cat(t);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${t.name}. ${t.about} ${t.minutes} minutes${locked ? '. Part of Plus' : ''}`} onPress={() => go('technique', t.id)}
      style={({ pressed }) => [st.row, { gap: 14, opacity: pressed ? 0.8 : 1 }, plain ? { paddingVertical: 8 } : { backgroundColor: c.white, borderRadius: 24, borderWidth: 1.5, borderColor: c.line, padding: 14 }]}>
      <Niche id={k.emblem} color={pathOf(k.emblem).field} size={54} />
      <View style={{ flex: 1, gap: 1 }}><T style={{ fontFamily: f.m }}>{t.name}</T><Small>{t.about}</Small><Small style={{ color: c.saffron }}>{t.minutes} min, {t.often.toLowerCase()}</Small></View>
      {locked ? <Tag>Plus</Tag> : null}
    </Pressable>
  );
}

export function Manifest({ go }: { go: Go }) {
  const { s } = useStore(), [open, setOpen] = useState<string>('');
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
        <H2>All {TECHNIQUES.length} practices</H2>
        {CATEGORIES.map((k) => {
          const list = TECHNIQUES.filter((t) => t.category === k.id), on = open === k.id;
          return (
            <Card key={k.id} style={{ gap: 6 }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} aria-expanded={on} onPress={() => setOpen(on ? '' : k.id)} style={st.row}>
                <Niche id={k.emblem} color={pathOf(k.emblem).field} size={60} />
                <View style={{ flex: 1 }}><H2 accessibilityRole="text">{k.name}</H2><Small>{k.for}. {list.length} practices.</Small></View>
              </Pressable>
              {on ? list.map((t) => <TechniqueRow key={t.id} plain t={t} go={go} />) : null}
            </Card>);
        })}
        <Small style={{ textAlign: 'center' }}>These practices help you choose, focus and act. They cannot guarantee a result.</Small>
      </Band>
    </View>
  );
}

const WHAT: Record<Technique['steps'][number]['k'], string> = { breath: 'Settle with slow breaths', read: '', write: '', choose: '', picture: '', say: '', cards: '', act: '', open: '' };
export function TechniquePage({ go, id }: { go: Go; id: string }) {
  const { s, today } = useStore(), t = techniqueOf(id)!, k = cat(t), p = pathOf(k.emblem), locked = !canRun(s, id);
  const times = journal(s).filter((e) => e.run === id).length;
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={p.field} kolam="#FFFFFF1C" frieze={c.ground} style={{ paddingTop: 10 }}>
        <Button on="dark" kind="plain" label="All practices" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => go('manifest')} />
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Emblem id={k.emblem} size={110} />
          <H style={{ color: c.white, textAlign: 'center' }}>{t.name}</H>
          <T style={{ color: c.white, textAlign: 'center' }}>{t.about}</T>
          <T style={{ color: c.white, fontFamily: f.m, fontSize: 15.5 }}>{t.minutes} minutes, {t.level.toLowerCase()}, {t.often.toLowerCase()}</T>
        </View>
      </Band>
      <Band>
        <Button label={locked ? 'Open this practice with Plus' : workFor(s, id, today) ? 'Continue where I left off' : 'Begin'} onPress={() => (locked ? go('plus') : go('run', id))} />
        {times ? <Small style={{ textAlign: 'center' }}>You have done this {times === 1 ? 'once' : `${times} times`}.</Small> : null}
        <Card><H2>What you will do</H2>
          {t.steps.map((x, i) => <View key={i} style={[st.row, { alignItems: 'flex-start' }]}><T style={{ fontFamily: f.d, color: c.saffron, width: 20 }}>{i + 1}</T><T style={{ flex: 1 }}>{'h' in x ? x.h : WHAT[x.k]}</T></View>)}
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
          <Button kind="plain" label="Just show me around" onPress={() => go('today')} />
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
