import { describe, expect, it } from 'vitest';
import { Vow, canon, mergeVows } from '../src/logic';

const vow = (x: Partial<Vow> = {}): Vow => ({ id: 'a', pathId: 'ganesha', statement: 's', sign: '', obstacle: 'o', plan: 'p', action: 'x', days: 11, rounds: 27, start: '2026-01-01', status: 'active', log: {}, reviews: [], at: 1, ...x });
const both = (a: Vow, b: Vow) => { const m = mergeVows([a], [b]); expect(canon(mergeVows([b], [a]))).toBe(canon(m)); expect(canon(mergeVows(m, [a]))).toBe(canon(m)); expect(canon(mergeVows(m, [b]))).toBe(canon(m)); return m[0]; };

describe('merging two devices', () => {
  it('keeps days practised on either, in either order', () => {
    const m = both(vow({ at: 5, log: { '2026-01-01': { practiced: true, note: 'phone' } } }), vow({ at: 9, log: { '2026-01-01': { acted: true }, '2026-01-02': { practiced: true } } }));
    expect(m.log).toEqual({ '2026-01-01': { practiced: true, note: 'phone', acted: true }, '2026-01-02': { practiced: true } });
  });
  it('takes the later wording, all reviews, and never reopens a finished vow', () => {
    const r = (day: number) => ({ date: `2026-01-${day}`, day, direction: 'same' as const, learned: '' });
    const m = both(vow({ at: 5, action: 'old', status: 'complete', reviews: [r(14)] }), vow({ at: 9, action: 'new', reviews: [r(7)] }));
    expect(m).toMatchObject({ action: 'new', status: 'complete', reviews: [{ day: 7 }, { day: 14 }] });
  });
  it('copes with edits at the same moment and with vows from before accounts', () => {
    both(vow({ action: 'x' }), vow({ action: 'y' })); both(vow({ at: undefined, action: 'x' }), vow({ at: undefined, action: 'y' }));
  });
  it('joins different vows and changes nothing when both sides agree', () => {
    const here = [vow()];
    expect(mergeVows(here, [vow({ id: 'b' })]).map((v) => v.id)).toEqual(['a', 'b']);
    expect(mergeVows(here, [JSON.parse(canon(vow()))])).toBe(here);
  });
});
