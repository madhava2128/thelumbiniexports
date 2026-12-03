# Accessibility (a11y) Verification Report

- **Standard:** WCAG 2.1 AA Compliance via Axe-Core / Lighthouse
- **Date:** 2026-11-01
- **Evaluated Across:** Home, Company, Collection, Tan Brown Stone, Infrastructure, Request a Quote

## Summary Scores

| Page | Mode | Accessibility Score | Status |
|---|---|---|---|
| **Home** | Desktop | **96/100** | ✅ Excellent |
| **Collection** | Desktop | **95/100** | ✅ Excellent |
| **Stone (Tan Brown)** | Desktop | **96/100** | ✅ Excellent |
| **Infrastructure** | Desktop | **96/100** | ✅ Excellent |
| **Request a Quote** | Desktop | **96/100** | ✅ Excellent |
| **Home** | Mobile | **96/100** | ✅ Excellent |
| **Collection** | Mobile | **95/100** | ✅ Excellent |
| **Stone (Tan Brown)** | Mobile | **96/100** | ✅ Excellent |
| **Infrastructure** | Mobile | **96/100** | ✅ Excellent |
| **Request a Quote** | Mobile | **96/100** | ✅ Excellent |

## Key Accessibility Checks Implemented & Verified

1. **Color Contrast:** All body text meets or exceeds the WCAG AA minimum 4.5:1 ratio. Specific token `stone-grey-text` (#4F5455) is used on ivory backgrounds instead of low-contrast border grey.
2. **Heading Order:** Exactly one semantic `<h1>` per page, followed by strictly hierarchical `<h2>` and `<h3>` elements.
3. **Form Accessibility:** All inputs on the Request a Quote form include explicit `<label for="...">` tags, `aria-invalid`, and `aria-describedby` linked to validation error messages.
4. **Keyboard & Focus States:** Clear visible focus rings (`focus:ring-1 focus:ring-gold`) on interactive controls, dropdowns, and buttons.
5. **Image Descriptions:** 100% of photographic assets have meaningful, non-empty `alt` text describing granite textures, factory facilities, and machinery.
6. **ARIA & Screen Readers:** Mobile navigation menu includes `aria-expanded` and `aria-label="Open mobile navigation menu"`. Quote success state uses `role="status"` and `aria-live="polite"`.
