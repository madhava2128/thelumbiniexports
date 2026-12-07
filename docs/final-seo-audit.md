# Final SEO & Technical Verification Audit — The Lumbini Exports

**Canonical Host:** `https://www.thelumbiniexports.in`  
**Verification Target:** Production build (`npm run build` + `npx next start`)  
**Verification Date:** 2026-12-07

> **Important Notice on Indexing:** Indexing is decided independently by Google and Bing. The technical foundation, structured data, crawl controls, and post-deployment submission steps documented here make every public page eligible, crawlable, and discoverable, **but cannot guarantee indexing or a specific timeline**.

---

## 1. Check Scripts & Validation Suite Results

All repository scripts and external W3C HTML checks were executed against the final production build (`28/28` static/SSG routes built cleanly):

| Check / Script | Command | Result | Summary |
| :--- | :--- | :--- | :--- |
| TypeScript Check | `npx tsc --noEmit` | **PASS** | `0` errors |
| ESLint | `npm run lint` | **PASS** | `0` warnings / `0` errors |
| Unit Tests | `npm test` | **PASS** | `16/16` credential verification tests passed |
| Production Build | `npm run build` | **PASS** | `28/28` routes compiled and prerendered cleanly |
| Page Verification | `TEST_HOST=http://localhost:3099 node scripts/check-pages.mjs` | **PASS** | `17/17` routes/queries + `5/5` removed 404 routes + `17` internal link targets (`0` failures) |
| Full SEO Suite (15 sections) | `TEST_HOST=http://localhost:3099 node scripts/check-seo.mjs` | **PASS** | `0` total failures across all 15 sections (details below) |
| Open Graph & Twitter (`check-og` equiv.) | `runSocialSection` inside `scripts/check-seo.mjs` | **PASS** | `20/20` routes verified (`summary_large_image`, full OG tags, `1200x630` JPEG `HTTP 200`) |
| Sitemap Verification | `TEST_HOST=http://localhost:3099 node scripts/check-sitemap.mjs` | **PASS** | `17/17` sitemap URLs unique, `HTTP 200`, `canonical === self`, linked on `/site-map` |
| Robots & Crawler Parity | `TEST_HOST=http://localhost:3099 node scripts/check-robots.mjs` | **PASS** | `26` crawler groups (`Allow: /`, `Disallow: /api/`), `82/82` URLs allowed for Bingbot, `25` UAs verified |
| Bing Webmaster Guidelines | `TEST_HOST=http://localhost:3099 node scripts/check-bing.mjs` | **PASS** | `21/21` guidelines passed (`0` failures) |
| Text-to-Code Ratio | `TEST_HOST=http://localhost:3099 node scripts/text-code-ratio.mjs` | **PASS** | `17/17` routes measured (`3.40%`–`8.24%`); before/after saved in [docs/text-code-ratio.md](./text-code-ratio.md) |
| IndexNow Dry Run | `node scripts/indexnow.mjs` | **PASS** | `17` URLs queued cleanly; refused live submit without production `NEXT_PUBLIC_SITE_URL` |
| W3C Nu Checker (`check-w3c` equiv.) | `POST https://validator.w3.org/nu/?out=json` | **PASS** | `0` HTML errors across all `17/17` sitemap URLs (`0–1` advisory warnings per route) |
| Lighthouse Mobile Audit | `node scripts/audit-lighthouse.mjs` (on `:3005`) | **PASS** | SEO `100` on `/`, `/collection`, `/collection/tan-brown`; Best Practices `93`; A11y `96–97`; Perf `81` / `97` / `97` |

### `scripts/check-seo.mjs` Section Breakdown
- **Rendering (Raw SSR vs Chrome JS DOM):** `18/18 PASSED, 0 FAILED`
- **Headings (Single Plain-Text H1, Hierarchy):** `18/18 PASSED, 0 FAILED`
- **Titles (Unique, 30–62 chars, OG/Twitter Mirror):** `18/18 PASSED, 0 FAILED`
- **Descriptions (Unique, 110–160 chars, OG/Twitter Mirror):** `18/18 PASSED, 0 FAILED`
- **Canonicals & Robots (`noindex`/`noarchive`/`nosnippet` absent):** `28/28 PASSED, 0 FAILED`
- **Breadcrumbs (UI + JSON-LD Alignment):** `18/18 PASSED, 0 FAILED`
- **Internal Links (BFS from `/`, Anchors, `<= 2` duplicates):** `17 sitemap routes crawled, 0 link issues, 0 total failures`
- **Image Alts (Unique Non-Empty Alts):** `17 routes tested, 0 failed`
- **Tables (`<caption>` first child + scoped `<th>`):** `17 routes inspected, 3 table(s), 0 failed`
- **Inline Style Attributes:** `18 routes audited, 0 failed`
- **Insecure `http://` URLs:** `19 routes audited, 0 failed`
- **Social Metadata (OG + Twitter Card):** `20 routes audited, 0 failed`
- **Social Links & `Organization.sameAs`:** `1/1 PASSED, 0 FAILED`
- **Google Tag Manager & Analytics Deduplication:** `20 routes audited, 0 failed`
- **Strong Importance Elements (`1..6` on content pages):** `18 routes audited, 0 failed`

---

## 2. Per-URL Verification Table (All 17 URLs in `sitemap.xml`)

> Note: `sitemap.xml` contains **17** canonical URLs — the original 15 core routes plus `/granite-comparison` and `/infrastructure/quality-inspection`. Every one of the 17 URLs passed all checks below.

| URL (`https://www.thelumbiniexports.in...`) | HTTP | Canonical == URL | Robots Meta / `X-Robots-Tag` | Unique Title (len) & Desc (len) | H1 (1, Plain Text) | In Sitemap | Click Depth | Googlebot & Bingbot Allowed | Raw == DOM Text | JSON-LD Blocks | W3C Errors (Warns) | Social Tags |
| :--- | :---: | :---: | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | 200 | Yes | `index, follow` (`max-snippet:-1`, `max-image-preview:large`) / none | `51` / `142` | `Granite cutting and polishing in Hanamkonda.` | Yes | 0 | Yes | Yes | 1 valid | 0 (0) | Pass |
| `/company` | 200 | Yes | `index, follow` / none | `58` / `141` | `About The Lumbini Exports` | Yes | 1 | Yes | Yes | 2 valid | 0 (0) | Pass |
| `/collection` | 200 | Yes | `index, follow` / none | `50` / `148` | `Our Granite Collection` | Yes | 1 | Yes | Yes | 2 valid | 0 (0) | Pass |
| `/granite-comparison` | 200 | Yes | `index, follow` / none | `61` / `137` | `Granite Comparison: Formats, Colours & Finishes` | Yes | 1 | Yes | Yes | 1 valid | 0 (0) | Pass |
| `/collection/tan-brown` | 200 | Yes | `index, follow` / none | `39` / `140` | `Tan Brown Granite` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/collection/peacock-brown` | 200 | Yes | `index, follow` / none | `43` / `136` | `Peacock Brown Granite` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/collection/royal-blue` | 200 | Yes | `index, follow` / none | `40` / `135` | `Royal Blue Granite` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/collection/safari-blue` | 200 | Yes | `index, follow` / none | `41` / `131` | `Safari Blue Granite` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/collection/honey-blue` | 200 | Yes | `index, follow` / none | `40` / `139` | `Honey Blue Granite` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/collection/lapotra` | 200 | Yes | `index, follow` / none | `44` / `136` | `Lapotra Granite Finish` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/collection/flaming` | 200 | Yes | `index, follow` / none | `44` / `133` | `Flaming Granite Finish` | Yes | 1 | Yes | Yes | 2 valid | 0 (1) | Pass |
| `/infrastructure` | 200 | Yes | `index, follow` / none | `62` / `152` | `Our Infrastructure and Facilities` | Yes | 1 | Yes | Yes | 1 valid | 0 (0) | Pass |
| `/infrastructure/quality-inspection` | 200 | Yes | `index, follow` / none | `59` / `138` | `Quality & Inspection: Slab Calibration & Dispatch` | Yes | 1 | Yes | Yes | 1 valid | 0 (0) | Pass |
| `/get-quote` | 200 | Yes | `index, follow` / none | `45` / `145` | `Request a Quote` | Yes | 1 | Yes | Yes | 1 valid | 0 (0) | Pass |
| `/terms` | 200 | Yes | `index, follow` / none | `42` / `140` | `Terms and Conditions` | Yes | 1 | Yes | Yes | 1 valid | 0 (1) | Pass |
| `/privacy` | 200 | Yes | `index, follow` / none | `36` / `125` | `Privacy Policy` | Yes | 1 | Yes | Yes | 1 valid | 0 (1) | Pass |
| `/site-map` | 200 | Yes | `index, follow` / none | `30` / `137` | `Site Map` | Yes | 1 | Yes | Yes | 1 valid | 0 (1) | Pass |

*(W3C advisory warnings: `1` advisory warning on `/collection/*` regarding nested `<section>`/`<h1>` outline and `1` on `/terms`, `/privacy`, `/site-map` regarding `<section>` without an immediate heading; `0` HTML errors on all 17 routes.)*

---

## 3. Resolution Status of Prior SEO Audit Issues

| Audit Issue | Status | Verification & Notes |
| :--- | :--- | :--- |
| **One-word anchors** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runLinksSection`): `0` single-word internal anchors across all 17 crawled routes. |
| **More than 2 same-anchor links** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runLinksSection`): `0` `(destination, anchorText)` pairs appear `>= 3` times on any route ([docs/duplicate-links.md](./duplicate-links.md)). `MobileNav` only mounts when opened. |
| **H1 with inner tags** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runHeadingsSection`) and HTML regex check: every route has exactly `1` plain-text `<h1>` (`0` inner tags). |
| **`<strong>` importance elements** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runStrongSection`): all 14 content pages render `3`–`4` `<strong>` phrases (`font-weight: 600`, inherited text colour, `0` `<b>` tags, `0` inside `h1`–`h6`/`a`/`button`). |
| **Text-to-code ratio** | **Fixed** | Reduced raw HTML by ~9–22 KB/route (`3.40%`–`8.24%`) via SVG sprite ([sprite.svg](../public/icons/sprite.svg)), trimmed client RSC props, and shared `@layer components` CSS classes. Documented in [docs/text-code-ratio.md](./text-code-ratio.md). |
| **Identical alt text** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runAltSection`): `0` duplicate non-empty alts across distinct image files on all 17 routes. |
| **`http://` link to `w3.org`** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runHttpUrlsSection`): `0` `http://` URLs across all 19 audited routes (`docs/http-exceptions.json` is `[]`); inline SVG `xmlns` attributes were eliminated. |
| **Duplicate Google Tag Manager** | **Fixed** | Replaced hardcoded `<head>` GTM + `gtag()` stub in `src/app/layout.tsx` with single env-gated [Tags.tsx](../src/components/analytics/Tags.tsx) (`next/script` `afterInteractive` + `<noscript>` iframe). `runTagsSection` passed `20/20` routes (`1` container `GTM-5PNHP4CZ`). Report in [docs/tags-report.md](./tags-report.md). |
| **Incomplete Twitter Card** | **Fixed** *(optional handle: Needs owner input)* | `runSocialSection` passed `20/20` routes with `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, and `twitter:image:alt`. Optional `twitter:site` / `twitter:creator` meta tags activate automatically if you create an official X/Twitter account and provide `NEXT_PUBLIC_TWITTER_HANDLE`. |
| **No social links on Home** | **Fixed** *(additional profiles: Needs owner input)* | Footer renders `<nav aria-label="Social and business profiles">` on `/` and all pages, matching `Organization.sameAs` 1:1 (`Instagram` + `Google Business Profile/Maps`, verified `1/1 PASSED` by `runSocialLinksSection`). If you create LinkedIn, Facebook, X/Twitter, or YouTube profiles, provide the URLs to add to `socialLinks` in `src/content/site.ts`. |
| **Table without caption** | **Fixed** | Verified by `scripts/check-seo.mjs` (`runTablesSection` & `runRenderingSection`): all `3` tables (`/collection`, `/granite-comparison`, `/infrastructure`) include a non-empty `<caption>` as first child and scoped `<th>` cells. |
| **`style` attributes** | **Fixed except framework exceptions (listed)** | Verified by `scripts/check-seo.mjs` (`runInlineStylesSection`): `0` unexcepted inline `style` attributes across all 18 routes. Only two framework-generated patterns remain (registered in [docs/inline-style-exceptions.json](./inline-style-exceptions.json)):<br>1. `<img ... style="color:transparent">` injected by Next.js `next/image` (`getImgProps`).<br>2. `<next-route-announcer style="position: absolute;">...</next-route-announcer>` injected client-side by Next.js App Router runtime. |

---

## 4. Open Items Requiring Owner Input / Action

1. **Production Environment & Hosting Redirects:**
   - Set `NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in`, `RESEND_API_KEY`, `QUOTE_FROM_EMAIL` (verified domain sender), `INDEXNOW_KEY`, `NEXT_PUBLIC_GTM_ID` (if GTM should be active in production), and optional `NEXT_PUBLIC_GSC_VERIFICATION` / `NEXT_PUBLIC_BING_VERIFICATION` in Production hosting settings.
   - Note: `next.config.ts` currently sets `Content-Security-Policy` with `script-src 'self' 'unsafe-inline' 'unsafe-eval'`; if `NEXT_PUBLIC_GTM_ID` is enabled in production, include `https://www.googletagmanager.com` in `script-src` / `frame-src` if strict CSP enforcement for GTM is desired.
   - Confirm edge `301` redirects for `http://` and apex `thelumbiniexports.in` -> `https://www.thelumbiniexports.in`.
2. **Client Data Pending Confirmation ([docs/TODO-CLIENT.md](./TODO-CLIENT.md)):**
   - Official IEC number, optional lab test values (compressive strength, water absorption, bulk density), MOQ/quarry notes, TSPCB GREEN consent document copy (before enabling `showGreenClassification`), legal counsel review of `/terms` and `/privacy`, and signed PDFs for `/verify/[credentialId]`.
3. **Post-Deployment Search Console, Bing, & Profiles:** Follow [docs/indexing-checklist.md](./indexing-checklist.md).
