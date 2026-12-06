import type { ImageMetadata } from 'astro';
import type { UIKey } from '~/i18n/ui';

import heroValves from '~/assets/hero/hero-01.jpg';
import heroControlRoom from '~/assets/hero/hero-02.jpg';
import heroControls from '~/assets/hero/hero-03.jpg';
import heroPlant from '~/assets/hero/hero-04.jpg';
import heroMachine from '~/assets/hero/hero-05.jpg';
import automation from '~/assets/products/automation-control.jpg';
import consumables from '~/assets/products/industrial-consumables.jpg';
import pumps from '~/assets/products/pumps.jpg';
import transport from '~/assets/sourcing/plate.jpg';
import completeSystem from '~/assets/scope/complete-system.jpg';
import steelMetals from '~/assets/industries/steel-metals.jpg';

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
  // hero
  'home.hero.spares.subject': heroValves,
  'home.hero.equipment.subject': heroPlant,
  'home.hero.automation.subject': heroControls,
  'home.hero.obsolete.subject': heroControlRoom,
  // "Three ways an enquiry arrives"
  'home.enquiries.module.subject': automation,
  'home.enquiries.pump.subject': pumps,
  'home.enquiries.boq.subject': consumables,
  // positioning split (design v3: the pump). Not the warehouse photograph:
  // racks of stock beside "We hold no stock. That is the point." contradict
  // the copy.
  'home.position.subject': pumps,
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
  industries: { image: steelMetals, focus: '50' },
  sourcing: { image: heroControlRoom, focus: '40' },
  brands: { image: heroControls, focus: '45' },
  about: { image: heroPlant, focus: '35' },
  scope: { image: heroMachine, focus: '50' },
};

/** The stand-in photograph for a full-bleed band, or undefined for plain navy. */
export function pageImage(page: PageImageKey): PageImage | undefined {
  return SHOW_STAND_INS ? pageImages[page] : undefined;
}

/** The stand-in photograph for a slot, or undefined to keep the placeholder. */
export function standIn(subjectKey: UIKey): ImageMetadata | undefined {
  return SHOW_STAND_INS ? standIns[subjectKey] : undefined;
}
