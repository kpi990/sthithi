# Sankalpa

One React Native (Expo) app for Android, iOS and the web. A person makes a vow, practises it daily for 11, 21 or 41 days, and looks back each week. "Sankalpa", the prices and the bundle ID `app.sankalpa.vow` are provisional.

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

## Before launch

- Test a payment, a refund and a restore in Razorpay test mode, the App Store sandbox and a Google Play test track.
- Run the app on real Android and iOS devices.
- Add a rate limit on `/api/*` in the hosting firewall.
- Publish the privacy policy, terms, refund policy and contact details, and link them from the Plus screen.
- Have someone knowledgeable in the tradition review the mantras and stories in `src/content.ts`.
