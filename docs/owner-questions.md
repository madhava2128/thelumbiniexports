# Owner Questions — Unconfirmed Product & Page Details

The following details were intentionally left out of the live pages because they are not yet confirmed in `src/content/stones.ts` or the client brief:

## Stone Trade Details (`/collection/[slug]` — Trade Buyer Targeting)

All 7 granite pages currently omit empty/unverified `tradeDetails` rows. Please reply with confirmed specifications for each item below so `tradeDetails` in `src/content/stones.ts` can be completed:

- `[OWNER TO CONFIRM]` **Seeded trade facts (`docs/claims/stones.md`)**: Confirm the stone appearances, typical uses, standard `18, 20, 30` mm slab thicknesses, and finishes listed in `docs/claims/stones.md`.
- `[OWNER TO CONFIRM]` **Custom sizes & thicknesses**: Confirm whether `"Custom sizes and thicknesses on request"` applies to all 7 stones.
- `[OWNER TO CONFIRM]` **Slab sizes per stone**: Standard gangsaw and cutter slab dimensions (length and height ranges in mm or ft) stocked or sawn per stone.
- `[OWNER TO CONFIRM]` **Container load capacity (20 ft and 40 ft)**: Typical sq m / sq ft / number of slabs / metric tonnes loaded per 20 ft and 40 ft export container by thickness.
- `[OWNER TO CONFIRM]` **Loading port(s)**: Which Indian seaport(s) containers are dispatched from (e.g., Krishnapatnam, Kakinada, Chennai, Nhava Sheva, Mundra).
- `[OWNER TO CONFIRM]` **Incoterms offered**: Confirm whether quotes are issued as **FOB**, **CIF**, **Both**, or **Ex-Works**.
- `[OWNER TO CONFIRM]` **Fabricators supplied**: Confirm whether stone fabricators are supplied alongside builders, distributors, and importers (omitted from Royal Blue trade copy until confirmed).
- `[OWNER TO CONFIRM]` **Lab test reports**: Confirm whether real lab test report PDFs exist for any of the 7 granite varieties/finishes so they can be hosted and linked on the stone pages.

## `/infrastructure` & `/infrastructure/quality-inspection` — Missing Process Media & Notes

`public/media/process/`, `docs/process-notes.md`, and `public/reports/` do not exist yet, so all 9 first-hand process steps were skipped rather than invented. Please supply the items below:

- `[OWNER TO CONFIRM]` **Create `docs/process-notes.md`**: Provide a plain-language 2–5 sentence summary written or approved by the client plus a caption for each photo for all 9 steps:
  1. `yard-blocks` (missing folder `public/media/process/yard-blocks/` — 0 photos, missing summary & captions)
  2. `cutting` (missing folder `public/media/process/cutting/` — 0 photos, missing summary & captions)
  3. `polishing` (missing folder `public/media/process/polishing/` — 0 photos, missing summary & captions)
  4. `lapotra-finish` (missing folder `public/media/process/lapotra-finish/` — 0 photos, missing summary & captions)
  5. `flame-finish` (missing folder `public/media/process/flame-finish/` — 0 photos, missing summary & captions)
  6. `quality-inspection` (missing folder `public/media/process/quality-inspection/` — 0 photos, missing inspection checklist details & captions)
  7. `packing` (missing folder `public/media/process/packing/` — 0 photos, missing summary & captions)
  8. `loading` (missing folder `public/media/process/loading/` — 0 photos, missing summary & captions)
  9. `rooftop-solar` (missing folder `public/media/process/rooftop-solar/` — 0 photos, missing factual note & captions; zero unverified capacity, savings, percentage, or "green" claims)
- `[OWNER TO CONFIRM]` **Media privacy & accuracy check**: Before uploading photos or MP4 videos (`< 15 MB`, plus a `.vtt` caption track if there is speech) into `public/media/process/<step>/`, blur any faces, vehicle registration plates, and customer names, and confirm every image alt description matches what is visible.
- `[OWNER TO CONFIRM]` **Real test report PDFs**: If real laboratory/stone test reports exist, upload them as PDF files into `public/reports/` so `/infrastructure/quality-inspection` can display `"Download test report"` with real file sizes.

## Home (`/`) Hero Video (`/public/media/hero/`)
- `[OWNER TO CONFIRM]` **Poster frame timestamp**: `hero-poster-desktop.webp` and `hero-poster-mobile.webp` were generated from the finished-slab clip at `2.5s` in `1224 (1).mov` (`originals/hero/1224.mov`). Confirm whether you want to keep `2.5s` or choose another timestamp from the video (or fall back to `/images/hero/the-lumbini-exports-granite-unit-hero.webp`).
- `[OWNER TO REVIEW]` **Trimmed hero video check**: Both desktop and mobile hero videos were trimmed (`0.00–1.70 s` yard truck clip and `10.50–13.68 s` walking-staff clip removed, `15.43 s` final duration). Watch the full trimmed video on desktop and phone over Wi-Fi and mobile data before deploying.

## Home (`/`) & Unit Facts
- `[OWNER TO CONFIRM]` **Quote turnaround & direct-office schema**: Confirm 24–48 hour quote SLA wording and whether the Waddepally registered office (`includeRegisteredOfficeInSchema`) or factory `GeoCoordinates` should be published.

## `/collection/royal-blue` & `/collection/flaming` (Product Detail Specs)
- [OWNER TO CONFIRM: Exact quarry region or state of origin for Royal Blue granite blocks]
- [OWNER TO CONFIRM: Any verified lab test results (compressive strength, water absorption, bulk density) if available for Royal Blue]
- [OWNER TO CONFIRM: Standard export slab dimensions (length x height ranges) and pricing/MOQ terms if you want them published]

## `/collection/flaming`
- [OWNER TO CONFIRM: Which specific granite colours from the collection are stocked or recommended in Flamed finish]
- [OWNER TO CONFIRM: Any verified slip-resistance test values (e.g. R-rating or pendulum test) for Flamed finish if available]
- [OWNER TO CONFIRM: Standard export slab/tile dimensions for Flamed finish orders]

## `/granite-manufacturers-warangal`
- [OWNER TO CONFIRM: Confirm the `"near Warangal"` proximity wording (`WARANGAL_PROXIMITY_LABEL` in `src/content/landing-pages.ts`) for the Elkathurthy, Hanamkonda unit]

## `/site-map`
- [OWNER TO CONFIRM: Keep `siteMapIndexable = false` in `src/content/site.ts` (`noindex, follow`, excluded from `sitemap.xml`), or set to `true` if you want `/site-map` indexed]
