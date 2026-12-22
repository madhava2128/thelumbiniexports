import { stones } from "./stones";
import { WARANGAL_PROXIMITY_LABEL } from "./landing-pages";

export const SITE_BRAND_NAME = "The Lumbini Exports";
export const TITLE_TEMPLATE = `%s | ${SITE_BRAND_NAME}`;

export type StaticSeoPageKey =
  | "home"
  | "company"
  | "collection"
  | "granite-comparison"
  | "infrastructure"
  | "infrastructure/quality-inspection"
  | "granite-exporter-telangana"
  | "granite-manufacturers-warangal"
  | "blog"
  | "certifications"
  | "get-quote"
  | "terms"
  | "privacy"
  | "site-map"
  | "not-found";

export type StoneSlug = (typeof stones)[number]["slug"];
export type StoneSeoPageKey = `collection/${StoneSlug}` | `collection/${string}`;
export type SeoPageKey = StaticSeoPageKey | StoneSeoPageKey;

export interface SeoPageEntry {
  title: string;
  description: string;
  path: string;
  isAbsoluteTitle?: boolean;
  isNotFound?: boolean;
  ogImageAlt?: string;
}

function buildCollectionDescription(): string {
  const colourNames = stones
    .filter((stone) => stone.category === "Colour")
    .map((stone) => stone.name)
    .join(", ");
  const finishNames = stones
    .filter((stone) => stone.category === "Finish")
    .map((stone) => stone.name)
    .join(" and ");

  return `Browse ${stones.length} granite options from ${SITE_BRAND_NAME}: ${colourNames}, plus ${finishNames} finishes.`;
}

const staticSeoPages: Record<StaticSeoPageKey, SeoPageEntry> = {
  home: {
    title: "Indian Granite Slabs & Tiles Exporter | The Lumbini Exports",
    description:
      "The Lumbini Exports cuts, polishes and exports Indian granite slabs and tiles from Hanamkonda, Telangana. Explore 7 varieties and request a quote.",
    path: "/",
    isAbsoluteTitle: true,
  },
  company: {
    title: "Granite Company in Telangana",
    description:
      "The Lumbini Exports, established 2023, cuts, polishes and exports granite from Elkathurthy, Hanamkonda, Telangana. Explore our unit and team.",
    path: "/company",
  },
  collection: {
    title: `Granite Slabs Supplier: ${stones.length} Varieties`,
    description: buildCollectionDescription(),
    path: "/collection",
  },
  infrastructure: {
    title: "Granite Factory and Infrastructure",
    description:
      "See the machines, operations and delivery set-up at The Lumbini Exports' granite processing unit in Elkathurthy, Hanamkonda, and its rooftop solar.",
    path: "/infrastructure",
  },
  "granite-comparison": {
    title: "Granite Formats & Colour Comparison",
    description:
      "Compare gangsaw slabs, cutter slabs, and calibrated tiles alongside Tan Brown vs Peacock Brown and Royal, Safari, and Honey Blue granite.",
    path: "/granite-comparison",
  },
  "infrastructure/quality-inspection": {
    title: "Quality Control & Slab Inspection",
    description:
      "See how The Lumbini Exports stages blocks, calibrates thicknesses on 14-blade cutters, polishes slabs, and checks quality before dispatch.",
    path: "/infrastructure/quality-inspection",
  },
  "granite-exporter-telangana": {
    title: "Granite Exporter in Telangana | The Lumbini Exports",
    description:
      "The Lumbini Exports cuts, polishes and exports granite from Elkathurthy, Hanamkonda district, Telangana. Explore 7 varieties and request a quote.",
    path: "/granite-exporter-telangana",
    isAbsoluteTitle: true,
    ogImageAlt: "Granite Exporter in Telangana - The Lumbini Exports",
  },
  "granite-manufacturers-warangal": {
    title: "Granite Manufacturers Warangal | The Lumbini Exports",
    description:
      `Granite cutting and polishing unit at Elkathurthy, Hanamkonda district, ${WARANGAL_PROXIMITY_LABEL}. See our finishes and infrastructure, then request a quote.`,
    path: "/granite-manufacturers-warangal",
    isAbsoluteTitle: true,
    ogImageAlt: `Granite Manufacturers ${WARANGAL_PROXIMITY_LABEL} - The Lumbini Exports`,
  },
  blog: {
    title: "Granite Blog & Technical Guides",
    description:
      "Technical granite guides from The Lumbini Exports in Hanamkonda, Telangana covering stone finishes, slab formats, and export quote preparation.",
    path: "/blog",
  },
  certifications: {
    title: "Certifications and Registrations",
    description:
      "View the company registrations and certificates of The Lumbini Exports, including issuing authority and document details.",
    path: "/certifications",
  },
  "get-quote": {
    title: "Request a Granite Quote",
    description:
      "Request a granite quote from The Lumbini Exports. Choose your stone, quantity, thickness, size and delivery terms and send your enquiry by email.",
    path: "/get-quote",
  },
  terms: {
    title: "Terms and Conditions",
    description:
      "Terms and conditions for using the website of The Lumbini Exports, a granite cutting, polishing and export company in Hanamkonda, Telangana.",
    path: "/terms",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "How The Lumbini Exports collects and uses the details you send through its quote form, and how to contact us about your data.",
    path: "/privacy",
  },
  "site-map": {
    title: "Site Map",
    description:
      "A list of every page on the website of The Lumbini Exports, including all granite varieties, the company page and the quote request page.",
    path: "/site-map",
  },
  "not-found": {
    title: "Page Not Found",
    description:
      "This page could not be found on The Lumbini Exports website. Return home, browse our natural granite collection, or request a stone quote.",
    path: "/404",
    isNotFound: true,
  },
};

function stripBrandSuffix(rawTitle: string): string {
  const suffix = ` | ${SITE_BRAND_NAME}`;
  return rawTitle.endsWith(suffix)
    ? rawTitle.slice(0, rawTitle.length - suffix.length)
    : rawTitle;
}

const stoneSeoPages: Record<string, SeoPageEntry> = Object.fromEntries(
  stones.map((stone) => {
    const cleanTitle = stone.metaTitle
      ? stripBrandSuffix(stone.metaTitle)
      : `${stone.name} Granite`;

    return [
      `collection/${stone.slug}`,
      {
        title: cleanTitle,
        description: stone.metaDescription || stone.shortDescription,
        path: `/collection/${stone.slug}`,
      } satisfies SeoPageEntry,
    ];
  })
);

/**
 * Central typed SEO metadata registry for every public route and stone page.
 * Stone entries are derived automatically from `src/content/stones.ts`.
 */
export const seoPages: Record<StaticSeoPageKey, SeoPageEntry> &
  Record<string, SeoPageEntry> = {
  ...staticSeoPages,
  ...stoneSeoPages,
};
