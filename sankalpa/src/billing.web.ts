// Web. Razorpay Checkout sells a pass for a fixed time; nothing renews by itself.
import type { Pass } from './logic';
import { PLANS, PlanId } from './plans';

export type Offer = { id: PlanId; name: string; price: string; note: string };
export type Result = { ok: true; pass: Pass } | { ok: false; cancelled?: boolean; message: string };
const preview = process.env.EXPO_PUBLIC_PREVIEW === '1';
export const channel: 'store' | 'web' | 'preview' = preview ? 'preview' : 'web';
export const terms = preview
  ? 'This is a preview. No payment is taken.'
  : 'You pay once for the time you choose. It does not renew by itself. Payment is handled by Razorpay.';

const API = process.env.EXPO_PUBLIC_API_URL ?? '';
async function post(path: string, body: unknown) {
  const r = await fetch(`${API}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw Object.assign(new Error(d?.error ?? 'The payment service did not respond. Please try again.'), { status: d?.error ? r.status : 0 });
  return d;
}
const script = () => new Promise<void>((ok, no) => {
  if ((window as any).Razorpay) return ok();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => ok();
  s.onerror = () => { s.remove(); no(new Error('Could not load the payment page. Check your connection.')); };
  document.head.appendChild(s);
});
const say = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.');

export const loadOffers = async (): Promise<Offer[]> => [PLANS.year, PLANS.month];

export async function buy(id: PlanId): Promise<Result> {
  if (preview) return { ok: true, pass: { source: 'preview', ref: 'preview', exp: Date.now() + PLANS[id].days * 864e5 } };
  try {
    const [o] = await Promise.all([post('order', { plan: id }), script()]);
    return await new Promise<Result>((done) => {
      const rz = new (window as any).Razorpay({
        key: o.key, order_id: o.id, amount: o.amount, currency: o.currency, name: 'Sankalpa', description: `Sankalpa Plus, ${PLANS[id].name.toLowerCase()}`, theme: { color: '#B34700' },
        modal: { ondismiss: () => done({ ok: false, cancelled: true, message: 'The payment window was closed. If money did leave your account, use Restore with the payment ID from your receipt.' }) },
        handler: async (r: any) => {
          try { done({ ok: true, pass: await post('confirm', r) }); }
          catch { done({ ok: false, message: `Your payment went through, but we could not open Plus. Use Restore with payment ID ${r.razorpay_payment_id}.` }); }
        },
      });
      rz.open();
    });
  } catch (e) { return { ok: false, message: say(e) }; }
}
export async function restore(ref: string, contact: string): Promise<Result> {
  if (preview) return { ok: false, message: 'Restore is not available in the preview.' };
  try { return { ok: true, pass: await post('restore', { payment: ref.trim(), contact: contact.trim() }) }; } catch (e) { return { ok: false, message: say(e) }; }
}
/** On launch: the server re-checks the signed pass, so an edited, expired or refunded one is dropped. Offline keeps it. */
export async function refresh(saved?: Pass | null): Promise<Pass | null | undefined> {
  if (preview || !saved) return undefined;
  if (saved.source !== 'web' || !saved.token) return null;
  try { return await post('check', { token: saved.token }); }
  catch (e: any) { return e?.status >= 400 && e.status < 500 ? null : undefined; }
}
