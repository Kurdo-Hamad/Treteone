# Build history

How the site got here: notes from the build passes of September to November
2026, moved out of the README in December 2026. They are kept for their
reasoning and their measurements. **They do not describe the current site**: many
components, files and colours named here are gone. For today's site read the
[README](../README.md), and for the rules read [CLAUDE.md](../CLAUDE.md).

---

## Real photography vs the §8 budget — measured

The placeholder plates are synthetic hatch-and-text, which compresses far better
than a photograph. So before building further, five real industrial photographs
(Wikimedia Commons, CC/PD, easy through to very busy) were centre-cropped to
each aspect ratio the site uses and run through **Astro's exact pipeline** —
calibrated first against Astro's own output, reproducing it to within 0.24%.

**Mobile 412px @2×, all 31 images at the time of the test:**

| | arrival | deferred | images | + non-image | total | budget |
|---|---|---|---|---|---|---|
| placeholders | 122 KB | 439 KB | 561 KB | 362 KB | 923 KB | 60% |
| real, mean photo | 212 KB | 818 KB | 1030 KB | 362 KB | 1392 KB | 91% |
| real, busiest photo | 292 KB | 1117 KB | 1409 KB | 362 KB | **1771 KB** | **115%** |

**The budget does not survive real photography as configured.** The mean squeaks
under, but the test is not the mean — it is whatever photography is actually
supplied, and a busy factory-floor shot puts the page 15% over §8.

Astro passes no `quality`, so sharp's AVIF default of 50 applies. Worst-case
totals by quality:

| AVIF q | images | total | budget |
|---|---|---|---|
| 50 (current) | 1409 KB | 1771 KB | 115% over |
| 45 | 1186 KB | 1548 KB | 101% over |
| **40** | **967 KB** | **1329 KB** | **87% — holds** |
| 35 | 813 KB | 1175 KB | 77% |

**Recommendation: set `image.quality` to 40.** It holds worst-case with room for
About and the QuoteForm. Everything here renders behind `grayscale(.3–.4)` and
contrast filters at modest sizes, so 40 should be invisible — but that needs one
look at a real photograph, so **it has not been changed.** One line in
`astro.config.mjs` when you decide.

Two things that do *not* help: pre-desaturating sources to match the CSS filter
saves ~4%, and desktop (2.1 MB at 1440 @2×) is a separate problem — §8's budget
is explicitly "first mobile load", so mobile is the gate.

---

## AVIF quality is now 40

Set from the measurement below, after checking it: a 1:1 crop of the busiest
photograph at q40 behind the design's `grayscale(.35)` shows slight softening in
fine overhead detail, no blocking, no banding. Placeholders went 976 KB → 840 KB
even with two sections added, and the real-photo worst case now projects to
**1329 KB — 87% of budget** rather than 115%.

WebP and JPEG are left at sharp's defaults on purpose: they are fallbacks for
browsers without AVIF and never counted in the budget.

---

## Pass 5 notes

> Passes 2–5 notes describe the amber single-page build. Components named here
> may since have been renamed or removed — see "Build status" above.

### The About section's last point corrects itself

Point six says the registered name and licence number are published in the
footer. The footer currently shows two amber **TO BE SUPPLIED** chips, so as
written that point is a claim the page visibly cannot back up — precisely the
thing §1's second job ("are these people real?") is lost on.

It therefore carries a `pendingDescription` and, while `src/data/company.ts`
holds placeholders, reads: *"A registered Guangzhou company. Our address is in
the footer, and the registered name and licence number go there before launch."*
True today, and it switches to the confident wording by itself the moment real
values land. Nothing to remember.

### The form is a real form

`method="post" action="/api/quote"` with a real endpoint. With JavaScript it
posts by fetch and renders success or failure in place — never a redirect (§7).
Without JavaScript the browser posts it normally and the function answers with a
plain confirmation page carrying the same reference number, styled by
`public/form-response.css` so `style-src 'self'` still needs no exception.

A form that only works with JavaScript is a form that loses enquiries.

### A fast submission is flagged, not dropped

§7 asks for "a honeypot field plus a timing check". They are treated very
differently, on purpose:

- **Honeypot filled** → discarded silently, and told it succeeded so it does not
  retry. No person can see, tab to or hear that field, so the false-positive
  risk is effectively zero.
- **Submitted under 3 seconds** → **still emailed**, with `[CHECK]` prefixed to
  the subject and a note in the body. A returning buyer with autofill can submit
  in two seconds, and silently binning that enquiry is a far worse failure than
  reading one spam email.

### Reference numbers

`TO-20260911-K7Q3M` — UTC date plus five characters from an alphabet with no
O/0 or I/1, so it survives being read down a phone. Shown in-page on success and
in the no-JS page, and it is the email subject line.

### The endpoint is tested, not assumed

`npm run test:quote` calls the function directly with real `Request`/`FormData`
objects and a stubbed provider — 22 assertions, offline, sends nothing. It
proves the logic; it cannot prove Cloudflare routes `/api/quote` or that Resend
accepts the mail, so **still smoke-test one real submission after the first
deploy.**

### One thing outside the brief

`tsconfig.json` had `baseUrl`, which TypeScript 6 deprecates and 7 removes —
`tsc --noEmit` failed on it. Removed, and the `~/*` path mapping made relative
(`./src/*`) so it still resolves without it. Mentioned because it is outside
§6.11, §6.12 and §7.

---

## Pass 4 notes

### The logo fallback is resolved at build time, not in the browser

The prototype loads `logos/<slug>.svg` into an `<img>` and swaps to a dashed
tile on the `error` event. Here the component reads `public/logos/` during the
build and decides then. No broken-image flash, no error handler for the CSP to
trip over, and `BrandMarquee` ships **zero JavaScript**.

**All 32 tiles are currently the dashed fallback** — `public/logos/` is empty and
§10 still has the open question of which manufacturers may be shown as a logo at
all. A logo appears the moment its file exists; nothing else changes.

### The build now refuses a raster wrapped in an SVG

§8 is specific about this: "the MesoAxis header logo is 462 KB of exactly that,
on all 35 pages. Check before committing any logo or icon." That check is now
executable rather than a reviewer's job — `BrandMarquee` reads every SVG in
`public/logos/` and throws if it finds `<image>` or a base64 data URI:

```
public/logos/siemens.svg is a raster wrapped in an SVG, not a vector (CLAUDE.md §8).
```

Verified by planting one: it stops `npm run build`.

### A marquee is a bad way to hear 32 names

The moving rows are `aria-hidden` and assistive technology gets a plain static
list of every brand instead. Under `prefers-reduced-motion` the rows stop *and
wrap into a static grid*, with the duplicate copy dropped — freezing a marquee
mid-travel would hide most of the names, which is a worse outcome than the
motion it avoids.

### Both scroll-driven sections fail safe in the finished state

The process timeline's amber line is drawn **full** in CSS, and the script's
first act is to take it back to zero. If the bundle never arrives the timeline
looks complete rather than permanently empty. The line also only ever advances —
scrolling back up does not unwind it, because a step you have read stays read.

### §11 wording, checked in the output

No "authorised distributor", "agent" or "partner" claim appears in either
rendered page, and the trademark disclaimer is present on both. Worth
re-checking whenever brand copy changes.

---

## Pass 3 notes

### The industry picker is a real tablist, and that decided the crossfade

§6.7 asks for "real `tablist` semantics", so this follows the WAI-ARIA tabs
pattern rather than putting tab roles on a row of buttons:

- **roving tabindex** — the whole control is *one* Tab stop, not nine. Arrow
  keys move between tabs (both axes accepted, since the list is vertical on
  desktop and stacked on a phone), Home and End jump to the ends.
- **automatic activation** — selection follows focus, which is right when the
  panels are already in the document.
- **eight panels are `hidden`** — out of the accessibility tree and out of the
  tab order, not merely transparent.

That last point is why **the photo swap is instant rather than a crossfade**.
`hidden` is `display: none`; it cannot be faded. The alternative — keeping all
nine painted at `opacity: 0` — would put eight industries' worth of text in the
accessibility tree at all times. §6.7 says "swaps", and correct semantics beat a
0.6s fade. It also means the eight unshown photographs are never fetched until
their panel is opened, which is 134 KB a visitor may never spend.

If you want the fade back it is possible with `inert` + `aria-hidden` instead of
`hidden`, at the cost of loading all nine photos up front. Say the word.

### Hover previews without stealing focus

Hovering a tab selects it, as §6.7 requires, but deliberately does **not** move
DOM focus — a pointer sweeping down the list should not take the keyboard's
place in the page. Touch pointers are ignored on `pointerenter` because a tap
already sends a click.

### The scope scroller has nothing to operate, by design

It is prose with an illustration that keeps up. The media column is `aria-hidden`
because the corner tag only repeats the stage heading sitting beside it, so what
a screen reader gets is five headings and five paragraphs in order — which is
the argument the section is actually making. Each stage also carries an
`sr-only` "Stage 3 of 5", since the visible `03 / 05` is a mono glyph pair that
reads poorly aloud.

Under reduced motion the crossfade is dropped but the tracking stays: **which
stage you are reading is information, not decoration.**

### Another prototype contrast fix

The prototype dims inactive scope headings to `opacity: .42`. Those headings are
large enough that 4.34:1 would pass WCAG for large text — but §5 (as amended in
pass 1) puts the floor on a dark ground at `.50` full stop, so inactive headings
use `--on-dark-4` and the active one goes to white. One rule, no exceptions to
remember.

### All eight client scripts are now real modules

`scope-scroller.ts` and `rolling-hero.ts` both declared a top-level `root`, and
`astro check` failed: a file with no top-level `import` or `export` is a *global*
script to TypeScript, so every script in `src/scripts/` was sharing one scope.
Adding `export {}` to all eight fixes the collision and prevents the next one.
They were always ES modules at runtime — only TypeScript's view was wrong.

### `npm run budget` now separates arrival from deferral

With five sections of photography the single total had stopped being useful, so
it now splits by when an image is actually fetched: the hero's five load on
arrival and decide LCP, while the rail (below the fold and horizontally
off-screen), the scope stack (below the fold) and the industry panels (below the
fold *and* `hidden`) do not. Both figures print; the total is still the number
that has to pass, because a visitor who reads the whole page pays for all of it.

---

## Pass 2 notes

### The reply-time figure is marked, not stated

§10 lists the real reply-time commitment as still missing, so the fourth stat
renders as a marked placeholder rather than a claim: an amber dashed
**UNCONFIRMED** chip at label size, with the prototype's "1 working day" beneath
it in muted grey at a deliberately smaller size than a real figure, plus a
screen-reader-only line reading "This figure has not been confirmed and is not a
commitment."

The slot and the layout are therefore right, and nobody can screenshot the
number as a promise. Flipping it to fact is one field —
`confirmed: true` in `src/data/stats.ts` — and it is a decision about the
business, not about the site.

The other three are real: **12** and **8** (9 until mining was removed, Dec 2026) are counted from
`src/data/categories.ts` and `src/data/industries.ts` rather than typed in, so
the band cannot claim more than the site actually lists.

### `src/data/industries.ts` exists before the IndustryPicker does

The StatBand claims "9 industries served". Writing `9` into a component would be
a number with nothing behind it, so the nine industries are a data module and the
stat is `industries.length`. (Pass 3 added the `image` field and built the
picker on top of the same module.)

### The ticker ships zero JavaScript

Hover-pause and the reduced-motion freeze are both CSS. It is `aria-hidden`
because it says nothing the page does not already say — the same twelve names
are in the rail below it and in the footer, and a marquee is a poor way to hear
a list.

### Rail cards are articles with a stretched link, not wrapped anchors

The prototype wraps each card in one `<a>`. Here the card is an `<article>` and
the link sits on "Enquire", stretched over the card by a pseudo-element. That
keeps the category name a real `<h3>` instead of burying a heading inside a
link, and gives each link one clean accessible name — "Automation & Control —
send an enquiry" — rather than the card's entire text read as a link label.

### The rail's drag is mouse-only

Touch and pen already get native horizontal scrolling with momentum and
rubber-banding. Reimplementing that in JavaScript fights `touch-action` and
comes out worse, and §11 makes the phone the primary visitor — so the phone
keeps the behaviour it is good at. `pointerType !== 'mouse'` returns early.

A drag past 8px is swallowed on the way to `click`, so dragging across a card
and releasing does not follow that card's link.

### Everything degrades without JavaScript

- The rail scrolls natively — touch, trackpad, wheel and Tab all work. The
  prev/next buttons stay hidden until the script has run, because unscripted
  they would sit there doing nothing.
- Every stat is in the HTML at its final value. The count-up is decoration.
- `.rv` content is only hidden once `src/scripts/reveal.ts` has added
  `js-reveal` to `<html>`. If that bundle 404s, nothing disappears. The script
  also marks anything already on screen as revealed *before* hiding the rest,
  so content the visitor is already looking at never blinks.

### `npm run budget` now reads `sizes`

It was costing rail cards at their 1020w rendition because the candidate picker
assumed `sizes="100vw"`. It now resolves the `sizes` attribute against the test
viewport, which is the difference between 1020w and the 680w a phone really
fetches — about 84 KB, or 25% of the image weight. Worth knowing if you compare
against numbers from the previous pass.

---

## Decisions applied

> Passes 1–5. The palette items below (`--ink-3`, the amber interpunct) were
> superseded by the locked navy/cyan system; the contrast and CSP reasoning
> still holds.

Recorded here because CLAUDE.md now reflects them and the reasoning should not
be lost.

### Two colours added to §5

`--ink-3: #0F1215` (hero bed, footer ground) and `--white: #FFFFFF` (card and
marquee grounds, text on dark). Both were already in the approved prototype;
they are now named tokens in §5 rather than undeclared values.

### Text on dark raised from `.42` to `.50`

**The prototype fails AA at that point.** `rgba(255,255,255,.42)` on `--ink`
measures **4.34:1**, below the 4.5:1 needed for normal text, and the prototype
uses it for the footer legal line. The scale now bottoms out at `.50`
(**5.05:1**) and nothing is quieter. Recorded in §5 so it is not reintroduced.

### The amber interpunct stays

§9 now says the rule covers text a person needs to read, and exempts a
decorative `aria-hidden` separator inside the logotype. Not a finding in future
passes.

### Four files added to §3's tree

`src/layouts/Base.astro`, `src/i18n/ui.ts`, `src/data/company.ts`,
`src/data/hero.ts`, plus the root `scripts/` build tooling. §3 also now warns
against confusing root `scripts/` (Node, build-time) with `src/scripts/`
(vanilla JS, shipped).

---

## Removed in the October 2026 redesign, and why

- **`Ticker`, `StatBand`** — removed per §7. `src/data/stats.ts` is kept only as
  the place §12 says the reply time gets confirmed; nothing renders it.
- **`ProductRail` → `CategoryIndex`.** §3 puts "all 12 categories in full" on
  `/products`. A horizontal rail shows three and hides nine, most of all on a
  phone, so the page that exists to show every category now shows every
  category, in a grid, with no script.
- **`IndustryPicker` → `IndustryIndex`.** Same reasoning: a tablist shows one
  panel and hides eight, and its preview was hover-driven (§13). All nine are
  visible rows now.
- **`SourcingBand` → `SourcingChecklist`**, **`BrandMarquee` → `BrandStrip`** —
  renamed because their jobs changed. Build-time logo resolution and the
  raster-in-SVG guard moved to `src/data/brand-logos.ts`, shared by the strip
  and the grid.
