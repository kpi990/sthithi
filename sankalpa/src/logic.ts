import { PATHS } from './content';

export type Direction = 'closer' | 'same' | 'further';
export type Day = { practiced?: boolean; acted?: boolean; note?: string };
export type Review = { date: string; day: number; direction: Direction; learned: string };
export type Vow = {
  id: string; pathId: string; statement: string; sign: string; obstacle: string; plan: string; action: string;
  days: number; rounds: number; start: string; status: 'active' | 'complete' | 'ended';
  log: Record<string, Day>; reviews: Review[];
};
export type Pass = { exp: number; ref: string; source: 'web' | 'store' | 'preview'; token?: string };
export type Draft = { vowId: string; date: string; step: number; beads: number };
export type State = { v: 1; vows: Vow[]; activeId: string | null; pass: Pass | null; draft: Draft | null; reminder: string | null };
export const EMPTY: State = { v: 1, vows: [], activeId: null, pass: null, draft: null, reminder: null };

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

const patch = (s: State, id: string, f: (v: Vow) => Vow): State => ({ ...s, vows: s.vows.map((v) => (v.id === id ? f(v) : v)) });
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
const isVow = (v: any): v is Vow => !!(
      v && [v.id, v.pathId, v.statement, v.sign, v.obstacle, v.plan, v.action, v.start].every(str) &&
      PATHS.some((p) => p.id === v.pathId) && LENGTHS.includes(v.days) && [27, 54, 108].includes(v.rounds) &&
      ['active', 'complete', 'ended'].includes(v.status) && v.log && typeof v.log === 'object' && !Array.isArray(v.log) &&
      Object.entries(v.log).every(([k, x]: any) => /^\d{4}-\d\d-\d\d$/.test(k) && x && typeof x === 'object' && (x.note === undefined || str(x.note))) &&
      Array.isArray(v.reviews) && v.reviews.every((r: any) => r && str(r.date) && str(r.learned) && Number.isInteger(r.day) && ['closer', 'same', 'further'].includes(r.direction)));
const unique = (v: Vow[]) => new Set(v.map((x) => x.id)).size === v.length;

/** Checks pasted backups before they replace anything. Passes are left out: they are restored by payment. */
export function readBackup(raw: string): Vow[] | null {
  try {
    const d = JSON.parse(raw);
    return d?.app === 'sankalpa' && Array.isArray(d.vows) && d.vows.every(isVow) && unique(d.vows) ? d.vows : null;
  } catch { return null; }
}
/** Reads what this device saved. `damaged` means something could not be read, so the original must be kept aside. */
export function readState(raw: string | null): { state: State; damaged: boolean } {
  if (raw === null) return { state: EMPTY, damaged: false };
  try {
    const d = JSON.parse(raw);
    if (!d || !Array.isArray(d.vows)) return { state: EMPTY, damaged: true };
    const vows = d.vows.filter(isVow);
    const p = d.pass, f = d.draft;
    return {
      damaged: vows.length !== d.vows.length,
      state: {
        v: 1, vows, activeId: vows.some((x: Vow) => x.id === d.activeId) ? d.activeId : null,
        pass: p && Number.isFinite(p.exp) && str(p.ref) && ['web', 'store', 'preview'].includes(p.source) ? p : null,
        draft: f && str(f.vowId) && str(f.date) && Number.isInteger(f.step) && f.step >= 0 && f.step < 5 && Number.isInteger(f.beads) && f.beads >= 0 ? f : null,
        reminder: str(d.reminder) ? d.reminder : null,
      },
    };
  } catch { return { state: EMPTY, damaged: true }; }
}
export const writeBackup = (s: State) => JSON.stringify({ app: 'sankalpa', v: 1, vows: s.vows });
