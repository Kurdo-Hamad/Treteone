/**
 * English copy — products. Key authority for this module: the Chinese module
 * src/i18n/zh/products.ts is typed against `typeof products`, so a key added here and
 * missing there fails `astro check`.
 *
 * Deliberately NOT `as const`: values must widen to `string` so the Chinese
 * module can hold different text and still satisfy the same type.
 */
export const products = {
  // One title and description per route (§3).
  'meta.products.title': 'Products — Treteone',
  'meta.products.description':
    'Twelve industrial product categories sourced from Guangzhou: automation, instrumentation, electrical, motors and drives, pumps, compressors, valves, MRO spares and more.',

  // ---- photo scope band on /products (PhotoScopeBand) ---------------------
  'scope.band.title': 'From one component to a complete system',

  // ---- design v3 (reference/design-v3/products.html) ----------------------
  'products.hero.title': 'Products',
  'products.hero.lead': 'Twelve categories, from a single bearing to a complete production line.',
  'products.statement':
    'Nothing is held in stock. Every line is quoted against the specification you send: a part number, a nameplate photograph, a datasheet or a whole list.',
  'products.statement.trace': 'How we trace a part',
  'products.categories.heading': 'Categories',
  'products.categories.note': 'Not sure where your item fits? Send the part number and we will place it.',
  'products.closing.title': 'Send a part number.',
  'products.closing.body':
    'Or a nameplate photo, a datasheet or a whole list. Only a way to reach you is required. You get a reference number straight away.',
};

export type ProductsStrings = typeof products;
