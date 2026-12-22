import { headerNav, footerNav } from "@/content/nav";
import { stones, type StoneItem } from "@/content/stones";
import { pageLastUpdated, DEFAULT_LAST_UPDATED } from "@/content/site";
import { imageSlots } from "@/content/images";
import { WARANGAL_PROXIMITY_LABEL } from "@/content/landing-pages";

export type RouteGroup =
  | "Main"
  | "Collection - Colours"
  | "Collection - Finishes"
  | "Blog articles"
  | "Legal";

export interface PublicRoute {
  path: string;
  title: string;
  parent?: string;
  group: RouteGroup;
  lastModified: string;
  imagePath?: string;
}

function stoneToRoute(stone: StoneItem, collectionBasePath: string): PublicRoute {
  const group: RouteGroup =
    stone.category === "Colour" ? "Collection - Colours" : "Collection - Finishes";
  const mainSlot = imageSlots[stone.imageKeys.main];

  return {
    path: `${collectionBasePath}/${stone.slug}`,
    title: stone.h1,
    parent: collectionBasePath,
    group,
    lastModified: stone.lastUpdated || DEFAULT_LAST_UPDATED,
    imagePath: mainSlot?.src || undefined,
  };
}

/**
 * Resolves all static and product routes before dynamic blog articles.
 * Separated from `src/lib/routes.ts` so `src/lib/blog.ts` can validate
 * `canonicalTopicPage` against site routes without circular module imports.
 */
export function getCorePublicRoutes(): PublicRoute[] {
  const collectionNavItem = headerNav.find((item) => item.href === "/collection");
  const collectionBasePath = collectionNavItem?.href || "/collection";

  const routeTitleOverrides: Record<string, string> = {
    "/company": "Granite Company in Telangana",
    "/collection": `Granite Slabs Supplier: ${stones.length} Varieties`,
    "/infrastructure": "Granite Factory and Infrastructure",
  };

  const mainRoutes: PublicRoute[] = headerNav.map((item) => ({
    path: item.href,
    title: routeTitleOverrides[item.href] || item.label,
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

  const orderedRoutes: PublicRoute[] = [];
  let insertedStones = false;

  const comparisonRoute: PublicRoute = {
    path: "/granite-comparison",
    title: "Granite Comparison",
    parent: collectionBasePath,
    group: "Main",
    lastModified: pageLastUpdated["/granite-comparison"] || DEFAULT_LAST_UPDATED,
  };

  const inspectionRoute: PublicRoute = {
    path: "/infrastructure/quality-inspection",
    title: "Quality & Inspection",
    parent: "/infrastructure",
    group: "Main",
    lastModified:
      pageLastUpdated["/infrastructure/quality-inspection"] || DEFAULT_LAST_UPDATED,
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

  orderedRoutes.push(
    {
      path: "/granite-exporter-telangana",
      title: "Granite Exporter in Telangana",
      parent: "/",
      group: "Main",
      lastModified:
        pageLastUpdated["/granite-exporter-telangana"] || DEFAULT_LAST_UPDATED,
    },
    {
      path: "/granite-manufacturers-warangal",
      title: `Granite Manufacturers ${WARANGAL_PROXIMITY_LABEL}`,
      parent: "/",
      group: "Main",
      lastModified:
        pageLastUpdated["/granite-manufacturers-warangal"] || DEFAULT_LAST_UPDATED,
    },
    {
      path: "/certifications",
      title: "Certifications",
      parent: "/",
      group: "Main",
      lastModified: pageLastUpdated["/certifications"] || DEFAULT_LAST_UPDATED,
    }
  );

  orderedRoutes.push(...legalRoutes);
  return orderedRoutes;
}
