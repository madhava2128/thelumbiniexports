# Inline Styles Audit & Remediation Report

This document classifies every `style="..."` attribute discovered across the raw SSR HTML and hydrated Chrome DOM of all rendered pages, details how every author-controlled inline style was converted to CSS classes/utilities, and records the remaining framework-generated exceptions.

## 1. Author-Controlled Inline Styles Removed (`ours`)

| Component / File | Before Inline `style` | After (CSS / Tailwind Replacement) | Impacted Pages |
| :--- | :--- | :--- | :--- |
| `src/components/ui/Logo.tsx` | `style={{ aspectRatio: "738 / 338", ... }}` on logo wrapper `<div>` (`34x` per build across all pages) | Added `.logo-aspect { aspect-ratio: 738 / 338; }` in `src/app/globals.css` and applied via `className` | All 17 public pages (Header + Footer) |
| `src/components/ui/SiteImage.tsx` | `style={{ objectPosition: slot.objectPosition }}` merged onto Next.js `<Image>` (`118x` `object-position` occurrences across pages) | Replaced inline `objectPositionStyle` with `objectPositionClasses` (`"center center"` -> `object-center`, `"center 70%"` -> `object-[center_70%]`) | `/`, `/company`, `/collection`, `/collection/[slug]`, `/infrastructure`, `/infrastructure/quality-inspection`, `/get-quote` |
| `src/components/sections/HomeHero.tsx` | `<SiteImage fill ... />` generating `style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;object-position:center center;color:transparent"` (`1x`) | Removed `fill` in favour of explicit `width={slot.recommendedWidth}` and `height={slot.recommendedHeight}` (`1920x1080`) with CSS sizing `w-full h-full aspect-auto object-cover object-right md:object-center` | `/` |
| `src/components/quote/QuoteProgress.tsx` | `style={{ width: `${progressPercent}%` }}` on step progress fill bar (`1x`) | Mapped step (`1 | 2 | 3`) to Tailwind width utilities (`w-1/3`, `w-2/3`, `w-full`) | `/get-quote` |
| `src/components/quote/QuoteForm.tsx` | `<div style={{ display: "none" }} aria-hidden="true">` on honeypot wrapper (`1x`) | Replaced with Tailwind utility `className="hidden"` | `/get-quote` |
| `src/components/infrastructure/InfrastructureSubNav.tsx` | `style={{ scrollTargetGroup: "auto" }}` on sticky sub-navigation `<nav>` (`1x`) | Added `.scroll-target-auto { scroll-target-group: auto; }` in `src/app/globals.css` | `/infrastructure` |

> **Note (Server-Only Email Markup):** `src/app/api/quote/route.ts` constructs an outbound transactional HTML email sent via Resend (`htmlContent`). Because email clients do not reliably consume external CSS stylesheets, its inline email styling is never rendered on any web page route and remains untouched.

---

## 2. Framework-Generated Exceptions (`framework`)

The remaining `style` attributes come strictly from Next.js internals and cannot be removed through supported Next.js configuration or component props without modifying framework runtime output. Each pattern is registered in [`docs/inline-style-exceptions.json`](./inline-style-exceptions.json) and enforced by `scripts/check-seo.mjs`.

| Tag | Exact Markup Pattern | Scope | Count Range per Page | Reason |
| :--- | :--- | :--- | :--- | :--- |
| `<img>` | `<img ... style="color:transparent">` | Raw HTML + Hydrated DOM | `2` to `13` per page | Automatically emitted by Next.js `next/image` (`getImgProps` in `node_modules/next/dist/shared/lib/get-img-props.js`) to keep broken-image alt text transparent while `placeholder="empty"` images load. |
| `<next-route-announcer>` | `<next-route-announcer style="position: absolute;"></next-route-announcer>` | Hydrated DOM only | `1` per page | Automatically injected by the Next.js App Router client runtime for accessible route change announcements. |

---

## 3. Before vs. After Totals (Across All 17 Public Routes)

| Category | Before | After |
| :--- | :--- | :--- |
| Author-controlled inline `style` attributes (`ours`) | `39` raw occurrences + `118` merged `object-position` / `fill` positioning styles | **`0`** |
| Unexcepted inline `style` attributes (`raw` + `dom`) | `173` total pattern hits not covered by clean exceptions | **`0`** |
| Documented framework-only exceptions (`raw` / `dom`) | Mixed with custom inline styles | Cleanly isolated to `next/image` `color:transparent` and `<next-route-announcer>` `position: absolute;` |
