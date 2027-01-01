// The four policy pages, written once. The app shows them as screens and scripts/pages.mjs writes them
// as plain web pages. Keep the text true to the code: change both together.
import type { Business } from './business';
import type { PLANS } from './plans';

export const BRAND = {
  name: 'Sankora',
  tagline: 'Where Intention Meets Creation.',
  line: 'Ancient wisdom. Modern consciousness.',
  positioning: 'A modern manifestation and intentional-living platform inspired by Indian mythology, philosophy and timeless wisdom.',
  philosophy: 'The name is inspired by sankalpa, the power of conscious intention. Sankora brings ancient Indian wisdom into modern life, helping people turn their aspirations into purposeful thoughts, daily practices and meaningful actions.',
  // Each idea, and the part of the app where a person lives it.
  ideas: [
    { name: 'Intention', text: 'Know what you seek.', how: 'Put it into words as a vow.' },
    { name: 'Belief', text: 'Build conviction within.', how: 'Return to a story and a mantra each day.' },
    { name: 'Alignment', text: 'Bring your thoughts and actions together.', how: 'Take one small step every day.' },
    { name: 'Creation', text: 'Work towards the reality you envision.', how: 'Look back each week and adjust.' },
  ],
};
export type DocId = 'privacy' | 'terms' | 'refunds' | 'contact';
export type Section = { h: string; p?: string[]; list?: string[]; links?: { label: string; url: string }[] };
export type Doc = { id: DocId; title: string; sub: string; sections: Section[] };
export const DOC_IDS: DocId[] = ['privacy', 'terms', 'refunds', 'contact'];
export const DOC_LABELS: Record<DocId, string> = { privacy: 'Privacy policy', terms: 'Terms of use', refunds: 'Refund policy', contact: 'About and contact' };
export const UPDATED = '31 December 2026';

/** `accounts` is true in builds where people can sign in, so the policy always describes the app they have. */
export function legal(b: Business, plans: typeof PLANS, accounts: boolean): Record<DocId, Doc> {
  const who = b.name || 'The owner of Sankora', mail = b.email || 'the email address on the contact page', { month, year } = plans, known = Object.values(b).every(Boolean);
  const windows = [`${year.name} (${year.price}): within ${year.refundDays} days of paying.`, `${month.name} (${month.price}): within ${month.refundDays} days of paying.`];
  const ours = [{ label: 'Apple: request a refund', url: 'https://reportaproblem.apple.com' }, { label: 'Google Play: request a refund', url: 'https://support.google.com/googleplay/answer/15574897' }];
  return {
    privacy: {
      id: 'privacy', title: 'Privacy policy', sub: `Last updated ${UPDATED}`, sections: [
        { h: 'In short', p: [accounts ? 'Your vows, notes and journal stay on your device unless you choose to make an account. If you do, we keep a private copy so that you can get them back. There is no advertising and no tracking. If you buy Plus, we handle only what is needed for the payment.' : 'Your vows, notes and journal stay on your device. We never receive them. There are no accounts, no advertising and no tracking. If you buy Plus, we handle only what is needed for the payment.'] },
        { h: 'Who is responsible', p: [`${who} runs Sankora and decides how the information described here is used. You can write to ${mail}.`] },
        { h: 'What stays on your device', p: ['Your vows, notes, journal pages, practice days, reviews, focus areas, reminder time and Plus pass are saved in the app’s own storage or in your browser.', accounts ? 'If you do not sign in, we cannot read or recover them.' : 'We cannot read or recover them.', 'If you copy a backup, it contains your notes in readable text, so keep it somewhere private. If you back up your iPhone with Apple, that backup may include the app’s data.'] },
        ...(accounts ? [{ h: 'If you make an account', p: ['An account is optional. We keep your email address, the date you joined and a copy of your vows, notes, journal pages, practice days and reviews. We use them only to sign you in, send you sign-in codes and show your vows on your devices. We do not read your notes unless you ask us to look into a problem or the law requires it.', 'Your notes and journal can say a lot about your beliefs and feelings. Please leave out anything you would not want stored online.', 'The copy is stored by Supabase, a database service. Connections and stored data are encrypted, and each account can reach only its own vows and journal. The people who run the database could technically read them.', 'You can delete your account and its online copy at any time on the account page. Backups held by the service are removed on its own schedule.'] }] : []),
        { h: 'If you buy Plus on the web', p: ['Razorpay takes the payment. You give your phone number, email and card, UPI or bank details to Razorpay. We never receive your card, UPI PIN or bank password.', 'Razorpay shows us a payment record with the payment ID, amount, date, status, payment method, and your email and phone number. We use it to open Plus, restore it, give refunds, answer you and keep the accounts the law requires.', 'The app sends your payment ID to our server when it opens, to check that Plus is still valid. When you restore Plus, it also sends the email or phone number you type, which we compare with the payment record and do not store.'] },
        { h: 'If you subscribe on a phone', p: ['Apple or Google takes the payment. RevenueCat, a subscription service, tells the app whether your subscription is active, using a random ID and your purchase history. We do not receive your card details, and we do not send RevenueCat your name, vows or notes.'] },
        { h: 'Other information', list: ['Our hosting provider may record technical details of each visit to the web app, such as your IP address and browser, to keep the service running and secure. The phone app also asks our website for new techniques when it opens. That request says nothing about you or your vows.', 'If you write to us, we keep your message and contact details to answer you.', 'Reminders on a phone are set on the phone itself. If you choose “Add to Google Calendar” on the web, Google receives an event called “Daily practice” with its time, and nothing about your vow.'] },
        { h: 'Who receives information', p: [`Only the services named here: Razorpay, Apple, Google, RevenueCat${accounts ? ', Supabase' : ''} and our hosting provider, each for the purpose described. Some of them may store information outside India. We do not sell information or share it for advertising. We may have to give payment records to an authority when the law requires it.`] },
        { h: 'How long we keep it', p: [`We keep payment records for as long as tax and accounting law requires, and messages for as long as we need them to deal with your request.${accounts ? ' We keep your account until you delete it.' : ''} What is on your device stays until you erase it in Settings, clear your browser or remove the app. Erasing in Settings keeps your Plus pass; clearing your browser removes that too.`] },
        { h: 'Your choices and rights', p: [`You can ask what payment information or messages we hold about you, and ask us to correct or delete them. You can also withdraw a consent you gave. Write to ${mail}. We will answer within one month. We may need to keep records that the law requires.`, 'If you are not satisfied with our answer, you can complain to the Data Protection Board of India.'] },
        { h: 'Children', p: [`Only people aged 18 or over may ${accounts ? 'make an account or ' : ''}buy Plus. We do not knowingly collect information from children. If a child has made a payment, a parent or guardian can write to us and we will help.`] },
        { h: 'Security', p: ['Connections are encrypted, and payment records are checked on our server, not in your browser. No system is completely secure. If a breach affects your personal information, we will tell you and the authorities without delay, as the law requires.'] },
        { h: 'Changes', p: ['If we change this policy, we will change the date at the top. If a change means that we would collect more information, we will tell you in the app first.'] },
      ],
    },
    terms: {
      id: 'terms', title: 'Terms of use', sub: `Last updated ${UPDATED}`, sections: [
        { h: 'The agreement', p: [`These terms are between you and ${who}. By using Sankora you agree to them. If you do not agree, please do not use the app.`] },
        { h: 'What Sankora is', p: ['Sankora helps you choose an intention, practise it daily and look back on it, using guided exercises and stories and mantras from Indian traditions. Mantras and devotional practices are optional.', 'It does not promise that a wish will come true. Paying does not change your chances. It is not medical, psychological, financial or legal advice. Please see a qualified person for those.', 'The stories are short retellings and traditions differ. If a teacher or elder has guided you, follow them.'] },
        { h: 'Who can use it', p: [`You must be 18 or over to ${accounts ? 'make an account or ' : ''}buy Plus. If you are under 18, use the free app only with the agreement of a parent or guardian.`] },
        { h: 'Plus and prices', list: [`On the web, Plus costs ${year.price} for ${year.days} days or ${month.price} for ${month.days} days. You pay once. It does not renew by itself.`, 'On Android and iPhone, Plus is a subscription. The store shows its price before you confirm. It renews automatically until you cancel it in your App Store or Google Play settings, at least 24 hours before the current period ends.', 'Plus opens as soon as the payment is confirmed. Nothing is shipped.', 'A purchase on the web opens Plus on the web only, and a store purchase opens it only in that store’s app.', 'When Plus ends, vows you have already made stay with you and you can finish them.'] },
        { h: 'Refunds', p: ['The refund policy is part of these terms.'] },
        { h: 'Your data and backups', p: [accounts ? 'Without an account, your vows and journal are saved only on your device and we cannot recover them if it is lost. With an account, we keep a copy, but please keep your own backup of anything you cannot afford to lose. Keep your email secure, because anyone who can read it can sign in.' : 'Your vows and journal are saved only on your device, so you are responsible for keeping a backup. We cannot recover them if the device is lost or your browser is cleared.'] },
        { h: 'Fair use', p: ['Please do not copy or resell the app’s text and artwork, interfere with the service, or try to open Plus without paying. We may close a Plus pass that was obtained by fraud. Traditional mantras belong to everyone; these terms do not limit them.'] },
        { h: 'If something goes wrong', p: ['We work to keep the app available and correct, but we cannot promise that it will never fail. As far as the law allows, our total responsibility to you is limited to what you paid for Plus in the 12 months before the problem. Nothing in these terms limits the rights that consumer law gives you or responsibility that the law does not allow us to limit.'] },
        { h: 'Changes', p: ['We may change these terms. We will change the date at the top, and a change will not reduce what you have already paid for.'] },
        { h: 'Law and disputes', p: ['Indian law applies. Please write to us first, so that we can try to settle the matter. You can also go to a consumer commission or court that has authority where you live, or call the National Consumer Helpline on 1915.'] },
        { h: 'App stores', p: ['If you downloaded the app from Apple or Google, their terms also apply. They are not responsible for the app or its support, but Apple may enforce these terms against you for the iPhone app.'] },
      ],
    },
    refunds: {
      id: 'refunds', title: 'Refund policy', sub: `Last updated ${UPDATED}`, sections: [
        { h: 'If you paid on the web', p: ['You can have a full refund for any reason if you ask in time:'], list: windows },
        { h: 'After that time', p: ['We do not refund the unused part of a pass. We still give a full refund at any time if you were charged twice, if you paid and Plus never opened, if you did not authorise the payment, or if a fault of ours kept Plus from working and we could not fix it. Your rights under consumer law always apply.'] },
        { h: 'How to ask', p: [`Write to ${mail} from the email you paid with, or include the phone number you paid with. Give your payment ID, which starts with pay_ and is in your Razorpay receipt and on the Plus screen. You do not need to give a reason.`] },
        { h: 'What happens next', list: ['We reply within 48 hours.', 'We send an approved refund to Razorpay within 3 working days of your request.', 'The money goes back to the card, UPI or bank account you paid with. Razorpay says this usually takes 7 to 10 working days, depending on your bank.', 'There is no cancellation charge.', 'Plus closes when the refund is made. Your vows and journal stay on your device, and you can finish the vows you have started.'] },
        { h: 'If you subscribed on iPhone', p: ['Apple decides and pays refunds for App Store purchases. We cannot make them for you. Ask Apple with the link below.'], links: [ours[0]] },
        { h: 'If you subscribed on Android', p: [`Within 48 hours, ask Google Play with the link below. After that, if you are on a yearly plan, write to us within ${year.refundDays} days of the charge with your Google Play order number, which starts with GPA. For a monthly plan, and for a yearly plan after ${year.refundDays} days, we refund only for the reasons listed under “After that time”.`], links: [ours[1]] },
        { h: 'Stopping a renewal', p: ['A web pass never renews, so there is nothing to cancel. Cancel a phone subscription in your App Store or Google Play settings. Removing the app does not cancel it. After you cancel, Plus stays open until the period you paid for ends.'] },
        { h: 'If you are not satisfied', p: ['Write to the grievance officer named on the contact page. You can also call the National Consumer Helpline on 1915.'] },
      ],
    },
    contact: {
      id: 'contact', title: 'About and contact', sub: 'Who we are and how to reach us', sections: [
        { h: 'About Sankora', p: [`${BRAND.tagline} ${BRAND.line}`, BRAND.positioning, BRAND.philosophy, 'You make a vow, called a sankalpa, and keep it for 11, 21 or 41 days with a story and a mantra from Indian traditions. Guided practices and a journal go with it. Sankora works on Android, iPhone and the web.'] },
        { h: 'What we believe', list: BRAND.ideas.map((x) => `${x.name}: ${x.text} ${x.how}`) },
        { h: 'Contact us', p: known ? [b.name, b.address, `Email: ${b.email}`, `Phone: ${b.phone}`] : ['Our contact details will be published here before Plus goes on sale.'], links: known ? [{ label: 'Write to us', url: `mailto:${b.email}` }, { label: 'Call us', url: `tel:${b.phone.replace(/[^+\d]/g, '')}` }] : undefined },
        { h: 'Complaints', p: [...(known ? [`Grievance officer: ${b.officer}. Use the email or phone number above.`] : []), 'We confirm that we have received a complaint within 48 hours and give it a number you can follow. We resolve it within one month.'] },
        { h: 'Prices', list: ['Free: twenty guided techniques, the daily ritual, your journal, three paths and one vow of 11 days at a time.', `Plus on the web: ${year.price} for one year or ${month.price} for one month. You pay once.`, 'Plus on Android and iPhone: a yearly or monthly subscription at the price shown in the store.'] },
        { h: 'If you are in distress', p: ['We are not a crisis service. In India you can call Tele MANAS free on 14416, at any time. In an emergency, call 112.'], links: [{ label: 'Call 14416', url: 'tel:14416' }] },
      ],
    },
  };
}
