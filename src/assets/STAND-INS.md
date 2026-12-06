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

After replacing any `hero/` file, re-measure the hero text contrast
(CLAUDE.md §17, "Contrast decision"). Figures of 6 Dec 2026, after slide n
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
