import { describe, expect, it } from 'vitest';
import { PATHS } from '../src/content';
import { EMPTY, State, Vow, addReview, applyCheck, canCreate, checkVow, dayNumber, hasPlus, kept, localDate, logDay, needsSupport, readBackup, readState, reviewDue, writeBackup } from '../src/logic';

const vow = (n = 0, x: Partial<Vow> = {}): Vow => ({
  id: 'a', pathId: 'ganesha', statement: 'I write one page a day', sign: '', obstacle: 'tired', plan: 'five minutes', action: 'write', days: 11, rounds: 27, start: '2026-01-01', status: 'active',
  log: Object.fromEntries(Array.from({ length: n }, (_, i) => [localDate(new Date(2026, 0, 1 + i)), { practiced: true }])), reviews: [], ...x,
});
const st = (vows: Vow[], x: Partial<State> = {}): State => ({ ...EMPTY, vows, activeId: vows[0]?.id ?? null, ...x });
const pass = { exp: 2_000, ref: 'pay_1', source: 'web' as const, token: 't' };

describe('days', () => {
  it('uses the local calendar day, also just after midnight', () => expect(localDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05'));
  it('counts days practised, so a missed day does not reset the vow', () => {
    expect(dayNumber(vow(3), '2026-02-20')).toBe(4);
    expect(dayNumber(vow(3), '2026-01-03')).toBe(3);
    expect(dayNumber(vow(11), '2026-02-20')).toBe(11);
  });
  it('merges a practice and a step on the same day', () => {
    let s = logDay(st([vow()]), 'a', '2026-01-01', { acted: true });
    s = logDay(s, 'a', '2026-01-01', { practiced: true, note: 'calm' });
    expect(s.vows[0].log['2026-01-01']).toEqual({ acted: true, practiced: true, note: 'calm' });
  });
});

describe('reviews', () => {
  it('asks every seven days and once at the end', () => {
    expect(reviewDue(vow(6))).toBe(false);
    expect(reviewDue(vow(7))).toBe(true);
    const r = { date: '2026-01-07', day: 7, direction: 'same' as const, learned: '' };
    const s = addReview(st([vow(7)]), 'a', r, {});
    expect(s.vows[0].status).toBe('active');
    expect(reviewDue(s.vows[0])).toBe(false);
    expect(reviewDue(vow(11, { reviews: [r] }))).toBe(true);
    expect(addReview(st([vow(11, { reviews: [r] })]), 'a', { ...r, day: 11 }, {}).vows[0].status).toBe('complete');
  });
});

describe('what is free and what is Plus', () => {
  it('gives free users one eleven-day vow on a free path', () => {
    expect(canCreate(EMPTY, 'ganesha', 11, 0)).toBe('ok');
    expect(canCreate(EMPTY, 'lakshmi', 11, 0)).toBe('plus');
    expect(canCreate(EMPTY, 'ganesha', 21, 0)).toBe('plus');
    expect(canCreate(st([vow()]), 'ganesha', 11, 0)).toBe('plus');
    expect(canCreate(st([vow(11, { status: 'complete' })]), 'ganesha', 11, 0)).toBe('ok');
  });
  it('gives Plus three vows, until the pass ends', () => {
    const two = st([vow(), vow(0, { id: 'b' })], { pass });
    expect(canCreate(two, 'lakshmi', 41, 1_000)).toBe('ok');
    expect(canCreate({ ...two, vows: [...two.vows, vow(0, { id: 'c' })] }, 'lakshmi', 41, 1_000)).toBe('limit');
    expect(hasPlus(two, 2_000)).toBe(false);
  });
  it('ignores a slow pass check if a new pass was bought meanwhile', () => {
    const s = st([], { pass });
    expect(applyCheck(s, null, null)).toBe(s);
    expect(applyCheck(s, pass, undefined)).toBe(s);
    expect(applyCheck(s, pass, { ...pass })).toBe(s);
    expect(applyCheck(s, pass, null).pass).toBeNull();
  });
});

describe('saved data', () => {
  it('reads back what it wrote', () => {
    const s = st([vow(3)], { pass, reminder: '06:00', draft: { vowId: 'a', date: '2026-01-04', step: 3, beads: 12 } });
    expect(readState(JSON.stringify(s))).toEqual({ state: s, damaged: false });
    expect(readState(null)).toEqual({ state: EMPTY, damaged: false });
  });
  it('keeps the good vows and reports the damaged ones', () => {
    const r = readState(JSON.stringify({ ...st([vow(3)]), vows: [vow(3), { id: 'x' }], pass: { exp: 'never' } }));
    expect(r.damaged).toBe(true);
    expect(r.state.vows).toHaveLength(1);
    expect(r.state.pass).toBeNull();
    for (const bad of ['', '{', 'null', '[]', '{"vows":5}']) expect(readState(bad)).toEqual({ state: EMPTY, damaged: true });
  });
  it('accepts its own backup and leaves the pass out of it', () => {
    const raw = writeBackup(st([vow(3)], { pass }));
    expect(raw).not.toContain('pay_1');
    expect(kept(readBackup(raw)!.vows[0])).toBe(3);
  });
  it('refuses a broken or foreign backup', () => {
    const w = (v: unknown) => JSON.stringify({ app: 'sankora', v: 1, vows: v });
    for (const bad of ['', 'x', 'null', '{"vows":[]}', w([null]), w([{ ...vow(), pathId: 'zeus' }]), w([{ ...vow(), days: 5000 }]), w([{ ...vow(), log: { soon: {} } }]), w([{ ...vow(), log: { '2026-01-01': { note: {} } } }]), w([vow(), vow()])]) expect(readBackup(bad)).toBeNull();
  });
});

describe('help with the wording', () => {
  const ids = (t: string) => checkVow(t).map((h) => h.id);
  it('nudges wishes, chance, other people and harm', () => {
    expect(ids('I want to get fit')).toContain('wish');
    expect(ids('I win the lottery this year')).toContain('chance');
    expect(ids('I make him love me by summer')).toContain('other');
    expect(ids('I will take revenge on my boss')).toContain('harm');
    expect(ids('My diabetes is cured by March')).toContain('health');
  });
  it('leaves a clear vow alone', () => { for (const p of PATHS) expect(ids(p.example), p.id).toEqual([]); });
  it('offers support when someone is in danger', () => {
    expect(needsSupport('I want to die')).toBe(true);
    expect(needsSupport('I meet my deadline every week')).toBe(false);
  });
});

describe('content', () => {
  it('is complete for every path', () => {
    expect(PATHS.filter((p) => p.free)).toHaveLength(3);
    expect(new Set(PATHS.map((p) => p.id)).size).toBe(14);
    for (const p of PATHS) {
      expect(p.thoughts, p.id).toHaveLength(7);
      expect(p.story.source.length, p.id).toBeGreaterThan(5);
      expect(p.mantra.script, p.id).toMatch(/[\u0900-\u097F]/);
      for (const x of [p.mantra.roman, p.mantra.say, p.mantra.meaning, p.example, p.exampleAction, p.story.lesson]) expect(x.length, p.id).toBeGreaterThan(3);
    }
  });
});
