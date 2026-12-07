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
  parent?: string;
  group: RouteGroup;
  lastModified: string;
  imagePath?: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
  url: string;
}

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
    const cleanPath = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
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

function stoneToRoute(stone: StoneItem, collectionBasePath: string): PublicRoute {
  const group: RouteGroup =
    stone.category === "Colour" ? "Collection - Colours" : "Collection - Finishes";
  const mainSlot = imageSlots[stone.imageKeys.main];

  return {
    path: `${collectionBasePath}/${stone.slug}`,
    title:
      stone.category === "Finish"
        ? `${stone.name} Granite Finish`
        : `${stone.name} Granite`,
    parent: collectionBasePath,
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
  const collectionNavItem = headerNav.find((item) => item.href === "/collection");
  const collectionBasePath = collectionNavItem?.href || "/collection";

  const mainRoutes: PublicRoute[] = headerNav.map((item) => ({
    path: item.href,
    title: item.label,
    parent: item.href === "/" ? undefined : "/",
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
    parent: "/",
    group: "Legal",
    lastModified: pageLastUpdated[item.href] || DEFAULT_LAST_UPDATED,
  }));

  // Place stone detail pages and guide sub-pages directly after their parents for natural hierarchy
  const orderedRoutes: PublicRoute[] = [];
  let insertedStones = false;

  const comparisonRoute: PublicRoute = {
    path: "/granite-comparison",
    title: "Granite Comparison",
    parent: collectionBasePath,
    group: "Main",
    lastModified:
      pageLastUpdated["/granite-comparison"] ||
      DEFAULT_LAST_UPDATED,
  };

  const inspectionRoute: PublicRoute = {
    path: "/infrastructure/quality-inspection",
    title: "Quality & Inspection",
    parent: "/infrastructure",
    group: "Main",
    lastModified:
      pageLastUpdated["/infrastructure/quality-inspection"] ||
      DEFAULT_LAST_UPDATED,
  };

  for (const route of mainRoutes) {
    orderedRoutes.push(route);
    if (route.path === collectionBasePath) {
      orderedRoutes.push(comparisonRoute, ...colourStoneRoutes, ...finishStoneRoutes);
      insertedStones = true;
    } else if (route.path === "/infrastructure") {
      orderedRoutes.push(inspectionRoute);
    }
  }

  if (!insertedStones) {
    orderedRoutes.push(comparisonRoute, ...colourStoneRoutes, ...finishStoneRoutes);
  }

  orderedRoutes.push(...legalRoutes);
  return orderedRoutes;
}

export const publicRoutes: PublicRoute[] = getPublicRoutes();

/**
 * Resolves the authoritative breadcrumb trail for a public route path by walking
 * `parent` links in `src/lib/routes.ts`. Returns `[]` for `/` and unknown/404 paths.
 */
export function getBreadcrumbs(routePath: string): BreadcrumbItem[] {
  const cleanPath = (routePath.split("?")[0].split("#")[0] || "/").replace(
    /\/+$/,
    ""
  ) || "/";

  if (cleanPath === "/") {
    return [];
  }

  const routeByPath = new Map<string, PublicRoute>(
    publicRoutes.map((route) => [route.path, route])
  );
  const current = routeByPath.get(cleanPath);
  if (!current) {
    return [];
  }

  const baseUrl = getProductionWwwHost();
  const chain: BreadcrumbItem[] = [];
  const visited = new Set<string>();
  let node: PublicRoute | undefined = current;

  while (node && !visited.has(node.path)) {
    visited.add(node.path);
    chain.unshift({
      name: node.title,
      path: node.path,
      url: toAbsoluteUrl(node.path, baseUrl),
    });
    node = node.parent ? routeByPath.get(node.parent) : undefined;
  }

  return chain;
}
