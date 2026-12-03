import type { Metadata } from "next";
import {
  seoPages,
  SITE_BRAND_NAME,
  TITLE_TEMPLATE,
  type SeoPageKey,
} from "@/content/seo";
import {
  getProductionWwwHost,
  publicRoutes,
  toAbsoluteUrl,
} from "@/lib/routes";

const DEFAULT_OG_IMAGE = {
  url: "/images/og-default.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE_BRAND_NAME} - Natural Granite Exporter & Processing Unit in Hanamkonda, Telangana`,
};

/**
 * Formats the full rendered title (including brand suffix) for Open Graph and Twitter mirrors.
 */
export function resolveFullTitle(pageKey: SeoPageKey): string {
  const entry = seoPages[pageKey];
  if (!entry) {
    throw new Error(`Unknown SEO page key: "${pageKey}"`);
  }
  return entry.isAbsoluteTitle
    ? entry.title
    : `${entry.title} | ${SITE_BRAND_NAME}`;
}

/**
 * Builds consistent Next.js Metadata for any route from the central `src/content/seo.ts` map
 * and `src/lib/routes.ts`. Sets `metadataBase`, page title (with `"%s | The Lumbini Exports"` template
 * except Home absolute), canonical `<link rel="canonical">` matching `sitemap.xml`, and mirrored Open Graph / Twitter metadata.
 */
export function buildMetadata(pageKey: SeoPageKey): Metadata {
  const entry = seoPages[pageKey];
  if (!entry) {
    throw new Error(`Unknown SEO page key: "${pageKey}"`);
  }

  const baseUrl = getProductionWwwHost();
  const fullTitle = resolveFullTitle(pageKey);
  const ogImage = entry.ogImage || DEFAULT_OG_IMAGE;

  const matchedRoute = entry.isNotFound
    ? undefined
    : publicRoutes.find((r) => r.path === entry.path);
  const canonicalPath = matchedRoute?.path ?? entry.path;
  const canonicalUrl = entry.isNotFound
    ? undefined
    : toAbsoluteUrl(canonicalPath, baseUrl);

  const metadata: Metadata = {
    metadataBase: new URL(baseUrl),
    title: entry.isAbsoluteTitle ? { absolute: entry.title } : entry.title,
    description: entry.description,
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_BRAND_NAME,
      title: fullTitle,
      description: entry.description,
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: entry.description,
      images: [ogImage.url],
    },
  };

  if (entry.isNotFound) {
    metadata.robots = {
      index: false,
      follow: true,
    };
  } else if (canonicalUrl) {
    metadata.alternates = {
      canonical: canonicalUrl,
    };
  }

  return metadata;
}

export { SITE_BRAND_NAME, TITLE_TEMPLATE };
