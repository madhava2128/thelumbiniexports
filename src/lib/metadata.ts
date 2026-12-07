import fs from "node:fs";
import path from "node:path";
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

export interface ShareImageSpec {
  url: string;
  width: number;
  height: number;
  type: "image/jpeg";
  alt: string;
}

export const DEFAULT_OG_IMAGE: ShareImageSpec = {
  url: "/images/og-default.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: `${SITE_BRAND_NAME} - Natural Granite Exporter & Processing Unit in Hanamkonda, Telangana`,
};

/**
 * Returns the configured `@handle` from `NEXT_PUBLIC_TWITTER_HANDLE` or `undefined` when unset.
 */
export function getTwitterHandle(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_TWITTER_HANDLE?.trim();
  if (!raw) return undefined;
  return raw.startsWith("@") ? raw : `@${raw}`;
}

/**
 * Resolves a per-page share JPEG from `public/og/` if present, otherwise returns `DEFAULT_OG_IMAGE`.
 */
export function resolveShareImage(
  pageKey: string,
  customAlt?: string
): ShareImageSpec {
  const cleanKey = pageKey.replace(/^\/+/, "");
  const flatKey = cleanKey.replace(/\//g, "-");
  const ogDir = path.join(process.cwd(), "public", "og");

  const candidates = Array.from(
    new Set([
      `${cleanKey}.jpg`,
      `${cleanKey}.jpeg`,
      `${flatKey}.jpg`,
      `${flatKey}.jpeg`,
    ])
  );

  for (const relPath of candidates) {
    const fullPath = path.join(ogDir, relPath);
    if (fs.existsSync(fullPath)) {
      return {
        url: `/og/${relPath}`,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: customAlt || DEFAULT_OG_IMAGE.alt,
      };
    }
  }

  return DEFAULT_OG_IMAGE;
}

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

export interface CustomMetadataInput {
  title: string;
  description: string;
  fullTitle?: string;
  canonicalUrl?: string;
  ogUrl?: string;
  isAbsoluteTitle?: boolean;
  pageKeyForOgImage?: string;
  ogImageAlt?: string;
  robots?: Metadata["robots"];
}

/**
 * Shared Open Graph and Twitter metadata builder reused across static routes, dynamic pages, and root layout.
 */
export function buildSocialMetadata({
  title,
  description,
  url,
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  description: string;
  url: string;
  image?: ShareImageSpec;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const twitterHandle = getTwitterHandle();

  return {
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_BRAND_NAME,
      title,
      description,
      url,
      images: [
        {
          url: image.url,
          width: image.width,
          height: image.height,
          type: image.type,
          alt: image.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: image.url,
          alt: image.alt,
        },
      ],
      ...(twitterHandle
        ? { site: twitterHandle, creator: twitterHandle }
        : {}),
    },
  };
}

/**
 * Builds complete Next.js Metadata for non-registry pages (e.g. `/verify`, `/verify/[credentialId]`)
 * with complete Open Graph and Twitter metadata matching page title/description/canonical.
 */
export function buildCustomMetadata({
  title,
  description,
  fullTitle,
  canonicalUrl,
  ogUrl,
  isAbsoluteTitle = false,
  pageKeyForOgImage = "default",
  ogImageAlt,
  robots,
}: CustomMetadataInput): Metadata {
  const baseUrl = getProductionWwwHost();
  const resolvedFullTitle =
    fullTitle ?? (isAbsoluteTitle ? title : `${title} | ${SITE_BRAND_NAME}`);
  const shareImage = resolveShareImage(
    pageKeyForOgImage,
    ogImageAlt || `${resolvedFullTitle} - ${SITE_BRAND_NAME}`
  );
  const resolvedOgUrl = ogUrl ?? canonicalUrl ?? baseUrl;

  return {
    metadataBase: new URL(baseUrl),
    title: isAbsoluteTitle ? { absolute: title } : title,
    description,
    ...buildSocialMetadata({
      title: resolvedFullTitle,
      description,
      url: resolvedOgUrl,
      image: shareImage,
    }),
    ...(canonicalUrl ? { alternates: { canonical: canonicalUrl } } : {}),
    ...(robots ? { robots } : {}),
  };
}

/**
 * Builds consistent Next.js Metadata for any route from `src/content/seo.ts`
 * and `src/lib/routes.ts`, emitting complete Open Graph and Twitter card tags.
 */
export function buildMetadata(pageKey: SeoPageKey): Metadata {
  const entry = seoPages[pageKey];
  if (!entry) {
    throw new Error(`Unknown SEO page key: "${pageKey}"`);
  }

  const baseUrl = getProductionWwwHost();
  const fullTitle = resolveFullTitle(pageKey);

  const matchedRoute = entry.isNotFound
    ? undefined
    : publicRoutes.find((r) => r.path === entry.path);
  const canonicalPath = matchedRoute?.path ?? entry.path;
  const canonicalUrl = entry.isNotFound
    ? undefined
    : toAbsoluteUrl(canonicalPath, baseUrl);

  return buildCustomMetadata({
    title: entry.title,
    description: entry.description,
    fullTitle,
    isAbsoluteTitle: entry.isAbsoluteTitle,
    canonicalUrl,
    ogUrl: canonicalUrl ?? baseUrl,
    pageKeyForOgImage: pageKey,
    ogImageAlt: entry.ogImageAlt,
    robots: entry.isNotFound ? { index: false, follow: true } : undefined,
  });
}

export { SITE_BRAND_NAME, TITLE_TEMPLATE };
