/**
 * Site-wide configuration and official company details for The Lumbini Exports.
 */

export interface CompanyAddress {
  label: string;
  line1: string;
  line2?: string;
  villageMandal?: string;
  districtState: string;
  postalCode?: string;
  country: string;
  fullAddress: string;
  googleMapsUrl?: string;
}

export type SocialPlatform = "instagram" | "google-business";

export interface SocialLinkItem {
  platform: SocialPlatform;
  label: string;
  href: string;
  ariaLabel: string;
}

/**
 * Verified social media and business profiles for The Lumbini Exports.
 * Used in Footer icon links and matched 1:1 in Organization JSON-LD `sameAs`.
 */
export const socialLinks: SocialLinkItem[] = [
  {
    platform: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/thelumbiniexports?utm_source=ig_web_button_share_sheet&avpt=ZDNlZDc0MzIxNw==",
    ariaLabel: "The Lumbini Exports on Instagram (opens in a new tab)",
  },
  {
    platform: "google-business",
    label: "Google Business Profile",
    href: "https://maps.app.goo.gl/qTx1ihVKGhwQbgqU9",
    ariaLabel: "The Lumbini Exports on Google Maps (opens in a new tab)",
  },
];

export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  establishedYear: number;
  contactPerson?: string;
  email: string;
  phone?: string;
  secondaryPhone?: string;
  whatsApp?: string;
  gstNumber?: string;
  iecNumber?: string;
  addresses: {
    physicalUnit: CompanyAddress;
    registeredOffice: CompanyAddress;
  };
  // Compliance & Environmental
  // TODO(client): Enable only after client provides the Telangana State Pollution Control Board GREEN category consent records
  showGreenClassification: boolean;
}

const rawPhone = process.env.NEXT_PUBLIC_PHONE?.trim();
const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP?.trim();
const isValidPhone = (val?: string) => Boolean(val && val.length > 5 && !val.includes("["));

export const siteConfig: SiteConfig = {
  name: "The Lumbini Exports",
  legalName: "The Lumbini Exports",
  tagline: "Natural Granite Exporters & Processors",
  description:
    "Precision cutting, polishing, and global export of architectural-grade Indian granite.",
  establishedYear: 2023,
  contactPerson: "Kommaraju Srinadh",
  email: "thelumbiniexports@gmail.com",

  // Primary & secondary contact numbers
  phone: isValidPhone(rawPhone) ? rawPhone : "+91 99082 97199",
  secondaryPhone: "+91 70326 50171",
  whatsApp: isValidPhone(rawWhatsApp) ? rawWhatsApp : "+91 99082 97199",

  // Official Goods and Services Tax Identification Number (India)
  gstNumber: "36AASFT5150GIZV",
  // TODO(client): confirm official Importer Exporter Code (IEC)
  iecNumber: undefined,

  // Compliance & Environmental
  // TODO(client): Enable only after client provides the Telangana State Pollution Control Board GREEN category consent records
  showGreenClassification: false,

  addresses: {
    physicalUnit: {
      label: "Factory & Processing Unit",
      line1: "SyNo 882 B2/2/1/2 882/B1/1",
      villageMandal: "Elkathurthy Mandal",
      districtState: "Hanamkonda, Telangana",
      postalCode: "505476",
      country: "India",
      fullAddress:
        "SyNo 882 B2/2/1/2 882/B1/1, Elkathurthy Mandal, Hanamkonda, Telangana 505476, India",
      googleMapsUrl: "https://maps.app.goo.gl/ctrEZc4ZJCZcuquVA",
    },
    registeredOffice: {
      label: "Registered Corporate Office",
      line1: "H.No. 2-8-14/301, Waddepally",
      districtState: "Hanamkonda, Telangana",
      country: "India",
      fullAddress: "H.No. 2-8-14/301, Waddepally, Hanamkonda, Telangana, India",
    },
  },
};

/**
 * Fallback last-updated date (YYYY-MM-DD) for routes that do not declare a specific date.
 */
export const DEFAULT_LAST_UPDATED = "2026-12-03";

/**
 * Authoritative last-updated dates (YYYY-MM-DD) for core website pages.
 * Edit these dates whenever a page's content is meaningfully updated.
 * (Individual stone pages read their optional `lastUpdated` field in `src/content/stones.ts`.)
 */
export const pageLastUpdated: Record<string, string> = {
  "/": "2026-12-04",
  "/company": "2026-12-04",
  "/collection": "2026-12-04",
  "/granite-comparison": "2026-12-04",
  "/infrastructure": "2026-12-04",
  "/infrastructure/quality-inspection": "2026-12-04",
  "/granite-exporter-telangana": "2026-12-09",
  "/granite-manufacturers-warangal": "2026-12-09",
  "/certifications": "2026-12-12",
  "/get-quote": "2026-12-04",
  "/terms": "2026-12-04",
  "/privacy": "2026-12-04",
  "/site-map": "2026-12-04",
};
