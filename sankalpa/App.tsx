import { Anek400, Anek600, Anek800, Tiro, Yatra } from './src/fonts';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { refresh } from './src/billing';
import { Account, accounts } from './src/account';
import { AccountPage } from './src/screens/Account';
import { Create } from './src/screens/Create';
import { PathPage, Paths, Plus, Settings } from './src/screens/More';
import { Legal } from './src/screens/Legal';
import { Practice } from './src/screens/Practice';
import { Journey, Review } from './src/screens/Reflect';
import { Focus, Manifest, TechniquePage } from './src/screens/Manifest';
import { Journal } from './src/screens/Journal';
import { Player } from './src/screens/Player';
import { Today } from './src/screens/Today';
import { TabIcon } from './src/art';
import { PATHS } from './src/content';
import { applyCheck, journal, kept } from './src/logic';
import { CATEGORIES, runOf, techniqueOf } from './src/techniques';
import { Store, useStore } from './src/store';
import { Band, Button, H, T, c, f } from './src/ui';

const SCREENS = ['today', 'create', 'practice', 'review', 'adjust', 'journey', 'paths', 'path', 'plus', 'options', 'privacy', 'terms', 'refunds', 'contact', 'account', 'manifest', 'technique', 'run', 'journal', 'focus'] as const;
export type Screen = (typeof SCREENS)[number];
export type Go = (to: Screen, arg?: string) => void;
type Route = { to: Screen; arg?: string };
const TABS: { to: Screen; label: string }[] = [{ to: 'today', label: 'Today' }, { to: 'manifest', label: 'Manifest' }, { to: 'paths', label: 'Wisdom' }, { to: 'journal', label: 'Journal' }, { to: 'journey', label: 'My Journey' }];
const PARENT: Partial<Record<Screen, Screen>> = { path: 'paths', technique: 'manifest', focus: 'manifest', options: 'journey', privacy: 'journey', terms: 'journey', refunds: 'journey', contact: 'journey', account: 'journey' };
/** What a screen may be opened with. Anything else in a link is ignored. */
const fits = (to: string, arg: string | undefined) => (to === 'run' ? !!runOf(arg) : to === 'technique' ? !!techniqueOf(arg) : PATHS.some((p) => p.id === arg));
const web = Platform.OS === 'web';
const parse = (h: string): Route => {
  const [to, arg] = h.replace(/^#/, '').split('-');
  return (SCREENS as readonly string[]).includes(to) && (to !== 'account' || accounts) ? { to: to as Screen, arg: fits(to, arg) ? arg : undefined } : { to: 'today' };
};

function Shell() {
  const { s, set, today, vow, saveFailed } = useStore();
  const inset = useSafeAreaInsets();
  const [stack, setStack] = useState<Route[]>([web ? parse(window.location.hash) : { to: 'today' }]);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  let route = stack[stack.length - 1];
  // A link or a stale back step must not open a screen that has nothing to show.
  if ((['practice', 'review', 'adjust'].includes(route.to) && vow?.status !== 'active') || (route.to === 'practice' && vow && kept(vow) >= vow.days && !vow.log[today]?.practiced) || (['path', 'technique', 'run'].includes(route.to) && !route.arg)) route = { to: 'today' };

  const go = useCallback<Go>((to, arg) => {
    if (web) { const h = `#${arg ? `${to}-${arg}` : to}`; if (window.location.hash !== h) window.location.hash = h; else setStack([{ to, arg }]); return; }
    setStack((x) => (to === 'today' ? [{ to }] : [...x, { to, arg }].slice(-20)));
  }, []);
  useEffect(() => {
    if (web) {
      const on = () => setStack([parse(window.location.hash)]);
      window.addEventListener('hashchange', on);
      return () => window.removeEventListener('hashchange', on);
    }
    const b = BackHandler.addEventListener('hardwareBackPress', () => { if (stack.length < 2) return false; setStack((x) => x.slice(0, -1)); return true; });
    return () => b.remove();
  }, [stack.length]);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [route.to, route.arg]);

  // Check the pass on opening and when the app comes back, so renewals and refunds are noticed.
  const pass = useRef(s.pass);
  pass.current = s.pass;
  useEffect(() => {
    let last = 0;
    const check = () => {
      if (Date.now() - last < 600_000) return;
      last = Date.now();
      const was = pass.current;
      refresh(was).then((p) => set((x) => applyCheck(x, was, p)), () => {});
    };
    check();
    const a = AppState.addEventListener('change', (to) => { if (to === 'active') check(); });
    return () => a.remove();
  }, [set]);

  const fresh = !s.vows.length && !s.focus.length && !journal(s).length;
  const dark = route.to === 'practice' || route.to === 'run';
  const bare = dark || route.to === 'create' || route.to === 'review' || route.to === 'adjust' || route.to === 'focus' || (route.to === 'today' && fresh);
  const body = {
    today: <Today go={go} />, create: <Create key={route.arg} go={go} preset={route.arg && (PATHS.find((p) => p.id === route.arg)?.free || (s.pass && s.pass.exp > Date.now())) ? route.arg : undefined} />,
    practice: <Practice key={vow?.id} go={go} />, review: <Review go={go} />, adjust: <Review key="adjust" adjust go={go} />, journey: <Journey go={go} />,
    paths: <Paths go={go} />, path: <PathPage key={route.arg} go={go} id={route.arg!} />, manifest: <Manifest go={go} />, focus: <Focus go={go} />, journal: <Journal go={go} />,
    technique: route.to === 'technique' ? <TechniquePage go={go} id={route.arg!} /> : null, run: route.to === 'run' ? <Player key={route.arg} go={go} id={route.arg!} /> : null, plus: <Plus go={go} />, options: <Settings go={go} />,
    account: <AccountPage go={go} />, privacy: <Legal id="privacy" go={go} />, terms: <Legal id="terms" go={go} />, refunds: <Legal id="refunds" go={go} />, contact: <Legal id="contact" go={go} />,
  }[route.to];
  const top = dark ? c.night : route.to === 'plus' || (route.to === 'today' && !fresh) ? c.saffron : route.to === 'today' ? c.ground : route.to === 'technique' ? PATHS.find((p) => p.id === CATEGORIES.find((k) => k.id === techniqueOf(route.arg)!.category)!.emblem)!.field : route.to === 'path' ? PATHS.find((p) => p.id === route.arg)!.field : c.pale;

  return (
    <View style={{ flex: 1, backgroundColor: top }}>
      <StatusBar style={top === c.pale || top === c.ground ? 'dark' : 'light'} />
      <View style={{ height: inset.top }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" style={{ flex: 1, backgroundColor: dark ? c.night : c.ground }} contentContainerStyle={{ flexGrow: 1 }}>
          {saveFailed ? <Text accessibilityRole="alert" style={{ fontFamily: f.m, fontSize: 15, color: c.white, backgroundColor: '#A3122A', padding: 12, textAlign: 'center' }}>Your changes are not being saved. Check your storage space, or leave private browsing.</Text> : null}
          {body}
        </ScrollView>
      </KeyboardAvoidingView>
      {bare ? <View style={{ height: inset.bottom, backgroundColor: dark ? c.night : c.ground }} /> : (
        <View accessibilityRole="tablist" style={{ backgroundColor: c.white, borderTopWidth: 1, borderColor: c.line, paddingBottom: inset.bottom }}>
          <View style={{ flexDirection: 'row', width: '100%', maxWidth: 560, alignSelf: 'center' }}>
            {TABS.map((t) => {
              const on = route.to === t.to || PARENT[route.to] === t.to;
              return <Pressable key={t.to} accessibilityRole="tab" accessibilityState={{ selected: on }} aria-selected={on} onPress={() => go(t.to)} style={{ flex: 1, minHeight: 66, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <View style={{ backgroundColor: on ? c.mist : c.white, borderRadius: 16, paddingHorizontal: 13, paddingVertical: 2 }}><TabIcon name={t.to} color={on ? c.saffron : c.soft} /></View>
                <Text style={{ fontFamily: f.m, fontSize: 12.5, lineHeight: 18, color: on ? c.saffron : c.soft }}>{t.label}</Text>
              </Pressable>;
            })}
          </View>
        </View>)}
    </View>
  );
}

const Unreadable = ({ retry, skip }: { retry: () => void; skip: () => void }) => (
  <View style={{ flex: 1, justifyContent: 'center', backgroundColor: c.ground }}>
    <Band><H>Your vows could not be opened</H><T>They have not been changed. Try again first. If you continue without them, nothing you write now will be saved.</T><Button label="Try again" onPress={retry} /><Button kind="plain" label="Continue without saving" onPress={skip} /></Band>
  </View>
);

// The design reference sheet is only bundled when this flag is set at build time.
const Sheet: React.ComponentType | null = process.env.EXPO_PUBLIC_DESIGN === '1' ? require('./src/screens/DesignSystem').DesignSystem : null;

export default function App() {
  const [loaded, failed] = useFonts({ Anek400, Anek600, Anek800, Tiro, Yatra });
  const wait = <View style={{ flex: 1, backgroundColor: c.ground }} />;
  // If a font cannot load, the system font takes over and the app still opens.
  if (!loaded && !failed) return wait;
  if (Sheet) return <Sheet />;
  return <SafeAreaProvider><Store fallback={wait} unreadable={(retry, skip) => <Unreadable retry={retry} skip={skip} />}><Account><Shell /></Account></Store></SafeAreaProvider>;
}
