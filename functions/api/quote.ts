/**
 * The quote endpoint — CLAUDE.md §7, and the only backend §2 permits.
 *
 * A Cloudflare Pages Function. Pages compiles /functions at the repo root
 * separately from the static Astro build in dist/, and serves this at
 * POST /api/quote. It does not import from src/, so the limits, extensions and
 * enquiry types below are duplicated rather than shared. `npm run test:quote`
 * fails if the two copies ever differ.
 *
 * What it does, in order: reject bots, validate attachments, email
 * sales@treteone.com with everything attached, and answer with a reference
 * number. It stores nothing (§7).
 *
 * ── Configuration required before this works ────────────────────────────────
 *   RESEND_API_KEY   secret. From resend.com; the sending domain must be
 *                    verified there (SPF/DKIM) or mail will be filed as spam.
 *   QUOTE_FROM       e.g. "Treteone <quotes@treteone.com>". Must be on the
 *                    verified domain — it is the envelope sender, not the
 *                    buyer's address. The buyer goes in Reply-To.
 *   QUOTE_TO         optional; defaults to sales@treteone.com.
 *
 * Set them in Cloudflare Pages → Settings → Environment variables.
 * With RESEND_API_KEY unset the endpoint returns a clear error and the form
 * tells the buyer to email directly, which is the correct failure: an enquiry
 * is never silently swallowed.
 *
 * ── On choosing a provider ──────────────────────────────────────────────────
 * Resend was picked because it is an HTTP API (SMTP is not available in the
 * Workers runtime), supports base64 attachments up to 40 MB, and needs no SDK.
 * Swapping it means rewriting sendEmail() and nothing else.
 */

interface Env {
  readonly RESEND_API_KEY?: string;
  readonly QUOTE_TO?: string;
  readonly QUOTE_FROM?: string;
}

/** The slice of the Pages Function context this handler uses. */
interface PagesContext {
  readonly request: Request;
  readonly env: Env;
}

/* ⚠ MUST MATCH src/data/quote.ts — LIMITS, ACCEPTED_EXTENSIONS and
   ENQUIRY_TYPES. Exported so scripts/test-quote-function.mjs can compare them;
   Pages only treats onRequest* exports as routes. */
export const LIMITS = {
  maxFiles: 5,
  maxFileBytes: 10 * 1024 * 1024,
  maxTotalBytes: 20 * 1024 * 1024,
  minSecondsBeforeSubmit: 3,
} as const;

export const ACCEPTED_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.heic',
  '.heif',
  '.xls',
  '.xlsx',
  '.csv',
];

export const ENQUIRY_TYPES = [
  'spare-part',
  'equipment',
  'machinery',
  'automation',
  'instrumentation',
  'other',
];

const DEFAULT_TO = 'sales@treteone.com';

/** Long enough for a full BOQ pasted into a note; short enough to stop abuse. */
const MAX_FIELD_CHARS = 8000;

/** The subject is a label, not a field dump: one line, readable in an inbox. */
const MAX_SUBJECT_SUMMARY_CHARS = 120;

/**
 * Room for the text fields and multipart framing on top of the attachments.
 * A body that declares itself larger than this is refused before it is read,
 * so it never fills the Worker's memory.
 */
const MAX_BODY_BYTES = LIMITS.maxTotalBytes + 1024 * 1024;

/**
 * public/_headers covers static files only. Cloudflare does not apply it to a
 * response a Function generates, so the function sends its own. Keep the policy
 * as strict as the site's: this page loads one stylesheet, its fonts and a
 * favicon, all from our own origin.
 */
const SECURITY_HEADERS = {
  'content-security-policy':
    "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'cache-control': 'no-store',
} as const;

/* -------------------------------------------------------------- messages */

/**
 * Only for the no-JavaScript confirmation page. These strings are duplicated
 * from src/i18n so the CJK glyph subset already covers them — if you change one
 * here, change it there too, or the Chinese will fall back to a system face.
 */
const MESSAGES = {
  en: {
    successTitle: 'Request received.',
    successBody: 'We have your enquiry and will reply to the contact you gave.',
    reference: 'Your reference',
    errorTitle: 'That did not send.',
    errorBody: (email: string) =>
      `Something went wrong at our end. Please email ${email} directly — your enquiry matters more than this form.`,
    back: 'Back to Treteone',
  },
  zh: {
    successTitle: '需求已收到。',
    successBody: '我们已收到您的询价，并会通过您提供的联系方式回复。',
    reference: '您的查询编号',
    errorTitle: '提交失败。',
    errorBody: (email: string) => `我们这边出现了问题。请直接发送邮件至 ${email}。`,
    back: 'Back to Treteone',
  },
} as const;

type Lang = keyof typeof MESSAGES;

/* --------------------------------------------------------------- helpers */

const text = (value: FormDataEntryValue | null): string =>
  typeof value === 'string' ? value.trim().slice(0, MAX_FIELD_CHARS) : '';

/** Collapses line breaks and runs of space, then trims to a subject's length. */
function subjectLine(value: string): string {
  const flat = value.replace(/[\s\u0000-\u001f\u007f]+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length > MAX_SUBJECT_SUMMARY_CHARS
    ? `${chars.slice(0, MAX_SUBJECT_SUMMARY_CHARS - 1).join('')}…`
    : flat;
}

/** TO-20260911-K7Q3M. Unambiguous alphabet: no O/0, no I/1. */
function reference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);

  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `TO-${today}-${suffix}`;
}

/**
 * The Workers runtime has a native encoder, measured at about a quarter of the
 * CPU time of the loop below (Dec 2026: a 3 MB photo, 103 ms down to 21 ms).
 * CPU time is the limit that matters here: a request that overruns it is
 * killed, and the enquiry with it. The loop stays for runtimes without it
 * (Node 22, which runs the tests); btoa() cannot take a whole megabyte at once.
 */
function toBase64(bytes: Uint8Array): string {
  const native = (bytes as Uint8Array & { toBase64?: () => string }).toBase64;
  if (typeof native === 'function') return native.call(bytes);

  const CHUNK = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

const extensionOf = (name: string): string => {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? '' : name.slice(dot).toLowerCase();
};

/* -- what a file really is ------------------------------------------------- */

const startsWith = (bytes: Uint8Array, signature: readonly number[], at = 0): boolean =>
  signature.every((byte, i) => bytes[at + i] === byte);

const ascii = (bytes: Uint8Array, from: number, to: number): string =>
  String.fromCharCode(...bytes.subarray(from, to));

/**
 * Does the content look like something we accept, whatever the name says?
 *
 * The name alone proves nothing: a program renamed drawing.pdf passed the
 * extension check and would have been emailed to staff. So the first bytes have
 * to belong to one of the accepted formats.
 *
 * Deliberately loose about WHICH accepted format. Phones save HEIC or WebP as
 * .jpg, and some systems export a table of text or HTML as .xls. Those are
 * honest files, and a rejected enquiry is worse than an untidy one (§8).
 * This is not a virus scan: a real Excel file can still carry macros.
 */
export function contentMatches(extension: string, bytes: Uint8Array): boolean {
  const office = extension === '.xls' || extension === '.xlsx';

  // ZIP (.xlsx) and OLE (.xls, and .xlsx with a password) — spreadsheets only.
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return office;
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return office;

  if (extension === '.csv' || office) {
    // Text, or a table exported as text: no NUL bytes, unless it is UTF-16
    // (which Excel writes, and which announces itself with a byte-order mark).
    // Programs are full of NULs; scripts announce themselves with "#!".
    const utf16 = startsWith(bytes, [0xff, 0xfe]) || startsWith(bytes, [0xfe, 0xff]);
    const sample = bytes.subarray(0, 4096);
    return utf16 || (!sample.includes(0) && !startsWith(bytes, [0x23, 0x21]));
  }

  // PDF readers accept a little junk before the header; so does this.
  if (extension === '.pdf') return ascii(bytes, 0, 1024).includes('%PDF-');

  // Any accepted image format, under any accepted image name.
  return (
    startsWith(bytes, [0xff, 0xd8, 0xff]) || // JPEG
    startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]) || // PNG
    ascii(bytes, 0, 4) === 'GIF8' ||
    (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') ||
    ascii(bytes, 4, 8) === 'ftyp' // HEIC, HEIF and AVIF
  );
}

const looksLikeEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );

/* --------------------------------------------------------------- replies */

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...SECURITY_HEADERS, 'content-type': 'application/json; charset=utf-8' },
  });
}

/**
 * Why a submission was refused. The browser script turns the code into the
 * page's own wording, in the page's language, from the data attributes
 * QuoteForm.astro renders. `message` is only for someone reading the raw reply.
 */
type Refusal = 'unreadable' | 'contact' | 'too-many' | 'bad-type' | 'too-large' | 'total' | 'not-sent';

/**
 * The no-JavaScript path. §7 forbids a redirect, so the POST answers with the
 * outcome directly. Plain, self-contained, and styled by a stylesheet served
 * from our own origin so the CSP needs no exception.
 *
 * The email_off comments keep Cloudflare's address obfuscation off this one
 * paragraph. It replaces an address with "[email protected]" until a script
 * restores it, and the visitor who sees this page is the one without scripts.
 */
function htmlResponse(
  lang: Lang,
  state: 'success' | 'error',
  ref: string | null,
  contactEmail: string,
  status: number,
): Response {
  const m = MESSAGES[lang];
  const title = state === 'success' ? m.successTitle : m.errorTitle;
  const body = state === 'success' ? m.successBody : m.errorBody(contactEmail);

  const html = `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/form-response.css">
</head>
<body class="state-${state}">
<main class="panel">
<h1>${escapeHtml(title)}</h1>
<p><!--email_off-->${escapeHtml(body)}<!--/email_off--></p>
${ref ? `<p class="ref">${escapeHtml(m.reference)} <b>${escapeHtml(ref)}</b></p>` : ''}
<p><a href="/${lang === 'zh' ? 'zh/' : ''}">${escapeHtml(m.back)}</a></p>
</main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: { ...SECURITY_HEADERS, 'content-type': 'text/html; charset=utf-8' },
  });
}

/* ----------------------------------------------------------------- email */

interface Attachment {
  readonly filename: string;
  readonly content: string;
}

async function sendEmail(
  env: Env,
  subject: string,
  bodyText: string,
  replyTo: string | null,
  attachments: readonly Attachment[],
): Promise<boolean> {
  const key = env.RESEND_API_KEY;
  const from = env.QUOTE_FROM;
  if (!key || !from) return false;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [env.QUOTE_TO ?? DEFAULT_TO],
        subject,
        text: bodyText,
        ...(replyTo ? { reply_to: replyTo } : {}),
        ...(attachments.length > 0 ? { attachments } : {}),
      }),
    });

    // The status only. The body could repeat the buyer's details, and logs are
    // not the place for them.
    if (!response.ok) console.error(`quote: the email provider answered ${response.status}`);
    return response.ok;
  } catch {
    // Provider unreachable. Uncaught, this became a bare Cloudflare error page
    // for anyone without JavaScript; now it is the ordinary "email us" message.
    console.error('quote: the email provider could not be reached');
    return false;
  }
}

/* --------------------------------------------------------------- handler */

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const contactEmail = env.QUOTE_TO ?? DEFAULT_TO;

  let lang: Lang = 'en';
  const refuse = (
    status: number,
    code: Refusal,
    message: string,
    extra: Record<string, string> = {},
  ): Response =>
    wantsJson
      ? jsonResponse({ ok: false, code, message, ...extra }, status)
      : htmlResponse(lang, 'error', null, contactEmail, status);

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return refuse(413, 'total', 'The submission is too large.');
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse(400, 'unreadable', 'Could not read the submission.');
  }

  lang = text(form.get('lang')) === 'zh' ? 'zh' : 'en';

  /* -- §7 spam: honeypot ------------------------------------------------- */
  // No person can see, tab to or hear this field. Anything in it is a bot, so
  // discard the submission and report success — a bot told it failed retries.
  if (text(form.get('company_url')) !== '') {
    const decoy = reference();
    return wantsJson
      ? jsonResponse({ ok: true, reference: decoy }, 200)
      : htmlResponse(lang, 'success', decoy, contactEmail, 200);
  }

  /* -- §7 spam: timing --------------------------------------------------- */
  // Deliberately NOT a rejection. A returning buyer with autofill can submit in
  // two seconds, and silently binning that enquiry is a far worse failure than
  // reading one spam email — §1. So a fast submission is flagged in the
  // subject line and a human decides. An absent stamp means no script ran,
  // which is normal and not suspicious.
  const stamp = Number(text(form.get('rendered_at')));
  const elapsedSeconds = Number.isFinite(stamp) && stamp > 0 ? (Date.now() - stamp) / 1000 : null;
  const suspiciouslyFast =
    elapsedSeconds !== null && elapsedSeconds < LIMITS.minSecondsBeforeSubmit;

  /* -- fields ------------------------------------------------------------ */

  const contact = text(form.get('contact'));
  if (contact === '') return refuse(422, 'contact', 'A contact is required.');

  // An unknown type is filed as "other", never refused: no enquiry is lost to a
  // mismatch between this list and the form's.
  const type = text(form.get('type'));

  const fields = {
    type: ENQUIRY_TYPES.includes(type) ? type : 'other',
    part: text(form.get('part')),
    manufacturer: text(form.get('manufacturer')),
    quantity: text(form.get('quantity')),
    notes: text(form.get('notes')),
    name: text(form.get('name')),
    contact,
  };

  /* -- §7 attachments, validated server side too ------------------------- */

  const uploads = form.getAll('files').filter((entry): entry is File => entry instanceof File);
  const files = uploads.filter((file) => file.size > 0);

  if (files.length > LIMITS.maxFiles) {
    return refuse(413, 'too-many', `No more than ${LIMITS.maxFiles} files.`);
  }

  let total = 0;
  for (const file of files) {
    total += file.size;
    if (!ACCEPTED_EXTENSIONS.includes(extensionOf(file.name))) {
      return refuse(415, 'bad-type', `${file.name} is not an accepted type.`, { file: file.name });
    }
    if (file.size > LIMITS.maxFileBytes) {
      return refuse(413, 'too-large', `${file.name} is too large.`, { file: file.name });
    }
  }
  if (total > LIMITS.maxTotalBytes) {
    return refuse(413, 'total', 'Attachments are too large in total.');
  }

  const attachments: Attachment[] = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!contentMatches(extensionOf(file.name), bytes)) {
      return refuse(415, 'bad-type', `${file.name} is not what its name says.`, { file: file.name });
    }
    attachments.push({ filename: file.name, content: toBase64(bytes) });
  }

  /* -- compose ----------------------------------------------------------- */

  const ref = reference();
  const summary = subjectLine(fields.part || fields.manufacturer || fields.type);
  const subject = `${suspiciouslyFast ? '[CHECK] ' : ''}${ref} — ${summary}`;

  const body = [
    `Reference:    ${ref}`,
    `Language:     ${lang}`,
    `Received:     ${new Date().toISOString()}`,
    suspiciouslyFast
      ? `⚠ Submitted ${elapsedSeconds?.toFixed(1)}s after the page loaded — may be automated. Judge before replying.`
      : null,
    '',
    `Type:         ${fields.type}`,
    `Part / desc:  ${fields.part || '—'}`,
    `Manufacturer: ${fields.manufacturer || '—'}`,
    `Quantity:     ${fields.quantity || '—'}`,
    '',
    `Name/company: ${fields.name || '—'}`,
    `Contact:      ${fields.contact}`,
    '',
    'Notes:',
    fields.notes || '—',
    '',
    `Attachments:  ${files.length === 0 ? 'none' : files.map((f) => f.name).join(', ')}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const sent = await sendEmail(
    env,
    subject,
    body,
    looksLikeEmail(fields.contact) ? fields.contact : null,
    attachments,
  );

  if (!sent) {
    // Configuration missing, or the provider refused. Never pretend it worked:
    // the form then tells the buyer to email directly, and the enquiry lives.
    return refuse(502, 'not-sent', MESSAGES[lang].errorBody(contactEmail));
  }

  return wantsJson
    ? jsonResponse({ ok: true, reference: ref }, 200)
    : htmlResponse(lang, 'success', ref, contactEmail, 200);
}
