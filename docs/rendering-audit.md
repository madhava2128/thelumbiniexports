# Server-Side Rendering & Static Generation Audit — The Lumbini Exports

Audit of every public route and error boundary against `next build` output and raw SSR HTML (`curl`) vs client-hydrated Chrome DOM.

## Per-Route Rendering Table

| Route | `next build` Type | Client Components (`"use client"`) on Route | Initial Audit: Content Missing / Differing Before JS | Status After Fix |
|:---|:---|:---|:---|:---|
| `/` | Static (`○`) | `Header`, `MobileNav`, `CopyrightYear` | `MobileNav` returned `null` until opened (mobile nav links absent from raw HTML); `CopyrightYear` rendered `2025` in SSR HTML vs `2026` after hydration. | **Fixed** |
| `/company` | Static (`○`) | `Header`, `MobileNav`, `CopyrightYear` | Same `MobileNav` (`null`) and `CopyrightYear` (`2025` vs `2026`) issue. | **Fixed** |
| `/collection` | Dynamic (`ƒ`) — reads `searchParams` (`?category=`) on server | `Header`, `MobileNav`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Unfiltered `/collection` renders all 7 stone `<StoneCard>` links in raw HTML; kept dynamic SSR so `?category=` filter works without JS. | **Fixed** (Dynamic SSR intentional for `searchParams`) |
| `/collection/tan-brown` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery renders primary image + all 4 thumbnails as real `<img>` elements in raw HTML (`StoneGallery`); quote panel renders in raw HTML. | **Fixed** |
| `/collection/peacock-brown` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery images and specs present in raw HTML. | **Fixed** |
| `/collection/royal-blue` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery images and specs present in raw HTML. | **Fixed** |
| `/collection/safari-blue` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery images and specs present in raw HTML. | **Fixed** |
| `/collection/honey-blue` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery images and specs present in raw HTML. | **Fixed** |
| `/collection/lapotra` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery images and specs present in raw HTML. | **Fixed** |
| `/collection/flaming` | SSG (`●`) via `generateStaticParams` | `Header`, `MobileNav`, `StoneGallery`, `StoneQuotePanel`, `StoneQuoteNavButton`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Gallery images and specs present in raw HTML. | **Fixed** |
| `/infrastructure` | Static (`○`) | `Header`, `MobileNav`, `InfrastructureSubNav`, `CopyrightYear` | `InfrastructureSubNav` read `window.location.hash` inside `useState`, causing potential hydration mismatch on `#facilities`/`#delivery` URLs; plus `MobileNav` & `CopyrightYear`. | **Fixed** |
| `/get-quote` | Dynamic (`ƒ`) — reads `searchParams` (`?stone=...`, etc.) on server | `Header`, `MobileNav`, `QuoteForm` (`QuoteProgress`, `QuoteStepRequirement`, `QuoteStepDetails`, `QuoteStepReview`, `QuoteConfirmation`, `FieldError`), `CopyrightYear` | `<Suspense fallback={<QuoteFormFallback />}>` rendered an empty `animate-pulse` skeleton inside `<main>` and deferred Step 1 (`"Your requirement"`) into a streamed `$RC` template swapped by JS; plus `MobileNav` & `CopyrightYear`. Kept dynamic SSR so URL pre-fill works on server without client fetch. | **Fixed** (Dynamic SSR intentional for `searchParams`) |
| `/terms` | Static (`○`) | `Header`, `MobileNav`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. | **Fixed** |
| `/privacy` | Static (`○`) | `Header`, `MobileNav`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. | **Fixed** |
| `/site-map` | Static (`○`) | `Header`, `MobileNav`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. | **Fixed** |
| `/_not-found` (404) | Static (`○`) | `Header`, `MobileNav`, `CopyrightYear` | Same `MobileNav` and `CopyrightYear` issue. Returns HTTP `404` status directly with full server-rendered recovery links. | **Fixed** |
