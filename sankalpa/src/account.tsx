// The optional account. The app works fully without one. Signing in keeps a copy of the vows online,
// so they survive a lost phone and appear on the person's other devices.
import { SupabaseClient, createClient } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { EMPTY, State, Vow, canon, isEntry, isVow, mergeEntries, mergeVows } from './logic';
import { storage } from './session';
import { useStore } from './store';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL, key = process.env.EXPO_PUBLIC_SUPABASE_KEY;
/** Accounts stay hidden until the online store is set up. */
export const accounts = !!(url && key);
/** A dead connection should fail in seconds, so that the person is told instead of left waiting. */
const quick: typeof fetch = (input, init) => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 10_000);
  init?.signal?.addEventListener('abort', () => stop.abort());
  return fetch(input, { ...init, signal: stop.signal }).finally(() => clearTimeout(t));
};
const db: SupabaseClient | null = url && key ? createClient(url, key, { auth: { storage, detectSessionInUrl: false }, global: { fetch: quick } }) : null;

/** Reads a whole table a page at a time, because the server returns at most 1,000 rows at once. */
async function pull<X extends { id: string }>(table: 'vows' | 'entries', uid: string, good: (x: unknown) => x is X): Promise<X[]> {
  const out: X[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db!.from(table).select('data').eq('user_id', uid).order('id').range(from, from + 999).retry(false);
    if (error) throw error;
    out.push(...data.map((r) => r.data as unknown).filter(good));
    if (data.length < 1000) return out;
  }
}
/** Writes only the rows that differ from the online copy. */
async function push(table: 'vows' | 'entries', uid: string, merged: { id: string }[], online: { id: string }[]) {
  const before = new Map(online.map((v) => [v.id, canon(v)])), changed = merged.filter((v) => before.get(v.id) !== canon(v));
  for (let i = 0; i < changed.length; i += 200) {
    const { error } = await db!.from(table).upsert(changed.slice(i, i + 200).map((v) => ({ user_id: uid, id: v.id, data: v })), { onConflict: 'user_id,id' });
    if (error) throw error;
  }
}
const mark = (s: Pick<State, 'vows' | 'entries'>) => canon([s.vows, s.entries]);

type User = { id: string; email: string; since: string };
type Ctx = {
  user: User | null; state: 'idle' | 'saving' | 'saved' | 'failed';
  send: (email: string) => Promise<string | null>; verify: (email: string, code: string) => Promise<string | null>;
  sync: () => Promise<boolean>; signOut: () => Promise<string | null>; forget: () => Promise<void>; remove: () => Promise<string | null>;
};
const C = createContext<Ctx>(null!);
export const useAccount = () => useContext(C);
const OFFLINE = 'We could not reach the server. Check your connection and try again.';
const offline = (e: { status?: number; name?: string }) => !e.status || e.name === 'AuthRetryableFetchError';

export function Account({ children }: { children: React.ReactNode }) {
  const { s, set } = useStore();
  const [user, setUser] = useState<User | null>(null), [state, setState] = useState<Ctx['state']>('idle');
  const now = useRef(s), me = useRef<User | null>(null), done = useRef(''), running = useRef<Promise<boolean> | null>(null);
  now.current = s;

  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_, x) => {
      const u = x?.user ? { id: x.user.id, email: x.user.email ?? '', since: x.user.created_at } : null;
      if (u?.id === me.current?.id) return;
      // Someone else's vows are on this device. verify() explains it; never mix the two.
      if (u && now.current.owner && now.current.owner !== u.id) return;
      me.current = u; done.current = ''; setState('idle'); setUser(u);
    });
    const a = AppState.addEventListener('change', (x) => (x === 'active' ? db.auth.startAutoRefresh() : db.auth.stopAutoRefresh()));
    return () => { data.subscription.unsubscribe(); a.remove(); };
  }, []);

  /** Reads the online copy, merges both sides, then writes back only what changed. Nothing is ever overwritten blindly. */
  const once = useCallback(async () => {
    const u = me.current;
    if (!db || !u) return false;
    setState('saving');
    try {
      const [online, pages] = await Promise.all([pull('vows', u.id, isVow), pull('entries', u.id, isEntry)]);
      if (me.current?.id !== u.id) return false;
      const merged = { vows: mergeVows(now.current.vows, online), entries: mergeEntries(now.current.entries, pages) };
      await Promise.all([push('vows', u.id, merged.vows, online), push('entries', u.id, merged.entries, pages)]);
      if (me.current?.id !== u.id) return false;
      done.current = mark(merged);
      set((x) => {
        const vows = mergeVows(x.vows, online);
        return { ...x, owner: u.id, vows, entries: mergeEntries(x.entries, pages), activeId: x.activeId ?? vows.find((v: Vow) => v.status === 'active')?.id ?? null };
      });
      setState('saved');
      return true;
    } catch { setState('failed'); return false; }
  }, [set]);
  const sync = useCallback(async () => {
    if (running.current) await running.current;
    running.current ??= once().finally(() => { running.current = null; });
    return running.current;
  }, [once]);

  // On sign-in and on return to the app, straight away. After an edit, once things are quiet.
  useEffect(() => {
    if (!user) return;
    sync();
    const a = AppState.addEventListener('change', (x) => { if (x === 'active') sync(); });
    return () => a.remove();
  }, [user, sync]);
  useEffect(() => {
    if (!user || !done.current || mark(s) === done.current) return;
    const t = setTimeout(sync, 1500);
    return () => clearTimeout(t);
  }, [s.vows, s.entries, user, sync]);

  const forget = useCallback(async () => { me.current = null; setUser(null); setState('idle'); await db?.auth.signOut({ scope: 'local' }).catch(() => {}); }, []);
  const value: Ctx = {
    user, state, sync, forget,
    send: async (email) => {
      const { error } = await db!.auth.signInWithOtp({ email: email.trim() });
      if (!error) return null;
      return offline(error) ? OFFLINE : error.status === 429 ? 'Please wait a minute before asking for another code.' : 'We could not send a code to that address. Please check it.';
    },
    verify: async (email, code) => {
      const { data, error } = await db!.auth.verifyOtp({ email: email.trim(), token: code.replace(/\s/g, ''), type: 'email' });
      if (error) return offline(error) ? OFFLINE : 'That code is wrong or too old. Check it, or ask for a new one.';
      if (now.current.owner && data.user && now.current.owner !== data.user.id) { await forget(); return 'This device holds vows from a different account. Sign in with that one, or erase this device in Settings first.'; }
      return null;
    },
    signOut: async () => {
      if (!(await sync())) return 'Your latest changes are not saved online yet, so we did not sign you out. Check your connection and try again.';
      await forget();
      set((x) => ({ ...EMPTY, pass: x.pass }));
      return null;
    },
    remove: async () => {
      if (running.current) await running.current;
      const { error } = await db!.rpc('delete_account');
      if (error) return 'Your account was not deleted. Check your connection and try again.';
      await forget();
      set(({ owner: _, ...x }) => x);
      return null;
    },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
