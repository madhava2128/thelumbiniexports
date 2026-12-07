# Full SEO Audit Report — The Lumbini Exports

**Target URL:** `https://www.thelumbiniexports.in/`  
**Audit Date:** 2026-12-04  
**Scope:** `full-site` — Crawled and inspected all 15 live sitemap URLs (`/`, `/company`, `/collection`, 7 `/collection/[slug]` stone pages, `/infrastructure`, `/get-quote`, `/site-map`, `/terms`, `/privacy`), `/verify`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, HTTP response headers/redirects, and Next.js source configuration in this repository.  
**Business Type Detected:** Local / B2B Natural Granite Manufacturing & Supply Unit (Telangana, India; transitioning homepage positioning from export-focused to domestic Indian builders, architects, and distributors).

---

## A) Audit Summary

- **Overall Directional Score:** **40 / 100** (*Rubric Rating: Poor — **0 Critical blockers**, 14 Warnings across categories; **Score confidence: Low*** because Performance / Core Web Vitals (10% weight) could not be measured live due to PageSpeed Insights API `HTTP 429` rate limiting).
- **Important Context on Scoring:** All 15 live pages return `HTTP 200`, have valid canonicals, unique titles (30–58 chars) and meta descriptions (125–148 chars), single `<h1>` tags, 100% image alt text, and 0 JSON-LD syntax errors (`validate_schema.py` passed). The low rubric score reflects the strict Chain-of-Thought penalty formula (`base_score - 5 × warnings`) driven by missing security headers, unmeasured CWV, incomplete LocalBusiness/Product offer schema, missing `llms.txt`, and an un-deployed positioning mismatch between live production and local edits.

### Top 3 Issues
1. **Live-vs-Local Positioning Mismatch (`Content Quality` / `On-Page SEO`):** Live production (`https://www.thelumbiniexports.in/`) still serves `"Granite Exporter in Telangana"` and `"granite export services"` in titles, copy, and the site-wide WhatsApp CTA, whereas your local edits in `src/content/home.ts` and `src/content/seo.ts` target domestic Indian buyers (with `[MOQ PLACEHOLDER]` still unresolved).
2. **Missing LocalBusiness / `sameAs` & Incomplete Product Rich-Result Signals (`Schema / Structured Data`):** Homepage lacks `LocalBusiness` (`geo`, `openingHours`, `areaServed`) and `Organization.sameAs` (Google Maps / GBP), `/company` has only `BreadcrumbList`, and all 7 `Product` schemas lack `offers` / `review` / `aggregateRating`.
3. **Missing HTTP Security Headers & Static PDF Indexing Guard (`Technical SEO`):** Live Vercel responses include `Strict-Transport-Security`, but omit `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`; additionally, 5 PDFs under `public/docs/` lack an `X-Robots-Tag: noindex` rule.

### Top 3 Opportunities
1. **Complete MOQ & Verified Proof, Then Deploy Aligned Copy:** Finalize `[MOQ PLACEHOLDER]`, align WhatsApp prefill text and subpages (`/company`, `/collection`, `/infrastructure`, `/get-quote`) with domestic Indian positioning, and publish verified colour-consistency / technical proof once confirmed.
2. **Upgrade Structured Data & Local Entity Signals:** Add `LocalBusiness` JSON-LD with verified Hanamkonda unit details, `geo` coordinates, and `sameAs` links (Google Business Profile / LinkedIn).
3. **Boost AI Search (GEO) & Mobile Speed for WhatsApp Traffic:** Add `public/llms.txt`, visible buyer comparison/Q&A blocks (without restricted `FAQPage` schema), and remove redundant logo image preloading while compressing >300 KB source `.webp` assets.

---

## Environment Limitations

- **Python dependencies (`requests`, `beautifulsoup4`) not installed:** Network-dependent Python scripts in `.agents/skills/seo/scripts/` did not run directly. Instead, live HTTP headers, redirects, `robots.txt`, `sitemap.xml`, `llms.txt`, and all 15+ live HTML pages were fetched directly via `curl`, parsed deterministically with Python stdlib (`html.parser`), validated with `validate_schema.py`, and deduplicated via `finding_verifier.py`.
- **PageSpeed Insights API `HTTP 429` & No Playwright:** Live Core Web Vitals (`LCP`, `INP`, `CLS`) and rendered viewport screenshots could not be collected. Therefore, **Performance (CWV)** is marked **`Score: Insufficient data`** (`Confidence: Hypothesis`) and overall score confidence is **Low**.

---

## Category Score Breakdown (Chain-of-Thought Protocol)

| Category | Weight | Positives | Deficits | Crit / Warn | Derived Score | Confidence |
|---|---:|---:|---:|---:|---:|---|
| Technical SEO | 25% | 5 | 4 | 0 / 4 | **36 / 100** | Confirmed |
| Content Quality | 20% | 3 | 4 | 0 / 4 | **23 / 100** | Confirmed |
| On-Page SEO | 15% | 5 | 2 | 0 / 2 | **61 / 100** | Confirmed |
| Schema / Structured Data | 15% | 3 | 3 | 0 / 3 | **35 / 100** | Confirmed |
| Performance (CWV) | 10% | — | — | — | **Insufficient data** | Hypothesis |
| Image Optimization | 10% | 4 | 2 | 0 / 2 | **57 / 100** | Confirmed |
| AI Search Readiness (GEO) | 5% | 2 | 2 | 0 / 2 | **40 / 100** | Confirmed |
| **Normalized Overall (90% measured)** | **100%** | — | — | **0 / 17** | **40 / 100** | **Low** |

> **Formula applied per category:** `max(0, round((pos / (pos + def)) * 100 - 15 * critical - 5 * warning))`. Overall normalized across the 6 measured categories (90% of total weight): `(36×25 + 23×20 + 61×15 + 35×15 + 57×10 + 40×5) / 90 = 39.67 → 40`.

### Category Justifications

1. **Technical SEO — 36 / 100 (`Confirmed`)**
   - *Positives (5):* (1) All 15 sitemap URLs return `HTTP 200`; (2) `http://`, apex `https://thelumbiniexports.in/`, and `http://www.` all redirect cleanly to `https://www.thelumbiniexports.in/`; (3) `robots.txt` (`HTTP 200`) declares `Sitemap` and allows Googlebot, Bingbot, and AI crawlers; (4) Self-referencing `<link rel="canonical">` on all 15 pages plus `<meta name="robots" content="noindex, follow"/>` on `/verify`; (5) `Strict-Transport-Security: max-age=63072000` active.
   - *Deficits (4 Warnings):* Missing HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `CSP`); `robots.txt` blocks `/collection?category=` and `/get-quote?` from canonical inspection; `sitemap.xml` includes `/terms`, `/privacy`, `/site-map`; 5 static PDFs in `public/docs/` lack `X-Robots-Tag: noindex`.
   - *Justification:* Score of 36 reflects clean redirects, canonicals, and HSTS (+), penalized by four technical configuration warnings (Warning×4, −20).

2. **Content Quality — 23 / 100 (`Confirmed`)**
   - *Positives (3):* (1) All 7 stone pages meet the 400-word product gate (`694–740` words); (2) `/company` (`876` words) and `/` (`721` words) meet page gates; (3) Verified address, GSTIN, phone, and contact person published without fabricated stats.
   - *Deficits (4 Warnings):* Live homepage and WhatsApp CTA still advertise export services while local edits target domestic Indian buyers; `/infrastructure` (`474` words), `/get-quote` (`490` words), and `/site-map` (`235` words) fall under category word-count gates; E-E-A-T proof signals (testimonials, case studies, lab test metrics) are absent; conversion specifics (MOQ, colour-consistency process, lead times) remain unconfirmed.
   - *Justification:* Score of 23 reflects solid product-page depth (+), penalized by live positioning drift, thin facility/quote copy, and pending E-E-A-T/commercial proof (Warning×4, −20).

3. **On-Page SEO — 61 / 100 (`Confirmed`)**
   - *Positives (5):* (1) All 15 `<title>` tags unique and `30–58` chars; (2) All 15 meta descriptions unique and `125–148` chars; (3) Single `<h1>` and clean `<h2>`/`<h3>` structure on all 15 pages; (4) Complete Open Graph + Twitter Card tags across all 15 pages (`og-default.jpg` and stone `.webp` URLs return `HTTP 200`); (5) Strong internal linking (`34–45` internal links/page, zero orphan sitemap pages).
   - *Deficits (2 Warnings):* Live homepage title/H1/meta description still reflect export positioning until deployed (and subpages still contain `"export"` terms); non-stone pages share one generic `og:image` (`/images/og-default.jpg`).
   - *Justification:* Score of 61 reflects near-complete metadata, heading hygiene, and internal linking (+), penalized by un-deployed home metadata alignment and shared default OG images (Warning×2, −10).

4. **Schema / Structured Data — 35 / 100 (`Confirmed`)**
   - *Positives (3):* (1) `validate_schema.py` passed with 0 errors across all 15 pages; (2) `/` has valid `Organization` + `WebSite` JSON-LD; (3) Subpages have `BreadcrumbList` and all 7 stone pages have `Product` + `Brand` + `Manufacturer`.
   - *Deficits (3 Warnings):* Missing `LocalBusiness` (`geo`, `openingHours`, `areaServed`) on `/` and `/company`; `Product` schema on all 7 stone pages lacks `offers`/`review`/`aggregateRating`; `Organization.sameAs` is absent.
   - *Justification:* Score of 35 reflects error-free JSON-LD syntax and `BreadcrumbList` coverage (+), penalized by missing local business properties, empty `sameAs`, and incomplete Product rich-result fields (Warning×3, −15).

5. **Performance (CWV) — `Insufficient data` (`Hypothesis`)**
   - *Observed static positives:* Self-hosted `next/font` `.woff2` preloads (`Cormorant Garamond`, `DM Sans`), AVIF/WebP image optimization configured, `minimumCacheTTL: 31536000`, `loading="lazy"` on below-the-fold images.
   - *Observed risks:* Dual `<link rel="preload" as="image">` (header `logo-light.png` + hero image), hero `<img>` missing explicit `fetchpriority="high"`, and `HomeHero.tsx` CSS animation starting at `opacity: 0` on `<h1>` and CTA. Live `LCP`, `INP`, and `CLS` unmeasured due to PSI `HTTP 429`.

6. **Image Optimization — 57 / 100 (`Confirmed`)**
   - *Positives (4):* (1) 0 missing, empty, or >125-char `alt` attributes across all 15 pages; (2) `.webp` source assets + AVIF/WebP delivery; (3) Explicit dimensions (`width`/`height` or `fill`) on all images; (4) `<image:image>` sitemap entries for all 7 stones.
   - *Deficits (2 Warnings):* 5 source `.webp` files in `public/images/` exceed 300 KB (`312–415 KB`); hero LCP image shares preload priority with `logo-light.png` and lacks `fetchpriority="high"`.
   - *Justification:* Score of 57 reflects 100% alt-text and sizing hygiene (+), penalized by heavy source `.webp` files and competing logo preload (Warning×2, −10).

7. **AI Search Readiness (GEO) — 40 / 100 (`Confirmed`)**
   - *Positives (2):* (1) `robots.txt` explicitly allows 15+ AI crawlers (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, etc.); (2) Server-rendered HTML (`x-nextjs-prerender: 1`) with structured JSON-LD entities.
   - *Deficits (2 Warnings):* `/llms.txt` returns `HTTP 404`; lack of visible buyer FAQ/Q&A blocks and structured finish comparison tables for AI answer extraction.
   - *Justification:* Score of 40 reflects permissive AI crawler rules and clean SSR (+), penalized by missing `llms.txt` and structured Q&A/comparison content (Warning×2, −10).

---

## Live Page Inventory (`https://www.thelumbiniexports.in/`)

| Page | Status | Title Len | Desc Len | H1 Count | Words | Images (Missing Alt) | JSON-LD Types |
|---|---:|---:|---:|---:|---:|---:|---|
| `/` | 200 | 51 | 142 | 1 | 721 | 15 (0) | `Organization`, `WebSite` |
| `/company` | 200 | 58 | 141 | 1 | 876 | 5 (0) | `BreadcrumbList` |
| `/collection` | 200 | 50 | 148 | 1 | 510 | 10 (0) | `ItemList`, `BreadcrumbList` |
| `/collection/tan-brown` | 200 | 39 | 140 | 1 | 740 | 14 (0) | `Product`, `BreadcrumbList` |
| `/collection/peacock-brown` | 200 | 43 | 136 | 1 | 733 | 14 (0) | `Product`, `BreadcrumbList` |
| `/collection/royal-blue` | 200 | 40 | 135 | 1 | 726 | 14 (0) | `Product`, `BreadcrumbList` |
| `/collection/safari-blue` | 200 | 41 | 131 | 1 | 725 | 14 (0) | `Product`, `BreadcrumbList` |
| `/collection/honey-blue` | 200 | 40 | 139 | 1 | 731 | 14 (0) | `Product`, `BreadcrumbList` |
| `/collection/lapotra` | 200 | 54 | 136 | 1 | 694 | 14 (0) | `Product`, `BreadcrumbList` |
| `/collection/flaming` | 200 | 43 | 133 | 1 | 694 | 14 (0) | `Product`, `BreadcrumbList` |
| `/infrastructure` | 200 | 58 | 147 | 1 | 474 | 13 (0) | `BreadcrumbList` |
| `/get-quote` | 200 | 45 | 145 | 1 | 490 | 10 (0) | `BreadcrumbList` |
| `/site-map` | 200 | 30 | 137 | 1 | 235 | 3 (0) | `BreadcrumbList` |
| `/terms` | 200 | 42 | 140 | 1 | 911 | 3 (0) | `BreadcrumbList` |
| `/privacy` | 200 | 36 | 125 | 1 | 726 | 3 (0) | `BreadcrumbList` |
| `/verify` *(excluded from sitemap)* | 200 | — | — | — | — | — | `noindex, follow` |

---

## B) Findings Table (Verified via `finding_verifier.py`)

| Area | Severity | Confidence | Finding | Evidence | Fix |
|---|---|---|---|---|---|
| Content Quality | Warning | Confirmed | Live homepage and global WhatsApp CTA still target export buyers while local repo copy targets domestic Indian buyers | Live `home.html` renders title `"Granite Exporter in Telangana \| The Lumbini Exports"`, H1 `"Granite cutting and polishing in Hanamkonda."`, and WhatsApp links say `"granite export services"`; local `src/content/home.ts` edits are not deployed. | Confirm `[MOQ PLACEHOLDER]`, align WhatsApp prefill + `/company`, `/collection`, `/infrastructure`, `/get-quote` copy, and deploy. |
| Technical SEO | Warning | Confirmed | Missing HTTP security headers on live HTML responses | `home.headers` has `strict-transport-security`, but omits `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` (`next.config.ts`). | Add baseline security headers in `next.config.ts` `headers()`. |
| Schema / Structured Data | Warning | Confirmed | Missing `LocalBusiness` schema, `geo`, `openingHours`, and `sameAs` links | `home.html` outputs `Organization` + `WebSite` without `sameAs` or `geo`; `company.html` outputs only `BreadcrumbList`. | Add `LocalBusiness` / `HomeAndConstructionBusiness` JSON-LD with verified Hanamkonda unit coordinates, `areaServed`, and `sameAs`. |
| Schema / Structured Data | Warning | Confirmed | `Product` JSON-LD on all 7 stone pages lacks `offers`, `review`, or `aggregateRating` | `collection_tan-brown.html` (and 6 siblings) output `@type: Product` with `brand` and `manufacturer` only. | Once MOQ/quote terms are confirmed, evaluate valid B2B `Offer` metadata without fabricating prices or reviews. |
| AI Search Readiness (GEO) | Warning | Confirmed | `/llms.txt` returns `HTTP 404` | `curl https://www.thelumbiniexports.in/llms.txt` returned `404`. | Create `public/llms.txt` summarizing granite varieties, domestic ordering, and `/get-quote`. |
| Content Quality | Warning | Confirmed | E-E-A-T proof and commercial buyer specs absent on live pages | `docs/TODO-CLIENT.md` lists pending compressive strength, water absorption, TSPCB consent, IEC, and `[MOQ PLACEHOLDER]`; no testimonials or project case studies exist. | Confirm and publish MOQ, colour-consistency step, lab specs, and verified customer/project proof. |
| Technical SEO | Warning | Confirmed | `robots.txt` disallows `/collection?category=` and `/get-quote?` | `robots.txt` lines 4–5 disallow parameterized query URLs while `/collection?category=Colour` returns `HTTP 200`. | Ensure parameterized routes carry self-canonicals to base URLs and consider allowing crawl rather than blocking canonical discovery. |
| Technical SEO | Warning | Confirmed | `sitemap.xml` includes low-priority utility/legal pages (`/terms`, `/privacy`, `/site-map`) | `sitemap.xml` lines 73–83 list `/terms`, `/privacy`, and `/site-map`. | Optionally omit utility/legal pages from `sitemap.xml` while keeping footer links. |
| Technical SEO | Warning | Confirmed | Static intern certificate PDFs in `public/docs/` lack `X-Robots-Tag: noindex` headers | 5 PDFs exist in `public/docs/` (`sai-certificate.pdf`, etc.) with no `X-Robots-Tag` header rule in `next.config.ts`. | Add `X-Robots-Tag: noindex, nofollow` for `/docs/:path*` in `next.config.ts` or move unused files out of `public/`. |
| Content Quality | Warning | Confirmed | `/infrastructure` (474 words), `/get-quote` (490 words), and `/site-map` (235 words) fall below word-count gates | Live word counts extracted from HTML (`quality-gates.md`: 800 min for service/feature pages). | Expand `/infrastructure` and `/get-quote` with verified machinery, finish comparison, and quoting steps. |
| On-Page SEO | Warning | Confirmed | Non-stone pages share generic `/images/og-default.jpg` | `home.html`, `company.html`, `collection.html`, `infrastructure.html`, `get-quote.html` all reference `og-default.jpg`. | Assign page-specific `ogImage` entries in `src/content/seo.ts`. |
| Image Optimization | Warning | Confirmed | 5 source `.webp` images exceed 300 KB and hero LCP image shares preload with logo | `public/images/` has 5 `.webp` files at `312–415 KB`; `home.html` preloads both `logo-light.png` and `the-lumbini-exports-granite-unit-hero.webp` without `fetchpriority="high"`. | Re-compress >250 KB source `.webp` images, remove `priority`/preload from the navbar logo, and add `fetchPriority="high"` to the hero image. |
| Performance (CWV) | Warning | Hypothesis | Live Core Web Vitals (`LCP`, `INP`, `CLS`) unmeasured; hero H1 starts at `opacity: 0` | PSI API returned `HTTP 429`; Playwright unavailable; `HomeHero.tsx` defines `@keyframes heroFadeUp` from `opacity: 0`. | Run `npm run audit:lighthouse` locally or PSI with API key; keep H1/CTA visible at initial paint (`opacity: 1`). |
| AI Search Readiness (GEO) | Warning | Confirmed | No visible buyer FAQ blocks or finish comparison tables | `home.html`, `collection.html`, and `infrastructure.html` lack structured Q&A or Polished vs Lapotra vs Flaming tables. | Add visible buyer Q&A and finish comparison tables on `/collection` or `/infrastructure` (no `FAQPage` JSON-LD). |

---

## C) Prioritized Action Plan

*(Full implementation checklist is saved in [ACTION-PLAN.md](file:///Users/madhava/Desktop/lumbini/ACTION-PLAN.md).)*

1. **Immediate (High Impact, Low Effort — Deploy & Clean Blockers):**
   - Resolve `[MOQ PLACEHOLDER]`, align WhatsApp prefill text & subpages with domestic positioning (if domestic-only across the site), and deploy updated `src/content/home.ts` & `src/content/seo.ts`.
   - Add HTTP security headers + `/docs/:path*` `X-Robots-Tag: noindex, nofollow` in `next.config.ts`.
   - Remove `priority` from navbar logo and add `fetchPriority="high"` on the hero LCP image.
2. **Quick Wins (High/Medium Impact, Low Effort — 1 Week):**
   - Add `public/llms.txt`.
   - Add `LocalBusiness` JSON-LD + `sameAs` (Google Maps / GBP / social links).
   - Assign page-specific `ogImage` assets in `src/content/seo.ts` and compress >250 KB source `.webp` files.
   - Run `npm run audit:lighthouse` locally to verify live `LCP`, `INP`, and `CLS`.
3. **Strategic Improvements (High Impact, Higher Effort — 2–4 Weeks):**
   - Confirm and publish verified E-E-A-T proof (colour-consistency process, lab test values, client projects/testimonials, Google Business Profile link).
   - Expand `/infrastructure` and `/get-quote` depth and add visible Polished vs Lapotra vs Flaming comparison & buyer Q&A sections (without restricted `FAQPage` schema).

---

## D) Unknowns and Follow-Ups

1. **Core Web Vitals (`LCP`, `INP`, `CLS`):** Blocked by PageSpeed Insights `HTTP 429`; run `npm run audit:lighthouse` or PSI with a `PAGESPEED_API_KEY` to convert `Performance (CWV)` from `Hypothesis` to `Confirmed`.
2. **Site-wide domestic vs. export scope:** Confirm whether `/company`, `/collection`, `/infrastructure`, `/get-quote`, and the global WhatsApp prefill message should also switch to domestic-only Indian phrasing or keep export mentions on secondary pages.
3. **Client confirmations pending in `docs/TODO-CLIENT.md`:** `[MOQ PLACEHOLDER]`, batch colour-consistency mechanism, verified lab test metrics, TSPCB consent, IEC status, and `NEXT_PUBLIC_SITE_URL` in production hosting env.
