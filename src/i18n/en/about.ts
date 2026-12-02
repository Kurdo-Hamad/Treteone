/**
 * English copy — about. Key authority for this module: the Chinese module
 * src/i18n/zh/about.ts is typed against `typeof about`, so a key added here and
 * missing there fails `astro check`.
 *
 * Deliberately NOT `as const`: values must widen to `string` so the Chinese
 * module can hold different text and still satisfy the same type.
 */
export const about = {
  'meta.about.title': 'About — Treteone',
  'meta.about.description':
    'Treteone is an industrial supply and sourcing company in Guangzhou, China. How we work, what we supply and our company details.',

  // ---- "How we work": five rows (RowList) ------------------------------------------
  'about.def.specification.title': 'We work from the specification',
  'about.def.specification.body':
    'Part numbers, equipment models and datasheets, not product names typed into a search box.',
  'about.def.brandNeutral.title': 'Not tied to one brand',
  'about.def.brandNeutral.body':
    'We quote the manufacturer that fits the duty, rather than the one we happen to represent.',
  'about.def.hardToFind.title': 'Hard-to-find is routine',
  'about.def.hardToFind.body':
    'Obsolete and discontinued components are ordinary work here, not a special request.',
  'about.def.oneChannel.title': 'One channel, whole scope',
  'about.def.oneChannel.body':
    'A single item and a full bill of quantities go through the same team and the same contact.',
  'about.def.documentation.title': 'Documentation where it exists',
  'about.def.documentation.body':
    'Certificates and datasheets are supplied when the manufacturer issues them, and their absence is stated upfront.',

  // ---- design v3 (reference/design-v3/about.html) -------------------------
  'about.hero.title': 'About',
  'about.hero.lead': 'An industrial supply and sourcing company in Guangzhou, China.',
  /** name is company.registeredName — never typed here. */
  'about.statement': (name: string) =>
    `${name} is a registered trading company in Guangzhou, Guangdong Province, China. We supply parts and equipment to plants worldwide, working from the part number, the drawing or the photograph.`,
  'about.work.heading': 'How we work',

  // Company details band (DetailsBand.astro). Values come from company.ts.
  'about.details.heading': 'Company details',
  'about.details.note': 'The same details appear at the foot of every page.',
  'about.details.name': 'Registered name',
  'about.details.office': 'Office',
  /** The label over the address in Chinese script — Chinese in both languages. */
  'about.details.officeZh': '办公地址',
  'about.details.contact': 'Contact',
  'about.details.phoneNote': '(phone and WhatsApp)',

  'about.closing.title': 'Send a part number.',
  'about.closing.body':
    'A single item and a full bill of quantities go through the same team. Only a way to reach you is required.',
};

export type AboutStrings = typeof about;
