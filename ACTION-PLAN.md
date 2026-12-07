# Prioritized SEO Action Plan — The Lumbini Exports

**Target:** `https://www.thelumbiniexports.in/`  
**Generated:** 2026-12-04  
**Source Audit:** [FULL-AUDIT-REPORT.md](file:///Users/madhava/Desktop/lumbini/FULL-AUDIT-REPORT.md)

---

## Priority 1 — Immediate / High-Impact Quick Fixes (Do First)

| # | Action | Area | Impact | Effort | Confidence | Files / Target |
|---|---|---|---|---|---|---|
| 1 | **Confirm `[MOQ PLACEHOLDER]` & deploy aligned domestic homepage** | Content / On-Page | High | Low | Confirmed | `src/content/home.ts`, `src/content/seo.ts`, `docs/TODO-CLIENT.md` |
| 2 | **Align global WhatsApp CTA & subpage positioning** *(confirm whether subpages are domestic-only too)* | Content / CRO | High | Low | Confirmed | `src/components/layout/FloatingWhatsApp.tsx`, `src/content/company.ts`, `src/content/infrastructure.ts`, `src/content/quote-options.ts` |
| 3 | **Add HTTP security headers & `/docs/:path*` `X-Robots-Tag: noindex`** | Technical SEO | High | Low | Confirmed | `next.config.ts` |
| 4 | **Fix hero LCP preload competition & initial visibility** | Performance / Images | High | Low | Confirmed | `src/components/ui/Logo.tsx`, `src/components/ui/SiteImage.tsx`, `src/components/sections/HomeHero.tsx` |

### Implementation Notes (Priority 1)
- **#3 (`next.config.ts` headers):** Add `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a baseline `Content-Security-Policy` for `/:path*`, plus `X-Robots-Tag: noindex, nofollow` for `/docs/:path*` (or remove unused PDFs from `public/docs/`).
- **#4 (LCP / Mobile WhatsApp speed):** Remove `priority` from `Logo.tsx` so `<link rel="preload" as="image">` only fires for `hero_primary`, add `fetchPriority="high"` on the priority hero image in `SiteImage.tsx`, and avoid starting the `<h1>` and CTA at `opacity: 0` in `HomeHero.tsx`.

---

## Priority 2 — High-Impact Quick Wins (Within 1 Week)

| # | Action | Area | Impact | Effort | Confidence | Files / Target |
|---|---|---|---|---|---|---|
| 5 | **Add `LocalBusiness` / `HomeAndConstructionBusiness` JSON-LD & `sameAs`** | Schema / Local SEO | High | Low | Confirmed | `src/components/seo/JsonLd.tsx`, `src/content/site.ts` |
| 6 | **Create `public/llms.txt`** | AI Search (GEO) | Medium | Low | Confirmed | `public/llms.txt` |
| 7 | **Set page-specific `ogImage` previews** | On-Page / Social | Medium | Low | Confirmed | `src/content/seo.ts` |
| 8 | **Measure live `LCP`, `INP`, and `CLS`** | Performance (CWV) | High | Low | Hypothesis | Run `npm run audit:lighthouse` or PSI with API key |
| 9 | **Compress >250 KB source `.webp` images** | Image Optimization | Medium | Low | Confirmed | `public/images/stones/**`, `public/images/infrastructure/**` |

### Implementation Notes (Priority 2)
- **#5 (LocalBusiness schema):** Include verified physical unit address (`Elkathurthy Mandal, Hanamkonda, Telangana 505476`), telephone, email, verified `geo` coordinates, `openingHours` (once confirmed), `areaServed: "IN"`, and `sameAs` (Google Maps / Google Business Profile URL and social links).
- **#6 (`public/llms.txt`):** List The Lumbini Exports overview, the 7 confirmed granite varieties/finishes, Hanamkonda unit details, and links to `/`, `/collection`, `/infrastructure`, `/company`, and `/get-quote`.

---

## Priority 3 — Strategic Content, Schema & Crawl Hygiene (2–4 Weeks)

| # | Action | Area | Impact | Effort | Confidence | Files / Target |
|---|---|---|---|---|---|---|
| 10 | **Publish verified E-E-A-T & technical proof** *(shade-matching step, lab test values, client testimonials/projects)* | Content / E-E-A-T | High | Medium | Confirmed | `src/content/home.ts`, `src/content/company.ts`, `src/content/stones.ts` |
| 11 | **Expand `/infrastructure` (474 words → 800+) & `/get-quote` (490 words → 650+)** | Content Quality | Medium | Medium | Confirmed | `src/content/infrastructure.ts`, `src/content/quote-options.ts` |
| 12 | **Add visible Polished vs. Lapotra vs. Flaming comparison & buyer Q&A** *(plain HTML; do NOT use restricted `FAQPage` JSON-LD)* | GEO / Content | Medium | Medium | Confirmed | `src/app/collection/page.tsx` or `src/app/infrastructure/page.tsx` |
| 13 | **Evaluate B2B `Product` `Offer` schema once MOQ/quoting terms are finalized** | Schema | Medium | Medium | Confirmed | `src/components/seo/JsonLd.tsx` |
| 14 | **Clean up `sitemap.xml` & parameterized `robots.txt` rules** | Technical SEO | Low | Low | Confirmed | `src/app/sitemap.ts`, `src/app/robots.ts` |

### Implementation Notes (Priority 3)
- **#12 (Schema guardrail):** Keep buyer Q&A in visible semantic HTML (`<section>` / `<details>` / headings). Do **not** add `FAQPage` JSON-LD (restricted to government/healthcare authority sites) or `HowTo` JSON-LD (deprecated).
- **#14 (Crawl hygiene):** Consider removing `/terms`, `/privacy`, and `/site-map` from `sitemap.xml` (keep linked in footer), and verify self-referencing canonicals on `/collection?category=...` before deciding whether to allow crawling of parameterized URLs instead of blocking via `robots.txt`.
