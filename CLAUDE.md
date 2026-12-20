# Treteone — website build spec

**Authority:** this file. It absorbs the locked visual system document
(*Treteone — Locked Visual System & Hero Direction*) and supersedes the
amber/graphite system the site was built on in passes 1–5.

The old spec is kept as `CLAUDE-amber-superseded.md` for reference only.

**Design unlocked (17 Nov 2026).** The client released the "LOCKED" visual
rules so the design could be refined against an AI-slop review (Impeccable +
Jakub Krehel's better-interface skills). Navy + cyan, General Sans and Roboto
stay; what changed and why is in §16, which wins over older lines here.
Where `reference/index.html` disagrees with this file, this file wins — the
prototype's ink/amber palette is dead.

**Design v3 (2 Dec 2026).** The client approved new reference pages in
`reference/design-v3/`. On visuals, §17 wins over §5, §6 (styling only), §7,
§15 and §16 wherever they disagree; every other rule here still holds.

---

## 1. What this is

Marketing site for Treteone, an industrial supply and sourcing company in Guangzhou, China.
Audience: maintenance engineers and procurement buyers at plants worldwide.

The site has two jobs:
1. Make a buyer who has never heard of the company send an enquiry.
2. Survive the "are these people real?" check.

Anything that doesn't serve those two jobs doesn't get built.

It should read as a **premium industrial technology and procurement platform** —
serious, precise, engineering-led, international. Not a generic trading site,
not a template corporate site, not a commodity catalogue, not sci-fi.

---

## 2. Stack

Locked. Same as the MesoAxis site. No frameworks, no SSR, no adapters, no CMS,
no backend systems beyond the single form function in §8, without written approval.

| Layer | Technology | Version |
|---|---|---|
| Site framework | Astro | `^7.0.6` |
| Language | TypeScript (strict) | `^6.0.3` |
| Styling | Tailwind CSS | `^4.3.0` |
| Tailwind integration | `@tailwindcss/vite` | `^4.3.3` |
| Sitemap | `@astrojs/sitemap` | `^3.7.3` |
| Runtime | Node.js | `>=22.12.0` |
| Package manager | npm | — |
| Hosting | Cloudflare Pages | — |

**Approved additions** (recorded per the written-approval rule):
- `subset-font` — build-time CJK subsetting
- `sharp` AVIF quality set to **40** in `astro.config.mjs`
- `vite.build.assetsInlineLimit: 0` — do not remove, see §10

Rules:
- **Output mode: static.** No UI framework, no hydration, no framework runtime.
- **Tailwind registers as a Vite plugin only**: `vite: { plugins: [tailwindcss()] }`.
- **NEVER create `postcss.config.mjs`.** On MesoAxis this caused every deploy to fail
  with ENOENT while Cloudflare kept serving the last good build — the site looked
  healthy for two months. A green site is not a green build.
- **JS is vanilla**, one small module per interactive component.
- **i18n**: Astro i18n routing. Real localised routes, never a client-side text swap.
- Images live in `src/assets/`, never `public/img/` — `public/` is copied verbatim and
  never touched by `astro:assets`, so images there get no AVIF, no responsive widths
  and no q40.

---

## 3. Site structure

**Design authority for layout: `reference/mockup.html`** (approved October 2026).
Where this file and the mockup disagree on presentation, the mockup wins and the
disagreement is listed in §15 rather than silently resolved. The build plan that
splits the work into parallel streams is `reference/BUILD-PLAN.md`.

The homepage is a gateway; detail lives on its own routes.

| Route | Holds (in order, per the mockup) |
|---|---|
| `/` | Rolling hero · intro ("We find the part. Then we supply it.") · "Three ways an enquiry arrives" · "Treteone at a glance" · positioning split · capability grid · hard-to-find navy band · brand marquee · "About our work" |
| `/products` | Page head · 12 categories as index rows · navy five-step scope band (component → complete system) |
| `/industries` | Page head · 8 sectors as index rows, spec line naming the duty data (Mining removed, client request, Dec 2026) |
| `/sourcing` | Page head · four definition blocks · navy "what to send" band · five-step process |
| `/brands` | Page head · filterable brand directory (chips + search), a typeset index of names (§16) |
| `/about` | Page head (lead: "Guangzhou Treteone Trading Co., Ltd. is a registered trading company in Guangzhou, Guangdong Province, China.") · six definition blocks. The registered-details band was removed (Nov 2026): it repeated the footer |
| `/quote` | The form, on its own page |

Each mirrored under `/zh/`. Fourteen routes, plus a not-found page in each language
(`src/pages/404.astro`, `zh/404.astro`; noindex, out of the sitemap). Cloudflare
Pages serves the nearest `404.html` — without one it answers every bad address with
the homepage and a 200.

**Every `/zh/` page renders its English template** (`<Page />` from `../<route>.astro`);
the language comes from the URL. Never copy a template into `zh/` — the copies of
home, brands and quote drifted and missed later changes until Nov 2026.

Share cards: `public/og-card.png` / `og-card-zh.png`, typographic (no stock photo),
rendered by `scripts/make-og-cards.mjs`.

Every route shares the same masthead (`Header.astro`), the same footer
(`Footer.astro`), and every detail route opens with the same page head (h1,
lead — no label above the heading, §16), so the seven pages read as one product. On /products, /industries,
/sourcing, /brands and /about the page head is a full-bleed navy band flush
under the masthead. The photograph fills the right half (from the centre line,
clipped to its box) with only a soft navy join at its left edge, so it shows
clearly; the copy stays in the left half. Below 960px the photograph is its own
strip above the copy (client request, Nov 2026: no gaps, less shade).
(`PageHead.astro`, image from `pageImage()` in `src/data/standIns.ts`); /quote
uses the plain variant inside its navy form band.

**No per-category pages.** Twelve pages each holding one heading and a line of
subcategory names is thin content — a buyer reads it as padding and Google treats it
as filler. One `/products` page until a real product database exists (§12).

```
src/
  data/         categories.ts industries.ts brands.ts scope.ts process.ts
                navigation.ts company.ts hero.ts stats.ts …
  i18n/         ui.ts                       helpers: t(), localisePath(), hreflang
                en/  common home products industries sourcing brands about quote
                     index.ts               barrel; fails the build on a duplicate key
                zh/  the same eight modules, each typed against its en module
                     index.ts
  styles/       tokens.css global.css
  components/   Header Footer ImagePlaceholder … one file per section
  scripts/      one module per interactive component
  layouts/      Base.astro
  assets/       all photography — processed by astro:assets
  pages/        index.astro products.astro industries.astro sourcing.astro
                brands.astro about.astro quote.astro
                zh/… same seven
public/
  fonts/        General Sans, Roboto, Noto Sans SC — self-hosted WOFF2
  logos/        brand logos, slug.svg
  _headers _redirects
functions/      the single quote endpoint
scripts/        Node build tooling — not shipped, do not confuse with src/scripts/
reference/      mockup.html (design authority), BUILD-PLAN.md, superseded material
```

**i18n is split per route** so that parallel work on different routes never edits
the same file. A stream owns its route's `en/<route>.ts` and `zh/<route>.ts`;
`common` belongs to whoever owns the header and footer. `t('key')` works exactly
as before — the barrel merges the modules into one dictionary. A key missing from
a Chinese module fails `astro check`; a key defined in two modules fails the build.

**Every photography slot renders `ImagePlaceholder.astro`** (`subject`, `variant`:
`wide` | `small` | `hero`) until real photographs exist. The subject is a real,
localised description of what the photo will show. Swapping in photography is a
change to that one component.

Styling order: `tokens.css` defines custom properties on `:root`; `global.css` imports
tokens then Tailwind then bridges them via `@theme`; component-scoped `<style>` for
anything local. Arbitrary hex values in components are prohibited.

No hardcoded UI strings — all copy comes from `src/i18n/`. The CJK glyph scan only
reads `src/**/*.{ts,astro,js,mjs}`.

---

## 4. Colour — LOCKED

Replaces the ink/amber system completely. **Amber, orange, gold, green and purple are
forbidden.** No gradients as decoration.

### Brand core
```css
--color-navy:       #051b38;
--color-ink:        #0a0816;
--color-cyan:       #06b6d4;
--color-cyan-light: #67e8f9;
--color-muted-blue: #88acda;
--color-light:      #e3e7e8;
--color-white:      #ffffff;
```

### Semantic
```css
--surface-page:        #ffffff;
--surface-primary:     #051b38;
--surface-tinted:      #E5E7EB;
--surface-data:        #051b38;
--surface-anchor:      #051b38;
--surface-card:        #F9FAFB;
--surface-card-tinted: #E5E7EB;

--text-primary:    #111827;
--text-secondary:  #6B7280;
--text-muted:      #4b6fa5;
--text-body:       #374151;
--text-inverse:    #ffffff;
--text-link-light: #155e75;
--text-link-dark:  #67e8f9;

--accent-electric: #06b6d4;

--feedback-success: #16a34a;
--feedback-error:   #dc2626;
--feedback-info:    #06b6d4;
--feedback-disabled-text:    #88acda;
--feedback-disabled-surface: #e3e7e8;
```

The primary relationship is **navy + white + cyan**. Cyan is an accent, never the
dominant page colour. Ink, muted blue and light neutral carry supporting contrast.

### Shadows — navy-tinted only, used sparingly
```css
--shadow-raised:   0 2px 8px rgba(5,27,56,.08);
--shadow-floating: 0 8px 16px rgba(5,27,56,.12);
--shadow-modal:    0 20px 60px rgba(5,27,56,.18);
```
No generic black shadows.

### Focus
```css
--focus-light: #0369a1;
--focus-dark:  #67e8f9;   /* amended: see below */
--focus-width: 2px;
--focus-offset: 2px;
```

**Amendment on the record.** The locked document set `--focus-dark: #0369a1`, which
against navy `#051b38` measures about 1.9:1 — a focus ring almost nobody can see, and
a direct failure of §11. Changed to cyan-light `#67e8f9`, which measures about 11:1 on
navy. `--focus-light` is unchanged and passes on white.

---

### Mockup tokens

The approved mockup adds tokens the locked document has no name for. They live in
`tokens.css` §1f: `--color-navy-2` (drawer, hero ground), `--color-navy-deep`
(footer), `--scrim-rgb`, `--surface-pale`, `--surface-pale-hover`, `--line`,
`--line-dark`, `--placeholder-dash`, `--text-body-2` (#4B5563), `--text-quiet`
(#5C6572 — not #6B7280, which fails AA on pale). Every colour in the mockup resolves
to one of these or to the locked set above.

---

## 5. Typography — LOCKED

> **Superseded on weights and sizes by §17** (display 400, UI 500, wordmark
> 600; the v3 role scale). The stacks and self-hosting rules below still hold.

| Role | Stack |
|---|---|
| Display / headings | `"General Sans", Arial, sans-serif` |
| Body / forms / links | `"Roboto", sans-serif` |
| Mono | `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` |
| Chinese | `"Noto Sans SC"` appended to both text stacks |

General Sans self-hosted from `/fonts/`, weights 400/500/600/700, `font-display: swap`.
Roboto 400. Never substitute Inter, Geist, Manrope, Poppins or Montserrat.

### Sizes
```css
--fs-h1:        clamp(2.75rem, 2.13rem + 2.63vw, 4.5rem);
--fs-h2:        clamp(1.75rem, 1.49rem + 1.13vw, 2.5rem);
--fs-h3:        1.125rem;
--fs-body:      clamp(1.125rem, 1.05rem + 0.34vw, 1.35rem);
--fs-hero-lead: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
--fs-nav:       20px;
```

### Tracking and leading
```css
--tracking-display: -0.035em;  --leading-display: 1.08;
--tracking-h1:      -0.025em;  --leading-h1:      1.12;
--tracking-h23:     -0.015em;  --leading-h23:     1.2;
--tracking-body:     0em;      --leading-body:    1.62;
--tracking-mono:     0.02em;   --leading-mono:    1.42;
```

### Weights — do not vary randomly
```
H1 / H2     General Sans 700
H3          General Sans 600
H4–H6       General Sans 500
Buttons     General Sans 500
Body        Roboto 400
Mono        400
```

Eyebrow labels: General Sans 500, 0.875rem, uppercase, 0.08em tracking.

Hierarchy comes from size, weight, spacing, position and contrast — never decorative
effects.

Chinese overrides: line-height 1.85, letter-spacing 0 on headings, no italics.

**Open conflicts — do not resolve silently:**
- MX-BCS-001 §11.1 specifies DM Sans 500 for headings. The code uses General Sans.
- The register specifies Roboto Mono 400. The stack falls back to system mono.
- The approved mockup sets headings at **600** and uses a smaller, calmer scale
  (`--fs-display`, `--fs-page-h1`, `--fs-sec-h2`, body 1rem). The site follows the
  mockup; the locked §5 values above are kept in tokens.css but no longer drive the
  base styles. See §15.

---

## 6. Hero

> **Styling superseded by §17** (height, scrim, type, bar). The behaviour
> below (tabs, dwell, keyboard, reduced motion) is unchanged.

From the approved mockup. **Full-bleed**, flush under the masthead, no side
margins, no gap above.

- Height `clamp(480px, 66vh, 700px)` (raised from 400–540px, client request Nov 2026);
  960px and below `clamp(440px, 64vh, 620px)`; below 560px, `aspect-ratio: 4/5`, min 480px.
- Four slides, each a tab panel: spare parts & MRO · equipment & machinery ·
  automation & instrumentation · hard-to-find & obsolete.
- Each slide is an `ImagePlaceholder` with `variant="hero"` carrying its real
  subject. **For preview, `src/data/standIns.ts` fills the homepage slots with the
  licensed stock photographs in `src/assets/`** (client selection, Dec 2026;
  self-hosted, `alt=""`). Before launch,
  replace the files with Treteone's own photographs or set `SHOW_STAND_INS = false`
  (§12). "Treteone office" deliberately keeps its placeholder.
- A navy scrim (`rgb(var(--scrim-rgb) / a)`) keeps the overlay legible. Do not
  tint the whole photograph blue. Lightened Nov 2026 at the client's request: the
  copy side starts at .8 (was .94). **Lightened again Dec 2026 (client request):**
  the shade now sits only behind the copy, bottom-left, and the top and right of
  each photograph are nearly unshaded. Values are tokens (§17, "Scrim").
- Overlay bottom-left, aligned to the page gutter: rotating title, one line,
  then a "Send a part number" button and one text link whose target changes per
  slide. No eyebrow label (removed Nov 2026, §16). The panels share one grid
  cell, so the stage grows with its copy at large text sizes.
- Bar below the image, inside the same container: pause/play button plus four
  progress segments with labels. Each segment is 3px heavy and exactly as long as
  its label (client request, November 2026). 3s per slide (was 5s, then 4s;
  client request, Dec 2026); the segment fills in the same 3s, both from `--hero-dwell`.
- **Below 700px: four short segments side by side**, labels visually hidden
  (was one segment; changed Nov 2026 so a phone visitor can see and reach all
  four slides).
- A real tablist: `role="tab"`, `aria-selected`, roving tabindex, arrow keys.
- Freezes under `prefers-reduced-motion`: rests on slide one, play icon showing.

### Hero copy

```
Eyebrow    INDUSTRIAL SUPPLY & SOURCING
Slide 1    Spare parts & MRO
           The consumables a maintenance team runs through every week — quoted
           against the reference you already have.            → Explore spare parts
Slide 2    Equipment & machinery
           Pumps, motors, compressors and complete production lines, sized to the
           duty rather than to whatever sits in stock.         → Explore equipment
Slide 3    Automation & instrumentation
           PLC and drive hardware, transmitters and analysers — specified from your
           loop sheets or the failed module itself.            → Explore automation
Slide 4    Hard-to-find & obsolete
           Discontinued components and legacy automation. Send a nameplate
           photograph and we work back to something that still exists.
                                                               → How we trace a part
```

Below the hero, the page h1: **"We find the part. Then we supply it."** with
"Send a part number" and "See what we supply" buttons (the mockup's wording).
Both languages.

The earlier hero copy ("The Parts, Equipment & Technology Behind Industry.", three
buttons on the image) is superseded by the mockup.

---

## 7. Homepage rhythm

> **The block list and styling are superseded by §17.** The motion rules
> (nothing starts invisible; reduced motion freezes everything) still hold.

Every block a different composition — never heading → paragraph → four cards,
repeated. From the mockup, in order:

1. **Rolling hero** — §6
2. **Intro** — display h1, lead, two buttons, two-column on desktop
3. **"Three ways an enquiry arrives"** — three image cards. Illustrative; the line
   saying they name no client stays; it reads "Examples of common enquiries,
   not specific clients." / 常见询价示例，并非具体客户。 (client request, Dec 2026).
4. **"Treteone at a glance"** — four figures on the pale band: 12 · 8 · Guangzhou ·
   No account. 12 and 8 count up once when scrolled into view; the real number is
   in the HTML. Both are counted from `categories.ts` and `industries.ts`.
5. **Positioning split** — image with a cyan offset block behind it, copy alongside
   ("We hold no stock. That is the point.")
6. **Capability grid** — eight items, small placeholder, noun-plus-clause heading,
   three lines.
7. **Hard-to-find** — navy band, copy left, numbered "what to send" list right
8. **Brand marquee** — two rows in opposite directions, edge fades; the moving
   rows are `aria-hidden` with a plain list for assistive tech. They keep moving
   on hover and focus; only the pause/play button stops them (client request,
   Dec 2026)
9. **"About our work"** — two cards on the pale band

Nothing animates into existence that was not already readable. Reveals apply only
to content that starts below the fold, and only once JS has run. Copy that is on
screen when a page opens (page-head bands, the first hero slide, the quote form)
may *settle in* — `.settle-in` in global.css: from half opacity and 14px low, under
a second — but never starts invisible, so it is readable from the first frame and
does not delay the largest paint (client request, Nov 2026: "animate everything").
Blocks right under a page band or the homepage hero (definitions, first index
rows, brand filter and first tiles, intro) are not the largest paint, so on desktop
they *rise in* from hidden (`rise-in`, 1.1 s, 120 ms stagger) — "settle-in" was too
subtle and read as static (client, Nov 2026). Definitions, registered details,
process steps and "what to send" rows carry a 48 × 3px cyan measure on their
bottom edge (moved from the top, client request Nov 2026) that draws in as they arrive and runs full width on hover.

**Motion (added Nov 2026, client request "more dynamic").** All of it stops under
`prefers-reduced-motion`; none of it hides content when JS is off.
- Scroll reveal (`src/scripts/reveal.ts`): section headings, leads, and
  the items of every list and grid fade up; items arriving together stagger 70 ms.
  Hero, page-head bands and .settle-in blocks are excluded (they settle in instead).
- Hero: slow zoom on the active photograph; on a slide change the copy arrives
  line by line (never on first paint).
- Page-head bands: photograph settles on load, cyan rule draws, photograph drifts
  on scroll (CSS scroll-driven; no script; still image where unsupported).
- Positioning split: cyan block and photograph move at different speeds on scroll.
- Hover: nav underline grows in, trailing arrows nudge, index rows draw a cyan rule
  along their bottom edge and shift, brand tiles lift. Photo cards (enquiry cards, "About our work", the
  capability grid) share one effect in `ImagePlaceholder.astro`: the frame lifts on
  a soft navy shadow, the photograph zooms to 1.1, a cyan bar draws along its foot,
  and the heading takes the link colour — on hover and on keyboard focus alike.
  Each capability item links to its row on /products (`#<category-slug>`).
  Definition blocks, registered details, process steps and "what to send" rows
  zoom to 1.04 on hover. Use the `scale` property, not `transform`, for hover
  zoom — the reveal and rise-in animations own `transform`.
- /brands: choosing a discipline re-deals the visible tiles; the filter bar, count,
  and every tile reveal on scroll.
- The remaining blocks reveal too: intro heading and buttons, notes, "All 12
  categories", the hard-to-find and scope buttons, the marquee rows and notes, and
  the footer (brand block, contact columns, legal row).
- Quote form: fields settle in on load; on focus the border lights, a cyan-light
  rule draws under the control and its label turns cyan-light.
- Masthead has no scroll-progress line (removed, client request Nov 2026).
  Band and footer cyan rules: 72 × 3px.
- Keep `animation-timeline` in its own rule (the minifier otherwise folds it into
  the `animation` shorthand, which browsers reject), and use `overflow: clip`, not
  `hidden`, on any ancestor of a scroll-driven element.

**Not on the homepage:** a search field (no product database behind it — §12) and
the amber ticker.

---

## 8. Quote form

The only conversion point. It must work. Already built — keep the logic, restyle only.

- Fields: type, part number/description, manufacturer, quantity, attachments, notes,
  name/company, contact. Only contact is required.
- **No account, ever.**
- Attachments: PDF, images, Excel. 10 MB per file, 5 files, **20 MB total** — 50 MB
  would pass validation then bounce at the provider.
- Backend: one Cloudflare Pages Function → Resend → `sales@treteone.com`, returns a
  reference number. Stores nothing.
- Honeypot discards silently. Sub-3-second submission still sends, flagged `[CHECK]` —
  autofill is fast and binning those loses real enquiries.
- Success and failure in-page, never a redirect.
- Works without JavaScript.
- Both languages.

Env vars in Cloudflare Pages: `RESEND_API_KEY`, `QUOTE_FROM`, optional `QUOTE_TO`.
Until set, the endpoint returns 502 and the form tells the buyer to email directly.

---

## 9. Brands

- Logo placeholders for every brand — a hairline tile carrying the brand name as a
  quiet wordmark (no "LOGO" text; changed for a more finished look, Nov 2026),
  resolved at **build time** by reading `public/logos/`. No `<img onerror>`; no error handler for
  the CSP to trip; no broken-image flash.
- Dropping `siemens.svg` into `public/logos/` replaces that tile. Nothing else changes.
- The build **refuses a raster wrapped in an SVG** and names the file. This is the
  MesoAxis 462 KB failure made unrepeatable.
- Logos render greyscale, full colour on hover.
- Moving rows are `aria-hidden`; assistive tech gets a plain list. Under reduced
  motion the rows stop and wrap into a static grid.
- The trademark note under the brand list was removed at the client's request
  (Nov 2026). Wording stays "Brands we source".

---

## 10. Hosting and delivery

Mainland China is in the audience:
- **Self-host every font.** Google Fonts is unreachable there.
- No Google Maps, Analytics, YouTube, or any `gstatic` asset.
- AVIF at q40 with fallback, sized to breakpoint, lazy below the fold.
- **Never hotlink** images, fonts or scripts from another host (unsplash.com,
  Google, CDNs). Everything is a file in this repo served from the site's domain.
- **Use the custom domain, never `*.pages.dev`.** Cloudflare's own China Network FAQ
  says Pages is "not available in Mainland China due to pages.dev certificate not
  residing within Mainland China".
- On a global (non-China-Network) Cloudflare zone, mainland visitors are served from
  the nearest edge outside China — usually reachable, speed varies by region and
  time of day. Measure from inside China before launch.
- For in-country speed: Cloudflare China Network needs an ICP filing (and an
  Enterprise arrangement); alternatively an ICP-filed mirror on a mainland host.
  Treteone is a Guangzhou-registered company, so it can apply for ICP itself.
  This is a business decision, not a code change.

**Cloudflare Pages:** branch `main`, build `npm run build`, output `dist`,
`NODE_VERSION` 22. Cloudflare runs `npm clean-install` — commit the lockfile with
every dependency change.

`public/_headers` carries `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy: camera=(), microphone=(), geolocation=()`,
`Strict-Transport-Security`, and `Content-Security-Policy: default-src 'self'` with
`frame-ancestors 'none'`. No inline styles, scripts or `onclick` handlers anywhere.

**`assetsInlineLimit: 0` must stay.** Removing it produces no build error — Astro
inlines hoisted scripts into the document, the site looks fine locally, and the CSP
silently blocks them in any browser that enforces it.

**Budget: under 1.5 MB on first mobile load, measured at 412px @2×.** Check it, don't
assume it. Splitting into seven routes should bring the homepage well under, since it
no longer carries 33 images.

Every `.svg` must contain real vector paths. Lighthouse targets: performance ≥ 90
mobile, accessibility 100.

---

## 11. Accessibility floor

- Visible keyboard focus everywhere, using the §4 focus tokens. Cyan-light on dark.
- Every interactive element has hover, focus, keyboard operation, adequate touch
  target and an accessible label. Never rely on colour alone.
- `prefers-reduced-motion` freezes the hero, marquees and reveals.
- Contrast AA minimum. Text on dark navy no lighter than opacity .50 — the prototype's
  .42 measures 4.34:1 and fails.
- Real `alt` on every image, or `alt=""` if decorative.
- `lang` correct per route.

---

## 12. Content still missing

Do not invent any of this. Placeholder, and list it in the README.

- Registered **Chinese** company name. (The English registered name,
  Guangzhou Treteone Trading Co., Ltd., is supplied and shown in the footer.)
- Business licence number. **Not shown anywhere until supplied — no placeholder**
  in the footer; the "To be supplied" marker was removed at the client's request.
- **32 real photographs.** Everything in `src/assets/` is a licensed stock photograph
  chosen by the client (Dec 2026; it replaced the Unsplash stand-ins) — see
  `src/assets/STAND-INS.md`. None of them is a photograph of Treteone.
- Brand logo files, and confirmation of which brands may be shown as logos at all
- Real reply-time commitment. The stat renders as an unconfirmed placeholder until
  `confirmed: true` in `src/data/stats.ts`
- Professionally written Chinese copy, reviewed by a native speaker

---

## 13. Rules

- Never claim authorised distributor, agent or partner status.
- Never fake product inventory, stock levels, certifications, client names or numbers.
- No product search until there is a real product database behind it.
- **Mobile first.** A plant engineer on a phone is the primary visitor. Hover-only
  interactions are not acceptable as the primary path.
- One coherent product: same typography, buttons, spacing, navigation, card language,
  interaction language, colour tokens, focus states across every page.
- No feature gets added because it is technically interesting. Check it against §1.

---

## 14. Final visual test

Before calling the redesign done, at normal browser zoom:

- Does it immediately look premium?
- Does it look like an international industrial technology company?
- Does navy/cyan feel sophisticated rather than generic?
- Is General Sans clearly visible in the headline hierarchy?
- Does the hero communicate industrial scale?
- Is the homepage focused rather than overloaded?
- Can a visitor quickly understand what Treteone supplies, who it serves, how it
  sources, and how to request a quote?

If any answer is no, revise.

---

## 15. Approved mockup vs this file — conflicts on record

> **Superseded by §17** on heading weight (now 400), type scale, buttons,
> header, content width (now 1312px) and breakpoints (now 35 / 53.75 /
> 56.25rem). Kept as history.

`reference/mockup.html` was approved after this file was written. Where they
disagree on presentation the mockup has been followed, and each case is listed
here so nobody "fixes" it back by accident:

| Topic | This file said | Mockup / site now |
|---|---|---|
| Heading weight | H1/H2 700 (§5) | 600 |
| Type scale | `--fs-h1` up to 4.5rem, body up to 1.35rem | `--fs-display` up to 3.4rem, body 1rem |
| Buttons | General Sans 500, square, uppercase | General Sans 600, pill, sentence case |
| Header | transparent over the hero, white after | solid navy always, single row, Home in the nav |
| Footer | four columns, copy-address button, licence placeholder | no navigation (client request, Nov 2026): wordmark, registered name, tagline, quote button; labelled email, phone, office; © and back-to-top. **Reversed Dec 2026 (client request): the footer lists the pages again and has no quote link — see §17 "Header and footer".** |
| Hero | five photographs, three buttons on the image, frame counter | four tab panels, one rotating line and link, tab bar below the image |
| Homepage | ecosystem, industries preview, closing CTA | the nine blocks in §7 |
| Count-up stats | removed (§7, previous version) | 12 and 9 count up once on the at-a-glance band |
| Content width | 1280px | 1180px |
| Breakpoints | 720 / 1040px | 560 / 700 / 960px |

| Homepage order | split second | split fifth, after the at-a-glance band (mockup order, §7) |
| Hero eyebrow | — | cyan, uppercase (the mockup never styled its class) |

**Not taken from the mockup:**
- The mockup's Google Fonts link (Figtree, Roboto Mono). Fonts stay self-hosted
  (§10); General Sans is the real face Figtree stood in for.
- The mockup's hash router. Every page is a real route (§2).
- The mockup has no language switch. The header adds a link to the same page in
  the other language; on phones it lives in the drawer.
- Footer legal text at .46 white (fails §11); raised to .54.
- Hero text swapped in by `innerHTML`. Each hero tab panel holds its own copy, so
  the page reads correctly without JavaScript.
- Plain cyan step labels on white (2.4:1). They use link-blue on white and
  cyan-light on navy.
- Form-control borders at ~1.2:1. Controls use `--rule-control` (3:1 or better).
- "Licence number" in the /about registered-company line — not supplied, not claimed.

---

## 16. Design refinement — 17 Nov 2026 (AI-slop review)

> **Superseded on visuals by §17** where they disagree: the type scale, the
> at-a-glance strip, the marquee styling, page-head bands (now `PageHero`)
> and the brands index (now `TypeWall`). The removals listed here (eyebrows,
> pills, decorative numbering, cyan stubs, arrow glyphs) still stand.

The client unlocked the visual design. Three independent reviews ran on the
live build: Impeccable's design critique (21/32, "Acceptable"), Impeccable's
`detect` scanner, and Jakub Krehel's `better-interface` review (verdict:
Block, two HIGH findings). The client chose: **refine, keep navy & cyan**;
**keep the site dynamic** but remove the generic look; **keep the rotating
hero** and add a quote button to it. What changed — do not put these back:

**Removed as template patterns**
- Eyebrow/kicker labels above headings, everywhere (hero, page heads,
  sections, quote page). Impeccable bans them outright. The `.label` class is
  only for term/value pairs (registered details, footer, quote facts).
- The resting 48 × 3px cyan stub under every entry, and the footer's cyan
  rule. Entries now stand on a hairline that draws in on arrival; the cyan
  rule appears on hover only. The page-head band keeps its one 72 × 3px rule.
- Decorative 01–12 numbering on /products, /industries and the "what to
  send" lists. Process steps keep "Step 1…5" — there the order is the point.
- Monospace for ordinary lists, counts and labels. Mono is for codes only
  (part-number examples, the reply reference).
- Pill buttons. Buttons, chips and form controls use the 2px `--radius`
  (the header quote button did too until it was removed, Dec 2026, §17).
  Round icon buttons (pause/play) stay round.
- "→" / "↑" text glyphs. Arrows are drawn SVG (`Icon.astro`).
- The cyan offset block behind the positioning-split photo.
- Brand logo boxes with names in them (read as missing artwork). /brands is
  a typeset index (name + discipline on a hairline); the homepage marquee is a
  running line of names in the display face. Logo files still replace names.
- "Logo artwork is pending" (brands lead) and the legalistic cards note
  (then "Typical enquiries, described in general terms. No client is named.";
  reworded Dec 2026, see §17 Copy).
- The "IMAGE: Treteone office" placeholder card: until a real office photo
  exists, that frame shows the registered name and address in both scripts.

**Type and colour system** (tokens.css)
- One role scale: `--fs-label` 12 · `--fs-caption` 13 · `--fs-small` 14 ·
  `--fs-body` 16 · `--fs-lead` 18 · `--fs-h3` 21 · `--fs-sec-h2` ·
  `--fs-page-h1` · `--fs-display` · `--fs-hero-title`. Nothing under 12px.
  The old §5 sizes and unused tokens were deleted.
- No `rgba()` literals in components: white on navy uses `--on-dark-1…4`,
  `--on-dark-line` (outlines) and `--on-dark-tint`. `--rule-control` is now
  `--border-control`.
- Browser surfaces themed: selection, caret, scrollbar, accent colour.
- Category and industry names are sentence case and read from
  `src/data/*.ts` everywhere (the capability grid no longer has its own).

**Motion (kept dynamic, cleaned up)**
- One entrance for the site: 18px rise, ease-out-expo, 70 ms stagger.
- `reveal.ts` skips anything running `rise-in` or `settle-in` — the two had
  been fighting and made rows animate twice.
- The homepage intro reveals on scroll (it sits below the fold under the
  taller hero), not with `rise-in`.
- Hover effects on things that are not links (entry zoom 1.04, cyan rule)
  run only under `@media (hover: hover) and (pointer: fine)`, so a tap on a
  phone never latches a "selected" look. Brand entries no longer lift.
- The brand marquee has a visible pause/play button (WCAG 2.2.2).
- Kept: hero zoom and copy entrance, page-head settle and drift, photo
  drift on the positioning split, card lift and photo zoom, row hover.

**Bugs fixed**
- `.rm` hover was cyan text on white (2.4:1) → navy with underline.
- 200% browser text: breakpoints are in rem (35 / 43.75 / 60rem), the hero
  stage grows with its copy, and below 22rem the header shows wordmark +
  menu only. Verified: no sideways scroll on all 16 pages at 320px, and at
  200% text on 390px and 1280px.
- Quote form: errors appear next to the contact field in the page's
  language (`noValidate` when the script runs; native `required` without
  it); "x" is rejected (needs an email or 7+ digits); Manufacturer no longer
  autofills the buyer's company; examples read "e.g. …"; the failure
  message's email is a mailto link; on phones the form comes before the
  facts; the footer quote button is hidden on /quote (the footer has no
  quote link at all since Dec 2026, §17).
- "Enquire" rows link to `/quote/?category=<slug>` or `?industry=<slug>`;
  the form writes the choice into the notes (names come from the page, never
  from the URL).
- Chinese "——", curly quotes and "…" now come from the Noto subset (a
  second face, "Noto Sans SC Punct", first in the zh stacks) instead of
  Roboto's short Latin dashes.
- Hero copy contrast: measured against the brightest 5% of each stand-in
  photo — titles ≥ 3.3:1 (large text), the line ≥ 4.9:1 (now full white).
  Re-measure when real photographs arrive.
- `--header-h` is 76px (the real tallest masthead), used for scroll padding.

**Footer and About (18 Nov 2026, client request)**
- The footer is one compact band (about 330px on desktop, was about 530px):
  wordmark, registered name, tagline and a "Request a quote" text link on
  the left; Email · Phone/WhatsApp · Office columns; © and Back to top. The
  big CTA block went. The footer is the one place contact details appear.
  **Superseded Dec 2026 (client request):** the footer lists the pages
  again and has no quote link, reversing this "no navigation" footer; see
  §17 "Header and footer" before changing it.
- /about no longer has the registered-details band; its lead is the
  client's sentence ("… is a registered trading company in Guangzhou,
  Guangdong Province, China."), with the registered name from company.ts.
- The footer's last row (© / Back to top) is never hidden by the scroll
  reveal: at the very foot of the page it could fail to trigger.

**Not done / open**
- The "Treteone at a glance" band is kept (count-up, client request) but
  restyled as a ruled strip; Impeccable flags the stats-band pattern itself.
- Detector warnings still standing by design: Roboto as body face
  ("overused font") and the marquee. Its "cramped padding" hits are false
  positives (padding sits on the inner `.wrap.sec`).

---

## 17. Design v3 (2 Dec 2026)

**Authority for visuals:** the six reference pages in `reference/design-v3/`
(`home`, `products`, `industries`, `sourcing`, `brands`, `about`) and their
brief, `reference/design-v3/README.md`, approved by the client on 2 Dec 2026.
Where they disagree with §5, §6 (styling only), §7, §15 or §16, they win and
this section records the result. Everything else in this file still holds:
the stack, static output, no `postcss.config.mjs`, `assetsInlineLimit: 0`, the
CSP, i18n routing, the accessibility floor, mobile first, and the "never
claim / never fake" rules. The reference HTML uses inline `style=""` for
convenience only; production never does.

**Principles.** Regular-weight display type, large lead text, full-bleed
photography, hairline rules and very few elements per screen (benchmark:
hadrian.co). No cards, no chips, no eyebrow labels, no shadows, no pills.

### Type, colour and layout (tokens.css, global.css)
- General Sans **400** for all display type (h1–h3, leads, list items, tab
  labels), **500** for UI (buttons, labels), **600**
  only for the wordmark. The 700 face is no longer loaded. Roboto 400 for
  body. This replaces the §5 weights table and §15's "headings 600".
- Role scale in rem: `--fs-page-hero` 56–116 · `--fs-slide` 48–104 ·
  `--fs-intro` 46–72 · `--fs-h2` 38–64 · `--fs-h2-long` 34–48 ·
  `--fs-h2-band` 36–54 · `--fs-statement` 26–42 · `--fs-marquee` 34–60 ·
  `--fs-figure` 32–62 · `--fs-row`, `--fs-card`, `--fs-item`,
  `--fs-intro-lead`, `--fs-hero-lead`, `--fs-hero-line`, `--fs-band-lead`,
  `--fs-list-lg` · fixed `--fs-step` 26 · `--fs-tile` 23 · `--fs-lead` 18 ·
  `--fs-body` 17 · `--fs-body-sm` 16 · `--fs-small` 15 · `--fs-caption` 14 ·
  `--fs-label` 13. Nothing under 13px. Display tracking −.045em, h2 −.04em.
  Chinese: tracking 0, line-height 1.2 on display type and 1.85 on leads.
- **Cyan appears only on the wordmark dot and as the focus indicator** (the
  quote form's focus rule included). Links and labels on white are navy or
  `--text-link-light`; on navy, white. The on-dark ladder is `--on-dark-1…5`
  (1 · .88 · .78 · .72 · .60), `--on-dark-line` .40 (outlines, control
  borders), `--on-dark-rule` .22 (hairlines), `--on-dark-rule-faint` .16 and
  `--on-dark-tint` .08. `.navy` flips the context roles (`--fg-*`,
  `--rule-current`, `--border-control`, `--focus`) once per section.
- Container `--wrap-max` 1312px including padding `clamp(20px, 4.5vw,
  64px)` (safe-area aware). 12-column grid (`.grid12`), 24px gap, column
  helpers `.c-1-3 .c-1-4 .c-1-6 .c-4-end .c-4-rest .c-6-end .c-7-end`.
  Breakpoints in rem: 35rem (560), 53.75rem (860), 56.25rem (900). Section
  spacing `--sec-y` 96–152, `--sec-y-md` 96–144, `--sec-y-sm` 80–136. This
  replaces §15's 1180px content width and its 560/700/960 breakpoints.
- Buttons: General Sans 500 16px, 16×24 padding, 2px radius, navy (white on
  navy). Text links (`.tlink`) have a 1px underline 4px below and a drawn
  arrow that nudges 4px on hover. Round 44px icon buttons for pause/play only.
- `.ruled` puts a 1px top hairline on `::before`, drawn in as the item
  reveals.

### Components (src/components)
`PageHero` (full-bleed photo band, or `plain` inside a navy section) ·
`Statement` (one large sentence from column 4) · `SectionHead` (h2 with a
note, lead or aside) · `PhotoTile` (photo, title, line; `tile` / `card` /
`feature`; stretched link) · `EditorialRow` (photo in 5 of 12 columns, name and two facts alongside) ·
`PhotoScopeBand` (navy band over a photograph, five steps) · `NavyListBand`
(copy and button left, large-type list on hairlines right) · `StepColumns` ·
`TypeWall` (the /brands directory) · `RowList` · `DetailsBand` ·
`ClosingCTA`. The homepage keeps `RollingHero`, `StatGlance`,
`PositionSplit`, `CapabilityGrid` and `BrandMarquee`, restyled. Every
photograph still renders through `ImagePlaceholder` (variants `tile`,
`card`, `thumb`, `feature`, `split`, `hero`) with `alt=""` stand-ins, so
`SHOW_STAND_INS = false` still restores the labelled placeholders (§12).
Removed: `PageHead`, `EnquiryCards`, `HardToFind`, `ScopeSteps`, `IndexRows`,
`ProcessSteps`, `BrandDirectory`, `DefinitionGrid`.

### Pages
| Route | Holds |
|---|---|
| `/` | Rolling hero · intro ("We find the part. / Then we supply it.") · three enquiry cards (pale) · at a glance (four figures on navy rules; 12 and 8 count up) · positioning split (photo left, navy right) · capabilities (eight ruled items, each linking to `/products/#slug`) · hard-to-find navy band with "What to send" · brand marquee · "About our work" (pale; the second card's frame shows the registered record) |
| `/products` | Page hero · statement · 12 category tiles (each to `/quote/?category=`) · photo scope band · closing CTA |
| `/industries` | Page hero · statement · 8 editorial rows (photo in columns 1–5, about 40% of the row; name, then the two facts split from the spec line at "—", in 6–12; photo full width above the text below 860px) · closing CTA |
| `/sourcing` | Page hero (h1 "Hard-to-find parts"; the nav keeps "Sourcing") · statement · "What we check" · "Send whatever you have." navy list band · "After you send it", five step columns |
| `/brands` | Page hero (h1 "Brands we source", §9) · statement · type wall: filter tabs, search, three discipline groups · "Not on the list?" CTA |
| `/about` | Page hero · statement (the registered sentence) · "How we work", five rows · company details band (navy) · closing CTA |
| `/quote` | Navy band: plain page hero and three facts in columns 1–5, the form from column 7. No reference page; built in the v3 language |
| 404 | Navy band: plain page hero, one line, the quote button and a link home |

This supersedes the "Holds" column of §3 and the §7 block list.

**Mining removed (client request, Dec 2026).** Treteone no longer lists
mining as a sector. The entry, its photograph (`industries/mining.jpg`) and
every mention in both languages are gone, so there are 8 sectors: the
at-a-glance figure reads 8 (it is `industries.length`), the /industries lead
says "Eight sectors" / 八个行业, and the photography count is 32. The
/industries page hero, which used the mining photograph, now uses
`hero/hero-05.jpg` (it briefly used the steel-mill photograph, which is also
the Steel & metals row). The Chinese statement's 矿浆 (ore slurry) became 浆料
(slurry), matching the English. Do not add mining back without the client.

### Header and footer
- Navy, sticky, 76px. Logo and name; nav in General Sans 400 15px (the
  current page white with a 1px underline), ending with the language link.
- **No quote button in the header, at any size (client request, Dec
  2026).** This reverses the 2 Dec 2026 decision to keep a short white
  "Quote" button on phones: do not put it back, as "Request a quote" or
  "Quote". Every page ends on `ClosingCTA` or the form, and on phones the
  white "Request a quote" button at the foot of the menu is the header's
  only quote entry. `cta.quoteShort` was deleted with it. Below 900px the
  bar is the logo and name on the left and the hamburger on the right
  gutter.
- **Hamburger and full-height menu (Dec 2026).** Below 900px a hamburger
  replaces the "Menu" text button: three 1.5px lines, 22×14, in a 44×44
  button, crossing into an ✕ when open (aria-controls, aria-expanded and the
  open/close labels from i18n kept). The menu is a navy panel fixed from
  under the bar (its real foot, written by `header.ts`) to the bottom of the
  screen, scrolling on its own: the six pages as 64px rows in `--fs-tile`
  with a hairline under each and a drawn arrow (current page underlined);
  the language link as a 44px outlined button; and pinned at the foot a
  full-width white "Request a quote" button, then the email address and
  "WhatsApp" as 44px links. While open, `<html>` carries `menu-open`
  (overflow hidden) and main, the footer and the skip link are `inert`.
  Esc, a tap outside the panel, following a link or widening past 900px
  closes it and undoes both.
- **Logo (6 Dec 2026).** The client's mark replaces the text wordmark in
  the header (36px tall) and footer (44px). `public/treteone-logo.svg` is the
  file as supplied (one vector path, navy `#0B1B63`, invisible on navy);
  `public/treteone-logo-white.svg` is the same path filled white with the
  viewBox trimmed to the artwork, and is what both bands show. The img's
  `alt` ("Treteone") is the home link's accessible name. The homepage
  registered-record frame keeps its typeset name.
- **Name beside the mark (client request, Dec 2026).** "Treteone" in General
  Sans 600, white, cap-centred on the mark (header 23px, footer 26px). It is
  `aria-hidden`, so the link is still announced once, as "Treteone". With
  no Quote button the name shows at every width (the 21.5rem rule that hid
  it is gone): measured Dec 2026, the logo, name and hamburger leave 87px
  spare at 320px and 59px at 200% text on 390px, with no sideways scroll.
- **Footer (Dec 2026, client request): it lists the pages again and has no
  quote link.** This reverses the Nov 2026 "no navigation" footer (§15,
  §16): do not take the pages out again, and do not put the quote link
  back (every page ends on `ClosingCTA` or the form, and on phones the
  menu holds a "Request a quote" button). Designed for the phone first, one column: logo and
  name, tagline (16px); contact rows Email, Phone, WhatsApp, each a
  whole-row link at least 72px tall (label `--fs-label` at `--on-dark-5`
  over the value in General Sans `--fs-lead`, arrow on the right,
  hairlines; WhatsApp shows `phoneDisplay` and opens `whatsappUrl`); Pages
  (the six nav pages and the other-language link, two columns, 44px
  targets); Office (registered name, then both addresses); legal row with ©
  and "Back to top" beside a 36px round outlined arrow. From 900px: four
  columns, brand | contact rows | pages (one column) | office, over the
  same legal row. The legal row is never hidden by the scroll reveal.

### Rolling hero (§6 behaviour unchanged)
- Every `rolling-hero.ts` hook and class is kept (`data-hero*`, `.hero__seg`,
  `is-on`, `is-enter`, `is-run`, `is-halted`, `is-paused`, `is-live`), as are
  the tablist, roving tabindex, arrow keys, halting on focus,
  off-screen and in a hidden tab, and resting on slide one under reduced
  motion.
- **Dwell 3s per slide** (was 5s, then 4s; client request, Dec 2026). `--hero-dwell`
  in tokens.css drives both the timer and the progress fill, so they stay
  in step; change it there only.
- Height `--home-hero-h` clamp(560px, 56vw, 780px). Title `--fs-slide` at
  line-height .95; the line in the display face; a white button and a white
  text link per slide. Crossfade .9s; zoom 1.06 → 1 over 9s.
- **Scrim (lightened, client request, Dec 2026).** One system for the
  homepage hero and the photo page bands (`PageHero`), all in tokens.css
  under "Photo scrims"; components hold no scrim values. Two layers, navy
  only: a **wash** from the left edge (.3 → .1 at 40% → 0 at 70%; this is the
  soft navy join on the page bands), and a **copy pool**, navy at
  `--scrim-pool` .66, masked (`mask-composite: intersect`) to a soft
  rectangle behind the copy: full to 55% of the width and 60% of the height
  from the foot, gone by 85% / 95%. Below 35rem the wash is .25 → .05 and
  the pool covers the full width (.6 at the right edge), to 62% of the height
  on the hero (gone by 88%) and 48% on the page bands (gone by 75%), where
  the copy is shorter. Was: 90° .8 → .42 → .06 plus a full-width foot at .72
  (bands .82 → .45 → .08 plus .7), phones .86 → .6 → 0 plus 90° .6 → .3.
  Average shade over the photograph at 1440px fell from .55 to .40, on the
  right 40% from .38 to .14, on the top 40% from .42 to .27; on a phone the
  hero went from .69 to .53 and the page bands' top 40% from .44 to .20.
  Behind the copy the pool stays close to the old strength: a uniformly
  lighter scrim (tried at about 40% less) put titles down to 1.7:1. The pool
  strength is set by hero-03 (slide 3 and /brands), the brightest photo
  behind copy.
- Bar: a 44px round pause button and four tabs, each a 2px track (.22) with
  a white fill above a 15px label (white when selected, .60 otherwise).
  Below 900px the labels are visually hidden but stay the tabs' accessible
  names, and each tab is a 44px target.
- **Contrast decision (2 Dec 2026).** Built to the reference (.88 line), then
  measured against the brightest 5% of each stand-in photo behind the copy.
  At 390px the line fell to 3.9:1 (slide 1) and 4.2:1 (slide 2). So the line
  is full white, and phones get a deeper scrim (bottom .86 → .6 → 0 at 80%,
  plus 90° .6 → .3; replaced Dec 2026, see "Scrim" above). Result: titles ≥ 4.96:1 and lines ≥ 7.8:1 at 1440px and
  390px on all four slides. Re-measure when real photographs arrive (hide the
  copy, screenshot each text line box, take the 95th-percentile luminance).
- **Photo placement (6 Dec 2026, client request).** Slide n shows
  `hero-0n.jpg` (spares 01, equipment 02, automation 03, obsolete 04). The
  positioning split uses `hero-05.jpg` (was `industrial-machinery.jpg`;
  client request, 6 Dec 2026) and the /industries banner uses `hero-05.jpg`.
  **No photograph appears twice on one page**, in either language; check
  the built HTML after any change to `standIns.ts`. Re-measured after the
  swap: titles ≥ 3.89:1 (large text, needs 3:1) and lines ≥ 6.13:1, so the
  scrim is unchanged. Figures in `src/assets/STAND-INS.md`.
- **Re-measured after the lighter scrim (6 Dec 2026)**, the same way, for all
  four slides and all five page bands, English and Chinese, at 1440px and
  390px: titles ≥ 3.28:1 (/brands, Chinese, 1440px), body lines ≥ 4.59:1
  (slide 3, 390px), hero text links ≥ 6.05:1. Every figure, old and new, is
  in `src/assets/STAND-INS.md`. Before/after screenshots:
  `Claude outputs/hero-shading-2026-12-06/`.

### Motion (kept; §7 reworded)
One entrance for the site (18px rise, ease-out-expo, 70ms stagger) from
`reveal.ts`, whose selectors now name the v3 classes. `.settle-in` for copy
on screen at load. `.ruled` hairlines draw in. Page-hero and split photos
drift on scroll (CSS scroll-driven, `animation-timeline` in its own rule).
Photo tiles scale to 1.05 on hover and keyboard focus. The marquee runs 60s in
opposite directions and stops only with its pause/play button: it keeps
moving on hover and focus (client request, Dec 2026).
Reduced motion stops all of it: the hero rests on slide one, the marquee
wraps into a static list, and nothing reveals.

### Copy
- The enquiry cards' note reads "Examples of common enquiries, not specific
  clients." / 常见询价示例，并非具体客户。 (client request, Dec 2026; was
  "Typical enquiries, described in general terms. No client is named.").
- English copy follows the reference: dashes became commas or colons. The
  Chinese strings were mirrored. Every new or changed Chinese string is
  listed in the README for native review (§12).
- Capability names come from `src/data/categories.ts` ("Instrumentation &
  measurement"), not the reference's shortened names ("Instrumentation"),
  because §16 makes the data file the one source of category names. This
  makes the capabilities block a little taller than the reference.

### Deliberate differences from the reference
- /industries rows: the sector photo is 5 of 12 columns (about 40% of the
  row), not the reference's 3, still 3:2, with the name and both facts in
  the remaining 7 (client request, Dec 2026). /products uses tiles, not
  this row, so it is unchanged.
- No quote button in the header at any size (above); the reference shows
  one on desktop.
- The full-white hero line (contrast, above), and the scrim held to the
  copy's corner rather than the reference's full-width shade (above).
- /brands filter tabs are 44px targets; the reference's are smaller.
- Short tile titles use `text-wrap: pretty` to avoid orphans; card and
  feature titles use `balance`.
- Under reduced motion the marquee becomes a wrapped static list (§9); the
  reference only stops it.
- At 200% browser text, long words in page-hero titles, hero titles and brand
  names wrap instead of overflowing (WCAG 1.4.4). Verified with a real
  default font size of 32px (CDP `Page.setFontSizes`, which moves rem media
  queries; setting the root font size does not). There is no sideways scroll
  on any of the 16 pages at 390px and 1280px at 200% text, or at 320px at
  normal size.
