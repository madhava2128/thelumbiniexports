# Internal Linking Matrix & Crawl Audit — The Lumbini Exports

Generated from raw SSR HTML crawl verification (`scripts/check-seo.mjs`) across all **15** sitemap routes from `/` (`http://localhost:3000`, canonical host `https://www.thelumbiniexports.in`).

## Summary & Health Metrics

- **Orphan pages**: `0` (all 15 sitemap URLs are reachable in **1 click** from `/`).
- **Query-string internal `<a href>` links**: `0` (`/collection` category tabs use client-side filter buttons while rendering all 7 stones in raw SSR HTML; `/collection/[slug]` quote pre-fill buttons use `router.push` without `<a href="?...">`).
- **Redirects / Non-200 internal links**: `0` (every internal `<a href>` returns HTTP `200`).
- **Generic or empty anchors**: `0`.
- **`rel="nofollow"` internal links**: `0`.
- **Distinct anchor text flag (`> 3` distinct anchor texts)**: `/infrastructure` (`4` distinct texts because Home's 3 `HowWeWork` cards link directly to `#machines`, `#facilities`, and `#delivery`). All other 14 routes have `1–3` distinct anchor texts.

## Inbound Link Counts & Click Depth by Destination

| Destination Page | Click Depth from `/` | Outgoing `<main>` Links | Total Inbound Pages (All Locations) | Inbound Pages from `<main>` Content | Distinct Anchor Texts |
| --- | :---: | :---: | :---: | :---: | --- |
| `/` | 0 | 16 | 14 | 3 | `The Lumbini Exports - Return to Homepage`, `Home`, `Return to Home` |
| `/company` | 1 | 12 | 14 | 4 | `Company`, `Learn More About Us` |
| `/collection` | 1 | 16 | 14 | 12 | `Collection`, `View Granite Collection`, `See our granite colours` |
| `/collection/tan-brown` | 1 | 12 | 14 | 10 | `Tan Brown`, `View Tan Brown granite details` |
| `/collection/peacock-brown` | 1 | 12 | 14 | 10 | `Peacock Brown`, `View Peacock Brown granite details` |
| `/collection/royal-blue` | 1 | 12 | 14 | 10 | `Royal Blue`, `View Royal Blue granite details` |
| `/collection/safari-blue` | 1 | 12 | 14 | 10 | `Safari Blue`, `View Safari Blue granite details` |
| `/collection/honey-blue` | 1 | 12 | 14 | 10 | `Honey Blue`, `View Honey Blue granite details` |
| `/collection/lapotra` | 1 | 11 | 14 | 10 | `Lapotra`, `Lapotra (Finish)`, `View Lapotra finish details` |
| `/collection/flaming` | 1 | 11 | 14 | 10 | `Flaming`, `Flaming (Finish)`, `View Flaming finish details` |
| `/infrastructure` | 1 | 5 | 14 | 12 | `Infrastructure`, `View Machines infrastructure`, `View Operations & Facilities infrastructure`, `View Delivery infrastructure` *(flagged: 4)* |
| `/get-quote` | 1 | 5 | 14 | 14 | `Request a Quote` |
| `/terms` | 1 | 5 | 14 | 3 | `Terms & Conditions` |
| `/privacy` | 1 | 5 | 14 | 3 | `Privacy Policy` |
| `/site-map` | 1 | 15 | 14 | 2 | `Site Map` |

## Global Chrome Links (Present on All 15 Pages)

| Location | Destination Page | Anchor Text |
| --- | --- | --- |
| `header` (Logo & MobileNav Logo) | `/` | `The Lumbini Exports - Return to Homepage` |
| `header` (Desktop & Mobile Nav) | `/` | `Home` |
| `header` (Desktop & Mobile Nav) | `/company` | `Company` |
| `header` (Desktop & Mobile Nav) | `/collection` | `Collection` |
| `header` (Desktop & Mobile Nav) | `/infrastructure` | `Infrastructure` |
| `header` (CTA Button & Mobile Drawer) | `/get-quote` | `Request a Quote` |
| `footer` (Logo) | `/` | `The Lumbini Exports - Return to Homepage` |
| `footer` (Navigation column) | `/` | `Home` |
| `footer` (Navigation column) | `/company` | `Company` |
| `footer` (Navigation column) | `/collection` | `Collection` |
| `footer` (Navigation column) | `/infrastructure` | `Infrastructure` |
| `footer` (Navigation column) | `/get-quote` | `Request a Quote` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/tan-brown` | `Tan Brown` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/peacock-brown` | `Peacock Brown` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/royal-blue` | `Royal Blue` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/safari-blue` | `Safari Blue` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/honey-blue` | `Honey Blue` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/lapotra` | `Lapotra (Finish)` |
| `footer` (`Granite` column, driven by `stones.ts`) | `/collection/flaming` | `Flaming (Finish)` |
| `footer` (Legal bar) | `/terms` | `Terms & Conditions` |
| `footer` (Legal bar) | `/privacy` | `Privacy Policy` |
| `footer` (Legal bar) | `/site-map` | `Site Map` |

## Page-by-Page Contextual & Breadcrumb Link Matrix

| Source Page | Destination Page | Anchor Text | Location |
| --- | --- | --- | --- |
| `/` | `/get-quote` | `Request a Quote` | `content` (Hero CTA, Closing CTA) |
| `/` | `/collection` | `View Granite Collection` | `content` (Hero secondary CTA, Featured Stones header & footer CTAs) |
| `/` | `/collection/tan-brown` | `View Tan Brown granite details` | `content` (Featured Stones card) |
| `/` | `/collection/peacock-brown` | `View Peacock Brown granite details` | `content` (Featured Stones card) |
| `/` | `/collection/royal-blue` | `View Royal Blue granite details` | `content` (Featured Stones card) |
| `/` | `/collection/safari-blue` | `View Safari Blue granite details` | `content` (Featured Stones card) |
| `/` | `/collection/honey-blue` | `View Honey Blue granite details` | `content` (Featured Stones card) |
| `/` | `/collection/lapotra` | `View Lapotra finish details` | `content` (Featured Stones card) |
| `/` | `/collection/flaming` | `View Flaming finish details` | `content` (Featured Stones card) |
| `/` | `/company` | `Learn More About Us` | `content` (About Teaser CTA) |
| `/` | `/infrastructure#machines` | `View Machines infrastructure` | `content` (How We Work card) |
| `/` | `/infrastructure#facilities` | `View Operations & Facilities infrastructure` | `content` (How We Work card) |
| `/` | `/infrastructure#delivery` | `View Delivery infrastructure` | `content` (How We Work card) |
| `/company` | `/` | `Home` | `breadcrumb` |
| `/company` | `/infrastructure` | `Infrastructure` | `content` (Our Background prose) |
| `/company` | `/collection` | `Collection` / `View Granite Collection` | `content` (Our Background prose, Granite Range header) |
| `/company` | `/collection/tan-brown` .. `/collection/flaming` (all 7 stones) | `View {Stone} granite details` / `View {Finish} finish details` | `content` (Our Granite Range cards) |
| `/company` | `/get-quote` | `Request a Quote` | `content` (Our Background prose, Closing CTA) |
| `/collection` | `/` | `Home` | `breadcrumb` |
| `/collection` | `/collection/tan-brown` .. `/collection/honey-blue` (5 colours) | `{Stone Name}` / `View {Stone} granite details` | `content` (Intro sentence, Stone cards) |
| `/collection` | `/collection/lapotra`, `/collection/flaming` (2 finishes) | `{Finish Name}` / `View {Finish} finish details` | `content` (Intro sentence, Stone cards) |
| `/collection` | `/get-quote` | `Request a Quote` | `content` (Closing CTA) |
| `/collection` | `/infrastructure` | `Infrastructure` | `content` (Closing CTA) |
| `/collection/[colour-slug]` *(5 colour pages)* | `/` | `Home` | `breadcrumb` |
| `/collection/[colour-slug]` *(5 colour pages)* | `/collection` | `Collection` | `breadcrumb` |
| `/collection/[colour-slug]` *(5 colour pages)* | `/collection` | `View Granite Collection` | `content` (Other Varieties header & Closing CTA) |
| `/collection/[colour-slug]` *(5 colour pages)* | `/collection/lapotra`, `/collection/flaming` | `Lapotra`, `Flaming` | `content` (`See our finishes: Lapotra and Flaming`) |
| `/collection/[colour-slug]` *(5 colour pages)* | `/infrastructure` | `Infrastructure` | `content` (Processing & Export Standard box) |
| `/collection/[colour-slug]` *(5 colour pages)* | `/get-quote` | `Request a Quote` | `content` (Processing & Export Standard box) |
| `/collection/[colour-slug]` *(5 colour pages)* | 6 other `/collection/[slug]` pages | `View {Stone} granite details` / `View {Finish} finish details` | `content` (Other Granite Varieties cards) |
| `/collection/[finish-slug]` *(2 finish pages)* | `/` | `Home` | `breadcrumb` |
| `/collection/[finish-slug]` *(2 finish pages)* | `/collection` | `Collection` | `breadcrumb` |
| `/collection/[finish-slug]` *(2 finish pages)* | `/collection` | `See our granite colours` / `View Granite Collection` | `content` (About Finish prose, Other Varieties header & Closing CTA) |
| `/collection/[finish-slug]` *(2 finish pages)* | `/infrastructure` | `Infrastructure` | `content` (Processing & Export Standard box) |
| `/collection/[finish-slug]` *(2 finish pages)* | `/get-quote` | `Request a Quote` | `content` (Processing & Export Standard box) |
| `/collection/[finish-slug]` *(2 finish pages)* | 6 other `/collection/[slug]` pages | `View {Stone} granite details` / `View {Finish} finish details` | `content` (Other Granite Varieties cards) |
| `/infrastructure` | `/` | `Home` | `breadcrumb` |
| `/infrastructure` | `/company` | `Company` | `content` (Header intro link line) |
| `/infrastructure` | `/collection` | `Collection` / `View Granite Collection` | `content` (Header intro link line, Closing CTA) |
| `/infrastructure` | `/get-quote` | `Request a Quote` | `content` (Header intro link line, Closing CTA) |
| `/get-quote` | `/` | `Home` | `breadcrumb` |
| `/get-quote` | `/collection` | `Collection` | `content` (Contact card resource note) |
| `/get-quote` | `/company` | `Company` | `content` (Contact card resource note) |
| `/get-quote` | `/infrastructure` | `Infrastructure` | `content` (Contact card resource note) |
| `/get-quote` | `/privacy` | `Privacy Policy` | `content` (Contact card resource note, Step 3 review) |
| `/get-quote` | `/terms` | `Terms & Conditions` | `content` (Contact card resource note) |
| `/terms` | `/` | `Home` / `Return to Home` | `breadcrumb`, `content` (Bottom bar) |
| `/terms` | `/privacy` | `Privacy Policy` | `content` (Bottom bar) |
| `/terms` | `/site-map` | `Site Map` | `content` (Bottom bar) |
| `/terms` | `/get-quote` | `Request a Quote` | `content` (Sidebar, Bottom bar) |
| `/privacy` | `/` | `Home` / `Return to Home` | `breadcrumb`, `content` (Bottom bar) |
| `/privacy` | `/terms` | `Terms & Conditions` | `content` (Bottom bar) |
| `/privacy` | `/site-map` | `Site Map` | `content` (Bottom bar) |
| `/privacy` | `/get-quote` | `Request a Quote` | `content` (Sidebar, Bottom bar) |
| `/site-map` | `/` | `Home` | `breadcrumb` |
| `/site-map` | All 15 sitemap routes | Exact route title (`Home`, `Company`, ..., `Site Map`) + `View Granite Collection` | `content` (Directory sections) |
