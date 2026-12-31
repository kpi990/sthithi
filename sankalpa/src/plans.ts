// Prices and refund windows live here once. The server reads the same table, so the browser can never set an amount.
export type PlanId = 'month' | 'year';
export const PLANS: Record<PlanId, { id: PlanId; name: string; days: number; paise: number; price: string; note: string; refundDays: number }> = {
  year: { id: 'year', name: 'One year', days: 365, paise: 99900, price: '₹999', note: 'About ₹83 a month', refundDays: 14 },
  month: { id: 'month', name: 'One month', days: 30, paise: 19900, price: '₹199', note: 'Try the full practice', refundDays: 7 },
};
