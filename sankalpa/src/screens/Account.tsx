import React, { useState } from 'react';
import { View } from 'react-native';
import { useAccount } from '../account';
import { acted, hasPlus, kept } from '../logic';
import { setReminder } from '../reminder';
import { useStore } from '../store';
import { Band, Button, Card, Field, H2, Notice, Small, T, Top, c, f } from '../ui';
import type { Go } from '../../App';
import { LegalLinks } from './Legal';
import { VowList } from './Reflect';

const date = (d: string | number) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const line = { width: 88, fontSize: 15.5 };
const Total = ({ n, t }: { n: number; t: string }) => <View style={{ flex: 1, alignItems: 'center', backgroundColor: c.mist, borderRadius: 16, paddingVertical: 12 }}><T style={{ fontFamily: f.b, fontSize: 26, lineHeight: 32, color: c.saffron }}>{n}</T><Small>{t}</Small></View>;

function SignIn({ go }: { go: Go }) {
  const a = useAccount(), { s } = useStore();
  const [email, setEmail] = useState(''), [code, setCode] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const run = async (job: () => Promise<string | null>, ok?: () => void) => { setBusy(true); setMsg(''); const e = await job().catch(() => 'Something went wrong. Please try again.'); setBusy(false); if (e) setMsg(e); else ok?.(); };
  return (
    <Card>
      <H2>{sent ? 'Enter your code' : 'Keep your vows safe'}</H2>
      {sent ? <>
        <T>We sent a code to {email.trim()}. It can take a minute to arrive.</T>
        <Field label="Code from the email" value={code} onChangeText={setCode} multiline={false} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={10} style={{ minHeight: 52 }} />
        <Button disabled={busy || code.replace(/\s/g, '').length < 6} label={busy ? 'One moment…' : 'Sign in'} onPress={() => run(() => a.verify(email, code))} />
        <Button kind="plain" disabled={busy} label="Use another email or send again" onPress={() => { setSent(false); setCode(''); setMsg(''); }} />
      </> : <>
        <T>Sign in to keep a private copy of your vows online and see them on your other devices. You can use the app without this.</T>
        <Field label="Email" value={email} onChangeText={setEmail} multiline={false} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" maxLength={254} style={{ minHeight: 52 }} />
        <Button disabled={busy || !/^\S+@\S+\.\S+$/.test(email.trim())} label={busy ? 'One moment…' : 'Email me a code'} onPress={() => run(() => a.send(email), () => setSent(true))} />
        <Small>There is no password. {s.vows.length ? 'The vows and notes on this device will be saved to your account.' : 'If you have an account, your vows will appear here.'} You must be 18 or over to make an account.</Small>
        <LegalLinks go={go} ids={['terms', 'privacy']} />
      </>}
      {msg ? <T accessibilityLiveRegion="assertive">{msg}</T> : null}
    </Card>
  );
}

export function AccountPage({ go }: { go: Go }) {
  const a = useAccount(), { s } = useStore();
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [ask, setAsk] = useState(false);
  const run = async (job: () => Promise<string | null>, ok: string) => { setBusy(true); setMsg(''); const e = await job().catch(() => 'Something went wrong. Please try again.'); setBusy(false); setAsk(false); setMsg(e ?? ok); };
  const sum = (g: (v: (typeof s.vows)[number]) => number) => s.vows.reduce((n, v) => n + g(v), 0);
  return (
    <View>
      <Top title="Your account" sub={a.user ? a.user.email : 'Sign in, or carry on without an account.'} left={<Button kind="plain" label="Settings" style={{ paddingHorizontal: 0 }} onPress={() => go('options')} />} />
      <Band style={{ paddingTop: 12 }}>
        {msg ? <Notice>{msg}</Notice> : null}
        {a.user ? <Card>
          <H2>Details</H2>
          <View style={{ flexDirection: 'row' }}><T style={line}>Since</T><T style={{ flex: 1 }}>{date(a.user.since)}</T></View>
          <View style={{ flexDirection: 'row' }}><T style={line}>Plus</T><T style={{ flex: 1 }}>{hasPlus(s) ? `Open until ${date(s.pass!.exp)}` : 'Not open'}</T></View>
          <View style={{ flexDirection: 'row' }}><T style={line}>Online copy</T><T accessibilityLiveRegion="polite" style={{ flex: 1 }}>{a.state === 'saved' ? 'Up to date' : a.state === 'failed' ? 'Not up to date. Your vows are safe on this device.' : 'Saving…'}</T></View>
          {a.state === 'failed' ? <Button kind="light" label="Try again" onPress={() => { a.sync(); }} /> : null}
          <Button kind="light" label={hasPlus(s) ? 'See my Plus pass' : 'See what Plus adds'} onPress={() => go('plus')} />
        </Card> : <SignIn go={go} />}
        {s.vows.length ? <>
          <View style={{ flexDirection: 'row', gap: 10 }}><Total n={s.vows.length} t={s.vows.length === 1 ? 'vow' : 'vows'} /><Total n={sum(kept)} t="days practised" /><Total n={sum(acted)} t="steps taken" /></View>
          <H2>Your vows</H2>
          <VowList go={go} />
        </> : a.user ? <Button label="Make my first sankalpa" onPress={() => go('create')} /> : null}
        {a.user ? <Card>
          <H2>Leave this device or close your account</H2>
          <T>Signing out removes your vows from this device. They stay in your account.</T>
          <Button kind="light" disabled={busy} label="Sign out" onPress={() => run(async () => { const e = await a.signOut(); if (!e) setReminder(null).catch(() => {}); return e; }, 'You are signed out.')} />
          <Button kind="plain" disabled={busy} label="Delete my account" onPress={() => setAsk(!ask)} />
          {ask ? <View style={{ gap: 10 }}><T>This deletes your account and the online copy of every vow and note. It cannot be undone. The vows on this device stay here. It does not cancel a phone subscription; do that in your App Store or Google Play settings.</T><Button disabled={busy} label="Delete my account now" onPress={() => run(a.remove, 'Your account and its online copy were deleted.')} /></View> : null}
        </Card> : null}
      </Band>
    </View>
  );
}
