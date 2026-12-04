import { stones } from "./stones";
import { imageSlots } from "./images";

export const SITE_BRAND_NAME = "The Lumbini Exports";
export const TITLE_TEMPLATE = `%s | ${SITE_BRAND_NAME}`;

export type StaticSeoPageKey =
  | "home"
  | "company"
  | "collection"
  | "granite-comparison"
  | "infrastructure"
  | "infrastructure/quality-inspection"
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
  ogImage?: {
    url: string;
    width: number;
    height: number;
    alt: string;
  };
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
    title: "Granite Exporter in Telangana | The Lumbini Exports",
    description:
      "Granite cutting, polishing and export unit in Hanamkonda, Telangana. Tan Brown, Royal Blue, Safari Blue, Honey Blue, Lapotra. Request a quote.",
    path: "/",
    isAbsoluteTitle: true,
  },
  company: {
    title: "About Our Granite Unit in Hanamkonda",
    description:
      "The Lumbini Exports, established 2023, cuts, polishes and exports granite from Elkathurthy, Hanamkonda, Telangana. Explore our unit and team.",
    path: "/company",
    ogImage: {
      url: imageSlots.company_unit_exterior.src || "/images/og-default.jpg",
      width: imageSlots.company_unit_exterior.recommendedWidth,
      height: imageSlots.company_unit_exterior.recommendedHeight,
      alt: imageSlots.company_unit_exterior.alt,
    },
  },
  collection: {
    title: "Granite Colours and Finishes",
    description: buildCollectionDescription(),
    path: "/collection",
    ogImage: {
      url: imageSlots.stone_tan_brown_slab.src || "/images/og-default.jpg",
      width: imageSlots.stone_tan_brown_slab.recommendedWidth,
      height: imageSlots.stone_tan_brown_slab.recommendedHeight,
      alt: imageSlots.stone_tan_brown_slab.alt,
    },
  },
  infrastructure: {
    title: "Granite Processing Unit & Facilities",
    description:
      "See the machines, operations and delivery set-up at The Lumbini Exports' granite processing unit in Elkathurthy, Hanamkonda, and its rooftop solar.",
    path: "/infrastructure",
    ogImage: {
      url: imageSlots.infra_multi_cutter.src || "/images/og-default.jpg",
      width: imageSlots.infra_multi_cutter.recommendedWidth,
      height: imageSlots.infra_multi_cutter.recommendedHeight,
      alt: imageSlots.infra_multi_cutter.alt,
    },
  },
  "granite-comparison": {
    title: "Granite Formats & Colour Comparison",
    description:
      "Compare gangsaw slabs, cutter slabs, and calibrated tiles alongside Tan Brown vs Peacock Brown and Royal, Safari, and Honey Blue granite.",
    path: "/granite-comparison",
    ogImage: {
      url: imageSlots.stone_royal_blue_slab.src || "/images/og-default.jpg",
      width: imageSlots.stone_royal_blue_slab.recommendedWidth,
      height: imageSlots.stone_royal_blue_slab.recommendedHeight,
      alt: imageSlots.stone_royal_blue_slab.alt,
    },
  },
  "infrastructure/quality-inspection": {
    title: "Quality Control & Slab Inspection",
    description:
      "See how The Lumbini Exports stages blocks, calibrates thicknesses on 14-blade cutters, polishes slabs, and checks quality before dispatch.",
    path: "/infrastructure/quality-inspection",
    ogImage: {
      url: imageSlots.infra_inspection_area.src || "/images/og-default.jpg",
      width: imageSlots.infra_inspection_area.recommendedWidth,
      height: imageSlots.infra_inspection_area.recommendedHeight,
      alt: imageSlots.infra_inspection_area.alt,
    },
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
    const mainSlot = imageSlots[stone.imageKeys.main];
    const cleanTitle = stone.metaTitle
      ? stripBrandSuffix(stone.metaTitle)
      : `${stone.name} Granite`;

    return [
      `collection/${stone.slug}`,
      {
        title: cleanTitle,
        description: stone.metaDescription || stone.shortDescription,
        path: `/collection/${stone.slug}`,
        ogImage: {
          url: mainSlot?.src || "/images/og-default.jpg",
          width: 1200,
          height: 800,
          alt: mainSlot?.alt || `${stone.name} granite slab`,
        },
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
