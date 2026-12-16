/**
 * English copy — privacy. Key authority for this module: the Chinese module
 * src/i18n/zh/privacy.ts is typed against `typeof privacy`, so a key added here
 * and missing there fails `astro check`.
 *
 * Every line describes what the site really does (functions/api/quote.ts,
 * src/scripts/shrink-photo.ts, the hosting in CLAUDE.md §10). If one of those
 * changes, for example a new email provider or analytics, change this too.
 *
 * ⚠ Not reviewed by a lawyer. "keep" and "choices" are promises the company
 * makes, not facts about the code: the client must agree to them.
 */
export const privacy = {
  'meta.privacy.title': 'Privacy — Treteone',
  'meta.privacy.description':
    'What Treteone receives when you send an enquiry, where it goes and how to have it deleted.',

  'privacy.hero.title': 'Privacy',
  'privacy.hero.lead': 'What we receive when you send an enquiry, and where it goes.',
  'privacy.heading': 'What happens to your enquiry',

  'privacy.receive.title': 'What we receive',
  'privacy.receive.body':
    'What you type into the quote form and the files you attach. Only a way to reach you is required. Your name, your company and everything else are optional.',
  'privacy.photos.title': 'Photographs',
  'privacy.photos.body':
    'Large photographs are made smaller in your browser before they are sent. This also removes hidden details, such as where the photograph was taken. Smaller photographs and other files are sent as they are.',
  'privacy.use.title': 'What we use it for',
  'privacy.use.body': 'To understand what you need, to price it and to reply to you.',
  'privacy.where.title': 'Where it goes',
  'privacy.where.body': (email: string) =>
    `The form sends your enquiry as an email to ${email}. This website keeps no copy. Three companies carry it for us: Cloudflare runs the website, Resend delivers the email and Namecheap runs our mailbox. They may handle it outside your country.`,
  'privacy.keep.title': 'How long we keep it',
  'privacy.keep.body':
    'Your enquiry stays in our mailbox while we are dealing with it and for our business records afterwards.',
  'privacy.tracking.title': 'Cookies and tracking',
  'privacy.tracking.body':
    'This website uses no advertising and no visitor tracking, and sets no cookies of its own. Cloudflare handles technical details such as your IP address in order to deliver and protect the site.',
  'privacy.whatsapp.title': 'WhatsApp',
  'privacy.whatsapp.body':
    'If you write to us on WhatsApp, WhatsApp handles your messages under its own privacy policy.',
  'privacy.choices.title': 'Your choices',
  'privacy.choices.body': (email: string) =>
    `Write to ${email} to ask what we hold about you, or to have it corrected or deleted.`,
};

export type PrivacyStrings = typeof privacy;
