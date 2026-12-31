import { describe, expect, it } from 'vitest';
import { complete } from '../src/business';
import { DOC_IDS, legal } from '../src/legal';
import { PLANS } from '../src/plans';

const none = { name: '', address: '', email: '', phone: '', officer: '' };
const full = { name: 'Example Studio', address: '1 Example Road, Kochi 682001', email: 'help@example.com', phone: '+91 98765 43210', officer: 'A. Example' };
const text = (b: typeof full) => legal(b, PLANS, false), all = (x: unknown) => JSON.stringify(x);

describe('policies', () => {
  it('states the prices and refund times the app really uses', () => {
    const d = text(full);
    for (const p of Object.values(PLANS)) { expect(p.price).toBe(`₹${p.paise / 100}`); expect(all(d.terms)).toContain(p.price); expect(all(d.refunds)).toContain(`(${p.price}): within ${p.refundDays} days`); }
  });
  it('shows every contact detail, or says plainly that they are missing', () => {
    for (const v of Object.values(full)) expect(all(text(full).contact)).toContain(v);
    expect(complete(full)).toBe(true); expect(complete({ ...full, phone: '' })).toBe(false);
    expect(all(text(none).contact)).toContain('before Plus goes on sale');
  });
  it('has no empty or unfinished text', () => {
    for (const b of [none, full]) for (const id of DOC_IDS) { const d = text(b)[id]; expect(all(d)).not.toMatch(/undefined|TODO|XXX/); for (const s of d.sections) expect((s.p?.length ?? 0) + (s.list?.length ?? 0), `${id}: ${s.h}`).toBeGreaterThan(0); }
  });
});
describe('policies and accounts', () => {
  it('describes the online copy only in builds that have accounts', () => {
    expect(all(legal(full, PLANS, false).privacy)).toContain('There are no accounts');
    const p = all(legal(full, PLANS, true));
    expect(p).toContain('Supabase'); expect(p).not.toMatch(/no accounts|\$\{/);
    expect(all(legal(full, PLANS, false))).not.toMatch(/Supabase|\$\{/);
  });
});
