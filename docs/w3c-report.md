# W3C Nu Checker Validation Report (Before & After)

Validation run against local production builds of `https://www.thelumbiniexports.in` using the official W3C Nu Html Checker engine (`validator.w3.org/nu/` v26 before edits; local official `vnu-jar` v26.11.28 across all 20 SSR routes and 7 rendered Chrome DOM states after edits).

## 1. Root Causes & Remediations

| Finding | File & Lines (Before) | Root Cause | Fix Applied |
| --- | --- | --- | --- |
| Errors 1–9: Style rules (`.animate-hero-headline`, `.animate-hero-subtext`, `.animate-hero-actions`, `.animate-hero-facts`, grouped reduced-motion selector, `.hero-container-pad`, `.hero-headline-clamp`, `.hero-text-spacing`, `.hero-facts-pad`) not allowed outside `@scope` in `<style>` inside `<body>` | [src/components/sections/HomeHero.tsx](file:///Users/madhava/Desktop/lumbini/src/components/sections/HomeHero.tsx#L29-L79) | Inline `<style>` rendered inside the hero `<section>` in `<body>`. | Moved `@keyframes heroLiftIn`, all four staggered animation rules, the `@media (max-height: 550px)` overrides, and the `@media (prefers-reduced-motion: reduce)` rule into [src/app/globals.css](file:///Users/madhava/Desktop/lumbini/src/app/globals.css#L200-L266), and deleted `<style>` from `HomeHero.tsx`. Zero `<style>` elements remain in `<body>`. |
| Error 10: `Element "div" not allowed as child of element "figure" in this context.` | [src/components/sections/HomeAboutTeaser.tsx](file:///Users/madhava/Desktop/lumbini/src/components/sections/HomeAboutTeaser.tsx#L36-L48) | Empty decorative `<div>` placed after `<figcaption>` inside `<figure>`. | Removed the trailing `<div>` and reproduced the desktop-only gold bottom-right corner accent using Tailwind `sm:after:*` (`::after` pseudo-element) on `<figure>`. |
| Additional same-pattern instance found & fixed: `Element "div" not allowed as child of element "figure" in this context.` | [src/app/company/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/company/page.tsx#L129-L141) | Empty decorative `<div>` (`-bottom-2.5 -right-2.5 h-12 w-12 border-r-2 border-b-2 border-gold/60`) placed after `<figcaption>` inside `<figure>`. | Removed the trailing `<div>` and reproduced the identical desktop-only gold corner accent using Tailwind `sm:after:*` (`::after` pseudo-element) on `<figure>`. |

Repo-wide audit confirmed all other `<figure>` instances (`src/app/company/page.tsx` solar plant figure, `src/components/collection/StoneGallery.tsx`, `src/components/infrastructure/InfrastructureCard.tsx`) already terminate with `<figcaption>` and no other component renders `<style>` inside `<body>`.

## 2. Before vs. After Counts by Route & Interactive State

| Route / State | Mode | HTTP Status | Before Errors | After Errors | Before Warnings | After Warnings |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | SSR | 200 | 10 | **0** | 0 | 0 |
| `/company` | SSR | 200 | 1 | **0** | 0 | 0 |
| `/collection` | SSR | 200 | 1 | 1 | 0 | 0 |
| `/collection?category=colour` | SSR | 200 | 1 | 1 | 0 | 0 |
| `/collection?category=finish` | SSR | 200 | 1 | 1 | 0 | 0 |
| `/granite-comparison` | SSR | 200 | 0 | 0 | 0 | 0 |
| `/collection/tan-brown` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/collection/peacock-brown` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/collection/royal-blue` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/collection/safari-blue` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/collection/honey-blue` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/collection/lapotra` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/collection/flaming` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/infrastructure` | SSR | 200 | 1 | 1 | 0 | 0 |
| `/infrastructure/quality-inspection` | SSR | 200 | 0 | 0 | 0 | 0 |
| `/get-quote` | SSR | 200 | 14 | 14 | 0 | 0 |
| `/terms` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/privacy` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/site-map` | SSR | 200 | 0 | 0 | 1 | 1 |
| `/non-existent-404` | SSR | 404 | 0 | 0 | 0 | 0 |
| `state:mobile-menu-open` (`/`) | DOM | 200 | 10 | **0** | 0 | 0 |
| `state:collection-tab-colours` (`/collection`) | DOM | 200 | 1 | 1 | 0 | 0 |
| `state:collection-tab-finishes` (`/collection`) | DOM | 200 | 1 | 1 | 0 | 0 |
| `state:gallery-lightbox-open` (`/collection/tan-brown`) | DOM | 200 | 0 | 0 | 1 | 1 |
| `state:quote-step-1` (`/get-quote`) | DOM | 200 | 14 | 14 | 0 | 0 |
| `state:quote-step-2` (`/get-quote`) | DOM | 200 | 0 | 0 | 0 | 0 |
| `state:quote-step-3` (`/get-quote`) | DOM | 200 | 0 | 0 | 0 | 0 |

## 3. Hero Animation & Visual Verification

Captured in headless Google Chrome via `puppeteer-core` on desktop (`1440x900`), mobile (`390x844`), and `prefers-reduced-motion: reduce`:

- **0 ms frame:** All four hero elements (`h1`, subtext, actions, facts row) start at `opacity: 1` with `heroLiftIn` (`0.45s`) at `translateY(6px)` (`matrix(1, 0, 0, 1, 0, 6)`) and delays `0s`, `0.08s`, `0.16s`, `0.24s`.
- **300 ms frame:** `h1` and subtext settled (`translateY(0)`), while `actions` (`0.000646px`) and `facts` (`0.018983px`) visibly complete their staggered easing.
- **600 ms & 1000 ms frames:** All four elements settled at `matrix(1, 0, 0, 1, 0, 0)` with `opacity: 1`.
- **`prefers-reduced-motion: reduce`:** All four elements report `animationName: none`, `transform: none`, `opacity: 1`.
- **Figure corner accents (`1440px` & `390px`):** `HomeAboutTeaser` and `/company` figures render identical gold corner borders on desktop (`1440px`) and hide them on mobile (`390px`).

## 4. Remaining Validator Messages (Pre-existing, Unrelated Patterns)

No new errors or warnings were introduced. Pre-existing non-`<style>`/non-`<figure>` messages remaining on other routes:

- **Errors (pre-existing):**
  - `/collection` (all tabs / query states): `Every active “role=tab” element must have a corresponding “role=tabpanel” element.` (1 error per state).
  - `/infrastructure`: `CSS: “scroll-target-group”: Property “scroll-target-group” doesn't exist.` (1 error on sticky sub-nav inline style).
  - `/get-quote` (`state:quote-step-1`): `Element “div” not allowed as child of element “label” in this context.` (14 errors across the 7 stone-selection `<label>` cards, 2 `<div>`s per card).
- **Warnings (pre-existing):**
  - `/collection/*` (all 7 stone pages & lightbox state): `Consider using the “h1” element as a top-level heading only — or else use the “headingoffset” attribute...` (1 warning per page).
  - `/terms`, `/privacy`, `/site-map`: `Section lacks heading. Consider using “h2”-“h6” elements to add identifying headings to all sections...` (1 warning per page).
