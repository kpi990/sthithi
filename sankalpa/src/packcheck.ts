// Checks techniques that arrive from outside. One that is damaged, or that uses a kind of step this version does not
// know, is left out; the rest still arrive.
import { CATEGORIES, Day, FOCUS, Step, Technique } from './techniques';

const text = (x: unknown, max = 1200, min = 1) => typeof x === 'string' && x.trim().length >= min && x.length <= max;
const maybe = (x: unknown, max?: number) => x === undefined || text(x, max);
const int = (x: unknown, a: number, b: number) => Number.isInteger(x) && (x as number) >= a && (x as number) <= b;
const list = (x: unknown, ok: (y: any) => boolean, a = 1, b = 20) => Array.isArray(x) && x.length >= a && x.length <= b && x.every(ok);
const id = (x: unknown) => typeof x === 'string' && /^[a-z][a-z0-9]{0,30}$/.test(x);

function stepOk(x: any, known: Set<string>): boolean {
  if (!x || typeof x !== 'object') return false;
  if (x.k !== 'breath' && !text(x.h, 120)) return false;
  switch (x.k as Step['k']) {
    case 'breath': return int(x.n, 1, 20);
    case 'read': return list(x.text, (t) => text(t));
    case 'write': {
      const ok = maybe(x.text) && [undefined, true, false].includes(x.long) && (x.show === undefined || list(x.show, (k) => known.has(k))) && list(x.ask, (a) => a && id(a.id) && text(a.label, 200) && maybe(a.hint) && maybe(a.eg), 1, 10);
      if (ok) for (const a of x.ask) known.add(a.id);
      return ok;
    }
    case 'choose': if (!id(x.id) || !maybe(x.text) || !list(x.options, (o) => text(o, 120), 2, 12)) return false; known.add(x.id); return true;
    case 'picture': return list(x.lines, (t) => text(t), 2) && int(x.secs, 10, 120);
    case 'say': return list(x.from, (k) => known.has(k)) && int(x.times, 1, 108);
    case 'cards': return text(x.text) && int(x.n, 1, 10);
    case 'act': if (!text(x.label, 120) || !text(x.eg) || !maybe(x.hint)) return false; known.add('act'); return true;
    case 'open': return text(x.text);
    case 'sit': return text(x.text) && list(x.minutes, (m) => int(m, 1, 60), 1, 5) && ['aum', 'drone', 'quiet'].includes(x.sound);
    case 'lines': return known.has(x.from) && int(x.times, 1, 60);
    case 'japa': case 'passage': return true;
    default: return false;
  }
}
const dayOk = (d: any, known: Set<string>): d is Day => !!d && text(d.h, 120) && list(d.steps, (x) => stepOk(x, known));

export function isTechnique(t: any): t is Technique {
  if (!t || typeof t !== 'object' || typeof t.id !== 'string' || !/^[a-z]{2,40}$/.test(t.id)) return false;
  if (['morning', 'evening', 'free'].includes(t.id)) return false;
  const fine = int(t.no, 1, 9999) && text(t.name, 60) && CATEGORIES.some((c) => c.id === t.category) && text(t.about, 200) && text(t.basis) && text(t.done, 200) && maybe(t.care) &&
    ['Beginner', 'Intermediate', 'Advanced'].includes(t.level) && int(t.minutes, 1, 120) && ['Daily', 'Weekly', 'Once', 'Any time'].includes(t.often) && t.audio === null && typeof t.free === 'boolean' &&
    list(t.goals, (g) => FOCUS.some((x) => x.id === g)) && (t.sources === undefined || list(t.sources, (s) => s && text(s.label, 120) && typeof s.url === 'string' && /^https:\/\/[^\s]+$/.test(s.url))) &&
    (t.added === undefined || (typeof t.added === 'string' && /^\d{4}-\d\d-\d\d$/.test(t.added)));
  if (!fine) return false;
  const known = new Set<string>(), p = t.plan;
  if (p === undefined) return list(t.steps, (x) => stepOk(x, known));
  if (!Array.isArray(t.steps) || t.steps.length || !p || !['day', 'part'].includes(p.unit) || !int(p.days, 3, 365)) return false;
  // Days are checked in the order in which they can first come up.
  return dayOk(p.start, known) && list(p.each, (d) => dayOk(d, known), 1, 60) && (p.weekly === undefined || dayOk(p.weekly, known)) && (p.month === undefined || dayOk(p.month, known)) && dayOk(p.end, known);
}
/** The good techniques in a pack, or null when it is not a pack this version can read. */
export function readPack(raw: string): Technique[] | null {
  try {
    const d = JSON.parse(raw);
    if (d?.v !== 1 || !Array.isArray(d.techniques) || d.techniques.length > 1000) return null;
    const seen = new Set<string>();
    return d.techniques.filter((t: any) => isTechnique(t) && !seen.has(t.id) && seen.add(t.id));
  } catch { return null; }
}
