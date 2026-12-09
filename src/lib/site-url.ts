export const PRODUCTION_WWW_HOST = "https://www.thelumbiniexports.in";

export const PRODUCTION_HOSTS = [
  PRODUCTION_WWW_HOST,
  "https://thelumbiniexports.in",
];

let warnedMissingSiteUrl = false;

/**
 * Resolves the canonical base URL without a trailing slash.
 * In production builds/runtimes (`NODE_ENV === "production"`, `VERCEL_ENV !== "preview"`),
 * falls back to `PRODUCTION_WWW_HOST` and logs a warning if `NEXT_PUBLIC_SITE_URL` is missing
 * instead of risking a full-site `Disallow: /` block on the production domain.
 */
export function getCanonicalBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    if (
      process.env.NODE_ENV === "production" &&
      process.env.VERCEL_ENV !== "preview" &&
      !warnedMissingSiteUrl
    ) {
      warnedMissingSiteUrl = true;
      console.warn(
        `[SEO Warning] NEXT_PUBLIC_SITE_URL is unset during production build; falling back to ${PRODUCTION_WWW_HOST}. Set NEXT_PUBLIC_SITE_URL=${PRODUCTION_WWW_HOST} in Production hosting settings before building.`
      );
    }
    return PRODUCTION_HOSTS[0];
  }

  const normalized = raw.replace(/\/+$/, "");
  try {
    const parsed = new URL(normalized);
    const cleanPath =
      parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${cleanPath}`;
  } catch {
    return normalized;
  }
}

/**
 * Returns true only when running for the live production domain (not preview/staging/local URL).
 */
export function isProductionEnvironment(): boolean {
  if (process.env.VERCEL_ENV === "preview") {
    return false;
  }
  const baseUrl = getCanonicalBaseUrl();
  return PRODUCTION_HOSTS.includes(baseUrl);
}

/**
 * Resolves the canonical www production host for sitemap URLs.
 */
export function getProductionWwwHost(): string {
  const baseUrl = getCanonicalBaseUrl();
  const strippedHost = baseUrl.replace(/^https?:\/\//i, "");
  if (
    strippedHost === "thelumbiniexports.in" ||
    strippedHost === "www.thelumbiniexports.in"
  ) {
    return PRODUCTION_WWW_HOST;
  }
  return baseUrl;
}

/**
 * Formats a route path as an absolute URL with zero trailing-slash mismatch
 * against Next.js canonical tags (Home resolves without a trailing slash).
 */
export function toAbsoluteUrl(
  routePath: string,
  baseUrl: string = getCanonicalBaseUrl()
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  if (!routePath || routePath === "/") {
    return cleanBase;
  }
  const normalizedPath = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `${cleanBase}${normalizedPath}`;
}
