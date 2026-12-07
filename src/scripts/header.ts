/**
 * Masthead behaviour (design v3): the full-height menu below 900px.
 *
 * While the menu is open:
 *   - <html> carries `menu-open` (overflow hidden), so the page under it
 *     does not scroll;
 *   - main, the footer and the skip link are `inert`, so neither a tap nor
 *     Tab reaches the page behind it. Focus stays in the masthead.
 * Esc, a tap outside the menu panel, following a link in it, or widening
 * past 900px closes it and undoes both.
 *
 * No inline handlers anywhere — the CSP is `default-src 'self'` (§10).
 * No copy in here either: every label the script needs is rendered into a
 * data attribute by Header.astro, so translations stay in src/i18n (§3).
 *
 * Writing element.style from a script is CSSOM, not an inline style
 * attribute in the markup, so it is not affected by the CSP.
 */

const header = document.querySelector<HTMLElement>('[data-header]');
const drawer = document.querySelector<HTMLElement>('[data-header-drawer]');
const burger = document.querySelector<HTMLButtonElement>('[data-header-burger]');

if (header && drawer && burger) {
  const root = document.documentElement;
  const labelOpen = burger.dataset['labelOpen'] ?? '';
  const labelClose = burger.dataset['labelClose'] ?? '';
  const outside = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('main, footer.site-footer, .skip-link'));

  const isOpen = (): boolean => drawer.classList.contains('is-open');

  const setDrawer = (open: boolean): void => {
    if (open) {
      // The panel starts at the bar's real foot, which grows at large text
      // sizes and under a notch; the CSS value is only the fallback.
      drawer.style.setProperty('--drawer-top', `${Math.round(header.getBoundingClientRect().bottom)}px`);
      drawer.scrollTop = 0;
    }
    drawer.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    for (const el of outside()) el.toggleAttribute('inert', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? labelClose : labelOpen);
  };

  burger.addEventListener('click', () => setDrawer(!isOpen()));

  // Following a link inside the menu closes it (an in-page link would
  // otherwise leave the page locked behind it).
  drawer.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a')) setDrawer(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setDrawer(false);
      burger.focus();
    }
  });

  // A tap anywhere outside the panel (the bar, or the page if any of it
  // shows) closes it. The burger toggles by itself above.
  document.addEventListener('click', (event) => {
    const target = event.target as Node;
    if (isOpen() && !drawer.contains(target) && !burger.contains(target)) setDrawer(false);
  });

  // Widening past the breakpoint drops the open state rather than leaving
  // the page locked under a menu the CSS has hidden.
  window.matchMedia('(min-width: 56.3125rem)').addEventListener('change', (event) => {
    if (event.matches && isOpen()) setDrawer(false);
  });

  // Back/forward cache: a page left with the menu open comes back closed.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && isOpen()) setDrawer(false);
  });
}

/* This file is loaded as a module by its component and has no imports or
   exports of its own, which would leave TypeScript treating it as a global
   script — every top-level name shared with every other script in src/scripts.
   The empty export makes it a module, so its scope is its own. */
export {};
