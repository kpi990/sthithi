import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, View } from 'react-native';
import { accounts, useAccount } from '../account';
import { Emblem, Niche } from '../art';
import { Offer, buy, channel, loadOffers, restore, terms } from '../billing';
import { BUSINESS, complete } from '../business';
import { PATHS, WISDOM, pathOf } from '../content';
import { EMPTY, addEntry, hasPlus, needsSupport, readBackup, writeBackup } from '../logic';
import { useSound } from '../sound';
import { TECHNIQUES, techniqueOf } from '../techniques';
import type { PlanId } from '../plans';
import { calendarLink, kind, setReminder } from '../reminder';
import { useStore } from '../store';
import { Band, Button, Card, Choice, Field, H, H2, Notice, Small, T, Top, c, f, st } from '../ui';
import { PathRow, Support, forgetForm } from './Create';
import { TechniqueRow } from './Manifest';
import { LegalLinks } from './Legal';
import type { Go } from '../../App';

export function Paths({ go }: { go: Go }) {
  const { s } = useStore();
  return (
    <View>
    <Top title="Wisdom" sub="Stories from Indian mythology, and a way to live each one." />
    <Band style={{ paddingTop: 12 }}>
      {PATHS.map((p) => <PathRow key={p.id} id={p.id} locked={!p.free && !hasPlus(s)} onPress={() => go('path', p.id)} />)}
    </Band>
    </View>
  );
}
export function PathPage({ go, id }: { go: Go; id: string }) {
  const { s, set, today } = useStore();
  const p = pathOf(id), locked = !p.free && !hasPlus(s), w = WISDOM[id];
  const [note, setNote] = useState(''), [saved, setSaved] = useState(false), [music, setMusic] = useState(false);
  useSound(music ? 'music' : null, 0.8);
  const lines = locked ? p.story.parts.slice(0, 1) : p.story.parts;
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={p.field} kolam="#FFFFFF1C" frieze={c.ground} style={{ paddingTop: 10 }}>
        <Button on="dark" kind="plain" label="All stories" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => go('paths')} />
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Emblem id={id} size={150} />
          <H style={{ color: c.white, textAlign: 'center' }}>{p.name}</H>
          <T style={{ color: c.white, textAlign: 'center' }}>With {p.deity}</T>
        </View>
      </Band>
      <Band>
        <H2>{p.story.title}</H2>
        <Button kind="light" label={music ? 'Stop the music' : 'Read with music'} onPress={() => setMusic(!music)} />
        {lines.map((x) => <T key={x} style={{ fontSize: 18, lineHeight: 27 }}>{x}</T>)}
        {locked ? null : <>
          <Small>{p.story.source}</Small>
          <Card><H2>One way to read it</H2><T>{w.meaning}</T><Small>This is a modern reading. Traditions and teachers differ.</Small></Card>
          <Card><H2>For your life</H2><T style={{ fontFamily: f.m, fontSize: 19, lineHeight: 27, color: c.saffron }}>{p.story.lesson}</T></Card>
          <Card><H2>Practise it</H2><TechniqueRow plain t={techniqueOf(w.technique)!} go={go} /></Card>
          <Card><H2>Write about it</H2>
            {saved ? <><T accessibilityLiveRegion="polite">Saved in your Journal.</T><Button kind="plain" label="Open my Journal" onPress={() => go('journal')} /></> : <>
              <Field label={w.prompt} value={note} onChangeText={setNote} maxLength={4000} />
              {needsSupport(note) ? <Support /> : null}
              <Button kind="light" disabled={!note.trim()} label="Save to my Journal" onPress={() => { set((x) => addEntry(x, { run: 'wisdom', path: id, date: today, words: { note: note.trim() } })); setSaved(true); }} /></>}
          </Card>
          <Card><H2>Today</H2><T>{w.daily}</T><Small>This evening, ask yourself: {w.look}</Small></Card>
          <H2>The mantra</H2>
          <T>Saying it is optional. The practices work with or without it.</T>
          <View style={{ backgroundColor: c.night, borderRadius: 24, padding: 20, gap: 6 }}>
            <T style={{ color: c.gold, fontFamily: f.s, fontSize: 28, lineHeight: 44 }}>{p.mantra.script}</T>
            <T style={{ color: c.white, fontFamily: f.m }}>{p.mantra.roman}</T>
            <T style={{ color: c.white }}>{p.mantra.say}</T>
            <T style={{ color: c.white }}>{p.mantra.meaning}</T>
          </View>
        </>}
        <Button label={locked ? 'Open this path with Plus' : 'Make a sankalpa on this path'} onPress={() => (locked ? go('plus') : go('create', id))} />
      </Band>
    </View>
  );
}

export function Plus({ go }: { go: Go }) {
  const { s, set } = useStore();
  const [offers, setOffers] = useState<Offer[] | null>(null), [pick, setPick] = useState<PlanId>('year');
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [showRestore, setShow] = useState(false), [pay, setPay] = useState(''), [who, setWho] = useState('');
  useEffect(() => { loadOffers().then(setOffers, () => setOffers([])); }, []);
  const run = async (job: ReturnType<typeof buy> | (() => ReturnType<typeof buy>)) => {
    setBusy(true); setMsg('');
    const r = await (typeof job === 'function' ? job() : job);
    setBusy(false);
    if (r.ok) set((x) => ({ ...x, pass: r.pass })); else setMsg(r.message);
  };
  const plus = hasPlus(s), onSale = channel === 'preview' || complete(BUSINESS);
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.ground }}>
      <Band color={c.saffron} kolam="#FFFFFF14" frieze={c.ground} style={{ paddingTop: 8, gap: 12 }}>
        <Button on="dark" kind="plain" label="Close" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => go('today')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {PATHS.filter((p) => !p.free).map((p) => <Niche key={p.id} id={p.id} color={p.field} size={52} rim={c.goldPale} />)}
        </View>
        <H style={{ color: c.white, textAlign: 'center' }}>{plus ? 'Plus is open' : 'Go deeper with Plus'}</H>
        {plus ? null : <T style={{ color: c.white, textAlign: 'center' }}>More paths for your intention, and more time to bring it into being.</T>}
      </Band>
      <Band style={{ paddingTop: 12 }}>
        {plus ? <>
          <T>All techniques, all {PATHS.length} paths and longer vows are yours until {new Date(s.pass!.exp).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.</T>
          {s.pass!.source === 'web' ? <T>Your payment ID is {s.pass!.ref}. Keep it to restore Plus on another browser.</T> : null}
          <Button label="Make a sankalpa" onPress={() => go('create')} />
          <LegalLinks go={go} ids={['refunds', 'contact']} />
        </> : <>
          <View style={{ gap: 8 }}>
            {[`All ${TECHNIQUES.length} techniques, adding challenges of 7 to 90 days, letters, scripts and more`, `All ${PATHS.length} deity paths, adding Krishna, Rama, Lakshmi, Saraswati, Shiva and more`, 'Vows of 21 and 41 days', 'Up to three vows at a time', 'Every note you have written, not only the last seven'].map((x) => (
              <View key={x} style={[st.row, { alignItems: 'flex-start' }]}><View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.gold, marginTop: 7 }} /><T style={{ flex: 1 }}>{x}</T></View>))}
          </View>
          {!onSale ? <T>Plus is not on sale yet. Twenty techniques and three paths are free.</T> : offers === null ? <ActivityIndicator color={c.ink} /> : offers.length === 0 ? <T>Plans could not be loaded. Please try again later.</T> : <>
            <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
              {offers.map((o) => {
                const sel = o.id === pick;
                return <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ checked: sel }} aria-checked={sel} onPress={() => setPick(o.id)} style={[st.row, { justifyContent: 'space-between', borderRadius: 24, padding: 18, borderWidth: 2, borderColor: sel ? c.saffron : c.line, backgroundColor: sel ? c.mist : c.white }]}>
                  <View><T style={{ fontFamily: f.m, color: c.ink }}>{o.name}</T><T style={{ fontSize: 15, color: c.soft }}>{o.note}</T></View>
                  <T style={{ fontFamily: f.b, fontSize: 28, lineHeight: 34, color: sel ? c.saffron : c.ink }}>{o.price}</T>
                </Pressable>;
              })}
            </View>
            <Button disabled={busy || !offers.some((o) => o.id === pick)} label={busy ? 'One moment…' : channel === 'preview' ? 'Open Plus in this preview' : 'Get Plus'} onPress={() => run(() => buy(pick))} />
          </>}
          <T style={{ fontSize: 15.5, lineHeight: 22 }}>{terms} The free techniques and paths stay free. Paying more does not make a wish more likely to come true.</T>
          <View><T style={{ fontSize: 15.5, lineHeight: 22 }}>By getting Plus you confirm that you are 18 or over and agree to the terms of use and refund policy.</T>
          <LegalLinks go={go} ids={['terms', 'privacy', 'refunds']} /></View>
          {msg ? <T accessibilityLiveRegion="assertive" style={{ backgroundColor: c.white, borderRadius: 14, padding: 14, overflow: 'hidden' }}>{msg}</T> : null}
          {channel === 'preview' ? null : <Button kind="plain" label="Restore a purchase" onPress={() => (channel === 'store' ? run(() => restore('', '')) : setShow(!showRestore))} />}
          {showRestore ? <View style={{ gap: 12, backgroundColor: c.white, borderRadius: 18, padding: 16 }}>
            <Field label="Payment ID" hint="It starts with pay_ and is in your Razorpay receipt." value={pay} onChangeText={setPay} multiline={false} autoCapitalize="none" autoCorrect={false} style={{ minHeight: 52 }} />
            <Field label="Email or phone you paid with" value={who} onChangeText={setWho} multiline={false} autoCapitalize="none" autoCorrect={false} style={{ minHeight: 52 }} />
            <Button disabled={busy || !pay.trim() || !who.trim()} label="Restore" onPress={() => run(() => restore(pay, who))} />
          </View> : null}
        </>}
      </Band>
    </View>
  );
}

const TIMES = [{ v: '06:00', t: '6 am' }, { v: '08:00', t: '8 am' }, { v: '20:00', t: '8 pm' }, { v: '22:00', t: '10 pm' }];
export function Settings({ go }: { go: Go }) {
  const { s, set } = useStore(), acc = useAccount();
  const [msg, setMsg] = useState(''), [paste, setPaste] = useState(''), [open, setOpen] = useState<'' | 'restore' | 'erase'>('');
  const full = !!(s.vows.length || s.entries.length);
  const remind = async (t: string | null) => {
    try {
      const ok = await setReminder(t);
      set((x) => ({ ...x, reminder: ok ? t : null }));
      setMsg(ok ? '' : 'Notifications are turned off for Sankora. You can allow them in your phone’s settings.');
    } catch { setMsg('The reminder could not be set. Please try again.'); }
  };
  return (
    <View>
    <Top title="Settings" left={<Button kind="plain" label="Back" style={{ paddingHorizontal: 0 }} onPress={() => go('journey')} />} />
    <Band style={{ paddingTop: 12 }}>
      {msg ? <Notice>{msg}</Notice> : null}
      {accounts ? <Card>
      <H2>Account</H2>
      <T>{acc.user ? `Signed in as ${acc.user.email}. Your vows and journal are kept online too.` : 'Sign in to keep a copy of your vows and journal online and see them on your other devices.'}</T>
      <Button kind="light" label={acc.user ? 'Open my account' : 'Sign in or make an account'} onPress={() => go('account')} />
      </Card> : null}
      <Card>
      <H2>Daily reminder</H2>
      <Choice label="Reminder time" value={s.reminder} onChange={remind} options={TIMES} />
      {s.reminder && kind === 'calendar' ? <Button kind="light" label="Add to Google Calendar" onPress={() => Linking.openURL(calendarLink(s.reminder!)).catch(() => setMsg('The calendar could not be opened.'))} /> : null}
      {s.reminder ? <Button kind="plain" label="Turn off" onPress={() => remind(null)} /> : null}
      </Card>
      <Card>
      <H2>Sound in practices</H2>
      <T>A soft Aum chant, flute and strings play while you practise.</T>
      <Choice label="Sound in practices" value={!s.quiet} onChange={(v) => set((x) => ({ ...x, quiet: !v }))} options={[{ v: true, t: 'On' }, { v: false, t: 'Off' }]} />
      </Card>
      <Card>
      <H2>Plus</H2>
      <Button kind="light" label={hasPlus(s) ? 'See my Plus pass' : 'See what Plus adds'} onPress={() => go('plus')} />
      </Card>
      <Card>
      <H2>Your words stay with you</H2>
      <T>{acc.user ? 'Your vows and journal are saved on this device and in your account. We do not read them or share them.' : 'Your vows and journal are saved on this device only. We never receive them, so we cannot recover them either. Copy a backup before you change phones or clear your browser.'}</T>
      <Button kind="light" label="Copy a backup" onPress={() => Clipboard.setStringAsync(writeBackup(s)).then(() => setMsg('Backup copied. Paste it somewhere private. It contains everything you have written.'), () => setMsg('The backup could not be copied.'))} />
      <Button kind="plain" label="Restore from a backup" onPress={() => setOpen(open === 'restore' ? '' : 'restore')} />
      {open === 'restore' ? <View style={{ gap: 10 }}>
        <Field label="Paste your backup" hint={full ? 'This replaces the vows and journal on this device.' : undefined} value={paste} onChangeText={setPaste} maxLength={2_000_000} />
        <Button disabled={!paste.trim()} label={full ? 'Replace what is here' : 'Restore'} onPress={() => {
          const v = readBackup(paste);
          if (!v) return setMsg('That does not look like a complete Sankora backup. Nothing was changed.');
          set((x) => ({ ...x, ...v, activeId: v.vows.find((q) => q.status === 'active')?.id ?? null, draft: null, work: [] }));
          setPaste(''); setOpen(''); setMsg('Your vows and journal are restored.');
        }} />
      </View> : null}
      <Button kind="plain" label="Erase everything on this device" onPress={() => setOpen(open === 'erase' ? '' : 'erase')} />
      {open === 'erase' ? <View style={{ gap: 10 }}><T>This removes every vow, note and journal page. It cannot be undone. Your Plus pass is kept.{acc.user ? ' You will be signed out, and your account keeps its copy. To delete that too, open your account.' : ''}</T><Button label="Erase it all" onPress={async () => { await acc.forget(); setReminder(null).catch(() => {}); forgetForm(); set((x) => ({ ...EMPTY, pass: x.pass })); setOpen(''); setMsg('Everything was erased.'); }} /></View> : null}
      </Card>
      <Card>
      <H2>About this practice</H2>
      <T>The stories are short retellings, and each names its source. Traditions differ, and a teacher or elder in yours is a better guide than any app. If you have been given a mantra, use that one.</T>
      <T>Planning for obstacles helps people reach goals by a small to moderate amount, on average, across 21 studies. No practice can promise an outcome, and this one does not replace medical, financial or legal advice.</T>
      <Button kind="plain" label="Read the study" onPress={() => Linking.openURL('https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892').catch(() => {})} />
      </Card>
      <Card>
      <H2>Policies and contact</H2>
      <LegalLinks go={go} />
      </Card>
    </Band>
    </View>
  );
}
