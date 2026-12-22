import { z } from "zod";

export interface KeywordMapEntry {
  path: string;
  primaryKeyword: string;
  secondaryKeyword?: string;
  isBrandPage?: boolean;
  note?: string;
}

export interface CannibalizationException {
  path: string;
  overlapsWithPath: string;
  reason: string;
}

const keywordMapEntrySchema = z.object({
  path: z.string().startsWith("/"),
  primaryKeyword: z.string(),
  secondaryKeyword: z.string().optional(),
  isBrandPage: z.boolean().optional(),
  note: z.string().optional(),
});

const rawKeywordMap: KeywordMapEntry[] = [
  {
    path: "/",
    primaryKeyword: "indian granite exporter",
    secondaryKeyword: "granite slabs and tiles exporter india",
    note: "Tiles export claim requires client confirmation from format table.",
  },
  {
    path: "/granite-exporter-telangana",
    primaryKeyword: "granite exporter telangana",
  },
  {
    path: "/granite-manufacturers-warangal",
    primaryKeyword: "granite manufacturers warangal",
  },
  {
    path: "/collection",
    primaryKeyword: "granite slabs supplier warangal",
  },
  {
    path: "/collection/royal-blue",
    primaryKeyword: "royal blue granite",
  },
  {
    path: "/collection/tan-brown",
    primaryKeyword: "tan brown granite slabs",
  },
  {
    path: "/collection/flaming",
    primaryKeyword: "flamed finish granite",
  },
  {
    path: "/collection/lapotra",
    primaryKeyword: "lapotra granite",
  },
  {
    path: "/get-quote",
    primaryKeyword: "",
    isBrandPage: true,
    note: "Granite slabs FOB target omitted until FOB Incoterms are confirmed by client.",
  },
  {
    path: "/company",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/infrastructure",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/infrastructure/quality-inspection",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/granite-comparison",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/collection/peacock-brown",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/collection/safari-blue",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/collection/honey-blue",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/blog",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/certifications",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/terms",
    primaryKeyword: "",
    isBrandPage: true,
  },
  {
    path: "/privacy",
    primaryKeyword: "",
    isBrandPage: true,
  },
];

const keywordEntries = z
  .array(keywordMapEntrySchema)
  .refine((entries) => {
    const seen = new Set<string>();
    for (const e of entries) {
      const kw = e.primaryKeyword.trim().toLowerCase();
      if (!kw) continue;
      if (seen.has(kw)) return false;
      seen.add(kw);
    }
    return true;
  }, "Duplicate non-empty primaryKeyword in keywordMap")
  .parse(rawKeywordMap);

/**
 * Validated per-page keyword targeting map preventing keyword cannibalization.
 */
export const keywordMap: KeywordMapEntry[] = keywordEntries;

/**
 * Documented exceptions where an educational/supporting guide legitimately contains
 * a canonical topic page's phrase in its title/H1 and links to that topic page.
 */
export const cannibalizationExceptions: CannibalizationException[] = [
  {
    path: "/blog/lapotra-granite-finish-explained",
    overlapsWithPath: "/collection/lapotra",
    reason:
      "Educational explainer ('What is lapotra granite finish') with canonicalTopicPage='/collection/lapotra'; supports the product page rather than competing on commercial slab terms.",
  },
];
