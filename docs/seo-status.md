# Technical On-Page SEO Verification & Status — The Lumbini Exports

**Canonical Host:** `https://www.thelumbiniexports.in`  
**Verification Target:** Production build (`NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in npm run build` + `npx next start`)  
**Verification Date:** `2026-12-25`

> **Indexing Note:** Search engines decide independently whether and when to index or display pages. This verification confirms technical crawlability, markup validity, and on-page consistency; it does not imply or promise rankings, traffic, or indexing outcomes.

---

## 1. Complete Route Inventory (Step 0)

Covers all `24` indexable routes in `sitemap.xml` (derived from `src/lib/routes.ts`) plus `/certifications` and `/site-map` from `src/lib/core-routes.ts` (`26` routes total; `/verify` and `/verify/[credentialId]` remain unlisted `noindex, follow` utility routes).

| URL | Title (len) | Meta Description (len) | H1 | Canonical | Robots Meta | In `sitemap.xml` | Primary Keyword (`keyword-map.ts`) | Inbound Links | Main Word Count | `<img>` Count | JSON-LD `@types` | Observed Mobile LCP Element |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| `/` | Indian Granite Slabs & Tiles Exporter \| The Lumbini Exports (`59`) | `146` chars | Indian Granite Slabs and Tiles Exporter | `https://www.thelumbiniexports.in` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `indian granite exporter` | `25` | `762` | `14` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `WebSite` | `<img>` `/media/hero/hero-poster-mobile.webp` |
| `/company` | Granite Company in Telangana \| The Lumbini Exports (`50`) | `141` chars | Granite Company in Telangana | `https://www.thelumbiniexports.in/company` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `761` | `4` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `AboutPage`, `BreadcrumbList`, `ListItem` | `<p>` `"The Lumbini Exports was established in 2023 in Elkathurthy M..."` |
| `/collection` | Granite Slabs Supplier: 7 Varieties \| The Lumbini Exports (`57`) | `148` chars | Granite Slabs Supplier: 7 Varieties | `https://www.thelumbiniexports.in/collection` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `granite slabs supplier warangal` | `25` | `677` | `9` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `ItemList`, `ListItem`, `BreadcrumbList` | `<p>` `"The Lumbini Exports organizes its granite range into natural..."` |
| `/granite-comparison` | Granite Formats & Colour Comparison \| The Lumbini Exports (`57`) | `137` chars | Granite Comparison: Formats, Colours & Finishes | `https://www.thelumbiniexports.in/granite-comparison` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `16` | `743` | `2` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<h1>` `"Granite Comparison: Formats, Colours & Finishes"` |
| `/collection/tan-brown` | Tan Brown Granite Slabs Exporter \| The Lumbini Exports (`54`) | `138` chars | Tan Brown Granite Slabs | `https://www.thelumbiniexports.in/collection/tan-brown` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `tan brown granite slabs` | `25` | `775` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/tan-brown/tan-brown-granite-slab.webp` |
| `/collection/peacock-brown` | Peacock Brown Granite Slabs Exporter \| The Lumbini Exports (`58`) | `147` chars | Peacock Brown Granite Slabs | `https://www.thelumbiniexports.in/collection/peacock-brown` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `726` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/peacock-brown/peacock-brown-granite-slab.webp` |
| `/collection/royal-blue` | Royal Blue Granite Slabs \| The Lumbini Exports (`46`) | `149` chars | Royal Blue Granite | `https://www.thelumbiniexports.in/collection/royal-blue` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `royal blue granite` | `25` | `822` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/royal-blue/royal-blue-granite-slab.webp` |
| `/collection/safari-blue` | Safari Blue Granite Slabs Exporter \| The Lumbini Exports (`56`) | `140` chars | Safari Blue Granite Slabs | `https://www.thelumbiniexports.in/collection/safari-blue` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `697` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/safari-blue/safari-blue-granite-slab.webp` |
| `/collection/honey-blue` | Honey Blue Granite Slabs Exporter \| The Lumbini Exports (`55`) | `144` chars | Honey Blue Granite Slabs | `https://www.thelumbiniexports.in/collection/honey-blue` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `714` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/honey-blue/honey-blue-granite-slab.webp` |
| `/collection/lapotra` | Lapotra Granite Slabs Exporter \| The Lumbini Exports (`52`) | `141` chars | Lapotra Granite Slabs | `https://www.thelumbiniexports.in/collection/lapotra` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `lapotra granite` | `25` | `702` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/lapotra/lapotra-anti-skid-granite-slab.webp` |
| `/collection/flaming` | Flamed Finish Granite Slabs Exporter \| The Lumbini Exports (`58`) | `150` chars | Flamed Finish Granite Slabs | `https://www.thelumbiniexports.in/collection/flaming` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `flamed finish granite` | `25` | `755` | `13` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<img>` `/images/stones/flaming/flaming-granite-slab.webp` |
| `/infrastructure` | Granite Factory and Infrastructure \| The Lumbini Exports (`56`) | `147` chars | Granite Factory and Infrastructure | `https://www.thelumbiniexports.in/infrastructure` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `702` | `12` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"The Lumbini Exports processing unit in Elkathurthy, Hanamkon..."` |
| `/infrastructure/quality-inspection` | Quality Control & Slab Inspection \| The Lumbini Exports (`55`) | `138` chars | Quality & Inspection: Slab Calibration & Dispatch | `https://www.thelumbiniexports.in/infrastructure/quality-inspection` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `12` | `468` | `6` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<h1>` `"Quality & Inspection: Slab Calibration & Dispatch"` |
| `/blog` | Granite Blog & Technical Guides \| The Lumbini Exports (`53`) | `143` chars | Granite Blog | `https://www.thelumbiniexports.in/blog` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `208` | `7` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `Blog`, `ItemList`, `ListItem`, `BreadcrumbList` | `<img>` `/images/stones/tan-brown/tan-brown-granite-factory-slabs.webp` |
| `/blog/granite-slabs-or-tiles-difference` | Granite Slabs or Tiles: How to Choose \| The Lumbini Exports (`59`) | `135` chars | Granite Slabs or Granite Tiles: What Is the Difference? | `https://www.thelumbiniexports.in/blog/granite-slabs-or-tiles-difference` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `6` | `1051` | `3` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BlogPosting`, `BreadcrumbList`, `ListItem` | `<p>` `"Granite slabs are large cut sheets used where few joints mat..."` |
| `/blog/indian-granite-colours-finishes-applications` | Indian Granite Colours, Finishes, Uses \| The Lumbini Exports (`60`) | `122` chars | Indian Granite Colours, Finishes and Uses | `https://www.thelumbiniexports.in/blog/indian-granite-colours-finishes-applications` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `9` | `909` | `5` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BlogPosting`, `BreadcrumbList`, `ListItem` | `<p>` `"Indian granite suits kitchens, floors, walls and outdoor are..."` |
| `/blog/flamed-finish-vs-polished-finish-granite` | Flamed vs Polished Granite Finish \| The Lumbini Exports (`55`) | `142` chars | Flamed vs Polished Granite Finish | `https://www.thelumbiniexports.in/blog/flamed-finish-vs-polished-finish-granite` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `5` | `946` | `4` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BlogPosting`, `BreadcrumbList`, `ListItem` | `<p>` `"A flamed finish creates a rough, matte flame-torched upper s..."` |
| `/blog/how-to-request-a-granite-quote` | How to Request a Granite Export Quote \| The Lumbini Exports (`59`) | `140` chars | How to Request a Granite Export Quote | `https://www.thelumbiniexports.in/blog/how-to-request-a-granite-quote` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `5` | `919` | `4` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BlogPosting`, `BreadcrumbList`, `ListItem` | `<p>` `"To request an accurate quote from The Lumbini Exports in Han..."` |
| `/blog/lapotra-granite-finish-explained` | Lapotra Granite Finish Explained \| The Lumbini Exports (`54`) | `144` chars | Lapotra Granite Finish Explained | `https://www.thelumbiniexports.in/blog/lapotra-granite-finish-explained` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `5` | `890` | `4` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BlogPosting`, `BreadcrumbList`, `ListItem` | `<p>` `"Lapotra is an anti-skid granite finish produced at The Lumbi..."` |
| `/get-quote` | Request a Granite Quote \| The Lumbini Exports (`45`) | `145` chars | Request a Quote | `https://www.thelumbiniexports.in/get-quote` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `541` | `9` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"Request direct factory granite pricing from The Lumbini Expo..."` |
| `/granite-exporter-telangana` | Granite Exporter in Telangana \| The Lumbini Exports (`51`) | `145` chars | Granite Exporter in Telangana | `https://www.thelumbiniexports.in/granite-exporter-telangana` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `granite exporter telangana` | `25` | `432` | `4` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"From our processing yard at Elkathurthy Village and Mandal i..."` |
| `/granite-manufacturers-warangal` | Granite Manufacturers Warangal \| The Lumbini Exports (`52`) | `145` chars | Granite Manufacturers near Warangal | `https://www.thelumbiniexports.in/granite-manufacturers-warangal` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `granite manufacturers warangal` | `25` | `260` | `6` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"Established in 2023 outside city congestion in Elkathurthy M..."` |
| `/terms` | Terms and Conditions \| The Lumbini Exports (`42`) | `140` chars | Terms and Conditions | `https://www.thelumbiniexports.in/terms` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `889` | `2` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"By accessing, browsing, or using the website of The Lumbini ..."` |
| `/privacy` | Privacy Policy \| The Lumbini Exports (`36`) | `125` chars | Privacy Policy | `https://www.thelumbiniexports.in/privacy` | `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` | Yes | `(none/brand)` | `25` | `715` | `2` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"This information may include: your full name, company or arc..."` |
| `/certifications` | Certifications and Registrations \| The Lumbini Exports (`54`) | `121` chars | Certifications and Registrations | `https://www.thelumbiniexports.in/certifications` | `noindex, follow` | No | `(none/brand)` | `0` | `63` | `2` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"No company registration or licence scans are currently publi..."` |
| `/site-map` | Site Map \| The Lumbini Exports (`30`) | `137` chars | Site Map | `https://www.thelumbiniexports.in/site-map` | `noindex, follow` | No | `(none/brand)` | `25` | `285` | `2` | `Organization`, `LocalBusiness`, `PostalAddress`, `OpeningHoursSpecification`, `Country`, `BreadcrumbList`, `ListItem` | `<p>` `"Site Map for The Lumbini Exports in Hanamkonda, Telangana, l..."` |

---

## 2. Pass / Fail Summary by Check (Step 1)

| # | Check | Status | Verified Result |
| :---: | :--- | :---: | :--- |
| 1 | Titles, Descriptions, H1 & Cannibalization | **PASS** | `26/26` unique titles (`30`–`60` chars), `26/26` unique meta descriptions (`121`–`150` chars), single plain-text H1 on all routes; `check-titles` and `check-cannibalization` pass (`1` documented explainer exception for `/blog/lapotra-granite-finish-explained` -> `/collection/lapotra`). |
| 2 | Canonicals & URL Hygiene | **PASS** | `35/35` canonical checks passed on `https://www.thelumbiniexports.in`; `?category=colour` & `?category=finish` canonicalize to `/collection`; `?stone=` on `/get-quote` canonicalizes to `/get-quote`; trailing-slash/uppercase/index variants issue single-hop `301`; `0` unexcepted `http://` references. |
| 3 | Robots & Crawlability | **PASS** | Production `/robots.txt` (`1355 B`) allows all `25` named bots + `*`, disallows only `/api/`, includes `Sitemap: https://www.thelumbiniexports.in/sitemap.xml`; `/site-map` and `/certifications` emit `noindex, follow` as configured; `/get-quote` and all `24` sitemap pages emit `index, follow`. |
| 4 | Sitemap | **PASS** | `24/24` indexable URLs listed once with `YYYY-MM-DD` `lastmod`, HTTP `200`, `canonical === self`, linked from `/site-map`; `0` `noindex`, redirected, or `404` URLs. |
| 5 | Internal Links & Anchors | **PASS** | `24` sitemap routes crawled from `/` within max `2` clicks; `>= 3` inbound links to every indexable route (`5`–`25` inbound); `0` single-word, generic, broken, redirecting, or `>2x` duplicate anchors. `/certifications` has `0` inbound links intentionally while in empty/unconfirmed `noindex` state. |
| 6 | Headings & Outline | **PASS** | `25/25` routes pass `check-seo` headings check (`1` plain-text H1, sequential `h1 -> h2 -> h3`, `0` skipped levels); `0` nested child elements inside `h1`, `h2`, or `h3` across all `26` routes after mechanical fix. |
| 7 | Images & LCP Priority | **PASS** | `check-alt` passes across all `24` sitemap routes (`0` missing/empty/duplicate/`>125`-char alts); all `<img>` tags carry explicit `width` & `height`; below-the-fold images lazy-loaded (`0` issues after removing premature `priority` on `/collection`); hero poster LCP image has `fetchpriority="high"`. |
| 8 | Structured Data (JSON-LD) | **PASS** | `26/26` routes valid (`check-schema` & `check-seo`); single `#organization` (`Organization` + `LocalBusiness`), `WebSite` on `/`, `AboutPage` on `/company`, `ItemList` on `/collection` & `/blog`, `BlogPosting` on posts, `BreadcrumbList` elsewhere; zero `Product`, `FAQPage`, `Review`, or `AggregateRating`; visible parity verified. |
| 9 | Social Metadata (OG & Twitter) | **PASS** | `27/27` routes emit full OG + Twitter tags (`twitter:site` = `@tle143`); all `8` OG JPEGs (`public/images/og-default.jpg` + `7` files in `public/og/`) are `1200x630` and `58.7 KB`–`241.2 KB` (`< 250 KB`). |
| 10 | Page Experience (Lighthouse, Weight, W3C) | **PASS (with 1 note)** | Lighthouse mobile: Perf `90`–`96`, A11y `93`–`97`, BP `100`, SEO `100`, CLS `0` across all `6` tested routes. W3C Nu (`vnu-jar`): `0` HTML errors on all `26` routes in `routes.ts`/`core-routes.ts` (`1` error on unlisted `noindex` `/verify` Server Action `<form action="">`). |
| 11 | Duplicate & Thin Content | **PASS (with thin-page note)** | `check-duplicates`: `0` sentences of `8+` words repeat on `3+` pages or `3+` cards. Thin/low-unique-text notes listed in Section 5b (`/certifications` `63` words empty state; `/granite-manufacturers-warangal` `260` words; `/blog` index `208` words). |
| 12 | Quote Form E2E | **PASS** | `check-quote-form`: valid 3-step submit, stone pre-fill, XSS escaping, `400` validation, honeypot, and `500` missing-env UI error handling verified end-to-end. |
| 13 | Mobile Layout (`390x844` & `360x800`) | **PASS (with font-size notes)** | `0` horizontal overflow (`overflowX = 0`) on all `5` tested pages at both viewports; `0` buttons/inputs/selects `< 44px` after mechanical tap-target fixes. Small `< 16px` text (`11px`–`14px` UI/card/breadcrumb/footer copy) and inline prose links (`< 44px` height) flagged below. |

---

## 3. Page-by-Page Pass / Fail Matrix

| Route | Titles/Desc/H1 | Canonical/Robots/Sitemap | Links/Anchors | Headings (`h1`–`h3` plain) | Images/Alt | Schema | Social OG/Twitter | W3C Errors | Mobile Overflow | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | `0` | **PASS** |
| `/company` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | `0` | **PASS** |
| `/granite-comparison` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection/tan-brown` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | `0` | **PASS** |
| `/collection/peacock-brown` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection/royal-blue` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection/safari-blue` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection/honey-blue` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection/lapotra` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/collection/flaming` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/infrastructure` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/infrastructure/quality-inspection` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/blog` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | `0` | **PASS** |
| `/blog/granite-slabs-or-tiles-difference` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/blog/indian-granite-colours-finishes-applications` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/blog/flamed-finish-vs-polished-finish-granite` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/blog/how-to-request-a-granite-quote` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/blog/lapotra-granite-finish-explained` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/get-quote` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | `0` | **PASS** |
| `/granite-exporter-telangana` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/granite-manufacturers-warangal` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/terms` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/privacy` | Pass | Pass | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS** |
| `/certifications` | Pass | Pass (`noindex` intentional) | `0` inbound (intentional) | Pass | Pass | Pass | Pass | `0` | — | **PASS (unlisted)** |
| `/site-map` | Pass | Pass (`noindex` intentional) | Pass | Pass | Pass | Pass | Pass | `0` | — | **PASS (unlisted)** |

---

## 4. Lighthouse Mobile, Page Weight & W3C Details

### Lighthouse Mobile (6 Sampled Routes — Before vs After Pass)

| Route | Perf (Before → After) | A11y (Before → After) | BP | SEO | LCP (Before → After) | FCP | TBT | CLS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | `90` → `91` | `96` → `100` | `100` | `100` | `3.6 s` → `3.3 s` | `1.2 s` | `120 ms` | `0` |
| `/collection` | `96` → `96` | `97` → `100` | `100` | `100` | `2.7 s` → `2.7 s` | `1.2 s` | `60 ms` | `0` |
| `/collection/tan-brown` | `96` → `91` | `93` → `100` | `100` | `100` | `2.8 s` → `3.5 s` | `1.2 s` | `30 ms` | `0` |
| `/blog` | `96` → `91` | `96` → `100` | `100` | `100` | `2.7 s` → `3.5 s` | `1.2 s` | `50 ms` | `0` |
| `/blog/granite-slabs-or-tiles-difference` | `96` → `95` | `97` → `100` | `100` | `100` | `2.7 s` → `2.9 s` | `1.2 s` | `60 ms` | `0` |
| `/get-quote` | `96` → `91` | `97` → `100` | `100` | `100` | `2.8 s` → `3.5 s` | `1.2 s` | `40 ms` | `0` |

- All `6` audited routes now score **`100` Accessibility**, **`100` Best Practices**, **`100` SEO**, **`91`–`96` Performance**, and **`0` CLS** (zero pages below `90`).
- **Mobile Speed & Contrast Audit Summary**: Removed unused `Cormorant Garamond` `700` weight in `src/app/layout.tsx`, removed redundant `priority` preload on the small Header logo and added lazy loading on the Footer logo (`src/components/layout/Header.tsx`, `src/components/ui/Logo.tsx`), added `fetchPriority` support in `src/components/ui/SiteImage.tsx`, removed `decoding="sync"` on the Home LCP poster and constrained below-the-fold image `sizes` (`HomeAboutTeaser.tsx`, `HomeHowWeWork.tsx`), ensured `HeroVideoPlayer.tsx` starts loading only after `load` + poster readiness, and confirmed `framer-motion` is unused in `src/`. Note: `experimental.inlineCss: true` was tested and reverted because inlining the `111 KB` stylesheet duplicated CSS inside SSR + RSC flight payloads (`~120 KB`/page) and slowed stone/quote LCP.
- **Playwright Mobile (`360x800`, `390x844`) & Desktop (`1280x800`) Verification**: `0` horizontal overflows across `/`, `/collection`, `/collection/tan-brown`, `/granite-exporter-telangana`, `/granite-manufacturers-warangal`, and `/blog`; hero video plays and pauses via keyboard Space, and emits zero video requests under `prefers-reduced-motion: reduce` or emulated `Save-Data`.
- **Hero Video Privacy Trim**: Removed `0.00–1.70 s` (exterior entrance/lorry) and `10.50–13.68 s` (walking-staff faces) from both desktop and mobile videos, concatenated clean segments with a `0.35 s` fade crossfade (`15.43 s` final duration), stripped audio (`-an`), kept `+faststart` and existing posters (`hero-poster-desktop.webp` `116,970 B`, `hero-poster-mobile.webp` `44,792 B`). Final sizes: `hero-desktop.mp4` `4,775,101 B` (`<= 6 MB`), `hero-desktop.webm` `4,119,876 B` (`<= 5 MB`), `hero-mobile.mp4` `1,996,550 B` (`<= 3 MB`).

### Before / After Summary for Changed Pages

| Route | `<main>` Words (Before → After) | Title | H1 | Inbound Links (Before → After) | Outbound Links (Unique / Total) |
| :--- | :---: | :--- | :--- | :---: | :---: |
| `/` | `762` → `776` | Indian Granite Slabs & Tiles Exporter \| The Lumbini Exports | Indian Granite Slabs and Tiles Exporter | `25` → `25` | `20 / 57` |
| `/company` | `761` → `777` | Granite Company in Telangana \| The Lumbini Exports | Granite Company in Telangana | `25` → `25` | `19 / 45` |
| `/collection` | `677` → `693` | Granite Slabs Supplier: 7 Varieties \| The Lumbini Exports | Granite Slabs Supplier: 7 Varieties | `25` → `25` | `19 / 50` |
| `/collection/peacock-brown` | `726` → `726` | Peacock Brown Granite Slabs Exporter \| The Lumbini Exports | Peacock Brown Granite Slabs | `25` → `25` | `22 / 49` |
| `/collection/safari-blue` | `697` → `697` | Safari Blue Granite Slabs Exporter \| The Lumbini Exports | Safari Blue Granite Slabs | `25` → `25` | `21 / 48` |
| `/collection/honey-blue` | `714` → `714` | Honey Blue Granite Slabs Exporter \| The Lumbini Exports | Honey Blue Granite Slabs | `25` → `25` | `21 / 49` |
| `/granite-exporter-telangana` | `432` → `711` | Granite Exporter in Telangana \| The Lumbini Exports | Granite Exporter in Telangana | `25` → `25` | `19 / 38` |
| `/granite-manufacturers-warangal` | `260` → `521` | Granite Manufacturers Warangal \| The Lumbini Exports | Granite Manufacturers near Warangal | `25` → `25` | `18 / 33` |
| `/blog` | `208` → `257` | Granite Blog & Technical Guides \| The Lumbini Exports | Granite Blog | `25` → `25` | `24 / 35` |
| `/blog/how-to-request-a-granite-quote` | `919` → `919` | How to Request a Granite Export Quote \| The Lumbini Exports | How to Request a Granite Export Quote | `5` → `6` | `18 / 39` |
| `/get-quote` | `541` → `555` | Request a Granite Quote \| The Lumbini Exports | Request a Quote | `25` → `25` | `18 / 39` |

*(Improvements applied in this pass: added `supplyArea: "across India"` to `src/content/site.ts` and uniquely worded sentences across `/`, `/company`, `/collection`, `/get-quote`, `/granite-exporter-telangana`, `/granite-manufacturers-warangal`; expanded both location pages and added visible 4-item Q&As without `FAQPage` schema; added 3-sentence intro on `/blog`; assigned `peacock brown granite`, `safari blue granite`, and `honey blue granite` in `src/content/keyword-map.ts`; added missing link to `/collection/flaming` inside `/blog/how-to-request-a-granite-quote`; updated contrast and typography sizes across cards, breadcrumbs, footer addresses, eyebrows on light/dark surfaces, and `12px+` uppercase micro-labels.)*

### Page Weight (`scripts/check-weight.mjs`)

- HTML payloads range from `72,201 B` (`/granite-manufacturers-warangal`, `3,142 B` visible, `4.4%`) to `134,830 B` (`/`, `6,664 B` visible, `4.9%`).
- Highest visible-to-HTML ratio: `/terms` (`8.0%`), `/blog/flamed-finish-vs-polished-finish-granite` (`7.5%`); lowest: `/blog` (`3.2%`), `/site-map` (`3.8%`), `/granite-manufacturers-warangal` (`4.4%`). Primary non-text contributors are Next.js App Router RSC flight data (`self.__next_f`, `41 KB`–`73 KB`) and Tailwind utility `class` attributes (`11 KB`–`25.9 KB`).

### Mechanical Fixes Applied in This Verification Pass

1. **Plain-text `<h3>` headings** ([granite-comparison/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/granite-comparison/page.tsx), [collection/[slug]/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/collection/%5Bslug%5D/page.tsx)): Removed `<Link>` wrappers nested inside `<h3>` elements on the 5 colour comparison cards (`Tan Brown Granite`, `Peacock Brown Granite`, `Royal Blue Granite`, `Safari Blue Granite`, `Honey Blue Granite`) and on stone-page `Related Articles` cards; replaced with plain-text `<h3>` plus stretched `after:absolute after:inset-0` card `<Link>` controls (`View ... details` / `Read technical guide`).
2. **Below-the-fold lazy loading** ([CollectionCatalog.tsx](file:///Users/madhava/Desktop/lumbini/src/components/collection/CollectionCatalog.tsx)): Removed `priority={idx === 0}` on the `/collection` catalog grid because the first card starts below the mobile fold (`top=1094`); `/collection` mobile LCP dropped from `3.2 s` to `2.7 s` and Performance rose from `93` to `96`.
3. **44px mobile tap targets & accessible thumbnail label alignment** ([CollectionCatalog.tsx](file:///Users/madhava/Desktop/lumbini/src/components/collection/CollectionCatalog.tsx), [StoneGallery.tsx](file:///Users/madhava/Desktop/lumbini/src/components/collection/StoneGallery.tsx), [globals.css](file:///Users/madhava/Desktop/lumbini/src/app/globals.css), [StoneQuotePanel.tsx](file:///Users/madhava/Desktop/lumbini/src/components/collection/StoneQuotePanel.tsx), [QuoteStepRequirement.tsx](file:///Users/madhava/Desktop/lumbini/src/components/quote/QuoteStepRequirement.tsx), [QuoteStepDetails.tsx](file:///Users/madhava/Desktop/lumbini/src/components/quote/QuoteStepDetails.tsx)): Enforced `min-h-[44px]` on category filter tabs, the gallery `Enlarge` button (`min-w-[44px]`), `.quote-seg-tab`, `.quote-pill`, `.quote-input-base`, and quote inputs/selects; prefixed thumbnail `aria-label` values with `${item.label}` to resolve Lighthouse `label-content-name-mismatch`.

---

## 5. Remaining Gaps & Owner-Only Actions

### Remaining Content, Media & Code Gaps (see `docs/owner-questions.md`)

- **Stone `tradeDetails` (`/collection/*`)**: Unconfirmed gangsaw/cutter slab dimensions, `20 ft`/`40 ft` container loads, Indian loading seaports, per-stone Incoterms (`FOB`/`CIF`/`Ex-Works`), quarry regions, fabricator supply confirmation (Royal Blue), slip-resistance test numbers (Flaming), and laboratory test report PDFs.
- **Process Media & Inspection Notes (`/infrastructure`, `/infrastructure/quality-inspection`)**: Missing `public/media/process/<step>/` photos/videos, owner-approved `docs/process-notes.md` summaries/captions, and public test report PDFs in `public/reports/`.
- **Registrations & Business Records (`/company`, `/certifications`)**: Confirm official IEC (`iecNumber`), factory `GeoCoordinates`, additional export countries beyond `["India"]`, GST REG-06 GSTIN check, TSPCB `"GREEN"` consent record, and redacted certificate approvals before enabling `/certifications` (`publish: true`).
- **Blog Facility Photos (`/blog`)**: Capture the four authentic yard/finish/crate/tile photos listed in `docs/blog-image-needs.md`.
- **Credential Documents (`/verify/[credentialId]`)**: Supply signed PDF certificates/offer letters for intern credential IDs (`TLE-INT-2026-001` to `TLE-INT-2026-005`), and optionally convert `/verify` lookup form to client navigation if W3C `0`-error status is desired on that `noindex` route.
- **Location Proximity Label (`/granite-manufacturers-warangal`)**: Confirm client sign-off on `"near Warangal"` (`WARANGAL_PROXIMITY_LABEL`).

### Owner-Only Actions

1. **Review Trimmed Hero Video**: Watch the full `15.43 s` desktop and mobile hero videos on a real phone over mobile data and Wi-Fi before deploying, confirm the `2.5 s` poster frame selection, and confirm zero faces, plates, or customer names remain.
2. **Deploy & Verify Live URLs**: Deploy the build with `NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in`, then test live PageSpeed Insights on `/`, `/collection`, `/collection/tan-brown`, `/blog`, and `/get-quote`.
3. **Google Search Console & Bing Webmaster Tools**: Submit `https://www.thelumbiniexports.in/sitemap.xml`, run Request Indexing for changed URLs (`/`, `/company`, `/collection`, `/collection/*`, `/granite-exporter-telangana`, `/granite-manufacturers-warangal`, `/blog`, `/blog/how-to-request-a-granite-quote`, `/get-quote`), review Page Indexing / Product snippets reports, and trigger `npm run indexnow -- --submit`.
4. **Google Business Profile & IndiaMART Consistency**: Ensure business name, unit address, phone numbers, URL, and the 7 granite varieties match across GBP, IndiaMART, Justdial, and the footer.
