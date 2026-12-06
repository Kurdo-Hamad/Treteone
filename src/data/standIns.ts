import type { ImageMetadata } from 'astro';
import type { UIKey } from '~/i18n/ui';

import hero01 from '~/assets/hero/hero-01.jpg';
import hero02 from '~/assets/hero/hero-02.jpg';
import hero03 from '~/assets/hero/hero-03.jpg';
import hero04 from '~/assets/hero/hero-04.jpg';
import hero05 from '~/assets/hero/hero-05.jpg';
import automation from '~/assets/products/automation-control.jpg';
import consumables from '~/assets/products/industrial-consumables.jpg';
import machinery from '~/assets/products/industrial-machinery.jpg';
import pumps from '~/assets/products/pumps.jpg';
import transport from '~/assets/sourcing/plate.jpg';
import completeSystem from '~/assets/scope/complete-system.jpg';

/**
 * Licensed stock photographs chosen by the client, Dec 2026
 * (src/assets/STAND-INS.md). They replaced the Unsplash stand-ins.
 *
 * They let the design be reviewed with real imagery. None of them shows
 * Treteone, so before launch either replace the files with Treteone's own
 * photographs (same filenames, nothing else changes) or set
 * SHOW_STAND_INS to false, which puts every slot back to its labelled
 * placeholder (CLAUDE.md §12).
 *
 * The images are files in this repo, processed by astro:assets and served
 * from the site's own domain. Nothing is fetched from another host at run
 * time; that host is not guaranteed to load in mainland China (§10).
 *
 * Keyed by the slot's subject key, so each photograph is chosen for the slot
 * it fills. Rendered with alt="" because a stand-in does not show what the
 * subject describes; the surrounding text carries the meaning.
 *
 * "Treteone office, Liwan District" deliberately has no stand-in: a stock
 * photograph presented as the company's own office is exactly what §1's
 * "are these people real?" check catches.
 */
export const SHOW_STAND_INS = true;

const standIns: Partial<Record<UIKey, ImageMetadata>> = {
  // hero: slide n shows hero-0n (client request, Dec 2026)
  'home.hero.spares.subject': hero01,
  'home.hero.equipment.subject': hero02,
  'home.hero.automation.subject': hero03,
  'home.hero.obsolete.subject': hero04,
  // "Three ways an enquiry arrives"
  'home.enquiries.module.subject': automation,
  'home.enquiries.pump.subject': pumps,
  'home.enquiries.boq.subject': consumables,
  // positioning split: industrial machinery (Dec 2026). Not pumps.jpg,
  // which is already the pump enquiry card above it: no photograph appears
  // twice on one page. Note: shelving shows behind the machine, beside
  // "We hold no stock. That is the point."; swap if the client objects.
  'home.position.subject': machinery,
  // "About our work"
  'home.work.quote.subject': transport,
};

/** Full-bleed photographs: the page heroes on the detail routes
 *  (PageHero.astro) and the scope band on /products (PhotoScopeBand). */
export type PageImageKey = 'products' | 'industries' | 'sourcing' | 'brands' | 'about' | 'scope';

/** Where the photograph is anchored vertically, as a percentage. Rendered
 *  as a class (`focus-60`), never an inline style (CSP, §10). */
export type ImageFocus = '35' | '40' | '45' | '50' | '55' | '60';

export interface PageImage {
  readonly image: ImageMetadata;
  readonly focus: ImageFocus;
}

const pageImages: Record<PageImageKey, PageImage> = {
  products: { image: completeSystem, focus: '50' },
  // Not steel-metals.jpg or power-generation.jpg: both are rows on
  // /industries, and no photograph appears twice on one page (Dec 2026).
  industries: { image: hero05, focus: '50' },
  sourcing: { image: hero02, focus: '40' },
  brands: { image: hero03, focus: '45' },
  about: { image: hero04, focus: '35' },
  scope: { image: hero05, focus: '50' },
};

/** The stand-in photograph for a full-bleed band, or undefined for plain navy. */
export function pageImage(page: PageImageKey): PageImage | undefined {
  return SHOW_STAND_INS ? pageImages[page] : undefined;
}

/** The stand-in photograph for a slot, or undefined to keep the placeholder. */
export function standIn(subjectKey: UIKey): ImageMetadata | undefined {
  return SHOW_STAND_INS ? standIns[subjectKey] : undefined;
}
