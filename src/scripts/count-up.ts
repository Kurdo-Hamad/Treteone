/**
 * Count-up for the "at a glance" figures (§7.4). It runs once per figure,
 * and only for a figure that is below the fold when the page loads. Anything
 * already on screen keeps its real value and never moves. The real value is
 * always in the HTML, and a static copy beside it serves assistive tech.
 */

const items = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (items.length > 0 && !reduce && 'IntersectionObserver' in window) {
  const fold = window.innerHeight || document.documentElement.clientHeight;

  const run = (el: HTMLElement): void => {
    const target = Number(el.dataset['count']);
    const start = performance.now();
    const duration = 700;
    const frame = (now: number): void => {
      const p = Math.min(1, (now - start) / duration);
      // An ease-out curve, so the last steps settle instead of snapping.
      el.textContent = String(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );

  for (const el of items) {
    if (el.getBoundingClientRect().top < fold) continue;
    if (!Number.isFinite(Number(el.dataset['count']))) continue;
    el.textContent = '0';
    observer.observe(el);
  }
}

export {};
