# Bingbot `robots.txt` & Crawlability Diagnosis — The Lumbini Exports

Diagnostic snapshot captured **before** code changes (live deployment vs local `next build` + `next start`).

---

## 1. Live vs Local `robots.txt` Responses

### Live Endpoint Variants
| Request URL | Status | Redirect `Location` | `Content-Type` | `X-Robots-Tag` |
| --- | :---: | --- | --- | --- |
| `https://www.thelumbiniexports.in/robots.txt` | `200` | *(none)* | `text/plain` | *(none)* |
| `https://thelumbiniexports.in/robots.txt` | `308` | `https://www.thelumbiniexports.in/robots.txt` | `text/plain` | *(none)* |
| `http://www.thelumbiniexports.in/robots.txt` | `308` | `https://www.thelumbiniexports.in/robots.txt` | `text/plain` | *(none)* |
| `http://thelumbiniexports.in/robots.txt` | `308` | `https://www.thelumbiniexports.in/robots.txt` | `text/plain` | *(none)* |

### Local Production Build (`http://localhost:3000/robots.txt`)
- **Status**: `200` (no redirect)
- **Content-Type**: `text/plain; charset=utf-8`
- **X-Robots-Tag**: *(none)*
- **Body comparison**: Byte-for-byte identical body to `https://www.thelumbiniexports.in/robots.txt` (only `Content-Type` omits `; charset=utf-8` at the Vercel edge, serving `text/plain`).

### Exact `robots.txt` Captured from Live & Local (Pre-Fix)
```text
User-Agent: *
Allow: /
Disallow: /api/
Disallow: /collection?category=
Disallow: /get-quote?

User-Agent: Googlebot
Allow: /
Disallow: /api/
Disallow: /collection?category=
Disallow: /get-quote?

User-Agent: Bingbot
Allow: /
Disallow: /api/
Disallow: /collection?category=
Disallow: /get-quote?

User-Agent: DuckDuckBot
Allow: /
Disallow: /api/
Disallow: /collection?category=
Disallow: /get-quote?

... (21 more explicit crawler groups with identical rules) ...

User-Agent: YouBot
Allow: /
Disallow: /api/
Disallow: /collection?category=
Disallow: /get-quote?

Sitemap: https://www.thelumbiniexports.in/sitemap.xml
```

---

## 2. Environment Variable Control (`NEXT_PUBLIC_SITE_URL`)

- `src/app/robots.ts` gates production vs non-production rules via `isProductionEnvironment()` in `src/lib/routes.ts`.
- `getCanonicalBaseUrl()` reads `process.env.NEXT_PUBLIC_SITE_URL` (trimmed, trailing slash stripped).
- **Risk & Hosting Requirements**:
  - `NEXT_PUBLIC_*` environment variables are inlined by Next.js **at build time**. Therefore `NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in` must be configured in the hosting platform **Production** environment **before** building/deploying.
  - If `NEXT_PUBLIC_SITE_URL` is set to any host other than `https://www.thelumbiniexports.in` (or `https://thelumbiniexports.in`), or if `VERCEL_ENV === "preview"`, `isProductionEnvironment()` returns `false`, causing `/robots.txt` to serve:
    ```text
    User-agent: *
    Disallow: /
    ```
    and `src/proxy.ts` to inject `X-Robots-Tag: noindex`.
  - **Planned safety enhancement**: In a production build (`NODE_ENV === "production"`, `VERCEL_ENV !== "preview"`), if `NEXT_PUBLIC_SITE_URL` is unset/empty, explicitly log a build warning and fall back safely to `https://www.thelumbiniexports.in` rather than blocking the production site, while preserving full staging/preview blocking when `NEXT_PUBLIC_SITE_URL` points to another domain or `VERCEL_ENV === "preview"`.

---

## 3. Standards-Compliant Parse (`robots-parser`, User-Agent = `bingbot`)

Tested against both live and local `robots.txt` (`robots-parser`):

| URL / Path | Allowed (`bingbot`)? | Deciding Rule (Pre-Fix) | Live Status (`Bingbot` = Browser?) | Local Status (`Bingbot` = Browser?) |
| --- | :---: | --- | :---: | :---: |
| `/` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/company` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/tan-brown` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/peacock-brown` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/royal-blue` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/safari-blue` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/honey-blue` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/lapotra` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/collection/flaming` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/infrastructure` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/get-quote` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/terms` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/privacy` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/site-map` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/sitemap.xml` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/robots.txt` | Allowed | *(Implicit / robots spec)* | `200` (`200`) | `200` (`200`) |
| `/_next/static/chunks/1pcw6gskne7pf.js` *(sample JS)* | Allowed | `Allow: /` | `200` *(live chunk hash)* | `200` (`200`) |
| `/_next/static/chunks/17zkjworv46y3.css` *(sample CSS)* | Allowed | `Allow: /` | *(verified live chunks `200`)* | `200` (`200`) |
| `/_next/image?url=%2Fbrand%2Flogo-light.png&w=48&q=75` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| All 35 `/images/**/*.webp` & `/brand/logo*.png` assets | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/favicon.ico`, `/favicon.png`, `/favicon.svg` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/apple-touch-icon.png`, `/icon.png`, `/apple-icon.png` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/opengraph-image.png`, `/twitter-image.png`, `/manifest.webmanifest` | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/4e1b3fce528e45a3886d2eee8f0f5f84.txt` *(public IndexNow key)* | Allowed | `Allow: /` | `200` (`200`) | `200` (`200`) |
| `/e08450f8dc36fe1017dd0dc43b79ec93.txt` *(local `.env.local` key)* | Allowed | `Allow: /` | `404` (`404`, not set on Vercel env) | `200` (`200`) |
| `/api/quote` *(form POST endpoint)* | **Blocked** *(intentional)* | `Disallow: /api/` | `405` (`405`) | `405` (`405`) |
| `/collection?category=colour` | **Blocked** *(to fix)* | `Disallow: /collection?category=` | `200` (`200`) | `200` (`200`) |
| `/get-quote?stone=tan-brown` | **Blocked** *(to fix)* | `Disallow: /get-quote?` | `200` (`200`) | `200` (`200`) |

---

## 4. Other Crawlability Checks (`X-Robots-Tag`, Meta Robots, Proxy, Firewall)

- **Headers & Meta**: Zero `X-Robots-Tag: noindex` headers and zero `<meta name="robots" content="noindex">` tags on any sitemap URL, asset, icon, or IndexNow key file when tested with `Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)` on both live Vercel and local production.
- **Bingbot vs Browser parity**: Every public page, asset, icon, manifest, sitemap, and `robots.txt` returned identical status codes for Bingbot and a Chrome desktop browser UA (`200`; `/api/quote` returns `405` on `GET` for both). No WAF/edge block was observed against Bingbot.
- **Diagnosis Summary**:
  1. Pre-fix `robots.txt` included `Disallow: /collection?category=` and `Disallow: /get-quote?` in `User-Agent: *`, `Bingbot`, and all crawler blocks. Those rules disallowed Bingbot from parameterized site page paths even though canonical tags already handle consolidation cleanly.
  2. Only `/api/` should be disallowed (`Disallow: /api/`), covering the `/api/quote` POST endpoint (which is never linked in HTML and returns `405` on `GET`).
