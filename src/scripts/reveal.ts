/**
 * Scroll reveal (§7, §11 — frozen under reduced motion).
 *
 * What it reveals:
 *   - anything a component marks `.rv`;
 *   - section headings and leads inside <main>;
 *   - the items of the site's lists and grids (REVEAL_GROUPS), which arrive
 *     in sequence: items that scroll into view together are staggered by
 *     their order, 70 ms apart.
 * The hero, the page heroes and anything marked .settle-in are excluded:
 * they are on screen when the page opens and settle in by CSS instead, never
 * starting invisible (§7).
 *
 * Three things this deliberately gets right:
 *
 * 1. **Content is never hidden by CSS alone.** The class that hides
 *    (`js-reveal` on <html>) is added by this script, after it has run. If
 *    the script never loads, everything stays visible. A marketing site that
 *    hides its own copy when a bundle 404s has failed at the one job in §1.
 *
 * 2. **Nothing already on screen flickers.** Anything in the viewport is
 *    marked `.in` *before* `js-reveal` goes on, so it goes straight from
 *    visible to visible. Only off-screen elements are ever hidden.
 *
 * 3. **Reduced motion means no reveal at all**, not a fast one: the script
 *    stops before hiding anything.
 *
 * The stagger is written with element.style.setProperty — CSSOM from a
 * script, not an inline style attribute, so the `default-src 'self'` CSP is
 * unaffected (§10).
 */

const SINGLES = [
  'main section h2',
  'main section .lead',
  // design v3 blocks (CLAUDE.md §17), so nothing on a page sits still
  '.statement__text',
  '.statement__actions',
  '.shead__note',
  '.shead__aside',
  '.intro__h1',
  '.intro__copy',
  '.split__media',
  '.split__lead',
  '.split__body',
  '.split__copy > .tlink',
  '.caps__lead',
  '.caps__intro > .tlink',
  '.nlb__copy > .btn',
  '.nlb__title',
  '.closing__copy',
  '.closing__in > .btn',
  '.details__note',
  '.tw__filter',
  '.mq-rows',
  // footer (the legal row is never hidden: at the very foot of the page the
  // observer may not fire, §16)
  '.fbrand',
];

const REVEAL_GROUPS = [
  '.cats__grid > .ptile',
  '.enquiries > .ptile',
  '.work > .ptile',
  '.erow',
  '.scope__step',
  '.check__item',
  '.nlb__item',
  '.stepcol',
  '.tw__group',
  '.rowlist__row',
  '.details__cell',
  '.glance__item',
  '.cap',
  '.fdetails > .fd',
];

const EXCLUDE = '.hero, .phero, .phero-plain, .settle-in, [hidden]';
const STEP_MS = 70;
const MAX_STEPS = 6;

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const candidates = new Set<HTMLElement>(document.querySelectorAll<HTMLElement>('.rv'));
for (const selector of [...SINGLES, ...REVEAL_GROUPS]) {
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    if (!el.closest(EXCLUDE)) candidates.add(el);
  }
}
// Anything already animating in by CSS (settle-in on page heads, rise-in on
// the blocks under a band on desktop — see global.css) is left to that
// animation. Hiding it as well made those blocks animate twice: in, out,
// and in again (Nov 2026 review).
for (const el of Array.from(candidates)) {
  const name = getComputedStyle(el).animationName;
  if (name.includes('settle-in') || name.includes('rise-in')) candidates.delete(el);
}

// Document order, so a batch staggers top-to-bottom, left-to-right.
const items = Array.from(candidates).sort((a, b) =>
  a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
);

if (!reduce && items.length > 0 && 'IntersectionObserver' in window) {
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

  // One batched read before any write, so this costs a single layout.
  const tops = items.map((item) => item.getBoundingClientRect().top);
  const offscreen: HTMLElement[] = [];
  items.forEach((item, i) => {
    item.classList.add('rv');
    if ((tops[i] ?? 0) < viewportHeight) item.classList.add('in');
    else offscreen.push(item);
  });

  document.documentElement.classList.add('js-reveal');

  if (offscreen.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        const arriving = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target as HTMLElement);
        arriving.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        arriving.forEach((el, i) => {
          el.style.setProperty('--rv-delay', `${Math.min(i, MAX_STEPS) * STEP_MS}ms`);
          el.classList.add('in');
          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );

    for (const item of offscreen) observer.observe(item);
  }
}

/* This file is loaded as a module and has no imports or exports of its own,
   which would leave TypeScript treating it as a global script. The empty
   export makes it a module, so its scope is its own. */
export {};
