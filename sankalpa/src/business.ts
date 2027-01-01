// Who runs the app. Set these when building; they are kept out of the public repository's history.
// Plus cannot be bought until all of them are set, because buyers must know who they are paying.
export type Business = { name: string; address: string; email: string; phone: string; officer: string };
const t = (v?: string) => v?.trim() ?? '';
export const BUSINESS: Business = {
  name: t(process.env.EXPO_PUBLIC_BUSINESS_NAME),
  address: t(process.env.EXPO_PUBLIC_BUSINESS_ADDRESS),
  email: t(process.env.EXPO_PUBLIC_BUSINESS_EMAIL),
  phone: t(process.env.EXPO_PUBLIC_BUSINESS_PHONE),
  officer: t(process.env.EXPO_PUBLIC_GRIEVANCE_OFFICER),
};
export const complete = (b: Business) => Object.values(b).every(Boolean);
