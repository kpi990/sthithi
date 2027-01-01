// iOS and Android. Apple and Google require their own billing for digital content, so RevenueCat
// wraps StoreKit and Play Billing. Create an entitlement called "plus" and an offering with
// monthly and annual packages in RevenueCat; the store's own localised price is shown to the buyer.
import { Platform } from 'react-native';
import Purchases, { CustomerInfo, PurchasesPackage } from 'react-native-purchases';
import type { Pass } from './logic';
import { PLANS, PlanId } from './plans';

export type Offer = { id: PlanId; name: string; price: string; note: string };
export type Result = { ok: true; pass: Pass } | { ok: false; cancelled?: boolean; message: string };
const preview = process.env.EXPO_PUBLIC_PREVIEW === '1'; // test builds only: Plus opens without a payment
export const channel: 'store' | 'web' | 'preview' = preview ? 'preview' : 'store';
export const terms = preview ? 'This is a test version. No payment is taken.' : 'Your subscription renews automatically until you cancel it in your App Store or Google Play settings.';

const key = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
let ready = false;
const packs: Partial<Record<PlanId, PurchasesPackage>> = {};
const init = () => { if (!ready && key) { Purchases.configure({ apiKey: key }); ready = true; } return ready; };

function toPass(info: CustomerInfo): Pass | null {
  const e = info.entitlements.active.plus;
  if (!e) return null;
  return { source: 'store', ref: e.productIdentifier, exp: e.expirationDate ? new Date(e.expirationDate).getTime() : Date.now() + 3650 * 864e5 };
}
const say = (e: unknown) => (e instanceof Error && e.message ? e.message : 'The store did not respond. Please try again.');

export async function loadOffers(): Promise<Offer[]> {
  if (preview) return [PLANS.year, PLANS.month];
  if (!init()) return [];
  const o = (await Purchases.getOfferings()).current;
  if (o?.annual) packs.year = o.annual;
  if (o?.monthly) packs.month = o.monthly;
  return (['year', 'month'] as PlanId[]).flatMap((id) => {
    const p = packs[id];
    return p ? [{ id, name: PLANS[id].name, price: p.product.priceString, note: id === 'year' ? 'Billed once a year' : 'Billed monthly' }] : [];
  });
}
export async function buy(id: PlanId): Promise<Result> {
  if (preview) return { ok: true, pass: { source: 'preview', ref: 'preview', exp: Date.now() + PLANS[id].days * 864e5 } };
  const p = packs[id];
  if (!init() || !p) return { ok: false, message: 'Purchases are not set up yet.' };
  try {
    const pass = toPass((await Purchases.purchasePackage(p)).customerInfo);
    return pass ? { ok: true, pass } : { ok: false, message: 'The payment is still pending. Plus will open once the store confirms it.' };
  } catch (e: any) { return { ok: false, cancelled: !!e?.userCancelled, message: say(e) }; }
}
export async function restore(_ref: string, _contact: string): Promise<Result> {
  if (!init()) return { ok: false, message: 'Purchases are not set up yet.' };
  try {
    const pass = toPass(await Purchases.restorePurchases());
    return pass ? { ok: true, pass } : { ok: false, message: 'No active subscription was found for this store account.' };
  } catch (e) { return { ok: false, message: say(e) }; }
}
/** On launch: the store's answer replaces whatever is saved. Undefined means it could not be checked. */
export async function refresh(saved?: Pass | null): Promise<Pass | null | undefined> {
  if (saved?.source === 'preview' && !preview) return null; // a test pass opens nothing in the real app
  if (!init()) return undefined;
  try { return toPass(await Purchases.getCustomerInfo()); } catch { return undefined; }
}
