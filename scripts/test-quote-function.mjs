/**
 * Exercises the quote endpoint — CLAUDE.md §7: "The only conversion point on
 * the site. It must work."
 *
 *   npm run test:quote
 *
 * Calls functions/api/quote.ts directly. Node provides the same globals the
 * Workers runtime does (Request, Response, FormData, File, crypto, btoa), and
 * the one outbound call — to the email provider — is stubbed, so this runs
 * offline and sends nothing.
 *
 * It does not replace a real deploy test: it cannot prove Cloudflare routes
 * /api/quote, nor that the provider accepts the mail. It proves the logic.
 */
import {
  ACCEPTED_EXTENSIONS,
  ENQUIRY_TYPES,
  LIMITS,
  onRequestPost,
} from '../functions/api/quote.ts';
import * as site from '../src/data/quote.ts';

const ENV = { RESEND_API_KEY: 'test-key', QUOTE_FROM: 'Treteone <q@treteone.com>' };
let lastEmail = null;
let providerDown = false;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('resend.com')) {
    if (providerDown) throw new TypeError('network unreachable');
    lastEmail = JSON.parse(init.body);
    return new Response('{}', { status: 200 });
  }
  return realFetch(url, init);
};

const post = (fields, { json = true, files = [] } = {}) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  for (const f of files) fd.append('files', f);
  return new Request('https://treteone.com/api/quote', {
    method: 'POST', body: fd,
    headers: json ? { accept: 'application/json' } : { accept: 'text/html' },
  });
};

const file = (name, bytes) => new File([new Uint8Array(bytes)], name);
/** A file whose first bytes are `head`: text, or a list of byte values. */
const fileOf = (name, head, pad = 2048) =>
  new File([typeof head === 'string' ? head : new Uint8Array(head), new Uint8Array(pad).fill(65)], name);
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const EXE = [0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00];
const ZIP = [0x50, 0x4b, 0x03, 0x04];
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const base = { contact: 'buyer@plant.com', part: 'SKF 6205-2RS', lang: 'en',
               rendered_at: String(Date.now() - 30_000) };

const results = [];
const check = (label, pass, detail = '') => {
  results.push(pass);
  console.log(`  ${pass ? 'PASS' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}`);
};

// 1. happy path
lastEmail = null;
let r = await onRequestPost({ request: post(base), env: ENV });
let body = await r.json();
check('happy path returns 200 + reference', r.status === 200 && body.ok === true
  && /^TO-\d{8}-[A-HJ-NP-Z2-9]{5}$/.test(body.reference ?? ''), body.reference);
check('  reply-to set to the buyer', lastEmail?.reply_to === 'buyer@plant.com');
check('  subject carries the reference', String(lastEmail?.subject).includes(body.reference));
check('  no [CHECK] flag on a normal submission', !String(lastEmail?.subject).includes('[CHECK]'));

// 2. honeypot -> looks successful, sends nothing
lastEmail = null;
r = await onRequestPost({ request: post({ ...base, company_url: 'http://spam.example' }), env: ENV });
body = await r.json();
check('honeypot: reports success', r.status === 200 && body.ok === true);
check('  honeypot: sends no email', lastEmail === null);

// 3. fast submission -> still sent, flagged
lastEmail = null;
r = await onRequestPost({ request: post({ ...base, rendered_at: String(Date.now() - 500) }), env: ENV });
check('fast submission is delivered, not dropped', (await r.json()).ok === true && lastEmail !== null);
check('  fast submission flagged [CHECK]', String(lastEmail?.subject).startsWith('[CHECK]'));

// 4. missing contact
r = await onRequestPost({ request: post({ ...base, contact: '' }), env: ENV });
check('missing contact rejected 422', r.status === 422);

// 5. attachment rules
r = await onRequestPost({ request: post(base, { files: Array.from({length: 6}, (_, i) => file(`d${i}.pdf`, 10)) }), env: ENV });
check('6 files rejected 413', r.status === 413);
r = await onRequestPost({ request: post(base, { files: [file('virus.exe', 10)] }), env: ENV });
check('.exe rejected 415', r.status === 415);
r = await onRequestPost({ request: post(base, { files: [file('big.pdf', 11 * 1024 * 1024)] }), env: ENV });
check('11 MB single file rejected 413/415', r.status === 415 || r.status === 413);
r = await onRequestPost({ request: post(base, { files: Array.from({length: 3}, (_, i) => file(`b${i}.pdf`, 8 * 1024 * 1024)) }), env: ENV });
check('24 MB total rejected 413', r.status === 413);

// 6. a valid attachment really is attached, base64
lastEmail = null;
r = await onRequestPost({ request: post(base, { files: [fileOf('nameplate.jpg', JPEG)] }), env: ENV });
check('valid attachment accepted', (await r.json()).ok === true);
check('  attachment base64-encoded and named', lastEmail?.attachments?.[0]?.filename === 'nameplate.jpg'
  && typeof lastEmail?.attachments?.[0]?.content === 'string'
  && lastEmail.attachments[0].content.length > 2000);

// 7. unconfigured -> fails loudly, never pretends
r = await onRequestPost({ request: post(base), env: {} });
body = await r.json();
check('unconfigured returns 502, not a fake success', r.status === 502 && body.ok === false);
check('  error names the fallback address', String(body.message).includes('sales@treteone.com'));

// 8. no-JS path returns HTML with the reference
lastEmail = null;
r = await onRequestPost({ request: post(base, { json: false }), env: ENV });
const html = await r.text();
check('no-JS path returns HTML', r.headers.get('content-type').includes('text/html'));
check('  no-JS HTML shows a reference', /TO-\d{8}-[A-HJ-NP-Z2-9]{5}/.test(html));
check('  no-JS HTML is not a redirect', r.status === 200);
check('  no-JS HTML links our own stylesheet', html.includes('/form-response.css'));

// 9. zh route gets Chinese
r = await onRequestPost({ request: post({ ...base, lang: 'zh' }, { json: false }), env: ENV });
const zh = await r.text();
check('zh no-JS page is Chinese + lang attr', zh.includes('需求已收到') && zh.includes('lang="zh-CN"'));

// 10. the content has to match, not just the name
const status = async (f) => {
  lastEmail = null;
  return (await onRequestPost({ request: post(base, { files: [f] }), env: ENV })).status;
};
for (const [label, f] of [
  ['program renamed .pdf', fileOf('drawing.pdf', EXE)],
  ['program renamed .jpg', fileOf('photo.jpg', EXE)],
  ['program renamed .csv', fileOf('list.csv', EXE)],
  ['program renamed .xlsx', fileOf('list.xlsx', EXE)],
  ['ZIP archive renamed .jpg', fileOf('photo.jpg', ZIP)],
  ['shell script renamed .csv', fileOf('list.csv', '#!/bin/sh\nrm -rf /\n')],
  ['web page renamed .png', fileOf('photo.png', '<!doctype html><script>')],
]) {
  check(`${label} rejected 415`, (await status(f)) === 415 && lastEmail === null);
}
for (const [label, f] of [
  ['real PDF', fileOf('drawing.pdf', '%PDF-1.7\n')],
  ['PDF with bytes before its header', fileOf('drawing.pdf', '\r\n\r\n%PDF-1.4\n')],
  ['PNG', fileOf('photo.png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  ['GIF', fileOf('photo.gif', 'GIF89a')],
  ['WebP', fileOf('photo.webp', 'RIFF1234WEBPVP8 ')],
  ['HEIC', fileOf('photo.heic', [0, 0, 0, 0x18, ...Buffer.from('ftypheic')])],
  ['HEIC that a phone named .JPG', fileOf('IMG_0001.JPG', [0, 0, 0, 0x18, ...Buffer.from('ftypheic')])],
  ['Excel .xlsx', fileOf('list.xlsx', ZIP)],
  ['Excel .xls', fileOf('list.xls', OLE)],
  ['password-protected .xlsx', fileOf('list.xlsx', OLE)],
  ['table exported as .xls text', fileOf('list.xls', '<table><tr><td>SKF</td></tr></table>')],
  ['CSV', fileOf('list.csv', 'part,qty\r\n6205,4\r\n')],
  ['CSV in Chinese (GBK)', fileOf('list.csv', [0xd0, 0xcd, 0xba, 0xc5, 0x2c, 0x31, 0x0d, 0x0a])],
  ['CSV in UTF-16', fileOf('list.csv', [0xff, 0xfe, 0x61, 0x00, 0x2c, 0x00])],
]) {
  check(`${label} accepted`, (await status(f)) === 200 && lastEmail?.attachments?.length === 1);
}

// 11. a refusal carries a code the page can translate
r = await onRequestPost({ request: post({ ...base, lang: 'zh' }, { files: [file('图纸.dwg', 10)] }), env: ENV });
body = await r.json();
check('refusal carries a code and the file name', body.code === 'bad-type' && body.file === '图纸.dwg');

// 12. provider unreachable -> a proper answer on both paths, never an exception
providerDown = true;
r = await onRequestPost({ request: post(base), env: ENV });
check('provider down: JSON says not sent, 502', r.status === 502 && (await r.json()).code === 'not-sent');
r = await onRequestPost({ request: post(base, { json: false }), env: ENV });
const downPage = await r.text();
check('provider down: no-JS page names the address', r.status === 502 && downPage.includes('sales@treteone.com'));
check('  and Cloudflare is told not to hide it', /<!--email_off-->[^<]*sales@treteone\.com[^<]*<!--\/email_off-->/.test(downPage));
providerDown = false;

// 13. subject and type are tidied
lastEmail = null;
await onRequestPost({ request: post({ ...base, part: `line one\r\nBcc: x@example.com ${'x'.repeat(5000)}` }), env: ENV });
check('subject is one short line', !/[\r\n]/.test(lastEmail.subject) && lastEmail.subject.length < 180, `${lastEmail.subject.length} chars`);
check('  the full text is still in the email', lastEmail.text.includes('x'.repeat(5000)));
await onRequestPost({ request: post({ ...base, type: '<b>nonsense</b>' }), env: ENV });
check('unknown type is filed as "other"', /^Type: +other$/m.test(lastEmail.text));
await onRequestPost({ request: post({ ...base, type: 'equipment' }), env: ENV });
check('known type is kept', /^Type: +equipment$/m.test(lastEmail.text));

// 14. security headers travel with the function's own page
r = await onRequestPost({ request: post(base, { json: false }), env: ENV });
check('no-JS page sends security headers', r.headers.get('x-frame-options') === 'DENY'
  && r.headers.get('x-content-type-options') === 'nosniff'
  && (r.headers.get('content-security-policy') ?? '').includes("default-src 'none'"));

// 15. an oversized body is refused before it is read
r = await onRequestPost({
  request: {
    headers: new Headers({ accept: 'application/json', 'content-length': String(90 * 1024 * 1024) }),
    formData: () => { throw new Error('the body was read'); },
  },
  env: ENV,
});
check('90 MB body refused unread, 413', r.status === 413 && (await r.json()).code === 'total');

// 16. the two copies of the rules agree (functions/ and src/data/quote.ts)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
check('limits match src/data/quote.ts', same(LIMITS, site.QUOTE_LIMITS));
check('extensions match src/data/quote.ts', same(ACCEPTED_EXTENSIONS, site.ACCEPTED_EXTENSIONS));
check('enquiry types match src/data/quote.ts', same(ENQUIRY_TYPES, site.enquiryTypes.map((t) => t.slug)));

console.log(`\n  ${results.filter(Boolean).length}/${results.length} passed`);
process.exit(results.every(Boolean) ? 0 : 1);
