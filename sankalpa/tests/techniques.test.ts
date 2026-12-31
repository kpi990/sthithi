import { describe, expect, it } from 'vitest';
import { PATHS, WISDOM } from '../src/content';
import { EMPTY, Entry, State, activeDays, addEntry, addMonths, affirmations, canRun, cardsFor, canon, deleteEntry, isEntry, journal, mergeEntries, patchEntry, pickFor, readBackup, readState, saveWork, sealed, streak, suggested, workFor, writeBackup } from '../src/logic';
import { AFFIRMATIONS, CATEGORIES, EXTRAS, FOCUS, TECHNIQUES, asksOf, techniqueOf } from '../src/techniques';

const e = (x: Partial<Entry> = {}): Entry => ({ id: 'a', run: 'night', date: '2026-01-01', at: 1, words: { well: 'rain' }, ...x });
const st = (x: Partial<State> = {}): State => ({ ...EMPTY, ...x });
const plus = { exp: 2_000, ref: 'pay_1', source: 'web' as const };

describe('the library', () => {
  it('has twenty techniques, eight of them free, and is plain data', () => {
    expect(TECHNIQUES).toHaveLength(20);
    expect(TECHNIQUES.filter((t) => t.free)).toHaveLength(8);
    expect(JSON.parse(JSON.stringify(TECHNIQUES))).toEqual(TECHNIQUES);
    expect(new Set([...TECHNIQUES, ...EXTRAS].map((t) => t.id)).size).toBe(23);
    expect(new Set(TECHNIQUES.map((t) => t.no)).size).toBe(20);
  });
  it('fills in every field, and every step can be played', () => {
    for (const t of [...TECHNIQUES, ...EXTRAS]) {
      expect(t.id, t.id).toMatch(/^[a-z]+$/); // ids are used in links
      const ids = asksOf(t).map((a) => a.id);
      expect(new Set(ids).size, t.id).toBe(ids.length);
      expect(t.steps.length, t.id).toBeGreaterThan(0);
      for (const x of t.steps) {
        if (x.k === 'say') for (const k of x.from) expect(ids, t.id).toContain(k);
        if (x.k === 'picture') { expect(x.lines.length).toBeGreaterThan(1); expect(x.secs).toBeGreaterThan(9); }
        if (x.k === 'write') for (const a of x.ask) expect(a.label.length, t.id).toBeGreaterThan(2);
      }
    }
    for (const t of TECHNIQUES) { for (const x of [t.about, t.basis, t.done]) expect(x.length, t.id).toBeGreaterThan(10); expect(t.goals.length, t.id).toBeGreaterThan(0); for (const l of t.sources ?? []) expect(l.url).toMatch(/^https:/); }
    for (const k of CATEGORIES) { expect(TECHNIQUES.some((t) => t.category === k.id)).toBe(true); expect(PATHS.some((p) => p.id === k.emblem)).toBe(true); }
  });
  it('promises nothing it cannot keep', () => { expect(JSON.stringify([TECHNIQUES, EXTRAS, AFFIRMATIONS, WISDOM])).not.toMatch(/guarantee|universe will|attract|magic|proven/i); });
  it('starts every focus with a free technique that serves it', () => {
    expect(FOCUS).toHaveLength(10);
    for (const x of FOCUS) { expect(x.picks, x.id).toHaveLength(4); expect(techniqueOf(x.picks[0])?.free, x.id).toBe(true); expect(techniqueOf(x.picks[0])?.goals, x.id).toContain(x.id); for (const p of x.picks) expect(techniqueOf(p), p).toBeTruthy(); expect(PATHS.some((p) => p.id === x.path)).toBe(true); }
  });
  it('gives every story a reading, a question, a step and a technique', () => { for (const p of PATHS) { const w = WISDOM[p.id]; for (const x of [w.meaning, w.prompt, w.daily, w.look]) expect(x.length, p.id).toBeGreaterThan(15); expect(techniqueOf(w.technique), p.id).toBeTruthy(); } });
});

describe('suggestions', () => {
  it('blends the chosen areas and only picks what can be opened', () => {
    const s = st({ focus: ['career', 'peace'] });
    expect(suggested(s).slice(0, 2).map((t) => t.id)).toEqual(['process', 'night']);
    for (let d = 1; d < 29; d++) expect(pickFor(s, `2026-02-${String(d).padStart(2, '0')}`).free).toBe(true);
    expect(canRun(s, 'letter', 0)).toBe(false); expect(canRun({ ...s, pass: plus }, 'letter', 0)).toBe(true); expect(canRun(s, 'nothing', 0)).toBe(false);
  });
  it('shows the person’s own affirmations before ours, and moves on daily', () => {
    expect(cardsFor(EMPTY, '2026-01-01', 1)).not.toEqual(cardsFor(EMPTY, '2026-01-02', 1));
    const s = st({ entries: [e({ run: 'identity', words: { who: 'x', a1: 'I keep my word' } })] });
    expect(affirmations(s)).toEqual(['I keep my word']);
    expect(cardsFor(s, '2026-01-01', 3)[0]).toBe('I keep my word'); expect(new Set(cardsFor(s, '2026-01-01', 3)).size).toBe(3);
  });
});

describe('the journal', () => {
  it('saves, ticks and deletes, and a deleted page keeps no words', () => {
    let s = saveWork(EMPTY, { run: 'night', date: '2026-01-01', step: 1, words: { well: 'r' } });
    s = addEntry(s, { run: 'night', date: '2026-01-01', words: { well: 'rain' } });
    expect(s.work).toEqual([]);
    const id = s.entries[0].id;
    expect(patchEntry(s, id, { did: true }).entries[0].did).toBe(true);
    const gone = deleteEntry(s, id);
    expect(journal(gone)).toEqual([]); expect(JSON.stringify(gone.entries)).not.toContain('rain');
  });
  it('keeps one draft for each practice, and starts daily ones fresh', () => {
    let s = saveWork(EMPTY, { run: 'letter', date: '2026-01-01', step: 2, words: { letter: 'Dear' } });
    s = saveWork(s, { run: 'morning', date: '2026-01-01', step: 1, words: {} });
    expect(workFor(s, 'letter', '2026-01-09')?.step).toBe(2);
    expect(workFor(s, 'morning', '2026-01-01')?.step).toBe(1); expect(workFor(s, 'morning', '2026-01-02')).toBeUndefined();
    expect(readState(JSON.stringify(s))).toEqual({ state: s, damaged: false });
  });
  it('keeps a letter sealed until its day', () => {
    const l = e({ run: 'letter', open: '2026-07-01' });
    expect(sealed(l, '2026-06-30')).toBe(true); expect(sealed(l, '2026-07-01')).toBe(false);
    expect(addMonths('2026-08-31', 6)).toBe('2027-02-28'); expect(addMonths('2026-12-31', 1)).toBe('2027-01-31'); expect(addMonths('2027-01-31', -1)).toBe('2026-12-31');
  });
  it('counts days without punishing today', () => {
    const s = st({ entries: ['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-01'].map((date, i) => e({ id: `${i}`, date })) });
    expect(activeDays(s)).toHaveLength(3);
    expect(streak(s, '2026-01-01')).toBe(3); expect(streak(s, '2026-01-02')).toBe(3); expect(streak(s, '2026-01-03')).toBe(0);
  });
  it('merges devices in either order, and a deletion stays deleted', () => {
    const a = [e(), e({ id: 'b', at: 5 })], b = [e({ at: 3, words: {}, gone: true }), e({ id: 'c' })];
    const m = mergeEntries(a, b);
    expect(canon(mergeEntries(b, a))).toBe(canon(m)); expect(m).toHaveLength(3); expect(m.find((x) => x.id === 'a')?.gone).toBe(true);
    expect(mergeEntries(m, a)).toBe(m);
    const t = mergeEntries([e({ words: { well: 'x' } })], [e({ words: { well: 'y' } })]); expect(canon(mergeEntries([e({ words: { well: 'y' } })], [e({ words: { well: 'x' } })]))).toBe(canon(t));
  });
  it('travels in a backup, and old backups still open', () => {
    expect(readBackup(writeBackup(st({ entries: [e()] })))?.entries).toEqual([e()]);
    expect(readBackup('{"app":"sankora","v":1,"vows":[]}')).toEqual({ vows: [], entries: [] });
    expect(readBackup(JSON.stringify({ app: 'sankora', vows: [], entries: [{ id: 'x' }] }))).toBeNull();
  });
  it('opens data from before the journal, and reports damaged pages', () => {
    const { entries: _, focus: __, work: ___, ...old } = EMPTY;
    expect(readState(JSON.stringify(old))).toEqual({ state: EMPTY, damaged: false });
    const r = readState(JSON.stringify(st({ entries: [e(), { id: 'x' } as Entry], focus: ['career', 'nope' as never] })));
    expect(r.damaged).toBe(true); expect(r.state.entries).toHaveLength(1); expect(r.state.focus).toEqual(['career']);
    expect(isEntry(e({ run: 'fromthefuture' }))).toBe(true);
  });
});
