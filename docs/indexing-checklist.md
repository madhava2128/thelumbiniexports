# Post-Deployment Indexing & Verification Checklist — The Lumbini Exports

**Canonical Production Host:** `https://www.thelumbiniexports.in`  
**Sitemap URL:** `https://www.thelumbiniexports.in/sitemap.xml`

> **Note:** Indexing is decided independently by Google and Bing. Completing these steps ensures every page is crawlable, eligible, and explicitly submitted, **but cannot guarantee indexing or a specific timeline**.

---

## 1. All Canonical URLs in `sitemap.xml` (17 URLs)

1. `https://www.thelumbiniexports.in`
2. `https://www.thelumbiniexports.in/company`
3. `https://www.thelumbiniexports.in/collection`
4. `https://www.thelumbiniexports.in/granite-comparison`
5. `https://www.thelumbiniexports.in/collection/tan-brown`
6. `https://www.thelumbiniexports.in/collection/peacock-brown`
7. `https://www.thelumbiniexports.in/collection/royal-blue`
8. `https://www.thelumbiniexports.in/collection/safari-blue`
9. `https://www.thelumbiniexports.in/collection/honey-blue`
10. `https://www.thelumbiniexports.in/collection/lapotra`
11. `https://www.thelumbiniexports.in/collection/flaming`
12. `https://www.thelumbiniexports.in/infrastructure`
13. `https://www.thelumbiniexports.in/infrastructure/quality-inspection`
14. `https://www.thelumbiniexports.in/get-quote`
15. `https://www.thelumbiniexports.in/terms`
16. `https://www.thelumbiniexports.in/privacy`
17. `https://www.thelumbiniexports.in/site-map`

*(Note: `/verify` and `/verify/[credentialId]` are intentionally unlisted and `noindex, follow`.)*

---

## 2. Hosting & Domain Redirect Configuration

- [ ] In your hosting Production environment variables (e.g. Vercel Project Settings > Environment Variables), set:
  - `NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in`
  - `RESEND_API_KEY`, `QUOTE_TO_EMAIL`, `QUOTE_FROM_EMAIL`
  - `INDEXNOW_KEY` (32-char hex string matching `https://www.thelumbiniexports.in/<INDEXNOW_KEY>.txt`)
  - `NEXT_PUBLIC_GTM_ID=GTM-5PNHP4CZ` (if GTM tracking is wanted in production; ensure CSP in `next.config.ts` permits `https://www.googletagmanager.com` if enforced)
  - Optional: `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION`, `NEXT_PUBLIC_TWITTER_HANDLE`
- [ ] **Redeploy** the Production build after setting `NEXT_PUBLIC_SITE_URL` so `robots.txt` unlocks (`Allow: /` + `Sitemap:`) and `<meta name="robots">` emits `index, follow`.
- [ ] Confirm all non-canonical protocol/host combinations return a single-hop **HTTP 301** redirect to `https://www.thelumbiniexports.in`:
  - `http://thelumbiniexports.in` -> `https://www.thelumbiniexports.in`
  - `https://thelumbiniexports.in` -> `https://www.thelumbiniexports.in`
  - `http://www.thelumbiniexports.in` -> `https://www.thelumbiniexports.in`

---

## 3. Google Search Console

- [ ] Open Google Search Console and add the **Domain property** (`thelumbiniexports.in`) verified via DNS TXT record (covers all subdomains and protocols).
- [ ] Open **Sitemaps** and submit `https://www.thelumbiniexports.in/sitemap.xml`. Confirm status shows `Success` and `17` discovered URLs.
- [ ] Use **URL Inspection** on each of the 17 URLs listed in Section 1 and click **Request Indexing** (check **Test Live URL** to confirm `Page can be indexed`).
- [ ] Monitor **Indexing > Pages** over the following days/weeks for any exclusions (e.g. `Crawled - currently not indexed`, `Duplicate without user-selected canonical`, or legacy 404s).

---

## 4. Bing Webmaster Tools & IndexNow

- [ ] Verify `https://www.thelumbiniexports.in` in Bing Webmaster Tools (either via `NEXT_PUBLIC_BING_VERIFICATION`, `public/BingSiteAuth.xml`, or importing from Google Search Console).
- [ ] Submit `https://www.thelumbiniexports.in/sitemap.xml` under **Sitemaps**.
- [ ] Run IndexNow first as a dry run, then submit live from your production-configured environment:
  ```bash
  npm run indexnow
  NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in npm run indexnow -- --submit
  ```
- [ ] Under **Configure My Site > Block URLs (Content Removal)**, submit the 5 removed legacy URLs listed in [`docs/removed-urls.txt`](./removed-urls.txt) (each now returns HTTP `404`):
  - `https://www.thelumbiniexports.in/collection/imperial-pink-granite`
  - `https://www.thelumbiniexports.in/collection/tan-brown-granite`
  - `https://www.thelumbiniexports.in/collection/marble`
  - `https://www.thelumbiniexports.in/collection/basalt-stone`
  - `https://www.thelumbiniexports.in/collection/imperial-pink`

---

## 5. Google Business Profile, Social Profiles & Backlinks

- [ ] Claim/complete your **Google Business Profile** for the Hanamkonda unit (`SyNo 882 B2/2/1/2 882/B1/1, Elkathurthy Mandal, Hanamkonda, Telangana 505476`) linking to `https://www.thelumbiniexports.in`, and verify the link matches `https://maps.app.goo.gl/qTx1ihVKGhwQbgqU9` in `src/content/site.ts`.
- [ ] Create/verify official company profiles on relevant platforms (e.g. LinkedIn Company Page, Facebook, X/Twitter, YouTube) alongside the existing Instagram profile (`@thelumbiniexports`), and add their canonical URLs to `socialLinks` in `src/content/site.ts` (and `NEXT_PUBLIC_TWITTER_HANDLE` if X/Twitter is created).
- [ ] Request a few real, relevant links from industry partners, stone trade associations, and reputable B2B/local business directories pointing to `https://www.thelumbiniexports.in`.

---

## 6. Firewall, Live W3C Nu Checker & Live Lighthouse Verification

- [ ] Check hosting / DNS / WAF rules (Vercel Attack Challenge Mode, Cloudflare Bot Fight Mode, rate limiting) to confirm `Googlebot` and `Bingbot` receive HTTP `200` without bot challenges or CAPTCHAs on `/`, `/robots.txt`, `/sitemap.xml`, `/_next/static/*`, and `/images/*`.
- [ ] Re-run the **W3C Nu Html Checker** against the live URLs (`https://validator.w3.org/nu/?doc=https://www.thelumbiniexports.in`).
- [ ] Re-run **Lighthouse** audits (Chrome DevTools / PageSpeed Insights) against the live `https://www.thelumbiniexports.in` URLs for `/`, `/collection`, and `/collection/tan-brown`.
