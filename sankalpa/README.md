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
- The library ships inside the app, and new techniques arrive without an app release (next section).
- The fourteen deity paths, with their stories and mantras, are in `src/content.ts`, and their pictures in `src/art.tsx`. New paths need an app update.
- A technique with a `plan` runs over days (7, 21, 30 or 90) or over parts of one day (369). `standOf` in `src/logic.ts` works out what comes next from the journal, so a missed day never resets it.
- There is no narration yet; `audio` is empty for every technique.
- `src/sound.ts` plays the Aum chant, flute music, strings and closing notes in `assets/sound/`. `python3 scripts/sound.py assets/sound` makes them from a sampled instrument library; the script lists what it needs, and `assets/sound/CREDITS.txt` holds the licence. A recorded chant can replace a file under the same name.

## Adding new items

**New techniques, without a store release**

1. Add the technique to `public/content.json`, in the same shape as those in `src/library.ts`. Give it an `id` that is not in use, a `no` from 81 up, `free` true or false, `"audio": null` and `added` with today's date.
2. Run `npm test`. It checks every field, every step, and that nothing is promised that cannot be kept.
3. Deploy the website. Phones and browsers look at `/content.json` when they open, at most every six hours, and keep the last good copy for offline use. The technique shows under "New in Sankora" and is marked New for thirty days.

To correct a built-in technique, add a corrected copy with the same `id`. An app that does not know a kind of step leaves that technique out and shows the rest. Phone builds need `EXPO_PUBLIC_API_URL` set to the website's address, or they only have the built-in library.

**New screens, paths, sounds or kinds of step, with a store release**

1. Raise `version` in `app.json` and commit.
2. Build both apps with `npx eas-cli build --platform all --profile production`. This needs an Expo account, and the Apple and Google developer accounts. Each build gets the next build number by itself.
3. Send them with `npx eas-cli submit`, try them in TestFlight and a Google Play test track, then release. Apple and Google review each version.

## Test builds

`.github/workflows/sankora-apps.yml` runs on every push. It checks the code, builds an Android app and an iPhone simulator app, and opens both. The Android file is on the run's page under Artifacts as `sankora-android-test`. Test builds open Plus without a payment (`EXPO_PUBLIC_PREVIEW=1`) and are signed with a public test key. Never upload one to a store, and never set that variable for a real build.

## Where data lives

- Vows, notes, journal pages and reviews stay on the device unless the person signs in. There are no analytics. A backup is text that the person copies and keeps.
- An account is optional: an emailed code, no password. Signing in keeps a copy of the vows and journal in Supabase and merges it with the person's other devices. Database rules let each account reach only its own rows (`supabase/migrations`, tested in `tests/database.test.ts`). People can delete the account and its copy on the account page.
- Card and UPI details are entered with Razorpay, Apple or Google. This app never receives them.
- On the web the app keeps a signed pass after a payment. The server checks it with Razorpay, so an edited or refunded pass stops working. The server stores nothing.

## Payments

- Web: Razorpay, a one-time payment for a month or a year. The price is set in `api/_lib.ts`, never by the browser.
- Android and iOS: store subscriptions through RevenueCat. `react-native-purchases` stays on version 11: version 12 dropped CocoaPods, which Expo SDK 58 still uses here.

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
