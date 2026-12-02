/**
 * /brands type-wall filter (design v3; CLAUDE.md §9, §17).
 *
 * An enhancement, not the mechanism: TypeWall.astro renders every name, and
 * this script only sets `hidden` — on names that do not match, and on groups
 * left with no names. It updates each group's count, marks the last visible
 * name in a group (so no comma trails it), and announces "Showing n of 32"
 * in a polite live region. With it absent the full list is on the page and
 * the controls stay disabled, so nothing pretends to work.
 *
 * Holds no copy: the messages arrive as data attributes with {shown} and {n}
 * placeholders, rendered from src/i18n. No inline handlers (§10).
 */

const root = document.querySelector<HTMLElement>('[data-brand-filter]');

if (root) {
  const search = root.querySelector<HTMLInputElement>('[data-brand-search]');
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-brand-chip]'));
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-brand-group]'));
  const count = root.querySelector<HTMLElement>('[data-brand-count]');
  const none = root.querySelector<HTMLElement>('[data-brand-none]');
  const names = Array.from(root.querySelectorAll<HTMLElement>('li[data-n]'));

  const msgAll = root.dataset['msgAll'] ?? '';
  const msgShowing = root.dataset['msgShowing'] ?? '';

  /** Case- and punctuation-insensitive: "endress hauser" finds Endress+Hauser. */
  const loose = (value: string): string =>
    value
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();

  const keys = new Map(
    names.map((li) => {
      const name = li.dataset['n'] ?? '';
      return [li, { name, loose: loose(name) }] as const;
    }),
  );

  let group = 'all';
  let lastMessage = count?.textContent ?? '';

  const apply = (): void => {
    const raw = (search?.value ?? '').trim().toLowerCase();
    const q = loose(raw);
    let shown = 0;

    for (const section of groups) {
      const items = Array.from(section.querySelectorAll<HTMLElement>('li[data-n]'));
      const inGroup = group === 'all' || section.dataset['brandGroup'] === group;
      const visible: HTMLElement[] = [];

      for (const li of items) {
        const key = keys.get(li);
        const okQuery =
          raw === '' || (key !== undefined && (key.name.includes(raw) || (q !== '' && key.loose.includes(q))));
        const on = inGroup && okQuery;
        li.hidden = !on;
        li.classList.remove('is-last');
        if (on) visible.push(li);
      }

      visible.at(-1)?.classList.add('is-last');
      section.hidden = visible.length === 0;
      shown += visible.length;

      const gcount = section.querySelector<HTMLElement>('[data-brand-gcount]');
      const template = gcount?.dataset['brandGcount'];
      if (gcount && template) gcount.textContent = template.replace('{n}', String(visible.length));
    }

    // No match leaves a line saying so, never an empty page.
    if (none) none.hidden = shown > 0;

    const message = shown === names.length ? msgAll : msgShowing.replace('{shown}', String(shown));
    // Only write on change, so the polite live region is not re-announced for
    // keystrokes that leave the result as it was.
    if (count && message !== lastMessage) {
      count.textContent = message;
      lastMessage = message;
    }
  };

  tabs.forEach((tab) => {
    tab.disabled = false;
    tab.addEventListener('click', () => {
      group = tab.dataset['brandChip'] ?? 'all';
      tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
      apply();
    });
  });

  if (search) {
    search.disabled = false;
    search.addEventListener('input', apply);
    search.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && search.value !== '') {
        search.value = '';
        apply();
      }
    });
    // A value restored by the browser on back/forward is applied at once.
    if (search.value !== '') apply();
  }
}

/* Loaded as a module by its component; the empty export keeps its scope its
   own rather than global (see quote-form.ts). */
export {};
