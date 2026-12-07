/**
 * English copy — common. Key authority for this module: the Chinese module
 * src/i18n/zh/common.ts is typed against `typeof common`, so a key added here and
 * missing there fails `astro check`.
 *
 * Deliberately NOT `as const`: values must widen to `string` so the Chinese
 * module can hold different text and still satisfy the same type.
 */
export const common = {
  // ---- document -----------------------------------------------------------
  'site.name': 'Treteone',
  'site.title': 'Treteone — Industrial supply and sourcing',
  'site.description':
    'Industrial supply and sourcing from Guangzhou, China. Spare parts, equipment and machinery for plants that cannot stop. Send a part number, a photo or a whole list.',

  // ---- header -------------------------------------------------------------
  'nav.label': 'Primary',
  'nav.products': 'Products',
  'nav.industries': 'Industries',
  'nav.sourcing': 'Sourcing',
  'nav.brands': 'Brands',
  'nav.about': 'About',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  /** Visible label of the Menu button below 900px (design v3). */
  'nav.menu': 'Menu',
  'nav.skip': 'Skip to main content',
  'nav.homeShort': 'Home',

  'lang.switchTo': (label: string) => `Switch to ${label}`,

  // ---- calls to action ----------------------------------------------------
  'cta.quote': 'Request a quote',
  /** Short form of cta.quote, for the header pill on phones. */
  'cta.quoteShort': 'Quote',
  'cta.whatsapp': 'WhatsApp',

  // ---- 404 page (src/pages/404.astro, zh/404.astro) -------------------------
  'notFound.meta.title': 'Page not found — Treteone',
  'notFound.meta.description': 'The page you asked for is not on treteone.com.',
  'notFound.title': 'This page is not here.',
  'notFound.lead': 'The address may be mistyped, or the page may have moved. Start from the homepage, or send the part number and we will take it from there.',
  'notFound.home': 'Back to the homepage',

  // ---- image placeholder (ImagePlaceholder.astro) -------------------------
  // Every photography slot shows this until the real photograph is supplied.
  'placeholder.image': 'Image',
  'placeholder.label': (subject: string) => `Photograph to come: ${subject}`,

  // ---- footer -------------------------------------------------------------
  'footer.tagline': 'Industrial supply and sourcing, from Guangzhou to plants worldwide.',
  'footer.email': 'Email',
  'footer.phone': 'Phone · WhatsApp',
  'footer.call': 'Phone',
  'footer.pages': 'Pages',
  'footer.office': 'Office',
  'footer.top': 'Back to top',
  'footer.rights': (year: number, name: string) => `© ${year} ${name}`,
};

export type CommonStrings = typeof common;
