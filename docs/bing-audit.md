# Bing Webmaster Guidelines Audit — The Lumbini Exports

Target canonical production host: `https://www.thelumbiniexports.in`
Verification target: Production build (`npm run build` + `npx next start`) checked with `scripts/check-pages.mjs`, `scripts/check-sitemap.mjs`, `scripts/check-robots.mjs`, and `scripts/check-bing.mjs`.

> Status values: **Pass** (already compliant in baseline audit), **Fixed** (failed in baseline audit; fixed in code and verified passing on re-run), **Needs owner action** (requires DNS/hosting CDN/Bing Webmaster Tools configuration outside application code).

## 1. Bing Webmaster Guidelines Audit Table

| Guideline | Requirement | Status | Evidence |
|:---|:---|:---|:---|
| 2 | `sitemap.xml` lists only canonical 200 URLs with real `lastmod` dates (no query, deleted, or redirected URLs); `.env.example` aligned to `www` host | Fixed | `.env.example` updated from `thelumbiniexports.com` to `https://www.thelumbiniexports.in`; `src/content/site.ts` and `src/content/stones.ts` updated with `2026-12-03` real dates; `scripts/check-sitemap.mjs` and `scripts/check-bing.mjs` verified 15/15 canonical URLs return HTTP `200`. |
| 3 | IndexNow protocol support: 32-char hex `INDEXNOW_KEY` env var, root `/<key>.txt` route, `scripts/indexnow.mjs` comparing `src/lib/routes.ts` to `docs/indexnow-snapshot.json`, `npm run indexnow` | Fixed | `INDEXNOW_KEY` generated in `.env.local` (documented in `.env.example`); `src/proxy.ts` dynamically serves `/<INDEXNOW_KEY>.txt` with `200` and `text/plain; charset=utf-8`; `scripts/indexnow.mjs`, `docs/indexnow-snapshot.json`, and `package.json` `"indexnow"` verified in dry run (`15` added URLs) and non-production refusal test. |
| 4 | Validation headers (`ETag` / `Last-Modified`) on HTML pages and static assets | Needs owner action (hosting) / Pass for static routes | `scripts/check-bing.mjs` verified 13/15 static/ISR HTML pages emit `ETag`, `/_next/static/*` emits `ETag`, and `public/images/*` emits both `ETag` and `Last-Modified`. Dynamic SSR routes (`/collection` and `/get-quote` using `searchParams`) omit `ETag`/`Last-Modified` in `next start`; CDN edge caching/ETag generation on SSR responses should be confirmed on hosting (Vercel/Cloudflare). |
| 5 | Standard `<a href>` navigation with meaningful anchor/alt text; all 15 sitemap URLs reachable within 3 clicks from `/` with zero orphan pages | Pass | `scripts/check-bing.mjs` BFS HTML crawl from `/` reached all 15/15 sitemap URLs within max 2 clicks with zero empty anchor text or JS-only navigation. |
| 6 | Canonical tag equals sitemap URL; variants (`http`, `non-www`, trailing slash, uppercase paths, `/index*`, `?category=`, `/get-quote?...`) 301-redirect or canonicalize | Fixed (hosting `http`/`non-www` still needs owner check) | `src/proxy.ts` + `next.config.ts` (`skipTrailingSlashRedirect: true`) now issue single-hop HTTP `301` redirects for `/company/`, `/Company`, `/Collection/Tan-Brown/`, `/index`, and `/index.html`, plus non-www `thelumbiniexports.in` host guard. `/collection?category=*` and `/get-quote?*` emit canonical `/collection` and `/get-quote`. |
| 7 | `src/content/redirects.ts` wired into `next.config.ts` for permanent `301` redirects; no `302`s or redirect chains | Fixed | Created `src/content/redirects.ts` (empty baseline) and wired `redirects()` into `next.config.ts`; variant probes in `scripts/check-bing.mjs` return single-hop `301`. |
| 8 | Identical Bingbot vs Chrome SSR HTML & images with JS disabled; no `"Loading..."` placeholders; report request counts and asset weights | Fixed (waste reduced; GTM retained per owner) | `scripts/check-bing.mjs` verified 100% identical stripped HTML text and `<img>` alts between `Bingbot` and Chrome UAs across all 15 pages with 0 loading shells. Reduced image `deviceSizes` cap in `next.config.ts` from `3840` to `1920`. See Section 2 below for per-route weight measurements. |
| 9 | No internal link points to a redirecting URL | Pass | `scripts/check-bing.mjs` fetched all 17 crawled internal `<a href>` targets with `redirect: "manual"` and verified HTTP `200` on every target. |
| 10 | Production emits `index, follow` with large image previews and unrestricted snippets and zero `noindex`/`nosnippet`/`noarchive`/`nocache`; non-production stays `noindex` | Fixed | Updated `src/app/layout.tsx` top-level `robots` metadata to emit `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1` directly on `<meta name="robots">` in production, and `noindex, nofollow` in non-production. Verified via `scripts/check-bing.mjs`. |
| 11 | Unique `<title>` (30–60 chars) and unique `<meta name="description">` (120–155 chars) on all 15 pages | Fixed | Fixed `/site-map` description (163 -> 131 chars) in `src/app/site-map/page.tsx` and Peacock Brown description in `src/content/stones.ts` (141 chars). All 15 titles (30–58 chars) and descriptions (131–150 chars) verified unique by `scripts/check-bing.mjs`. |
| 12 | Descriptive alt text on all `<img>` tags; descriptive hyphenated filenames; infrastructure photos wrapped in `<figure>`/`<figcaption>` | Fixed | Renamed all 41 image assets in `public/images/` via `git mv` to descriptive hyphenated filenames (e.g. `tan-brown-granite-slab.webp`), updated `src/content/images.ts` and OG/Twitter metadata in `src/app/collection/[slug]/page.tsx`, and verified 145 rendered `<img>` alts and 10 `<figure>`/`<figcaption>` blocks on `/infrastructure`. |
| 13 | Single `<h1>` per page, logical `H2`–`H6` hierarchy, and semantic elements (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`) | Fixed | Added `<h2>Granite Colours & Finishes</h2>` on `/collection` to resolve skipped `H1 -> H3` level; wrapped `StoneCard` in `<article>`, stone detail content in `<article>`, and gallery/company/home photos in `<figure>`. Verified across all 15 routes. |
| 14 | JSON-LD structured data valid, matching visible page content 1:1, with zero unshown countries/languages, offers, prices, or ratings | Fixed | Updated `src/components/seo/JsonLd.tsx`: removed unshown `areaServed` (`IN`, `AE`, `US`, `GB`, `AU`) and `availableLanguage` (`Telugu`, `Hindi`) from Home `Organization`, aligned `BreadcrumbList` URLs with `toAbsoluteUrl`, synced `Product.name` with `stone.name`, and resolved `Product.image` dynamically from `src/content/images.ts`. |
| 15 | One topic per URL; `<title>`, `<h1>`, and page copy aligned | Pass | Verified across all 15 routes by `scripts/check-bing.mjs` and `scripts/check-pages.mjs`. |
| 16 | Key information first: opening paragraph states page topic, `The Lumbini Exports`, and Telangana location (+ stone name in first sentence on stone pages) | Fixed | Updated opening paragraphs in `src/content/home.ts`, `src/content/company.ts`, `src/app/collection/page.tsx`, `src/content/infrastructure.ts`, `src/app/get-quote/page.tsx`, `src/content/legal.ts`, `src/app/site-map/page.tsx`, and all 7 items in `src/content/stones.ts`. |
| 17 | Consistent entity naming (`The Lumbini Exports`, `Hanamkonda, Telangana`, identical stone names across titles/H1/JSON-LD); clarify standalone `"we"` / `"our unit"` | Fixed | Standardized `"Flamed Granite Finish"` title -> `"Flaming Granite Finish | The Lumbini Exports"`, replaced standalone `"we"` / `"our team"` / `"our factory"` phrases with explicit company references where needed, and verified in `scripts/check-bing.mjs`. |
| 18 | Core business facts (company name, addresses, GSTIN, phone numbers, email, all 7 granite products) visible as HTML text on every page | Pass | Rendered visibly on every route via `src/components/layout/Footer.tsx` and verified on all 15 routes by `scripts/check-bing.mjs`. |
| 19 | No near-duplicate stone copy, keyword stuffing, or hidden crawler text; report thin/shared facts rather than inventing data | Fixed (with client note) | Differentiated descriptions and uses across all 7 entries in `src/content/stones.ts` using existing verified facts (max pairwise Jaccard similarity reduced to `21.5%`). See Section 3 for thin-fact confirmation notes (`Tan Brown` vs `Peacock Brown`). |
| 20 | Removed URLs from prior deployments return true HTTP `404` and are documented in `docs/removed-urls.txt` | Fixed | Created `docs/removed-urls.txt` listing 5 legacy slugs (`imperial-pink-granite`, `tan-brown-granite`, `marble`, `basalt-stone`, `imperial-pink`); `scripts/check-bing.mjs` and `scripts/check-pages.mjs` confirmed real HTTP `404` on all 5. |
| 21 | Prevent crawl waste: remove parameterized `<a href="/get-quote?...">` links on stone pages; narrow `Disallow` rules for remaining query links; allow `/_next/` and `Bingbot` | Fixed | Replaced stone detail CTA `<Link href="/get-quote?...">` with client-side button `StoneQuoteNavButton` (`src/components/collection/StoneQuoteNavButton.tsx`); added `Disallow: /collection?category=` and `Disallow: /get-quote?` alongside `/api/` in `src/app/robots.ts`; allowed `/_next/` and `Bingbot`; verified 21/21 in `scripts/check-bing.mjs` & `scripts/check-robots.mjs`. |
| 22 | Bing verification meta tag (`msvalidate.01`) wired via `NEXT_PUBLIC_BING_VERIFICATION` and documented in `.env.example` | Fixed | Added `NEXT_PUBLIC_BING_VERIFICATION`, `NEXT_PUBLIC_GSC_VERIFICATION`, and `INDEXNOW_KEY` docs to `.env.example`; confirmed `src/app/layout.tsx` metadata rendering and `public/BingSiteAuth.xml`. |
| Owner 1–5 | Hosting edge `http`->`https` and `non-www`->`www` 301s, firewall/WAF bot rules, Bing Webmaster Tools verification & sitemap submission, IndexNow live submission, Content Removal for `docs/removed-urls.txt` | Needs owner action | Must be configured/executed by domain owner in Vercel/DNS/Cloudflare and Bing Webmaster Tools after deployment. |

## 2. Page Request & Asset Weight Breakdown (Guideline 8)

Measured against local production server (`next start`) from SSR HTML (`1` document request + unique `<script src>`, `<link rel="stylesheet">`, and `<img src>` URLs rendered on initial load):

| Route | Total Requests | HTML (KB) | JS (KB, uncompressed) | CSS (KB) | Images (# / KB*) |
|:---|---:|---:|---:|---:|---:|
| `/` | 26 | 135.7 | 659.1 | 90.4 | 13 / 1856.3 |
| `/company` | 15 | 109.9 | 645.4 | 90.4 | 3 / 257.9 |
| `/collection` | 21 | 95.6 | 659.1 | 90.4 | 8 / 1092.0 |
| `/collection/tan-brown` | 24 | 111.5 | 659.1 | 90.4 | 11 / 1320.1 |
| `/infrastructure` | 24 | 106.1 | 647.6 | 90.4 | 11 / 1743.0 |
| `/get-quote` | 22 | 93.7 | 795.1 | 90.4 | 8 / 1092.0 |
| `/terms` | 13 | 78.4 | 645.4 | 90.4 | 1 / 32.7 |
| `/privacy` | 13 | 72.7 | 645.4 | 90.4 | 1 / 32.7 |
| `/site-map` | 13 | 71.7 | 645.4 | 90.4 | 1 / 32.7 |

*Notes:*
- Fonts load strictly twice via self-hosted `next/font/google` (`Cormorant Garamond` and `DM Sans` WOFF2) — zero duplicate font loads.
- Google Tag (`GTM-5PNHP4CZ`) loads one external script as explicitly requested by the site owner (`src/app/layout.tsx`).
- `imgKB` sums the fallback `<img src>` (`w=1920` after capping `deviceSizes` from `3840`); real browsers select smaller responsive `srcset` candidates (`w=384`/`w=640`/`w=828`) matching each component's `sizes` attribute.
- `package.json` still lists `framer-motion` (installed in `node_modules` but imported nowhere in `src/`, so tree-shaken out of client JS bundles).

## 3. Content Notes Flagged for Client Confirmation (Guideline 19)

Per project rules ("Never invent facts to improve SEO; report thin/shared facts instead"):
- **Tan Brown vs Peacock Brown (`src/content/stones.ts`)**: Both stones are currently described from general brown crystalline properties (`TODO(client)` in `stones.ts`). Adding confirmed quarry origin, block/slab dimensions, water absorption, or mineral distinction from the client will further strengthen uniqueness without guessing.
- **Lapotra vs Flaming (`src/content/stones.ts`)**: Both are finish-category products with concise confirmed facts (`TODO(client)` for slip-resistance test values or base stone pairing options if the client offers them).
- **`/company` narrative (`src/content/company.ts`)**: Currently states `"20+ Years of Manufacturing Excellence"` alongside `"Established in 2023"` per prior commit `4c3797c`. Left untouched as client-requested copy; ensure client intends "20+ years of team/industry experience prior to establishing the 2023 unit" consistently across external listings.
