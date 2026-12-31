# Aruvia

Every day begins within. A daily practice for conscious living and personal evolution.

One React Native (Expo) app for Android, iOS and the web. A person makes a vow, practises it daily for 11, 21 or 41 days, and looks back each week. That vow is called a sankalpa, and the folder keeps that name. The prices and the bundle ID `app.aruvia.daily` are provisional.

## Run and test

```
npm install
npm run web          # or: npm run android, npm run ios
npm run typecheck
npm test
```

## Where data lives

- Vows, notes and reviews stay on the device. There are no accounts and no analytics. A backup is text that the person copies and keeps.
- Card and UPI details are entered with Razorpay, Apple or Google. This app never receives them.
- On the web the app keeps a signed pass after a payment. The server checks it with Razorpay, so an edited or refunded pass stops working. The server stores nothing.

## Payments

- Web: Razorpay, a one-time payment for a month or a year. The price is set in `api/_lib.ts`, never by the browser.
- Android and iOS: store subscriptions through RevenueCat.

Set these in the hosting settings. Never commit them.

| Name | Where |
| --- | --- |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Web server |
| `PASS_SECRET` (long and random; changing it makes everyone restore their purchase) | Web server |
| `EXPO_PUBLIC_*` RevenueCat public keys, named in `src/billing.ts` | Phone builds |
| `EXPO_PUBLIC_BUSINESS_NAME`, `EXPO_PUBLIC_BUSINESS_ADDRESS`, `EXPO_PUBLIC_BUSINESS_EMAIL`, `EXPO_PUBLIC_BUSINESS_PHONE`, `EXPO_PUBLIC_GRIEVANCE_OFFICER` | Web and phone builds. They appear on the contact page. Plus stays off sale until all five are set |

## Before launch

- Test a payment, a refund and a restore in Razorpay test mode, the App Store sandbox and a Google Play test track.
- Run the app on real Android and iOS devices.
- Add a rate limit on `/api/*` in the hosting firewall.
- Set the business details above, and have a lawyer review the policies in `src/legal.ts`. `npm run build` publishes them at `/privacy`, `/terms`, `/refunds` and `/contact`. Give those links to Razorpay, Apple and Google, and put the terms and privacy links in the App Store description.
- Have someone knowledgeable in the tradition review the mantras and stories in `src/content.ts`.
