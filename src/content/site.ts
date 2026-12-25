import { z } from "zod";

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

export interface SiteCoordinates {
  latitude: number;
  longitude: number;
}

export interface OpeningHoursEntry {
  days: string[];
  opens: string;
  closes: string;
  label: string;
}

export type SocialPlatform = "x" | "linkedin" | "instagram" | "google-business" | "justdial";

export interface SocialProfile {
  id: SocialPlatform;
  label: string;
  url: string;
  handle?: string;
  includeInSameAs: boolean;
}

const TRACKING_PARAM_RE = /^(?:utm_|fbclid$|gclid$|mc_|avpt$|ref$|source$)/i;

const socialProfileSchema = z.object({
  id: z.enum(["x", "linkedin", "instagram", "google-business", "justdial"]),
  label: z.string().min(1),
  url: z
    .string()
    .url()
    .refine(
      (val) => {
        try {
          const parsed = new URL(val);
          if (parsed.protocol !== "https:") return false;
          for (const key of parsed.searchParams.keys()) {
            if (TRACKING_PARAM_RE.test(key)) return false;
          }
          return true;
        } catch {
          return false;
        }
      },
      {
        message:
          "Social profile URL must be an absolute https:// URL without tracking parameters",
      }
    ),
  handle: z.string().min(1).optional(),
  includeInSameAs: z.boolean(),
});

/**
 * Verified social media and business listing profiles for The Lumbini Exports.
 * Single source of truth used in Footer, Contact page, Twitter metadata, and Organization JSON-LD `sameAs`.
 */
export const socials: SocialProfile[] = z.array(socialProfileSchema).parse([
  {
    id: "x",
    label: "X",
    url: "https://x.com/tle143",
    handle: "@tle143",
    includeInSameAs: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/company/thelumbiniexports",
    includeInSameAs: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/thelumbiniexports",
    includeInSameAs: true,
  },
  {
    id: "google-business",
    label: "Google Business Profile",
    url: "https://maps.app.goo.gl/qTx1ihVKGhwQbgqU9",
    includeInSameAs: true,
  },
  {
    id: "justdial",
    label: "Justdial",
    url: "https://jsdl.in/DT-99I64NDMHB8",
    includeInSameAs: false,
  },
]);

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
  includeRegisteredOfficeInSchema: boolean;
  coordinates?: SiteCoordinates;
  openingHours?: OpeningHoursEntry[];
  exportCountries: string[];
  supplyArea: string;
  // Compliance & Environmental
  // TODO(client): Enable only after client provides the Telangana State Pollution Control Board GREEN category consent records
  showGreenClassification: boolean;
}

const addressSchema = z.object({
  label: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().min(1).optional(),
  villageMandal: z.string().min(1).optional(),
  districtState: z.string().min(1),
  postalCode: z.string().min(1).optional(),
  country: z.string().min(1),
  fullAddress: z.string().min(1),
  googleMapsUrl: z.string().url().optional(),
});

const siteConfigSchema = z.object({
  name: z.string().min(1),
  legalName: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(10),
  establishedYear: z.number().int().min(1900).max(2100),
  contactPerson: z.string().min(1).optional(),
  email: z.string().email(),
  phone: z.string().min(5).optional(),
  secondaryPhone: z.string().min(5).optional(),
  whatsApp: z.string().min(5).optional(),
  gstNumber: z.string().min(1).optional(),
  iecNumber: z.string().min(1).optional(),
  addresses: z.object({
    physicalUnit: addressSchema,
    registeredOffice: addressSchema,
  }),
  includeRegisteredOfficeInSchema: z.boolean(),
  coordinates: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    })
    .optional(),
  openingHours: z
    .array(
      z.object({
        days: z.array(z.string().min(1)).min(1),
        opens: z.string().regex(/^\d{2}:\d{2}$/),
        closes: z.string().regex(/^\d{2}:\d{2}$/),
        label: z.string().min(1),
      })
    )
    .optional(),
  exportCountries: z.array(z.string().min(1)).min(1),
  supplyArea: z.string().min(1),
  showGreenClassification: z.boolean(),
});

const rawPhone = process.env.NEXT_PUBLIC_PHONE?.trim();
const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP?.trim();
const isValidPhone = (val?: string) => Boolean(val && val.length > 5 && !val.includes("["));

const rawSiteConfig: SiteConfig = {
  name: "The Lumbini Exports",
  legalName: "The Lumbini Exports",
  tagline: "Natural Granite Exporters & Processors",
  description:
    "Suppliers and global exporters of architectural-grade Indian granite. Precision cutting and polishing unit in Telangana, India.",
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
  // Populate only when owner confirms coordinates, opening hours, additional export countries,
  // and whether the registered office should appear as a second Place in schema.
  includeRegisteredOfficeInSchema: false,
  coordinates: undefined,
  openingHours: [
    {
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
      label: "Monday – Sunday: Open 24 hours",
    },
  ],
  exportCountries: ["India"],
  supplyArea: "across India",
};

export const siteConfig: SiteConfig = siteConfigSchema.parse(rawSiteConfig);

/**
 * Fallback last-updated date (YYYY-MM-DD) for routes that do not declare a specific date.
 */
export const DEFAULT_LAST_UPDATED = "2026-12-03";

/**
 * Owner decision flag: when false, `/site-map` emits `noindex, follow` and is
 * excluded from `sitemap.xml` while remaining linked in the footer for visitors.
 */
export const siteMapIndexable = false;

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
