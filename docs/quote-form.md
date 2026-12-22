# Request a Quote Form & Email Delivery Setup

This document explains how `/get-quote` and `POST /api/quote` validate quote requests, deliver emails through Resend, and report errors cleanly.

## Architecture Overview

- **Form Pages & Pre-fill Sources:**
  - `/get-quote` ([src/app/get-quote/page.tsx](file:///Users/madhava/Desktop/lumbini/src/app/get-quote/page.tsx)) — Server-rendered wrapper reading optional query pre-fill parameters (`stone`, `finish`, `quantity`, `unit`, `thickness`, `size`, `customSize`, `delivery`, `destination`).
  - `StoneQuotePanel` & `StoneQuoteNavButton` on `/collection/[slug]` navigate client-side to `/get-quote?...`.
- **Client UI Wizard:** [src/components/quote/QuoteForm.tsx](file:///Users/madhava/Desktop/lumbini/src/components/quote/QuoteForm.tsx) (Steps 1–3, validation with `quoteStep1Schema` / `quoteStep2Schema` / `quoteSchema`, honeypot field `website_hp`, error alert `QuoteErrorAlert` with `aria-live="assertive"` and fallback email/WhatsApp links).
- **Shared Validation Schema:** [src/lib/quote-schema.ts](file:///Users/madhava/Desktop/lumbini/src/lib/quote-schema.ts).
- **API Route & Runtime:** [src/app/api/quote/route.ts](file:///Users/madhava/Desktop/lumbini/src/app/api/quote/route.ts) (`export const runtime = "nodejs";`, IP rate limiting, honeypot check, Zod validation, `400` field errors, `500` configuration/Resend errors).
- **Email Helper & Startup Check:** [src/lib/quote-email.ts](file:///Users/madhava/Desktop/lumbini/src/lib/quote-email.ts) and [src/instrumentation.ts](file:///Users/madhava/Desktop/lumbini/src/instrumentation.ts).

## Required Production Environment Variables

Set these variables in your hosting provider (**Production** environment before deploying):

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | Server only | Resend API key used by `POST /api/quote`. |
| `QUOTE_FROM_EMAIL` | Server only | Verified domain sender address (e.g. `The Lumbini Exports <noreply@thelumbiniexports.in>`). |
| `QUOTE_TO_EMAIL` | Server only | Recipient inbox that receives quote request emails. |
| `NEXT_PUBLIC_SITE_URL` | Public + Server | Canonical site URL (`https://www.thelumbiniexports.in`). |
| `NEXT_PUBLIC_PHONE` | Public | Visible primary phone number displayed in fallback/contact cards. |
| `NEXT_PUBLIC_WHATSAPP` | Public | Visible WhatsApp number used for WhatsApp fallback links. |

At server startup ([src/instrumentation.ts](file:///Users/madhava/Desktop/lumbini/src/instrumentation.ts)), any missing or placeholder variable is logged to server logs by variable name only (never printing values or secrets).

## Resend Domain Verification (Owner Action)

1. Sign in to Resend → **Domains** → Add `thelumbiniexports.in` (or your chosen sending subdomain).
2. Add the **SPF** (`TXT`) and **DKIM** (`TXT` / `CNAME`) DNS records shown by Resend at your domain registrar / DNS provider (e.g., Cloudflare, GoDaddy, Namecheap).
3. Wait until Resend shows the domain as **Verified**.
4. Set `QUOTE_FROM_EMAIL` to an address on that verified domain (for example `"The Lumbini Exports <quotes@thelumbiniexports.in>"`). Do **not** leave `onboarding@resend.dev` active in production, because Resend restricts that sandbox address to the account owner's email only.
5. Set `RESEND_API_KEY` and `QUOTE_TO_EMAIL` in your hosting environment variables and trigger a fresh redeploy.

## Verification & Testing

1. **Automated Mocked End-to-End Check (default safe mode):**
   ```bash
   npm run build
   node scripts/check-quote-form.mjs
   ```
   This starts the production server against a local mock Resend HTTP server (`RESEND_BASE_URL`), runs Chromium via Chrome DevTools to verify:
   - Full 3-step valid submission returns HTTP `200`, shows the confirmation view, and sends HTML-escaped email content + `reply_to` + `"Quote request: ..."` subject to Resend.
   - `?stone=royal-blue&finish=Lapotra&quantity=500` pre-fill arrives cleanly in Step 1 and in the dispatched Resend email payload.
   - Invalid `/api/quote` submission (`400`) returns field errors and displays inline validation + alert on the right step while preserving entered data.
   - Unconfigured `RESEND_API_KEY` returns `500`, logs a clear server configuration error without secrets/PII, and shows the visible error + email/WhatsApp fallback in the UI.
   - Captures 390px and 1280px screenshots of Steps 1–3, error state, and success state.

2. **Manual Live Email Check (`--live` flag, never run in CI):**
   Ensure `RESEND_API_KEY`, `QUOTE_FROM_EMAIL`, and `QUOTE_TO_EMAIL` are configured in `.env.local` or your shell environment, then run:
   ```bash
   node scripts/check-quote-form.mjs --live
   ```
   This dispatches one clearly marked `[LIVE TEST]` quote email to `QUOTE_TO_EMAIL` so you can verify inbox delivery and spam placement.
