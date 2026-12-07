# Google Tag Manager & Analytics Tags Audit Report

## 1. Baseline Findings (Before Remediation)

### Repository Scan
Searched `src/`, `scripts/`, `public/`, `next.config.ts`, `.env.example`, `.env.local`, and `README.md` for `googletagmanager.com`, `gtm.js`, `GTM-` container IDs, `ns.html` iframes, `gtag`, and `dataLayer`:

| Location | Finding | Details |
| :--- | :--- | :--- |
| `src/app/layout.tsx` (lines 90–105) | Hardcoded GTM + `gtag` stub in `<head>` | Contained `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5PNHP4CZ" />` and an inline `<script>` defining `window.dataLayer`, `function gtag(){dataLayer.push(arguments);}`, and `gtag('js', new Date())` without `gtag('config', ...)`, `G-` measurement ID, `gtm.start` push, or `<noscript>` `ns.html` fallback. |
| All other `src/` & `public/` files | Clean | Zero GTM, `googletagmanager.com`, `gtm.js`, `ns.html`, `gtag`, or `dataLayer` references elsewhere in the codebase. |
| `.env.example` / `.env.local` | Undocumented / unconfigured | `NEXT_PUBLIC_GTM_ID` was not defined or documented; the container ID `GTM-5PNHP4CZ` was hardcoded in JSX. |

### Raw HTML Inspection (All 19 Audited Routes)
Inspected raw SSR HTML from the baseline production build across `/`, `/company`, `/collection`, `/granite-comparison`, all 7 `/collection/[slug]` pages, `/infrastructure`, `/infrastructure/quality-inspection`, `/get-quote`, `/terms`, `/privacy`, `/site-map`, `/verify`, and `/verify/TLE-INT-2026-005`:

- **Container IDs found (`GTM-5PNHP4CZ`)**: Appeared **twice** in the raw HTML string of every route — once in `<head>` (`<script async="" src="https://www.googletagmanager.com/gtm.js?id=GTM-5PNHP4CZ"></script>`) and once inside Next.js's serialized RSC payload (`self.__next_f.push(...)`) due to placing raw `<script>` tags directly inside `RootLayout`'s `<head>` rather than using `next/script`.
- **GA4 `gtag()` stub**: `gtag('js', new Date())` appeared on every page (4 regex hits per raw HTML response across `<head>` and RSC payload) without a measurement ID, mixed into a GTM container script.
- **`<noscript>` `ns.html` fallback**: `0` occurrences across all 19 routes.

---

## 2. Changes Implemented

1. **Single GTM Component (`src/components/analytics/Tags.tsx`)**:
   - Created a Server Component that validates `process.env.NEXT_PUBLIC_GTM_ID` against `/^GTM-[A-Z0-9]{6,10}$/` (`getValidGtmId`).
   - Returns `null` (renders nothing) whenever `NEXT_PUBLIC_GTM_ID` is unset, empty, or invalid.
   - When valid, renders exactly one GTM container:
     - `<noscript>` body fallback with `<iframe src="https://www.googletagmanager.com/ns.html?id=<ID>" height={0} width={0} className="hidden invisible" title="Google Tag Manager" />` (using Tailwind classes instead of inline `style` to comply with the repo's zero-author-inline-style policy).
     - `<Script id="gtm-datalayer" strategy="afterInteractive">` pushing `{'gtm.start': new Date().getTime(), event: 'gtm.js'}` to `window.dataLayer`.
     - `<Script id="gtm-script" src="https://www.googletagmanager.com/gtm.js?id=<ID>" strategy="afterInteractive" />` via `next/script`.
2. **Root Layout Cleanup (`src/app/layout.tsx`)**:
   - Removed the hardcoded `<head>` `<script>` block and inline `gtag()` stub.
   - Mounted `<Tags />` once inside `<body>`.
3. **Environment Configuration & Documentation**:
   - Documented `NEXT_PUBLIC_GTM_ID` in `.env.example` (commented out by default) and `README.md`.
   - Moved the existing owner-configured container ID (`GTM-5PNHP4CZ`) into gitignored `.env.local` (`NEXT_PUBLIC_GTM_ID="GTM-5PNHP4CZ"`).
4. **Automated Enforcement (`scripts/check-seo.mjs`)**:
   - Extended `scripts/check-seo.mjs` with `runTagsSection`, which fails if:
     - Any file outside `src/components/analytics/Tags.tsx` (in `src/`, `public/`, or `next.config.ts`) contains `googletagmanager.com`, `gtm.js`, `ns.html`, `GTM-` IDs, `gtag()`, or `dataLayer`.
     - `<Tags />` is not mounted exactly once in `src/app/layout.tsx`.
     - Any route has more than one distinct GTM container ID, more than one GTM `<script>` (raw HTML or hydrated Chrome DOM), more than one `<noscript>` `ns.html` iframe, any `gtag()` script, or any GTM markup when `NEXT_PUBLIC_GTM_ID` is unset/invalid.

---

## 3. Operational Note (CSP)

`next.config.ts` currently sets `Content-Security-Policy` with `script-src 'self' 'unsafe-inline' 'unsafe-eval'` (and `default-src 'self'`). When `NEXT_PUBLIC_GTM_ID` is enabled in production, browsers enforcing that CSP header will require `https://www.googletagmanager.com` to be added to `script-src` (and `frame-src` for the `<noscript>` iframe) if GTM execution is expected in strict-CSP environments.
