/**
 * English copy — sourcing. Key authority for this module: the Chinese module
 * src/i18n/zh/sourcing.ts is typed against `typeof sourcing`, so a key added here and
 * missing there fails `astro check`.
 *
 * Deliberately NOT `as const`: values must widen to `string` so the Chinese
 * module can hold different text and still satisfy the same type.
 */
export const sourcing = {
  'meta.sourcing.title': 'Hard-to-find and obsolete parts — Treteone',
  'meta.sourcing.description':
    'Obsolete, discontinued and unmarked industrial parts. Send a part number, a nameplate photo or a BOQ and we investigate it. How an enquiry is handled, in five steps.',

  // ---- /sourcing page head (approved mockup, #v-sourcing) -----------------
  'sourcing.page.title': 'How a part with no working reference gets traced.',
  'sourcing.page.lead':
    'An enquiry usually reaches us after the obvious routes have failed. The work is methodical rather than mysterious: establish what the item actually is, then establish who still makes something that satisfies the same duty.',

  // ---- the four definition blocks -----------------------------------------
  'sourcing.def.superseded.title': 'Superseded references',
  'sourcing.def.superseded.body':
    'Manufacturers renumber, and ranges move between brands after an acquisition. A reference that returns nothing today was often valid two or three revisions ago, and the current equivalent is usually reachable from the original.',
  'sourcing.def.nameplate.title': 'Nameplate data',
  'sourcing.def.nameplate.body':
    'Frame size, rating, serial and build code carry more information than the part number alone. A legible photograph of the plate is often enough to rebuild a specification from scratch.',
  'sourcing.def.equivalents.title': 'Form, fit and function',
  'sourcing.def.equivalents.body':
    'Where the original is genuinely gone, the question becomes which current product matches the mounting, the duty and the materials. Those are quoted as equivalents and labelled as such, never as the original.',
  'sourcing.def.documentation.title': 'Documentation',
  'sourcing.def.documentation.body':
    'Datasheets, test certificates and material certificates are supplied where the manufacturer issues them. Where they cannot be obtained, we say so before you order, not after.',

  // ---- navy "what to send" band -------------------------------------------
  'sourcing.what.title': 'Send whatever you have.',
  'sourcing.what.lead':
    'There is no minimum. A single blurred nameplate and a four-hundred-line bill of quantities go to the same team.',
  'sourcing.what.cta': 'Start an enquiry',
  'sourcing.what.reference': 'Part number or manufacturer reference, superseded or not',
  'sourcing.what.nameplate': 'Equipment model, serial number and a nameplate photo',
  'sourcing.what.drawing': 'Datasheet, drawing, P&ID extract or PDF',
  'sourcing.what.boq': 'Excel bill of quantities or a multi-line list',
  'sourcing.what.description': 'A written description, if that is all there is',

  // ---- five-step process (ProcessSteps) -----------------------------------
  'process.title': 'After you send it',
  /** n is the step number ("1"). */
  'process.stepLabel': (n: string) => `Step ${n}`,

  // ---- design v3 (reference/design-v3/sourcing.html) ----------------------
  'sourcing.hero.title': 'Hard-to-find parts',
  'sourcing.hero.lead': 'Obsolete, discontinued and unmarked. Traced from whatever you have.',
  'sourcing.statement':
    'Most enquiries reach us after the usual suppliers have said no. We first establish exactly what the item is, then who still makes it, or something that does the same job.',
  'sourcing.check.heading': 'What we check',
};

export type SourcingStrings = typeof sourcing;
