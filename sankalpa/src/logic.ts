import { PATHS } from './content';
import { AFFIRMATIONS, FOCUS, FocusId, MAX_FOCUS, TECHNIQUES, Technique, asksOf, runOf, stepsOf } from './techniques';

export type Direction = 'closer' | 'same' | 'further';
export type Day = { practiced?: boolean; acted?: boolean; note?: string };
export type Review = { date: string; day: number; direction: Direction; learned: string };
export type Vow = {
  id: string; pathId: string; statement: string; sign: string; obstacle: string; plan: string; action: string;
  days: number; rounds: number; start: string; status: 'active' | 'complete' | 'ended';
  log: Record<string, Day>; reviews: Review[];
  /** When it was last changed. Decides between two devices. */
  at?: number;
};
export type Pass = { exp: number; ref: string; source: 'web' | 'store' | 'preview'; token?: string };
export type Draft = { vowId: string; date: string; step: number; beads: number };
/** One finished practice in the journal. A deleted entry keeps its id and nothing else, so another device cannot bring it back. */
export type Entry = { id: string; run: string; date: string; at: number; words: Record<string, string>; /** The path a wisdom note belongs to. */ path?: string; /** The step for the day was done. */ did?: boolean; /** A letter stays closed until this day. */ open?: string; /** The day of a programme. */ day?: number; gone?: boolean };
/** A practice that was started and not finished. */
export type Work = { run: string; date: string; step: number; words: Record<string, string>; open?: string; day?: number };
export type State = { v: 1; entries: Entry[]; focus: FocusId[]; work: Work[]; /** Off when the person has muted the practices. */ quiet?: boolean; /** Has been past the welcome screen, even without choosing anything. */ met?: boolean; vows: Vow[]; activeId: string | null; pass: Pass | null; draft: Draft | null; reminder: string | null; /** The account these vows belong to, once signed in. */ owner?: string };
export const EMPTY: State = { v: 1, entries: [], focus: [], work: [], vows: [], activeId: null, pass: null, draft: null, reminder: null };

export const LENGTHS = [11, 21, 41];
export const FREE_LENGTH = 11;
export const MAX_ACTIVE = 3;

/** Local calendar date. Never use toISOString here: it would move the day for most time zones. */
export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const hasPlus = (s: State, now = Date.now()) => !!s.pass && s.pass.exp > now;
export const kept = (v: Vow) => Object.values(v.log).filter((d) => d.practiced).length;
export const acted = (v: Vow) => Object.values(v.log).filter((d) => d.acted).length;
/** A missed day does not reset the vow. The day number counts days practised. */
export const dayNumber = (v: Vow, today: string) => Math.min(v.days, kept(v) + (v.log[today]?.practiced ? 0 : 1));
export const reviewDue = (v: Vow) =>
  v.status === 'active' && (kept(v) >= v.days ? !v.reviews.some((r) => r.day >= v.days) : Math.floor(kept(v) / 7) > v.reviews.length);

export function canCreate(s: State, pathId: string, days: number, now = Date.now()): 'ok' | 'plus' | 'limit' {
  const active = s.vows.filter((v) => v.status === 'active').length;
  if (hasPlus(s, now)) return active >= MAX_ACTIVE ? 'limit' : 'ok';
  const path = PATHS.find((p) => p.id === pathId);
  return !path?.free || days !== FREE_LENGTH || active >= 1 ? 'plus' : 'ok';
}

const patch = (s: State, id: string, f: (v: Vow) => Vow): State => ({ ...s, vows: s.vows.map((v) => (v.id === id ? { ...f(v), at: Date.now() } : v)) });
export const logDay = (s: State, id: string, date: string, d: Day) =>
  patch(s, id, (v) => ({ ...v, log: { ...v.log, [date]: { ...v.log[date], ...d } } }));
export const addReview = (s: State, id: string, r: Review, changes: Partial<Pick<Vow, 'obstacle' | 'plan' | 'action'>>) =>
  patch(s, id, (v) => ({ ...v, ...changes, reviews: [...v.reviews, r], status: kept(v) >= v.days ? 'complete' : v.status }));
export const updateVow = patch;

export type Hint = { id: string; text: string };
/** Suggestions, never a gate: simple English word checks that a person is free to ignore. */
export function checkVow(text: string): Hint[] {
  const t = ` ${text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim()} `;
  const out: Hint[] = [];
  if (t.trim().length === 0) return out;
  const has = (re: RegExp) => re.test(t);
  if (t.trim().split(' ').length < 5) out.push({ id: 'short', text: 'Add detail. What exactly, how much, or by when?' });
  if (has(/^ i (want|wish|hope|would like|need|will try|try)\b/)) out.push({ id: 'wish', text: 'Say it as something you do. “I run three times a week” is stronger than “I want to get fit”.' });
  if (has(/\b(don't|do not|stop|quit|never|no longer|avoid)\b/)) out.push({ id: 'negative', text: 'Name what you are moving toward, as well as what you are leaving.' });
  if (has(/\b(lottery|jackpot|betting|gambling|satta)\b/)) out.push({ id: 'chance', text: 'This depends on chance. Choose something your own effort can move.' });
  if (has(/\b(make|makes|get|gets) (him|her|them|my (ex|crush|husband|wife|boss|partner))\b|\b(he|she|they|my ex) (will |to )?(love|loves|come|comes|return|returns|marry|marries)\b/)) out.push({ id: 'other', text: 'You cannot vow for someone else. What is your own part in this?' });
  if (has(/\b(revenge|punish|suffer|destroy (him|her|them)|hurt (him|her|them))\b/)) out.push({ id: 'harm', text: 'A sankalpa is made for good. What would healing look like for you?' });
  if (has(/\b(cure|cures|cured|cancer|diabetes|tumou?r|infertility)\b/)) out.push({ id: 'health', text: 'Let this support your care, and keep following your doctor’s treatment.' });
  return out;
}
export const needsSupport = (text: string) =>
  /\b(kill(ing)? myself|end(ing)? my life|suicid\w*|want to die|hurt(ing)? myself|harm(ing)? myself|self[- ]harm)\b/i.test(text);

/** The pass check can take a while. Its answer only counts if the pass has not changed in the meantime. */
export const applyCheck = (s: State, checked: Pass | null, answer: Pass | null | undefined): State =>
  answer === undefined || s.pass?.ref !== checked?.ref || JSON.stringify(s.pass) === JSON.stringify(answer) ? s : { ...s, pass: answer };

const str = (x: unknown) => typeof x === 'string';
export const isVow = (v: any): v is Vow => !!(
      v && (v.at === undefined || Number.isFinite(v.at)) && [v.id, v.pathId, v.statement, v.sign, v.obstacle, v.plan, v.action, v.start].every(str) &&
      PATHS.some((p) => p.id === v.pathId) && LENGTHS.includes(v.days) && [27, 54, 108].includes(v.rounds) &&
      ['active', 'complete', 'ended'].includes(v.status) && v.log && typeof v.log === 'object' && !Array.isArray(v.log) &&
      Object.entries(v.log).every(([k, x]: any) => /^\d{4}-\d\d-\d\d$/.test(k) && x && typeof x === 'object' && (x.note === undefined || str(x.note))) &&
      Array.isArray(v.reviews) && v.reviews.every((r: any) => r && str(r.date) && str(r.learned) && Number.isInteger(r.day) && ['closer', 'same', 'further'].includes(r.direction)));
const words = (w: any): w is Record<string, string> => !!w && typeof w === 'object' && !Array.isArray(w) && Object.values(w).every(str);
const day = (x: unknown) => str(x) && /^\d{4}-\d\d-\d\d$/.test(x as string);
/** `run` may be a technique this version does not know, written by a newer one. It is kept, not dropped. */
export const isEntry = (e: any): e is Entry => !!(e && str(e.id) && e.id && str(e.run) && day(e.date) && Number.isFinite(e.at) && words(e.words) && (e.path === undefined || str(e.path)) && (e.open === undefined || day(e.open)) && [undefined, true, false].includes(e.did) && [undefined, true, false].includes(e.gone) && nth(e.day));
const nth = (x: unknown) => x === undefined || (Number.isInteger(x) && (x as number) > 0 && (x as number) < 1000);
const isWork = (w: any): w is Work => !!(w && runOf(w.run) && day(w.date) && Number.isInteger(w.step) && w.step >= 0 && nth(w.day) && w.step < stepsOf(runOf(w.run)!, w.day).length && words(w.words) && (w.open === undefined || day(w.open)));
const unique = (v: { id: string }[]) => new Set(v.map((x) => x.id)).size === v.length;

/** Checks pasted backups before they replace anything. Passes are left out: they are restored by payment. */
export function readBackup(raw: string): { vows: Vow[]; entries: Entry[] } | null {
  try {
    const d = JSON.parse(raw);
    const entries = d?.entries ?? [];
    return d?.app === 'sankora' && Array.isArray(d.vows) && d.vows.every(isVow) && unique(d.vows) && Array.isArray(entries) && entries.every(isEntry) && unique(entries) ? { vows: d.vows, entries } : null;
  } catch { return null; }
}
/** Reads what this device saved. `damaged` means something could not be read, so the original must be kept aside. */
export function readState(raw: string | null): { state: State; damaged: boolean } {
  if (raw === null) return { state: EMPTY, damaged: false };
  try {
    const d = JSON.parse(raw);
    if (!d || !Array.isArray(d.vows)) return { state: EMPTY, damaged: true };
    const vows = d.vows.filter(isVow);
    const all = d.entries ?? [], entries = Array.isArray(all) ? all.filter(isEntry) : [];
    const p = d.pass, f = d.draft;
    return {
      damaged: vows.length !== d.vows.length || entries.length !== all.length,
      state: {
        v: 1, entries, work: Array.isArray(d.work) ? d.work.filter(isWork) : [], focus: Array.isArray(d.focus) ? FOCUS.filter((x) => d.focus.includes(x.id)).map((x) => x.id).slice(0, MAX_FOCUS) : [],
        vows, activeId: vows.some((x: Vow) => x.id === d.activeId) ? d.activeId : null,
        pass: p && Number.isFinite(p.exp) && str(p.ref) && ['web', 'store', 'preview'].includes(p.source) ? p : null,
        draft: f && str(f.vowId) && str(f.date) && Number.isInteger(f.step) && f.step >= 0 && f.step < 5 && Number.isInteger(f.beads) && f.beads >= 0 ? f : null,
        reminder: str(d.reminder) ? d.reminder : null,
        ...(d.quiet === true ? { quiet: true } : {}),
        ...(d.met === true ? { met: true } : {}),
        ...(str(d.owner) ? { owner: d.owner } : {}),
      },
    };
  } catch { return { state: EMPTY, damaged: true }; }
}
export const writeBackup = (s: State) => JSON.stringify({ app: 'sankora', v: 1, vows: s.vows, entries: s.entries });

/** The same text for the same content, whatever order the keys are in. */
export const canon = (x: unknown): string => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
/** Two copies of one vow. The later edit wins for its words. Practised days, notes and reviews from both are kept. */
function mergeVow(a: Vow, b: Vow): Vow {
  const x = canon(a), y = canon(b);
  if (x === y) return a;
  const [old, late] = (a.at ?? 0) < (b.at ?? 0) || ((a.at ?? 0) === (b.at ?? 0) && x < y) ? [a, b] : [b, a];
  const log = { ...old.log };
  for (const [k, d] of Object.entries(late.log)) log[k] = { ...log[k], ...d, ...(log[k]?.practiced ? { practiced: true } : {}) };
  const reviews = [...new Map([...old.reviews, ...late.reviews].map((r) => [`${r.date} ${r.day}`, r])).values()].sort((p, q) => p.day - q.day || (p.date < q.date ? -1 : 1));
  const m: Vow = { ...old, ...late, log, reviews, status: late.status === 'active' ? old.status : late.status };
  return canon(m) === x ? a : m;
}
export function mergeVows(here: Vow[], there: Vow[]): Vow[] {
  const other = new Map(there.map((v) => [v.id, v]));
  const all = [...here.map((v) => { const o = other.get(v.id); other.delete(v.id); return o ? mergeVow(v, o) : v; }), ...other.values()];
  return all.length === here.length && all.every((v, i) => v === here[i]) ? here : all.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.id < b.id ? -1 : 1));
}
/** The later change to an entry wins. */
export function mergeEntries(here: Entry[], there: Entry[]): Entry[] {
  const all = new Map(here.map((e) => [e.id, e]));
  let changed = false;
  for (const e of there) { const o = all.get(e.id); if (!o || o.at < e.at || (o.at === e.at && canon(o) < canon(e))) { all.set(e.id, e); changed = true; } }
  return changed ? [...all.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1)) : here;
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const canRun = (s: State, id: string, now = Date.now()) => !!runOf(id)?.free || hasPlus(s, now);
export const addEntry = (s: State, e: Omit<Entry, 'id' | 'at'>): State => ({ ...s, work: s.work.filter((w) => w.run !== e.run), entries: [...s.entries, { ...e, id: newId(), at: Date.now() }] });
/** Keeps unfinished writing, one draft for each practice. */
export const saveWork = (s: State, w: Work): State => ({ ...s, work: [...s.work.filter((x) => x.run !== w.run), w].slice(-8) });
/** Daily practices start fresh each day. Longer ones, such as a letter, wait until they are finished. */
export const workFor = (s: State, run: string, today: string) => s.work.find((w) => w.run === run && (w.date === today || (run !== 'morning' && run !== 'evening' && TECHNIQUES.find((t) => t.id === run)?.often !== 'Daily')));
export const patchEntry = (s: State, id: string, x: Partial<Entry>): State => ({ ...s, entries: s.entries.map((e) => (e.id === id ? { ...e, ...x, at: Date.now() } : e)) });
export const deleteEntry = (s: State, id: string): State => ({ ...s, entries: s.entries.map((e) => (e.id === id ? { id, run: e.run, date: e.date, at: Date.now(), words: {}, ...(e.day ? { day: e.day } : {}), gone: true } : e)) });
/** Newest first, without deleted ones. */
export const journal = (s: State) => s.entries.filter((e) => !e.gone).sort((a, b) => (a.date === b.date ? b.at - a.at : a.date < b.date ? 1 : -1));
export const sealed = (e: Entry, today: string) => !!e.open && e.open > today;
export const addMonths = (date: string, n: number) => { const [y, m, d] = date.split('-').map(Number), last = new Date(y, m - 1 + n + 1, 0).getDate(); return localDate(new Date(y, m - 1 + n, Math.min(d, last))); };

/** The person's own affirmations, newest first. */
export const affirmations = (s: State): string[] => [...new Set(journal(s).flatMap((e) => { const r = runOf(e.run); return r ? asksOf(r, e.day).filter((a) => a.affirm).map((a) => e.words[a.id]?.trim()).filter(Boolean) : []; }))];
export const dayIndex = (date: string) => { const [y, m, d] = date.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
/** Today's affirmations: their own first, then ours. The set moves on by one each day. */
export function cardsFor(s: State, today: string, n: number): string[] {
  const turn = (x: string[]) => x.map((_, i) => x[(i + dayIndex(today)) % x.length]);
  return [...turn(affirmations(s)), ...turn(AFFIRMATIONS)].slice(0, n);
}
/** Techniques for the chosen focus areas. Without a choice, the free ones in order. */
export function suggested(s: State): Technique[] {
  const lists = FOCUS.filter((x) => s.focus.includes(x.id)).map((x) => x.picks), ids: string[] = [];
  for (let i = 0; i < 4; i++) for (const l of lists) if (!ids.includes(l[i])) ids.push(l[i]);
  return ids.length ? ids.map((id) => TECHNIQUES.find((t) => t.id === id)!) : TECHNIQUES.filter((t) => t.free);
}
/** One suggestion a day that the person can open now. */
export function pickFor(s: State, today: string, now = Date.now()): Technique {
  const open = suggested(s).filter((t) => canRun(s, t.id, now)), list = open.length ? open : TECHNIQUES.filter((t) => t.free);
  return list[dayIndex(today) % list.length];
}

/** Nothing chosen, written or seen yet: the welcome screen is shown. */
export const isFresh = (s: State) => !s.met && !s.vows.length && !s.focus.length && !journal(s).length;
/** Where someone stands in a programme: the day that comes next, whether it can be done now, and what they wrote in this round so far. */
export type Stand = { day: number; ready: boolean; under: boolean; words: Record<string, string> };
export function standOf(s: State, id: string, today: string): Stand {
  const plan = runOf(id)?.plan, fresh = { day: 1, ready: true, under: false, words: {} };
  if (!plan) return fresh;
  // Deleted pages still count as days done, so deleting one never moves the person back.
  const all = s.entries.filter((e) => e.run === id && e.day).sort((a, b) => (a.date === b.date ? a.day! - b.day! || a.at - b.at : a.date < b.date ? -1 : 1));
  const from = all.map((e) => e.day).lastIndexOf(1), round = from < 0 ? all : all.slice(from), last = round[round.length - 1];
  if (!last) return fresh;
  const parts = plan.unit === 'part', ready = parts || last.date !== today;
  if (last.day! >= plan.days || (parts && last.date !== today)) return { ...fresh, ready };
  return { day: last.day! + 1, ready, under: true, words: Object.assign({}, ...round.map((e) => e.words)) };
}
/** Programmes that were begun and are not finished, latest first. */
export const underWay = (s: State, today: string) => TECHNIQUES.filter((t) => t.plan).map((t) => ({ t, at: standOf(s, t.id, today) })).filter((x) => x.at.under);

/** Every day on which the person practised in any way. */
export const activeDays = (s: State): string[] => [...new Set([...s.vows.flatMap((v) => Object.entries(v.log).filter(([, d]) => d.practiced || d.acted).map(([k]) => k)), ...journal(s).map((e) => e.date)])].sort();
/** Days in a row up to today. A day that is not over yet does not break the row. */
export function streak(s: State, today: string): number {
  const days = new Set(activeDays(s).map(dayIndex)), t = dayIndex(today);
  let n = 0;
  for (let i = days.has(t) ? t : t - 1; days.has(i); i--) n++;
  return n;
}
