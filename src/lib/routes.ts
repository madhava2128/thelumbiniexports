import { headerNav, footerNav } from "@/content/nav";
import { stones, type StoneItem } from "@/content/stones";
import { pageLastUpdated, DEFAULT_LAST_UPDATED } from "@/content/site";
import { imageSlots } from "@/content/images";

export type RouteGroup =
  | "Main"
  | "Collection - Colours"
  | "Collection - Finishes"
  | "Legal";

export interface PublicRoute {
  path: string;
  title: string;
  group: RouteGroup;
  lastModified: string;
  imagePath?: string;
}

export const PRODUCTION_WWW_HOST = "https://www.thelumbiniexports.in";

export const PRODUCTION_HOSTS = [
  PRODUCTION_WWW_HOST,
  "https://thelumbiniexports.in",
];

/**
 * Returns true only when running for the live production domain (not preview/staging/local URL).
 */
export function isProductionEnvironment(): boolean {
  const baseUrl = getCanonicalBaseUrl();
  return (
    PRODUCTION_HOSTS.includes(baseUrl) && process.env.VERCEL_ENV !== "preview"
  );
}

/**
 * Resolves the canonical base URL without a trailing slash.
 */
export function getCanonicalBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || PRODUCTION_HOSTS[0];
  return raw.replace(/\/+$/, "");
}

/**
 * Resolves the canonical www production host for sitemap URLs.
 */
export function getProductionWwwHost(): string {
  const baseUrl = getCanonicalBaseUrl();
  return baseUrl === "https://thelumbiniexports.in" ? PRODUCTION_WWW_HOST : baseUrl;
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

function stoneToRoute(stone: StoneItem, collectionBasePath: string): PublicRoute {
  const group: RouteGroup =
    stone.category === "Colour" ? "Collection - Colours" : "Collection - Finishes";
  const mainSlot = imageSlots[stone.imageKeys.main];

  return {
    path: `${collectionBasePath}/${stone.slug}`,
    title: stone.name,
    group,
    lastModified: stone.lastUpdated || DEFAULT_LAST_UPDATED,
    imagePath: mainSlot?.src || undefined,
  };
}

/**
 * Single source of truth for all public indexable routes, derived directly
 * from `nav.ts`, `stones.ts`, `site.ts`, and `images.ts`.
 */
export function getPublicRoutes(): PublicRoute[] {
  const collectionNavItem = headerNav.find((item) => item.label === "Collection");
  const collectionBasePath = collectionNavItem?.href || "/collection";

  const mainRoutes: PublicRoute[] = headerNav.map((item) => ({
    path: item.href,
    title: item.label,
    group: "Main",
    lastModified: pageLastUpdated[item.href] || DEFAULT_LAST_UPDATED,
  }));

  const colourStoneRoutes = stones
    .filter((stone) => stone.category === "Colour")
    .map((stone) => stoneToRoute(stone, collectionBasePath));

  const finishStoneRoutes = stones
    .filter((stone) => stone.category === "Finish")
    .map((stone) => stoneToRoute(stone, collectionBasePath));

  const legalRoutes: PublicRoute[] = footerNav.legal.map((item) => ({
    path: item.href,
    title: item.label,
    group: "Legal",
    lastModified: pageLastUpdated[item.href] || DEFAULT_LAST_UPDATED,
  }));

  // Place stone detail pages directly after Collection for natural hierarchy
  const orderedRoutes: PublicRoute[] = [];
  let insertedStones = false;

  for (const route of mainRoutes) {
    orderedRoutes.push(route);
    if (route.path === collectionBasePath) {
      orderedRoutes.push(...colourStoneRoutes, ...finishStoneRoutes);
      insertedStones = true;
    }
  }

  if (!insertedStones) {
    orderedRoutes.push(...colourStoneRoutes, ...finishStoneRoutes);
  }

  orderedRoutes.push(...legalRoutes);
  return orderedRoutes;
}

export const publicRoutes: PublicRoute[] = getPublicRoutes();
