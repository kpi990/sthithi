import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { EMPTY, State, Vow, localDate } from './logic';

const KEY = 'sankalpa.v1';
type Ctx = { s: State; set: (f: (s: State) => State) => void; today: string; vow: Vow | null; saveFailed: boolean };
const C = createContext<Ctx | null>(null);
export const useStore = () => useContext(C)!;

export function Store({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  const [s, setS] = useState<State | null>(null);
  const [today, setToday] = useState(localDate());
  const [saveFailed, setFailed] = useState(false);
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setS(raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY))
      .catch(() => { setFailed(true); setS(EMPTY); });
    // The day must roll over while the app stays open.
    const tick = () => setToday(localDate());
    const t = setInterval(tick, 30_000);
    const a = AppState.addEventListener('change', tick);
    return () => { clearInterval(t); a.remove(); };
  }, []);

  useEffect(() => {
    if (!s || s === EMPTY) return;
    const raw = JSON.stringify(s);
    // One write at a time, so an older save can never land after a newer one.
    writes.current = writes.current.then(() => AsyncStorage.setItem(KEY, raw)).then(() => setFailed(false), () => setFailed(true));
  }, [s]);

  const set = useCallback((f: (s: State) => State) => setS((p) => f(p ?? EMPTY)), []);
  if (!s) return <>{fallback}</>;
  const vow = s.vows.find((v) => v.id === s.activeId) ?? null;
  return <C.Provider value={{ s, set, today, vow, saveFailed }}>{children}</C.Provider>;
}
