# Sankora

Where Intention Meets Creation. A modern manifestation and intentional-living platform inspired by Indian mythology, philosophy and timeless wisdom.

One React Native (Expo) app for Android, iOS and the web. A person makes a vow, practises it daily for 11, 21 or 41 days, and looks back each week. That vow is called a sankalpa, and the folder keeps that name. The prices and the bundle ID `in.sankora.app` are provisional.

## Run and test

```
npm install
npm run web          # or: npm run android, npm run ios
npm run typecheck
npm test
```

## Practices

- `src/techniques.ts` and `src/library.ts` hold the practice library as plain data: all 80 techniques, 20 of them free, the morning and evening rituals, and the ten focus areas. `src/screens/Player.tsx` plays any of them. To add one, add an entry; `tests/techniques.test.ts` checks it.
- The library ships inside the app today. Because it is plain data, it can later be served from a content database, so that new techniques arrive without an app release. Sequence: add storage, check each entry on arrival, and keep the built-in copy for offline use.
- A technique with a `plan` runs over days (7, 21, 30 or 90) or over parts of one day (369). `standOf` in `src/logic.ts` works out what comes next from the journal, so a missed day never resets it.
- There is no narration yet; `audio` is empty for every technique.
- `src/sound.ts` plays the Aum chant, flute music, strings and closing notes in `assets/sound/`. `python3 scripts/sound.py assets/sound` makes them from a sampled instrument library; the script lists what it needs, and `assets/sound/CREDITS.txt` holds the licence. A recorded chant can replace a file under the same name.

## Where data lives

- Vows, notes, journal pages and reviews stay on the device unless the person signs in. There are no analytics. A backup is text that the person copies and keeps.
- An account is optional: an emailed code, no password. Signing in keeps a copy of the vows and journal in Supabase and merges it with the person's other devices. Database rules let each account reach only its own rows (`supabase/migrations`, tested in `tests/database.test.ts`). People can delete the account and its copy on the account page.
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

## Accounts

Accounts stay hidden until `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (the publishable key, never the secret or service key) are set for the web and phone builds. In the Supabase project:

1. Apply the migrations in `supabase/migrations`.
2. Put `{{ .Token }}` in the Magic Link and Confirm Signup email templates, so that people receive a code.
3. Connect your own email sender. The built-in one only writes to your own team, twice an hour.
4. Turn on CAPTCHA protection only together with support for it in the app, which does not exist yet. Until then, keep the email rate limits low.

## Before launch

- Test a payment, a refund and a restore in Razorpay test mode, the App Store sandbox and a Google Play test track.
- Run the app on real Android and iOS devices.
- Add a rate limit on `/api/*` in the hosting firewall.
- Set the business details above, and have a lawyer review the policies in `src/legal.ts`. `npm run build` publishes them at `/privacy`, `/terms`, `/refunds` and `/contact`. Give those links to Razorpay, Apple and Google, and put the terms and privacy links in the App Store description.
- Have someone knowledgeable in the tradition review the mantras, stories and readings in `src/content.ts` and the practices and passages in `src/techniques.ts` and `src/library.ts`.
