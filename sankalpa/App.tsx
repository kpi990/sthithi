import { Anek400, Anek600, Anek800, Tiro } from './src/fonts';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { refresh } from './src/billing';
import { Create } from './src/screens/Create';
import { PathPage, Paths, Plus, Settings } from './src/screens/More';
import { Practice } from './src/screens/Practice';
import { Journey, Review } from './src/screens/Reflect';
import { Today } from './src/screens/Today';
import { TabIcon } from './src/art';
import { PATHS } from './src/content';
import { Store, useStore } from './src/store';
import { c, f } from './src/ui';

const SCREENS = ['today', 'create', 'practice', 'review', 'adjust', 'journey', 'paths', 'path', 'plus', 'options'] as const;
export type Screen = (typeof SCREENS)[number];
export type Go = (to: Screen, arg?: string) => void;
type Route = { to: Screen; arg?: string };
const TABS: { to: Screen; label: string }[] = [{ to: 'today', label: 'Today' }, { to: 'paths', label: 'Paths' }, { to: 'journey', label: 'Journey' }, { to: 'options', label: 'Settings' }];
const web = Platform.OS === 'web';
const parse = (h: string): Route => {
  const [to, arg] = h.replace(/^#/, '').split('-');
  return (SCREENS as readonly string[]).includes(to) ? { to: to as Screen, arg: PATHS.some((p) => p.id === arg) ? arg : undefined } : { to: 'today' };
};

function Shell() {
  const { s, set, vow, saveFailed } = useStore();
  const inset = useSafeAreaInsets();
  const [stack, setStack] = useState<Route[]>([web ? parse(window.location.hash) : { to: 'today' }]);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  let route = stack[stack.length - 1];
  // A link or a stale back step must not open a screen that has nothing to show.
  if ((['practice', 'review', 'adjust'].includes(route.to) && vow?.status !== 'active') || (route.to === 'path' && !route.arg)) route = { to: 'today' };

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

  const pass = useRef(s.pass);
  useEffect(() => { refresh(pass.current).then((p) => { if (p !== undefined) set((x) => ({ ...x, pass: p })); }); }, [set]);

  const dark = route.to === 'practice';
  const bare = dark || route.to === 'create' || route.to === 'review' || route.to === 'adjust' || (route.to === 'today' && !s.vows.length);
  const body = {
    today: <Today go={go} />, create: <Create key={route.arg} go={go} preset={route.arg && (PATHS.find((p) => p.id === route.arg)?.free || (s.pass && s.pass.exp > Date.now())) ? route.arg : undefined} />,
    practice: <Practice key={vow?.id} go={go} />, review: <Review go={go} />, adjust: <Review key="adjust" adjust go={go} />, journey: <Journey go={go} />,
    paths: <Paths go={go} />, path: <PathPage go={go} id={route.arg!} />, plus: <Plus go={go} />, options: <Settings go={go} />,
  }[route.to];
  const top = dark ? c.night : route.to === 'plus' ? c.ink : route.to === 'today' && !s.vows.length ? c.ground : route.to === 'path' ? PATHS.find((p) => p.id === route.arg)!.field : route.to === 'today' && vow?.status === 'active' ? PATHS.find((p) => p.id === vow.pathId)!.field : c.pale;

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
              const on = route.to === t.to || (t.to === 'paths' && route.to === 'path');
              return <Pressable key={t.to} accessibilityRole="tab" accessibilityState={{ selected: on }} aria-selected={on} onPress={() => go(t.to)} style={{ flex: 1, minHeight: 66, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <View style={{ backgroundColor: on ? c.mist : c.white, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 2 }}><TabIcon name={t.to} color={on ? c.peacock : c.soft} /></View>
                <Text style={{ fontFamily: f.m, fontSize: 13.5, lineHeight: 18, color: on ? c.peacock : c.soft }}>{t.label}</Text>
              </Pressable>;
            })}
          </View>
        </View>)}
    </View>
  );
}

// The design reference sheet is only bundled when this flag is set at build time.
const Sheet: React.ComponentType | null = process.env.EXPO_PUBLIC_DESIGN === '1' ? require('./src/screens/DesignSystem').DesignSystem : null;

export default function App() {
  const [loaded, failed] = useFonts({ Anek400, Anek600, Anek800, Tiro });
  const wait = <View style={{ flex: 1, backgroundColor: c.ground }} />;
  // If a font cannot load, the system font takes over and the app still opens.
  if (!loaded && !failed) return wait;
  if (Sheet) return <Sheet />;
  return <SafeAreaProvider><Store fallback={wait}><Shell /></Store></SafeAreaProvider>;
}
