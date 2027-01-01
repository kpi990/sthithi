import { readFileSync } from 'node:fs';
import { isTechnique, readPack } from '../src/packcheck';
import { describe, expect, it } from 'vitest';
import { PATHS, WISDOM } from '../src/content';
import { EMPTY, Entry, State, activeDays, addEntry, addMonths, affirmations, canRun, cardsFor, canon, deleteEntry, isEntry, journal, mergeEntries, patchEntry, pickFor, readBackup, readState, saveWork, sealed, streak, suggested, standOf, underWay, workFor, writeBackup } from '../src/logic';
import { AFFIRMATIONS, CATEGORIES, EXTRAS, FOCUS, PASSAGES, TECHNIQUES, asksOf, dayOf, installTechniques, isNew, stepsOf, techniqueOf } from '../src/techniques';

const e = (x: Partial<Entry> = {}): Entry => ({ id: 'a', run: 'night', date: '2026-01-01', at: 1, words: { well: 'rain' }, ...x });
const st = (x: Partial<State> = {}): State => ({ ...EMPTY, ...x });
const plus = { exp: 2_000, ref: 'pay_1', source: 'web' as const };

describe('the library', () => {
  it('has all eighty techniques in ten groups, twenty of them free, as plain data', () => {
    expect(TECHNIQUES.map((t) => t.no)).toEqual(Array.from({ length: 80 }, (_, i) => i + 1));
    expect(TECHNIQUES.filter((t) => t.free)).toHaveLength(20);
    expect(CATEGORIES).toHaveLength(10);
    for (const k of CATEGORIES) expect(TECHNIQUES.some((t) => t.category === k.id && t.free), k.id).toBe(true);
    expect(JSON.parse(JSON.stringify(TECHNIQUES))).toEqual(TECHNIQUES);
    expect(new Set([...TECHNIQUES, ...EXTRAS].map((t) => t.id)).size).toBe(83);
    expect(new Set(TECHNIQUES.map((t) => t.name)).size).toBe(80);
  });
  it('fills in every field, and every step of every day can be played', () => {
    for (const t of [...TECHNIQUES, ...EXTRAS]) {
      expect(t.id, t.id).toMatch(/^[a-z]+$/); // ids are used in links
      expect(!!t.plan, t.id).toBe(t.steps.length === 0);
      const known = new Set<string>();
      for (let d = 1; d <= (t.plan?.days ?? 1); d++) {
        const steps = stepsOf(t, d), ids = asksOf(t, d).map((a) => a.id);
        expect(steps.length, `${t.id} ${d}`).toBeGreaterThan(0);
        expect(new Set(ids).size, `${t.id} ${d}`).toBe(ids.length);
        for (const x of steps) {
          // Words can only be repeated once they have been written.
          for (const k of x.k === 'say' ? x.from : x.k === 'lines' ? [x.from] : x.k === 'write' ? x.show ?? [] : []) expect(known.has(k), `${t.id} ${d} ${k}`).toBe(true);
          if (x.k === 'picture') { expect(x.lines.length).toBeGreaterThan(1); expect(x.secs).toBeGreaterThan(9); }
          if (x.k === 'sit') expect(x.minutes.every((m) => m > 0 && m <= 30), t.id).toBe(true);
          if (x.k === 'write') for (const a of x.ask) { expect(a.label.length, t.id).toBeGreaterThan(1); known.add(a.id); }
        }
      }
    }
    for (const t of TECHNIQUES) { for (const x of [t.about, t.basis, t.done]) expect(x.length, t.id).toBeGreaterThan(10); expect(t.goals.length, t.id).toBeGreaterThan(0); for (const l of t.sources ?? []) expect(l.url).toMatch(/^https:/); }
  });
  it('gives every short programme a day of its own, with a review each week and month in the long ones', () => {
    for (const t of TECHNIQUES) { const p = t.plan; if (!p) continue; if (p.days <= 10) expect(p.each, t.id).toHaveLength(p.days - 2); else { expect(dayOf(p, 7), t.id).toBe(p.weekly); if (p.days === 90) { expect(dayOf(p, 30)).toBe(p.month); expect(dayOf(p, 60)).toBe(p.month); } } expect(dayOf(p, p.days)).toBe(p.end); }
  });
  it('promises nothing it cannot keep', () => { expect(JSON.stringify([TECHNIQUES, EXTRAS, AFFIRMATIONS, WISDOM, PASSAGES])).not.toMatch(/guarantee|universe will|attract|magic|proven/i); });
  it('starts every focus with a free technique that serves it', () => {
    expect(FOCUS).toHaveLength(10);
    for (const x of FOCUS) { expect(x.picks, x.id).toHaveLength(4); expect(techniqueOf(x.picks[0])?.free, x.id).toBe(true); expect(techniqueOf(x.picks[0])?.goals, x.id).toContain(x.id); for (const p of x.picks) expect(techniqueOf(p), p).toBeTruthy(); expect(PATHS.some((p) => p.id === x.path)).toBe(true); }
  });
  it('gives every story a reading, a question, a step and a technique', () => { for (const p of PATHS) { const w = WISDOM[p.id]; for (const x of [w.meaning, w.prompt, w.daily, w.look]) expect(x.length, p.id).toBeGreaterThan(15); expect(techniqueOf(w.technique), p.id).toBeTruthy(); } });
});

describe('suggestions', () => {
  it('blends the chosen areas and only picks what can be opened', () => {
    const s = st({ focus: ['career', 'peace'] });
    expect(suggested(s).slice(0, 2).map((t) => t.id)).toEqual(['process', 'letgo']);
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

describe('techniques that arrive later', () => {
  const one = { ...techniqueOf('oneday')!, id: 'freshone', no: 81, name: 'A new one', added: '2027-01-10' }, pack = (...t: unknown[]) => JSON.stringify({ v: 1, techniques: t });
  it('accepts every technique in the app, so the check and the player agree', () => { for (const t of TECHNIQUES) expect(isTechnique(JSON.parse(JSON.stringify(t))), t.id).toBe(true); });
  it('has a clean content.json that promises nothing', () => {
    const raw = readFileSync('public/content.json', 'utf8'), all = JSON.parse(raw).techniques;
    expect(readPack(raw)).toHaveLength(all.length);
    expect(raw).not.toMatch(/guarantee|universe will|attract|magic|proven/i);
    for (const t of all) { expect(t.added, t.id).toBeTruthy(); if (!techniqueOf(t.id)) expect(t.no, t.id).toBeGreaterThan(80); }
  });
  it('leaves out what is damaged or unknown, and keeps the rest', () => {
    const bad = [{ ...one, id: 'Bad Id' }, { ...one, id: 'kind', steps: [{ k: 'dance', h: 'x' }] }, { ...one, id: 'link', sources: [{ label: 'x', url: 'javascript:alert(1)' }] }, { ...one, id: 'refs', steps: [{ k: 'say', h: 'x', from: ['nothing'], times: 3 }] }, { ...one, id: 'free' }, null, 7];
    expect(readPack(pack(...bad, one, one))!.map((t) => t.id)).toEqual(['freshone']);
    for (const raw of ['', '{', '[]', '{"v":2,"techniques":[]}', '{"v":1}']) expect(readPack(raw), raw).toBeNull();
  });
  it('adds, corrects, and can be taken back', () => {
    installTechniques(readPack(pack(one, { ...techniqueOf('woop')!, name: 'WOOP, corrected' }))!);
    expect(TECHNIQUES).toHaveLength(81); expect(techniqueOf('freshone')?.name).toBe('A new one'); expect(techniqueOf('woop')?.name).toBe('WOOP, corrected');
    installTechniques([]); expect(TECHNIQUES).toHaveLength(80); expect(techniqueOf('woop')?.name).toBe('The WOOP Method');
  });
  it('is marked New for thirty days', () => { expect(['2027-01-09', '2027-01-10', '2027-02-08', '2027-02-09'].map((d) => isNew(one, d))).toEqual([false, true, true, false]); });
});

describe('programmes', () => {
  const on = (run: string, ...days: [string, number][]) => st({ entries: days.map(([date, day], i) => e({ id: `p${i}`, run, date, day, at: i, words: { vow: `v${day}` } })) });
  it('moves on one day at a time, and a missed week does not reset it', () => {
    expect(standOf(EMPTY, 'seventhanks', '2026-01-01')).toEqual({ day: 1, ready: true, under: false, words: {} });
    const s = on('seventhanks', ['2026-01-01', 1], ['2026-01-02', 2]);
    expect(standOf(s, 'seventhanks', '2026-01-02')).toMatchObject({ day: 3, ready: false, under: true });
    expect(standOf(s, 'seventhanks', '2026-01-20')).toMatchObject({ day: 3, ready: true, words: { vow: 'v2' } });
    expect(underWay(s, '2026-01-20').map((x) => x.t.id)).toEqual(['seventhanks']);
  });
  it('can be finished and begun again, with fresh words', () => {
    const all = Array.from({ length: 7 }, (_, i) => [`2026-01-0${i + 1}`, i + 1] as [string, number]);
    expect(standOf(on('seventhanks', ...all), 'seventhanks', '2026-01-08')).toEqual({ day: 1, ready: true, under: false, words: {} });
    expect(standOf(on('seventhanks', ...all, ['2026-01-08', 1]), 'seventhanks', '2026-01-09')).toMatchObject({ day: 2, words: { vow: 'v1' } });
  });
  it('keeps the place when a page is deleted', () => { const s = on('seventhanks', ['2026-01-01', 1], ['2026-01-02', 2]); expect(standOf(deleteEntry(s, 'p1'), 'seventhanks', '2026-01-03').day).toBe(3); });
  it('does the parts of 369 within one day, and starts again the next', () => {
    const s = on('threesixnine', ['2026-01-01', 1]);
    expect(standOf(s, 'threesixnine', '2026-01-01')).toMatchObject({ day: 2, ready: true }); expect(standOf(s, 'threesixnine', '2026-01-02')).toMatchObject({ day: 1, ready: true, under: false });
  });
});
