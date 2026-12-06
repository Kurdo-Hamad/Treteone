# Licensed stock photography (client selection, Dec 2026)

**Every image in this directory is a licensed stock photograph chosen by
the client in December 2026. None of them is a photograph of Treteone**:
not its office, staff, warehouse, or any plant it has supplied. They
replaced the earlier Unsplash stand-ins (the same 32 filenames).

CLAUDE.md §12 still lists "32 real photographs" as outstanding. Nothing
here resolves it.

## What to keep in mind

- They are stock photographs of *somebody else's* plant and equipment.
  §1's second job is surviving the "are these people real?" check, and a
  buyer who reverse-image-searches a stock photo has their answer. They
  are rendered with `alt=""` because they show the subject in general,
  not Treteone's own work.
- `about/portrait.jpg` is a stock photograph of an **empty meeting room
  with city views** (replaced Dec 2026; the earlier one showed people in a
  glass meeting room). No page renders it today. Do not wire it into
  /about as "our office": someone else's room presented as ours is the
  same problem as above. "Treteone office, Liwan District"
  keeps its registered-record frame on purpose.
- `src/data/standIns.ts` still controls which slots show photography;
  `SHOW_STAND_INS = false` puts every slot back to its labelled placeholder.

## How they were added

From the client's folder `treteone-photos` (Desktop), Dec 2026, under the
same filenames (`Products/pumps.JPG` saved as `pumps.jpg`). Each original
was resized to at most **2560px on its long edge** at JPEG q90, with crop
and orientation unchanged. The site never serves anything wider than
1920px, and the full-size originals (about 410 MB) would have stayed in
git history for good. The client keeps the originals.

| folder | files | original sizes |
|---|---|---|
| `hero/` | `hero-01` … `hero-05` | 3872–7952px wide, all landscape |
| `products/` | the 12 category slugs | `compressors-compressed-air` is 1280 × 1147 (stored as is); the rest 2400px or wider |
| `industries/` | the 8 sector slugs (no mining) | 5000–7621px wide |
| `scope/` | `component`, `spare-part`, `assembly`, `machine`, `complete-system` | 5138–7680px wide, landscape |
| `sourcing/plate.jpg` | from `others/sourcing-plate.jpg` | 2400 × 2408 |
| `about/portrait.jpg` | from `others/about-portrait.jpg` (replaced 6 Dec 2026) | 6720 × 4480, stored at 2560 × 1707 |

`others/logo-Treteone.svg` in the client's folder was not imported.

## Replacing them

Overwrite the file. Nothing else changes: the filename is the contract,
the subject each one should show is in `scripts/make-placeholders.mjs`,
and Astro re-derives every AVIF and WebP rendition at build.

After replacing any `hero/` file, or any photograph a page band uses
(`pageImage()` in `src/data/standIns.ts`), re-measure the text contrast
(CLAUDE.md §17, "Contrast decision" and "Scrim"). Figures of 6 Dec 2026, after slide n
was set to `hero-0n.jpg`, with the existing scrim, using the brightest 5% of
each text line box (worst line of each block):

| slide | photo | title 1440px | line 1440px | title 390px | line 390px |
|---|---|---|---|---|---|
| Spare parts & MRO | hero-01 | 6.72 | 7.18 | 5.85 | 10.91 |
| Equipment & machinery | hero-02 | 4.08 | 6.13 | 5.57 | 9.99 |
| Automation & instrumentation | hero-03 | 3.89 | 6.33 | 4.78 | 8.00 |
| Hard-to-find & obsolete | hero-04 | 7.65 | 10.90 | 7.30 | 9.66 |

All titles are at or above 3:1 and all lines at or above 4.5:1, so the
scrim was not changed.

### Lighter scrim (6 Dec 2026, client request)

The scrim was lightened and moved behind the copy (CLAUDE.md §17, "Scrim";
values in `tokens.css`, "Photo scrims"). Re-measured for every hero slide
and every photo page band, in English and Chinese, at 1440px and 390px.
Method: headless Chrome at 1× with reduced motion (so nothing is mid-zoom),
the copy hidden, each text line's box screenshot, and the contrast taken at
the brightest 5% of its pixels; the worst line of each block is shown. The
lead on a page band is white at .88, composited over each pixel. Old → new;
targets are 3:1 for titles (large text) and 4.5:1 for lines.

| where | photo | lang | title 1440px | line 1440px | title 390px | line 390px |
|---|---|---|---|---|---|---|
| Slide 1 · Spare parts & MRO | hero-01 | en | 6.74 → 7.76 | 7.18 → 7.16 | 6.02 → 6.63 | 10.95 → 7.55 |
| Slide 2 · Equipment & machinery | hero-02 | en | 4.09 → 6.45 | 6.15 → 6.68 | 5.70 → 5.57 | 9.95 → 7.12 |
| Slide 3 · Automation & instrumentation | hero-03 | en | 3.89 → 6.65 | 6.31 → 7.09 | 4.78 → 4.91 | 8.02 → 4.59 |
| Slide 4 · Hard-to-find & obsolete | hero-04 | en | 7.66 → 9.33 | 10.90 → 9.33 | 7.36 → 7.05 | 9.68 → 6.87 |
| /products band | scope/complete-system | en | 9.24 → 8.38 | 9.52 → 7.46 | 13.44 → 11.61 | 10.35 → 9.84 |
| /industries band | hero-05 | en | 8.52 → 7.88 | 8.02 → 6.46 | 6.89 → 8.37 | 9.36 → 7.37 |
| /sourcing band | hero-02 | en | 5.88 → 6.45 | 7.74 → 6.52 | 5.58 → 7.63 | 9.10 → 8.02 |
| /brands band | hero-03 | en | 5.19 → 4.12 | 7.58 → 6.06 | 6.18 → 7.61 | 5.85 → 5.60 |
| /about band | hero-04 | en | 10.05 → 9.68 | 9.85 → 7.69 | 13.15 → 13.42 | 6.64 → 6.63 |
| Slide 1 · Spare parts & MRO | hero-01 | zh | 6.95 → 7.76 | 7.27 → 7.17 | 8.64 → 8.39 | 11.36 → 7.27 |
| Slide 2 · Equipment & machinery | hero-02 | zh | 5.74 → 7.30 | 7.55 → 7.51 | 10.15 → 7.97 | 11.85 → 8.14 |
| Slide 3 · Automation & instrumentation | hero-03 | zh | 3.88 → 4.76 | 6.63 → 7.14 | 7.02 → 7.69 | 9.74 → 4.63 |
| Slide 4 · Hard-to-find & obsolete | hero-04 | zh | 9.22 → 10.16 | 10.90 → 9.34 | 10.81 → 7.86 | 12.33 → 8.39 |
| /products band | scope/complete-system | zh | 9.18 → 8.27 | 10.29 → 7.56 | 13.22 → 11.00 | 11.00 → 10.52 |
| /industries band | hero-05 | zh | 9.31 → 7.98 | 11.67 → 10.39 | 9.21 → 8.38 | 9.79 → 8.14 |
| /sourcing band | hero-02 | zh | 7.26 → 7.17 | 8.97 → 7.43 | 8.34 → 8.12 | 9.09 → 8.02 |
| /brands band | hero-03 | zh | 4.67 → 3.28 | 8.92 → 6.28 | 5.51 → 7.52 | 6.94 → 6.44 |
| /about band | hero-04 | zh | 11.79 → 10.43 | 9.99 → 7.77 | 10.80 → 12.24 | 6.74 → 6.74 |

Lowest after the change: title 3.28 (/brands, Chinese, 1440px; the long
title runs to 72% of the width, onto the bright side of hero-03), line 4.59
(slide 3, 390px). Hero text links: 6.05 or better. Everything passes, so no
extra shade was added for any one photograph. Titles that rose did so
because the old shade faded out across the right end of long titles, while
the pool holds full strength out to 55% of the width; the photograph as a
whole is shaded far less (figures in CLAUDE.md §17).
