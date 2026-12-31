import { createHmac, timingSafeEqual } from 'node:crypto';
import { PLANS, PlanId } from '../src/plans';

export class Fail extends Error { constructor(public status: number, message: string) { super(message); } }
const env = (k: string) => { const v = process.env[k]; if (!v) throw new Fail(503, 'Payments are not set up yet.'); return v; };
const mac = (secret: string, text: string) => createHmac('sha256', secret).update(text).digest('hex');
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export async function razorpay(path: string, body?: unknown) {
  const auth = Buffer.from(`${env('RAZORPAY_KEY_ID')}:${env('RAZORPAY_KEY_SECRET')}`).toString('base64');
  const r = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? 'POST' : 'GET', headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10_000),
  }).catch(() => { throw new Fail(502, 'The payment service did not respond. Please try again.'); });
  if (!body && (r.status === 400 || r.status === 404)) throw new Fail(404, 'We could not find that payment.');
  if (!r.ok) throw new Fail(502, 'The payment service did not respond. Please try again.');
  return r.json() as Promise<any>;
}

export async function createOrder(plan: unknown) {
  if (typeof plan !== 'string' || !Object.hasOwn(PLANS, plan)) throw new Fail(400, 'Unknown plan.');
  const p = PLANS[plan as PlanId];
  env('PASS_SECRET'); // never take money we could not turn into a pass
  const o = await razorpay('orders', { amount: p.paise, currency: 'INR', payment: { capture: 'automatic', capture_options: { automatic_expiry_period: 12, manual_expiry_period: 7200, refund_speed: 'normal' } }, notes: { app: 'sankalpa', plan: p.id } });
  return { id: o.id, amount: o.amount, currency: o.currency, key: env('RAZORPAY_KEY_ID') };
}

const ID = /^(pay|order)_[A-Za-z0-9]{6,40}$/;
/** Everything that decides access comes from Razorpay's record, never from the browser. */
async function passFor(paymentId: string, now: number) {
  let pay = await razorpay(`payments/${paymentId}`);
  if (!pay.order_id) throw new Fail(404, 'We could not find that payment.');
  const order = await razorpay(`orders/${pay.order_id}`);
  const plan = Object.hasOwn(PLANS, order.notes?.plan ?? '') ? PLANS[order.notes.plan as PlanId] : null;
  if (order.notes?.app !== 'sankalpa' || !plan) throw new Fail(404, 'We could not find that payment.');
  if (pay.status === 'authorized') pay = await razorpay(`payments/${paymentId}/capture`, { amount: pay.amount, currency: pay.currency });
  if (pay.status !== 'captured' || pay.amount !== order.amount || pay.currency !== 'INR') throw new Fail(402, 'This payment has not completed yet.');
  if (pay.amount_refunded > 0) throw new Fail(402, 'This payment was refunded.');
  const exp = pay.created_at * 1000 + plan.days * 864e5;
  if (exp <= now) throw new Fail(410, 'This pass has ended.');
  const body = Buffer.from(JSON.stringify({ ref: pay.id, exp })).toString('base64url');
  return { pay, pass: { source: 'web' as const, ref: pay.id as string, exp, token: `${body}.${mac(env('PASS_SECRET'), body)}` } };
}

export async function confirm(b: any, now = Date.now()) {
  const { razorpay_payment_id: p, razorpay_order_id: o, razorpay_signature: s } = b ?? {};
  if (![p, o].every((x) => typeof x === 'string' && ID.test(x)) || typeof s !== 'string') throw new Fail(400, 'Missing payment details.');
  if (!same(mac(env('RAZORPAY_KEY_SECRET'), `${o}|${p}`), s)) throw new Fail(400, 'This payment could not be verified.');
  const r = await passFor(p, now);
  if (r.pay.order_id !== o) throw new Fail(400, 'This payment could not be verified.');
  return r.pass;
}
const phone = (x: string) => x.replace(/\D/g, '').slice(-10);
/** Restoring needs both the payment ID and the email or phone used to pay. */
export async function restore(b: any, now = Date.now()) {
  const p = b?.payment, who = typeof b?.contact === 'string' ? b.contact.trim().toLowerCase() : '';
  if (typeof p !== 'string' || !/^pay_/.test(p) || !ID.test(p) || !who) throw new Fail(400, 'Enter the payment ID and the email or phone you paid with.');
  const r = await passFor(p, now);
  const byMail = !!r.pay.email && String(r.pay.email).toLowerCase() === who;
  const byPhone = phone(who).length === 10 && phone(String(r.pay.contact ?? '')) === phone(who);
  if (!byMail && !byPhone) throw new Fail(404, 'We could not find that payment.');
  return r.pass;
}

/** Re-checks a saved pass: first our own signature, then the live payment record. */
export async function check(b: any, now = Date.now()) {
  const [body, sig, extra] = typeof b?.token === 'string' && b.token.length < 1000 ? b.token.split('.') : [];
  if (!body || !sig || extra !== undefined || !same(mac(env('PASS_SECRET'), body), sig)) throw new Fail(400, 'This pass is not valid.');
  return (await passFor(JSON.parse(Buffer.from(body, 'base64url').toString()).ref, now)).pass;
}

export const handler = (fn: (body: any) => Promise<unknown>) => async (req: any, res: any) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  try { res.status(200).json(await fn(req.body)); }
  catch (e) {
    if (e instanceof Fail) return res.status(e.status).json({ error: e.message });
    console.error(e);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
};
