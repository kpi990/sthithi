// Prices live here once. The server reads the same table, so the browser can never set an amount.
export type PlanId = 'month' | 'year';
export const PLANS: Record<PlanId, { id: PlanId; name: string; days: number; paise: number; price: string; note: string }> = {
  year: { id: 'year', name: 'One year', days: 365, paise: 99900, price: '₹999', note: 'About ₹83 a month' },
  month: { id: 'month', name: 'One month', days: 30, paise: 19900, price: '₹199', note: 'Try the full practice' },
};
