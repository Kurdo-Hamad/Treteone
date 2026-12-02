/**
 * English copy — industries. Key authority for this module: the Chinese module
 * src/i18n/zh/industries.ts is typed against `typeof industries`, so a key added here and
 * missing there fails `astro check`.
 *
 * Deliberately NOT `as const`: values must widen to `string` so the Chinese
 * module can hold different text and still satisfy the same type.
 */
export const industries = {
  'meta.industries.title': 'Industries — Treteone',
  'meta.industries.description':
    'Industrial supply and sourcing for oil and gas, refining, power, cement, manufacturing, steel, mining, water and facilities.',

  // ---- design v3 (reference/design-v3/industries.html) --------------------
  'industries.hero.title': 'Industries',
  'industries.hero.lead': 'Nine sectors, each with its own operating conditions.',
  'industries.statement':
    'The same part behaves differently in slurry, in sour service and on a dusty kiln line. So we ask for the operating data that decides the answer, not only the part number.',
  'industries.sectors.heading': 'Sector by sector',
  /** The two facts on each row: the halves of the sector's spec line. */
  'industries.fact.asked': 'Usually asked for',
  'industries.fact.data': 'Data we ask for',
  'industries.closing.title': 'Sector not listed?',
  'industries.closing.body':
    'The operating data matters more than the sector name. Send it with the part and we will take it from there.',
};

export type IndustriesStrings = typeof industries;
