# Claim Ledger: `how-to-request-a-granite-quote`

**Article Title:** How to Request a Granite Export Quote (`| The Lumbini Exports`)  
**Canonical Page Supported:** `/get-quote`  
**Primary Query Family:** `how to request granite slab quote`  
**Status:** `draft` (awaiting owner & factory review)

| Claim | Type | Source | Reviewer Status |
| :--- | :--- | :--- | :--- |
| The Lumbini Exports processes and exports natural granite from Elkathurthy Mandal, Hanamkonda, Telangana, established in 2023. | Verified company fact | `src/content/site.ts`, `src/content/company.ts`, `PROJECT_BRIEF.md` | Confirmed |
| The quote wizard accepts stone selection across our 7 offerings (Tan Brown, Peacock Brown, Royal Blue, Safari Blue, Honey Blue, Lapotra, Flaming) and finishes (Polished, Flamed, Lapotra, Other). | Verified company fact | `src/content/stones.ts`, `src/content/quote-options.ts` | Confirmed |
| Supported quantity units are Square Feet (`sq ft`), Square Metres (`sq m`), Metric Tonnes (`MT`), and Full Container Loads (`FCL`). | Verified company fact | `src/content/quote-options.ts` | Confirmed |
| Supported thickness selections are `18 mm`, `20 mm`, `30 mm`, and `Custom Thickness`, and size/format choices are Gangsaw / Cutter Slabs, Calibrated Tiles (`300x300`, `600x600`, `600x1200 mm`), Rough Quarried Blocks, Cut-to-Size Project Pieces, and Custom Specifications. | Verified company fact | `src/content/quote-options.ts` | Confirmed |
| Supported delivery terms are `Ex-Works (Factory, Telangana)`, `FOB (Free on Board - Indian Port)`, `CIF (Cost, Insurance & Freight)`, and `Other / Domestic Delivery`, alongside optional destination port/city and project notes. | Verified company fact | `src/content/quote-options.ts`, `src/lib/quote-schema.ts` | Confirmed |
| Required buyer contact details are full name, company/firm name, work email, and destination country (plus optional phone number), with Privacy Policy consent required before submission. | Verified company fact | `src/lib/quote-schema.ts` | Confirmed |
| Itemized FOB or CIF quotations from Hanamkonda are stated as issued within 24–48 business hours. | Verified company fact | `src/content/quote-options.ts` (`quotePageContent.headerIntro`) | **NEEDS REVIEWER** (confirm target 24–48 hour turnaround still matches current sales desk SLA) |
| Confirming port of discharge and thickness tolerances upfront reduces revision rounds before final proforma invoicing. | General industry knowledge | Standard stone export quoting practice (confirm exact port/packing details Kommaraju Srinadh prefers buyers to specify in `message`) | **NEEDS REVIEWER** |
