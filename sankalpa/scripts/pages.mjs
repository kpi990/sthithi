// Writes the policy pages as plain HTML, so stores, Razorpay and people without JavaScript can read them.
// Usage: node scripts/pages.mjs dist
import { mkdirSync, writeFileSync } from 'node:fs';
import { BUSINESS, complete } from '../src/business.ts';
import { DOC_IDS, DOC_LABELS, legal } from '../src/legal.ts';
import { PLANS } from '../src/plans.ts';

const out = process.argv[2] ?? 'dist', docs = legal(BUSINESS, PLANS, !!(process.env.EXPO_PUBLIC_SUPABASE_URL && process.env.EXPO_PUBLIC_SUPABASE_KEY));
const e = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
mkdirSync(out, { recursive: true });
for (const id of DOC_IDS) {
  const d = docs[id];
  const body = d.sections.map((x) => `<h2>${e(x.h)}</h2>${(x.p ?? []).map((t) => `<p>${e(t)}</p>`).join('')}${x.list ? `<ul>${x.list.map((t) => `<li>${e(t)}</li>`).join('')}</ul>` : ''}${(x.links ?? []).map((l) => `<p><a href="${e(l.url)}">${e(l.label)}</a></p>`).join('')}`).join('\n');
  writeFileSync(`${out}/${id}.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(d.title)} | Sankora</title><link rel="icon" href="/favicon.ico">
<style>body{margin:0;background:#FFF7F0;color:#3B1A0E;font:17px/1.6 system-ui,sans-serif}header{background:#B34700;color:#fff;padding:28px 20px}main,header div,footer{max-width:640px;margin:0 auto}main,footer{padding:12px 20px}h1{margin:8px 0 0;font-size:30px}h2{margin:28px 0 6px;font-size:21px}p{margin:8px 0;white-space:pre-line}a{color:#B34700}header a{color:#fff}li{margin:6px 0}footer{border-top:1px solid #F3DDCB;padding-bottom:40px}footer a{margin-right:18px;display:inline-block;padding:8px 0}</style></head>
<body><header><div><a href="/">Sankora</a><h1>${e(d.title)}</h1><p>${e(d.sub)}</p></div></header>
<main>${body}</main><footer>${DOC_IDS.filter((x) => x !== id).map((x) => `<a href="/${x}">${DOC_LABELS[x]}</a>`).join('')}</footer></body></html>
`);
}
if (!complete(BUSINESS)) console.warn('Business details are not all set. The contact page says so, and Plus cannot be bought.');
