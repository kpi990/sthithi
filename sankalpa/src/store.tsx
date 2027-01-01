import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { fetchPack, loadPack } from './pack';
import { EMPTY, State, Vow, localDate, readState } from './logic';

const KEY = 'sankora.v1';
type Ctx = { s: State; set: (f: (s: State) => State) => void; today: string; vow: Vow | null; saveFailed: boolean };
const C = createContext<Ctx | null>(null);
export const useStore = () => useContext(C)!;

type Props = { children: React.ReactNode; fallback: React.ReactNode; unreadable: (retry: () => void, skip: () => void) => React.ReactNode };
export function Store({ children, fallback, unreadable }: Props) {
  const [s, setS] = useState<State | null>(null);
  const [today, setToday] = useState(localDate());
  const [stuck, setStuck] = useState(false), [saveFailed, setFailed] = useState(false);
  const writes = useRef(Promise.resolve()), onDisk = useRef<string | null>(null), canSave = useRef(false);

  const load = useCallback(async () => {
    setStuck(false);
    await loadPack();
    try {
      const raw = await AsyncStorage.getItem(KEY);
      const { state, damaged } = readState(raw);
      // Keep what could not be read, so that it is never overwritten.
      if (damaged && raw) await AsyncStorage.setItem(`${KEY}.damaged.${Date.now()}`, raw);
      onDisk.current = raw;
      canSave.current = true;
      setS(state);
    } catch { setStuck(true); }
  }, []);
  const [, setPack] = useState(0);

  useEffect(() => {
    const news = () => { fetchPack().then((x) => { if (x) setPack((n) => n + 1); }); };
    load().then(news);
    // The day must roll over while the app stays open.
    const tick = () => setToday(localDate());
    const t = setInterval(tick, 30_000);
    const a = AppState.addEventListener('change', (x) => { tick(); if (x === 'active') news(); });
    // Another tab has saved something newer: take it, so this tab cannot undo it.
    const other = (e: StorageEvent) => {
      if (e.key !== KEY || !canSave.current) return;
      onDisk.current = e.newValue;
      setS(readState(e.newValue).state);
    };
    if (Platform.OS === 'web') window.addEventListener('storage', other);
    return () => { clearInterval(t); a.remove(); if (Platform.OS === 'web') window.removeEventListener('storage', other); };
  }, [load]);

  useEffect(() => {
    if (!s || s === EMPTY) return;
    if (!canSave.current) { setFailed(true); return; }
    const raw = JSON.stringify(s);
    if (raw === onDisk.current) return;
    onDisk.current = raw;
    // One write at a time, so an older save can never land after a newer one.
    writes.current = writes.current.then(() => AsyncStorage.setItem(KEY, raw)).then(() => setFailed(false), () => { onDisk.current = null; setFailed(true); });
  }, [s]);

  const set = useCallback((f: (s: State) => State) => setS((p) => f(p ?? EMPTY)), []);
  if (stuck) return <>{unreadable(load, () => { setStuck(false); setFailed(true); setS(EMPTY); })}</>;
  if (!s) return <>{fallback}</>;
  const vow = s.vows.find((v) => v.id === s.activeId) ?? null;
  return <C.Provider value={{ s, set, today, vow, saveFailed }}>{children}</C.Provider>;
}
