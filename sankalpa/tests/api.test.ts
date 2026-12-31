import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { check, confirm, createOrder, handler, restore } from '../api/_lib';

const NOW = 1_800_000_000_000, SECRET = 'rzp_secret';
let pay: any, order: any, calls: { url: string; init: any }[];
const reply = (status: number, body: unknown) => ({ ok: status < 300, status, json: async () => body });
beforeEach(() => {
  vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_1'); vi.stubEnv('RAZORPAY_KEY_SECRET', SECRET); vi.stubEnv('PASS_SECRET', 'pass_secret');
  pay = { id: 'pay_ABC123456', order_id: 'order_XYZ98765', status: 'captured', amount: 99900, currency: 'INR', amount_refunded: 0, created_at: NOW / 1000 - 60, email: 'asha@example.com', contact: '+919876543210' };
  order = { id: 'order_XYZ98765', amount: 99900, notes: { app: 'sankalpa', plan: 'year' } };
  calls = [];
  vi.stubGlobal('fetch', async (url: string, init: any) => {
    calls.push({ url, init });
    if (url.endsWith('/orders')) return reply(200, { id: 'order_NEW12345', ...JSON.parse(init.body) });
    if (url.endsWith(`/payments/${pay.id}/capture`)) { pay = { ...pay, status: 'captured' }; return reply(200, pay); }
    if (url.endsWith(`/payments/${pay.id}`)) return reply(200, pay);
    if (url.endsWith(`/orders/${order.id}`)) return reply(200, order);
    return reply(400, {});
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const sign = (o = pay.order_id, p = pay.id, k = SECRET) => ({ razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: createHmac('sha256', k).update(`${o}|${p}`).digest('hex') });
const fails = (p: Promise<unknown>, status: number) => expect(p).rejects.toMatchObject({ status });

describe('creating an order', () => {
  it('takes the price from the server and asks for automatic capture', async () => {
    const o = await createOrder('month');
    expect(o).toEqual({ id: 'order_NEW12345', amount: 19900, currency: 'INR', key: 'rzp_test_1' });
    expect(JSON.parse(calls[0].init.body).payment.capture).toBe('automatic');
    expect(JSON.stringify(o)).not.toContain(SECRET);
  });
  it('refuses unknown plans', async () => { for (const p of ['free', '__proto__', 'toString', null, { plan: 'year' }]) await fails(createOrder(p), 400); });
  it('takes no order when passes cannot be signed', async () => { vi.stubEnv('PASS_SECRET', ''); await fails(createOrder('year'), 503); expect(calls).toHaveLength(0); });
  it('reports an outage as an outage', async () => { vi.stubGlobal('fetch', async () => { throw new TypeError('network'); }); await fails(createOrder('year'), 502); });
});

describe('confirming a payment', () => {
  it('opens a year for a genuine payment', async () => {
    const p = await confirm(sign(), NOW);
    expect(p).toMatchObject({ source: 'web', ref: pay.id, exp: pay.created_at * 1000 + 365 * 864e5 });
    expect(await check({ token: p.token }, NOW)).toEqual(p);
  });
  it('captures a payment that was only authorised', async () => { pay.status = 'authorized'; expect((await confirm(sign(), NOW)).ref).toBe(pay.id); expect(calls.some((c) => c.url.endsWith('/capture'))).toBe(true); });
  it('refuses a forged signature', async () => { await fails(confirm(sign(undefined, undefined, 'guess'), NOW), 400); await fails(confirm({ ...sign(), razorpay_signature: '' }, NOW), 400); await fails(confirm(undefined, NOW), 400); expect(calls).toHaveLength(0); });
  it('refuses a payment that belongs to another order', async () => { const s = sign('order_OTHER123'); await fails(confirm(s, NOW), 400); });
  it('refuses payments that failed, were refunded, are short, or are for something else', async () => {
    const base = pay, o = order;
    for (const [x, status] of [[{ status: 'failed' }, 402], [{ amount_refunded: 100 }, 402], [{ amount: 100 }, 402], [{ currency: 'USD' }, 402]] as const) { pay = { ...base, ...x }; await fails(confirm(sign(), NOW), status); }
    pay = base; order = { ...o, notes: { app: 'other', plan: 'year' } }; await fails(confirm(sign(), NOW), 404);
    order = { ...o, notes: { app: 'sankalpa', plan: 'constructor' } }; await fails(confirm(sign(), NOW), 404);
  });
});

describe('restoring', () => {
  it('needs the payment ID and the matching email or phone', async () => {
    for (const contact of ['Asha@Example.com ', '98765 43210', '+91 9876543210']) expect((await restore({ payment: pay.id, contact }, NOW)).ref).toBe(pay.id);
    for (const contact of ['other@example.com', '3210', '9876543211']) await fails(restore({ payment: pay.id, contact }, NOW), 404);
    for (const b of [{}, { payment: pay.id }, { payment: '../orders', contact: 'a' }, { payment: 'order_XYZ98765', contact: 'a' }]) await fails(restore(b, NOW), 400);
  });
  it('ends when the time paid for ends', async () => { await fails(restore({ payment: pay.id, contact: pay.email }, NOW + 366 * 864e5), 410); });
});

describe('checking a saved pass', () => {
  it('drops an edited, foreign or refunded pass', async () => {
    const { token } = await confirm(sign(), NOW), [body, mac] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ ref: pay.id, exp: NOW * 2 })).toString('base64url');
    for (const t of [`${forged}.${mac}`, body, `${token}.x`, '', 5, 'a'.repeat(2000)]) await fails(check({ token: t }, NOW), 400);
    pay.amount_refunded = 99900;
    await fails(check({ token }, NOW), 402);
  });
});

describe('the web handler', () => {
  const run = async (method: string, fn: (b: any) => Promise<unknown>) => { const r: any = { headers: {}, setHeader(k: string, v: string) { this.headers[k] = v; }, status(n: number) { this.code = n; return this; }, json(b: unknown) { this.body = b; return this; } }; await handler(fn)({ method, body: {} }, r); return r; };
  it('answers POST only, is never cached, and hides internal errors', async () => {
    expect((await run('GET', async () => 1)).code).toBe(405);
    expect((await run('POST', async () => ({ a: 1 }))).headers['Cache-Control']).toBe('no-store');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const r = await run('POST', async () => { throw new Error(SECRET); });
    expect(r.code).toBe(500); expect(JSON.stringify(r.body)).not.toContain(SECRET);
    log.mockRestore();
  });
});
