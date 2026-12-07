# Duplicate Internal Anchor Links Audit (`>= 3` Same URL + Anchor Text)

Rule: On any page, at most **2** internal `<a>` links may point to the same URL with identical anchor text.

## 1. Root Causes Identified

1. **Mobile menu duplicating header links in the SSR/initial DOM (`MobileNav.tsx`):** Rendered a second hidden copy of `<Logo />`, the four primary nav links, and `"Request a Quote"` alongside `<Header />`, immediately creating 3+ copies when combined with `<Footer />`.
2. **Repeated `"Request a Quote"` (`/get-quote`) anchor text:** Used simultaneously in Header, Hero/Top CTA, Closing CTA, FAQs, Legal bottom nav, and Footer (`3–6` times per page).
3. **Repeated navigation / legal names across Header, Breadcrumbs, Content/FAQs, and Footer:** Exact matches such as `"About Us"`, `"Granite Collection"`, `"Our Infrastructure"`, `"Home page of The Lumbini Exports"`, `"Privacy Policy"`, and `"Terms & Conditions"` appeared across Chrome nav, Breadcrumbs, FAQ cards, and Footer.
4. **Repeated stone names & collection CTA buttons:** Stone links (`Tan Brown Granite`, `Lapotra Granite Finish`, etc.) and `"View Granite Collection"` appeared across intro prose/tables, FAQ cards, and Footer (`3–4` times per page).

---

## 2. Before Fixes — Every Page Pair with Count >= 3

| Page | Destination | Anchor Text | Before Count | Locations |
| --- | --- | --- | --- | --- |
| `/` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/` | `/collection` | Granite Collection | 4 | header (1), mobile menu (1), content (1), footer (1) |
| `/` | `/company` | About Us | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/` | `/infrastructure` | Our Infrastructure | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/` | `/` | Home page of The Lumbini Exports | 3 | header (1), mobile menu (1), footer (1) |
| `/` | `/collection` | View Granite Collection | 3 | content (3) |
| `/company` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/company` | `/infrastructure` | Our Infrastructure | 6 | header (1), mobile menu (1), content (1), card/article (2), footer (1) |
| `/company` | `/` | Home page of The Lumbini Exports | 5 | header (1), mobile menu (1), breadcrumb (1), card/article (1), footer (1) |
| `/company` | `/collection` | Granite Collection | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/company` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/company` | `/company` | About Us | 3 | header (1), mobile menu (1), footer (1) |
| `/collection` | `/get-quote` | Request a Quote | 5 | header (1), mobile menu (1), card/article (1), content (1), footer (1) |
| `/collection` | `/infrastructure` | Our Infrastructure | 5 | header (1), mobile menu (1), card/article (1), content (1), footer (1) |
| `/collection` | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/collection` | `/collection/flaming` | Flaming Granite Finish | 4 | content (3), footer (1) |
| `/collection` | `/collection/lapotra` | Lapotra Granite Finish | 4 | content (3), footer (1) |
| `/collection` | `/company` | About Us | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/collection` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/collection` | `/collection` | Granite Collection | 3 | header (1), mobile menu (1), footer (1) |
| `/collection` | `/collection/honey-blue` | Honey Blue Granite | 3 | content (2), footer (1) |
| `/collection` | `/collection/peacock-brown` | Peacock Brown Granite | 3 | content (1), card/article (1), footer (1) |
| `/collection` | `/collection/royal-blue` | Royal Blue Granite | 3 | content (1), card/article (1), footer (1) |
| `/collection` | `/collection/safari-blue` | Safari Blue Granite | 3 | content (2), footer (1) |
| `/collection` | `/collection/tan-brown` | Tan Brown Granite | 3 | content (1), card/article (1), footer (1) |
| `/granite-comparison` | `/collection` | Granite Collection | 6 | header (1), mobile menu (1), breadcrumb (1), content (1), card/article (1), footer (1) |
| `/granite-comparison` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/granite-comparison` | `/infrastructure` | Our Infrastructure | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/granite-comparison` | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/granite-comparison` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/granite-comparison` | `/collection/honey-blue` | Honey Blue Granite | 3 | card/article (2), footer (1) |
| `/granite-comparison` | `/collection/peacock-brown` | Peacock Brown Granite | 3 | card/article (2), footer (1) |
| `/granite-comparison` | `/collection/royal-blue` | Royal Blue Granite | 3 | card/article (2), footer (1) |
| `/granite-comparison` | `/collection/safari-blue` | Safari Blue Granite | 3 | card/article (2), footer (1) |
| `/granite-comparison` | `/collection/tan-brown` | Tan Brown Granite | 3 | card/article (2), footer (1) |
| `/granite-comparison` | `/company` | About Us | 3 | header (1), mobile menu (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/collection` | Granite Collection | 5 | header (1), mobile menu (1), breadcrumb (1), card/article (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/get-quote` | Request a Quote | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/infrastructure` | Our Infrastructure | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/company` | About Us | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/collection/flaming` | Flaming Granite Finish | 3 | content (1), card/article (1), footer (1) |
| `/collection/tan-brown` .. `/collection/honey-blue` (each of 5 colour pages) | `/collection/lapotra` | Lapotra Granite Finish | 3 | content (1), card/article (1), footer (1) |
| `/collection/lapotra`, `/collection/flaming` (each of 2 finish pages) | `/collection` | Granite Collection | 6 | header (1), mobile menu (1), breadcrumb (1), card/article (2), footer (1) |
| `/collection/lapotra`, `/collection/flaming` (each of 2 finish pages) | `/get-quote` | Request a Quote | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/collection/lapotra`, `/collection/flaming` (each of 2 finish pages) | `/infrastructure` | Our Infrastructure | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/collection/lapotra`, `/collection/flaming` (each of 2 finish pages) | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/collection/lapotra`, `/collection/flaming` (each of 2 finish pages) | `/company` | About Us | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/collection/lapotra`, `/collection/flaming` (each of 2 finish pages) | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/infrastructure` | `/company` | About Us | 6 | header (1), mobile menu (1), content (1), card/article (2), footer (1) |
| `/infrastructure` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/infrastructure` | `/` | Home page of The Lumbini Exports | 5 | header (1), mobile menu (1), breadcrumb (1), card/article (1), footer (1) |
| `/infrastructure` | `/collection` | Granite Collection | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/infrastructure` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/infrastructure` | `/infrastructure` | Our Infrastructure | 3 | header (1), mobile menu (1), footer (1) |
| `/infrastructure/quality-inspection` | `/infrastructure` | Our Infrastructure | 7 | header (1), mobile menu (1), breadcrumb (1), content (2), card/article (1), footer (1) |
| `/infrastructure/quality-inspection` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/infrastructure/quality-inspection` | `/company` | About Us | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/infrastructure/quality-inspection` | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/infrastructure/quality-inspection` | `/collection` | Granite Collection | 4 | header (1), mobile menu (1), content (1), footer (1) |
| `/infrastructure/quality-inspection` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/infrastructure/quality-inspection` | `/collection/flaming` | Flaming Granite Finish | 3 | content (1), card/article (1), footer (1) |
| `/infrastructure/quality-inspection` | `/collection/lapotra` | Lapotra Granite Finish | 3 | content (1), card/article (1), footer (1) |
| `/get-quote` | `/collection` | Granite Collection | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/get-quote` | `/company` | About Us | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/get-quote` | `/infrastructure` | Our Infrastructure | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/get-quote` | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/get-quote` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/get-quote` | `/get-quote` | Request a Quote | 3 | header (1), mobile menu (1), footer (1) |
| `/get-quote` | `/privacy` | Privacy Policy | 3 | content (1), card/article (1), footer (1) |
| `/get-quote` | `/terms` | Terms & Conditions | 3 | content (1), card/article (1), footer (1) |
| `/terms` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/terms` | `/` | Home page of The Lumbini Exports | 4 | header (1), mobile menu (1), breadcrumb (1), footer (1) |
| `/terms` | `/collection` | Granite Collection | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/terms` | `/company` | About Us | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/terms` | `/infrastructure` | Our Infrastructure | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/terms` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/terms` | `/privacy` | Privacy Policy | 3 | content (1), card/article (1), footer (1) |
| `/privacy` | `/get-quote` | Request a Quote | 6 | header (1), mobile menu (1), content (2), card/article (1), footer (1) |
| `/privacy` | `/` | Home page of The Lumbini Exports | 5 | header (1), mobile menu (1), breadcrumb (1), card/article (1), footer (1) |
| `/privacy` | `/company` | About Us | 4 | header (1), mobile menu (1), card/article (1), footer (1) |
| `/privacy` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/privacy` | `/collection` | Granite Collection | 3 | header (1), mobile menu (1), footer (1) |
| `/privacy` | `/infrastructure` | Our Infrastructure | 3 | header (1), mobile menu (1), footer (1) |
| `/privacy` | `/terms` | Terms & Conditions | 3 | content (1), card/article (1), footer (1) |
| `/site-map` | `/` | Home page of The Lumbini Exports | 6 | header (1), mobile menu (1), breadcrumb (1), content (2), footer (1) |
| `/site-map` | `/collection` | Granite Collection | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/site-map` | `/company` | About Us | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/site-map` | `/get-quote` | Request a Quote | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/site-map` | `/infrastructure` | Our Infrastructure | 5 | header (1), mobile menu (1), content (1), card/article (1), footer (1) |
| `/site-map` | `/` | The Lumbini Exports home page | 3 | header (1), mobile menu (1), footer (1) |
| `/site-map` | `/collection/flaming` | Flaming Granite Finish | 3 | content (1), card/article (1), footer (1) |
| `/site-map` | `/collection/lapotra` | Lapotra Granite Finish | 3 | content (1), card/article (1), footer (1) |
| `/verify`, `/verify/TLE-INT-2026-005` | `/`, `/company`, `/collection`, `/infrastructure`, `/get-quote` | Header+Mobile+Footer nav & Logo pairs (6 pairs) | 3 | header (1), mobile menu (1), footer (1) |
| `/non-existent-404` | `/get-quote` | Request a Quote | 4 | header (1), mobile menu (1), content (1), footer (1) |
| `/non-existent-404` | `/`, `/company`, `/collection`, `/infrastructure` | Header+Mobile+Footer nav & Logo pairs (5 pairs) | 3 | header (1), mobile menu (1), footer (1) |

---

## 3. Remediations & Per-Page Before / After Counts

### Key Changes Applied
- [MobileNav.tsx](file:///Users/madhava/Desktop/lumbini/src/components/layout/MobileNav.tsx): Rendered the mobile drawer only when `isOpen` is true so navigation links, Logo, and CTA no longer duplicate Header links in SSR/closed DOM.
- [nav.ts](file:///Users/madhava/Desktop/lumbini/src/content/nav.ts) & [Footer.tsx](file:///Users/madhava/Desktop/lumbini/src/components/layout/Footer.tsx): Assigned distinct descriptive footer quick links (`Lumbini Exports Home`, `Our Granite Unit`, `Stone Varieties`, `Plant & Machinery`, `Request a granite quote`) while keeping footer stone links (`Tan Brown Granite` .. `Flaming Granite Finish`) and legal links (`Terms & Conditions`, `Privacy Policy`, `Site Map`).
- CTA & Inline/FAQ Variations across [home.ts](file:///Users/madhava/Desktop/lumbini/src/content/home.ts), [company.ts](file:///Users/madhava/Desktop/lumbini/src/content/company.ts), [infrastructure.ts](file:///Users/madhava/Desktop/lumbini/src/content/infrastructure.ts), [HomeFeaturedStones.tsx](file:///Users/madhava/Desktop/lumbini/src/components/sections/HomeFeaturedStones.tsx), [LegalPageLayout.tsx](file:///Users/madhava/Desktop/lumbini/src/components/legal/LegalPageLayout.tsx), [QuoteContactCard.tsx](file:///Users/madhava/Desktop/lumbini/src/components/quote/QuoteContactCard.tsx), [collection/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/collection/page.tsx), [collection/[slug]/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/collection/[slug]/page.tsx), [granite-comparison/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/granite-comparison/page.tsx), [infrastructure/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/infrastructure/page.tsx), [infrastructure/quality-inspection/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/infrastructure/quality-inspection/page.tsx), [site-map/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/site-map/page.tsx), and [faqs.ts](file:///Users/madhava/Desktop/lumbini/src/content/faqs.ts).

### Before vs. After Violation Counts (`pairs >= 3` per page)

| Page | Before (`pairs >= 3`) | After (`pairs >= 3`) |
| --- | ---: | ---: |
| `/` | 7 | **0** |
| `/company` | 6 | **0** |
| `/collection` | 13 | **0** |
| `/granite-comparison` | 11 | **0** |
| `/collection/tan-brown` | 8 | **0** |
| `/collection/peacock-brown` | 8 | **0** |
| `/collection/royal-blue` | 8 | **0** |
| `/collection/safari-blue` | 8 | **0** |
| `/collection/honey-blue` | 8 | **0** |
| `/collection/lapotra` | 6 | **0** |
| `/collection/flaming` | 6 | **0** |
| `/infrastructure` | 6 | **0** |
| `/infrastructure/quality-inspection` | 8 | **0** |
| `/get-quote` | 8 | **0** |
| `/terms` | 7 | **0** |
| `/privacy` | 7 | **0** |
| `/site-map` | 8 | **0** |
| `/verify` | 6 | **0** |
| `/verify/TLE-INT-2026-005` | 6 | **0** |
| `/non-existent-404` | 6 | **0** |
