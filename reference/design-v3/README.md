# Design v3 — rebuild brief

Approved by the client on 2 December 2026. This folder is the design authority
for the rebuild of all seven routes (and their `/zh/` mirrors).

- Reference pages: `home.html`, `products.html`, `industries.html`,
  `sourcing.html`, `brands.html`, `about.html`. Open them straight from the
  repo in a browser; they load the real photos from `src/assets/` and the
  fonts from `public/fonts/`.
- Live canvas (owner only): https://claude.ai/artifact/NAio8SeMDpRU6C9rHphpUM
- Benchmark: hadrian.co (regular-weight display type, big lead text,
  full-bleed photography, hairline rules, very few elements per screen).

## What wins

This brief and the reference pages override the **visual** rules in
`CLAUDE.md` §5, §6 (styling only), §7, §15 and §16 where they disagree.
Everything else in `CLAUDE.md` still holds: the stack, static output, no
`postcss.config.mjs`, `assetsInlineLimit: 0`, the CSP, i18n routing, the
accessibility floor, mobile first, and the "never claim / never fake" rules.

**The reference HTML uses inline `style=""` attributes for convenience only.**
Production must not: the CSP (`default-src 'self'`, §10) blocks them. Move every
style into tokens, `global.css` primitives or component-scoped `<style>`.
No arbitrary hex in components; add tokens instead.

When done, add a §17 "Design v3" to `CLAUDE.md` summarising this file, and
mark the superseded lines in §5/§15/§16.

## Principles (why it stopped looking generated)

1. Display type is **General Sans 400** at large sizes with tight tracking.
   Bold display type is gone. Weight 500 is for buttons and UI, 600 only for
   the wordmark.
2. Each page opens with a **full-bleed photo hero** and then **one large
   statement paragraph**, indented to start at column 4.
3. Every section has its own composition. No bordered cards, chips, tags,
   icons-in-boxes, eyebrow labels, decorative numbering, coloured accent
   bars or pale "CTA bands".
4. Structure comes from hairline rules, a 12-column grid and space.
5. Few elements per screen; generous section padding.

## Tokens

| Token | Value |
|---|---|
| Container | `max-width: 1312px` including side padding `clamp(20px, 4.5vw, 64px)`; `box-sizing: border-box` everywhere |
| Grid | 12 columns, `column-gap: 24px` |
| Navy (ink + dark bands) | `#051b38` (`--color-navy`) |
| Footer | `#041324` (`--color-navy-deep`) |
| Pale band | `#F2F4F6` (`--surface-pale`) |
| Hairline on white | `#E2E6EA` (`--line`) |
| Hairline on navy | `rgba(255,255,255,.22)`; scope-band rules `.4` |
| Body text | `#374151`; secondary `#4B5563`; quiet labels `#5C6572` |
| Link (light) | `#155e75`; on navy use white with underline |
| Cyan `#06b6d4` | only the wordmark dot (plus existing focus tokens) |
| On-navy text | `#fff`, then `.88 / .86 / .78 / .72 / .6` alpha |
| Radius | `2px` on buttons and inputs; photos square-cornered |
| Section padding | usually `clamp(96px, 10vw, 152px)` top and bottom |

### Type scale (all display lines `text-wrap: balance`)

| Role | Face | Size / line-height / tracking |
|---|---|---|
| Page hero h1 | General Sans 400 | `clamp(56px, 8vw, 116px)` / .92 / -.045em |
| Home slide title | General Sans 400 | `clamp(48px, 7vw, 104px)` / .95 / -.045em |
| Home intro h1 | General Sans 400 | `clamp(46px, 5vw, 72px)` / 1 / -.045em |
| h2 | General Sans 400 | `clamp(38px, 4.4vw, 64px)` / 1 / -.04em (long h2s: `clamp(34px, 3.3vw, 48px)`) |
| Statement | General Sans 400 | `clamp(26px, 3vw, 42px)` / 1.22 / -.022em, navy |
| Hero lead | General Sans 400 | `clamp(19px, 1.7vw, 23px)` / 1.4 |
| Row titles (about, industries) | General Sans 400 | `clamp(26px, 2.6vw, 36px)` / 1.12 / -.025em |
| Tile titles | General Sans 400 | `23px` / 1.2 / -.015em |
| Big figures (home glance) | General Sans 400 | `clamp(32px, 4.2vw, 62px)` / 1 / -.045em |
| Large list items (navy bands) | General Sans 400 | `clamp(20px, 1.9vw, 26px)` / 1.3 |
| Body | Roboto 400 | 17px / 1.6 (16px in tiles and rows) |
| Labels | Roboto 400 | 13–15px, quiet colour, sentence case |

Nothing under 13px. Chinese keeps its existing overrides (§5).

### Buttons and links

- **Button**: General Sans 500 16px, padding `16px 24px`, radius 2px, drawn
  arrow (`Icon.astro`) after the label that moves 4px right on hover.
  Navy on light grounds, white on navy.
- **Text link**: General Sans 500 16px, 1px underline as a bottom border with
  4px padding, same arrow.
- **Header quote button**: white fill, navy text, General Sans 500 15px.

## Components

| Component | Notes |
|---|---|
| `Header.astro` | Navy, 76px tall. Wordmark General Sans 600, 0.12em tracking. Nav General Sans 400 15px at 72% white; active item white with a 1px underline. Below 900px the nav and quote button hide and a "Menu" button opens the existing drawer. |
| `PageHero.astro` (replaces `PageHead.astro`) | Full-bleed photo, height `clamp(520px, 52vw, 700px)`. Two scrims: left-to-right navy `.82 → .45 → .08`, and the bottom 60% navy `.7 → 0`. h1 and lead bottom-left inside the container, bottom padding `clamp(48px, 6vw, 88px)`. Keep the settle/drift motion. |
| `Statement.astro` | 12-column grid, text from column 4 to the end (full width below 900px), optional actions row 44px below. |
| `SectionHead` | h2 on the left, optional short note on the right (max ~380px), aligned to the baseline. |
| `PhotoTile` | 4:3 photo, title, one short line. Hover: photo scales to 1.05 (use `scale`, not `transform`), title underlines. |
| `EditorialRow` (/industries) | Photo (3:2) in columns 1–3, name in 4–7, two labelled facts in 8–12, hairline above. Stacks below 860px. |
| `PhotoScopeBand` (/products) | Full-bleed photo, navy scrim bottom-up `.94 → .72 → .5`, h2 top-left, five columns on `.4` white rules at the bottom. |
| `NavyListBand` | Navy section: h2 + lead + white button on the left, large-type list on hairlines on the right. Used on /sourcing and the home hard-to-find band. |
| `StepColumns` (/sourcing) | Five columns, 1px navy rule on top, "Step n" label, name 26px, body. |
| `TypeWall` (/brands) | Per discipline: label + count in columns 1–3, names in 4–12 as comma-separated display type `clamp(28px, 3.1vw, 44px)` with light-grey commas. |
| `RowList` (/about) | Title in columns 1–6, body in 7–12, hairline rows. |
| `DetailsBand` (/about) | Navy, four cells on hairlines: registered name, office, 办公地址, contact. |
| `ClosingCTA` | h2 + one sentence + button, no rule above. Not on every page; see the order below. |
| `Footer.astro` | Content unchanged; wordmark in General Sans 600; labels at 60% white. |

## Page by page (section order)

**Home** — `home.html`
1. Rolling hero, full-bleed, height `clamp(560px, 56vw, 780px)`. Each slide:
   title, line, white "Send a part number" button and a white text link.
   Below the photo, a navy bar: round pause/play button, then four tabs, each
   with a 2px progress line (white fill runs 5s) above its label. Crossfade
   .9s, slow zoom 1.06 → 1 over 9s. Keep every behaviour in
   `src/scripts/rolling-hero.ts` (tablist, roving tabindex, arrow keys,
   reduced motion rests on slide 1). Below 900px the tab labels hide and only
   the four progress lines show.
2. Intro: h1 "We find the part. Then we supply it." (break after the first
   sentence) in columns 1–6; lead (display face, ~25px) and body paragraph
   in columns 8–12; button + text link.
3. "Three ways an enquiry arrives" on the pale band: SectionHead with the
   no-client note, three PhotoTiles with text links.
4. "Treteone at a glance": four figures on 1px navy rules, columns
   `1fr 1fr 1.4fr 1.4fr` (two columns below 900px). 12 and 9 keep the count-up.
5. Split: photo left half, navy right half — "We hold no stock. That is the
   point.", lead in display face, body, white text link.
6. Capabilities: h2 + lead + "All 12 categories" link in columns 1–4;
   eight items in a two-column list from column 6. Each item: name, short
   clause in link colour, body; whole item links to its row on /products.
7. Hard-to-find: NavyListBand ("What to send" small label above the list).
8. Brands: SectionHead with "All brands" link and the round pause button;
   two marquee rows of names in display type `clamp(34px, 4.2vw, 60px)`,
   opposite directions, 60s loop, edge fades, pause on hover/focus/button;
   plain list for assistive tech. Reduced motion: static.
9. "About our work" on the pale band: a photo card ("How a quote is put
   together") beside a navy card showing the wordmark, registered name and
   the address in both scripts ("Who you are dealing with").

**Products** — `products.html`: PageHero → Statement with button + text link →
"Categories" SectionHead + 12 PhotoTiles (4 columns, auto-fill
`minmax(270px, 1fr)`, row gap 56px) → PhotoScopeBand (5 scope steps) →
ClosingCTA. Each tile still links to `/quote/?category=<slug>`.

**Industries** — `industries.html`: PageHero → Statement → "Sector by sector"
+ nine EditorialRows (each links to `/quote/?industry=<slug>`) → ClosingCTA.

**Sourcing** — `sourcing.html`: PageHero → Statement → "What we check" (h2 in
columns 1–3, four blocks in a 2×2 grid from column 4) → NavyListBand
("Send whatever you have.") → "After you send it" + StepColumns. No closing
CTA (the navy band carries it).

**Brands** — `brands.html`: PageHero → Statement → filter row (text tabs with
a 1px underline on the active one; search field with only a bottom border) →
three TypeWall groups → ClosingCTA ("Not on the list?"). Adapt
`brand-filter.ts`: hide non-matching names, hide empty groups, update counts,
announce "Showing n of 32".

**About** — `about.html`: PageHero → Statement → "How we work" RowList (five
rows; the sixth "A registered company" row is replaced by the band below) →
DetailsBand → ClosingCTA.

**Quote** — not in the mockups. Restyle in the same language: PageHero-sized
type without the photo (navy band), form controls with 2px radius, labels
14px, v3 buttons. Keep all form logic (§8).

**404** — same treatment as Quote, one line and a link home.

## Copy changes

Add the new keys in `src/i18n/en/*` and matching `zh` keys (draft the Chinese,
and list every new zh string in the README as needing native review, §12).

| Page | Key / text |
|---|---|
| All heroes | h1 is the plain page name: "Products", "Industries", "Hard-to-find parts", "About". Brands: the mockup says "Brands"; §9 fixes the wording "Brands we source" — use "Brands we source". |
| Products | Lead: "Twelve categories, from a single bearing to a complete production line." Statement: "Nothing is held in stock. Every line is quoted against the specification you send: a part number, a nameplate photograph, a datasheet or a whole list." Note: "Not sure where your item fits? Send the part number and we will place it." Scope h2: "From one component to a complete system". Closing: "Send a part number." / "Or a nameplate photo, a datasheet or a whole list. Only a way to reach you is required. You get a reference number straight away." Tile lines: the `spec` text with " · " shown as ", ". |
| Industries | Lead: "Nine sectors, each with its own operating conditions." Statement: "The same part behaves differently in slurry, in sour service and on a dusty kiln line. So we ask for the operating data that decides the answer, not only the part number." h2: "Sector by sector". Labels: "Usually asked for" / "Data we ask for" (split `spec` at " — "). Closing: "Sector not listed?" / "The operating data matters more than the sector name. Send it with the part and we will take it from there." |
| Sourcing | Lead: "Obsolete, discontinued and unmarked. Traced from whatever you have." Statement: the current page lead, reworded: "Most enquiries reach us after the usual suppliers have said no. We first establish exactly what the item is, then who still makes it, or something that does the same job." h2s: "What we check", "Send whatever you have.", "After you send it". Band lead: "There is no minimum. A single blurred nameplate and a four-hundred-line bill of quantities go to the same team." |
| Brands | Lead: "The manufacturers buyers ask for most often." Statement: "This list reflects what is requested most, not the limit of what we can source. If the manufacturer you need is missing, send the enquiry anyway." Group count: "{n} manufacturers". Closing uses the existing `brands.none.*`. |
| About | Lead: "An industrial supply and sourcing company in Guangzhou, China." Statement: registered sentence + "We supply parts and equipment to plants worldwide, working from the part number, the drawing or the photograph." Band: "Company details" / "The same details appear at the foot of every page." Closing: "Send a part number." / "A single item and a full bill of quantities go through the same team. Only a way to reach you is required." |
| Home | Em-dash asides rewritten with commas (see `home.html` for exact text). Capability headings split at " — " into name + clause. |

## Done means

- `npm run build` and `npx astro check` pass; `npm run budget` under 1.5 MB.
- Every route in both languages matches its reference at 1440px and 390px
  (take screenshots and compare); no sideways scroll at 320px or at 200% text.
- No inline `style` attributes or inline scripts in the built HTML.
- Reduced motion freezes the hero, marquee and reveals.
- Lighthouse accessibility 100, performance ≥ 90 on mobile.
