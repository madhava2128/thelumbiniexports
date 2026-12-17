import { getPublishedBlogPosts } from "@/lib/blog";
import { getPublishableCertificates } from "@/lib/certificates";
import { siteMapIndexable } from "@/content/site";
import { imageSlots } from "@/content/images";
import {
  getCorePublicRoutes,
  type PublicRoute,
  type RouteGroup,
} from "@/lib/core-routes";

export type { PublicRoute, RouteGroup };

export interface BreadcrumbItem {
  name: string;
  path: string;
  url: string;
}

import {
  getCanonicalBaseUrl,
  getProductionWwwHost,
  isProductionEnvironment,
  PRODUCTION_HOSTS,
  PRODUCTION_WWW_HOST,
  toAbsoluteUrl,
} from "@/lib/site-url";

export {
  getCanonicalBaseUrl,
  getProductionWwwHost,
  isProductionEnvironment,
  PRODUCTION_HOSTS,
  PRODUCTION_WWW_HOST,
  toAbsoluteUrl,
};

/**
 * Single source of truth for all public indexable routes, derived directly
 * from `nav.ts`, `stones.ts`, `site.ts`, `images.ts`, and published posts in `content/blog/*.mdx`.
 */
export function getPublicRoutes(): PublicRoute[] {
  const coreRoutes = getCorePublicRoutes();
  const publishedPosts = getPublishedBlogPosts();
  const publishableCertificates = getPublishableCertificates();

  const latestBlogDate = publishedPosts.reduce<string | undefined>(
    (latest, post) => {
      const candidate = post.updatedAt || post.publishedAt;
      return !latest || candidate > latest ? candidate : latest;
    },
    undefined
  );

  const blogArticleRoutes: PublicRoute[] = publishedPosts.map((post) => {
    const slot = imageSlots[post.coverImage];
    return {
      path: `/blog/${post.slug}`,
      title: post.title,
      parent: "/blog",
      group: "Blog articles",
      lastModified: post.updatedAt || post.publishedAt,
      imagePath: slot?.src || undefined,
    };
  });

  const orderedRoutes: PublicRoute[] = [];
  for (const route of coreRoutes) {
    if (route.path === "/blog") {
      // Keep `/blog` out of `sitemap.xml` while noindex (0 published posts)
      if (publishedPosts.length > 0) {
        orderedRoutes.push({
          ...route,
          lastModified: latestBlogDate || route.lastModified,
        });
        orderedRoutes.push(...blogArticleRoutes);
      }
    } else if (route.path === "/certifications") {
      // Keep `/certifications` out of `sitemap.xml` while noindex (0 publishable certificates)
      if (publishableCertificates.length > 0) {
        orderedRoutes.push(route);
      }
    } else if (route.path === "/site-map") {
      if (siteMapIndexable) {
        orderedRoutes.push(route);
      }
    } else {
      orderedRoutes.push(route);
    }
  }

  return orderedRoutes;
}

export const publicRoutes: PublicRoute[] = getPublicRoutes();

/**
 * Resolves the authoritative breadcrumb trail for a public route path by walking
 * `parent` links across all navigation and published article routes (including `/blog`
 * even while it is in empty/noindex state). Returns `[]` for `/` and unknown/404 paths.
 */
export function getBreadcrumbs(routePath: string): BreadcrumbItem[] {
  const cleanPath =
    (routePath.split("?")[0].split("#")[0] || "/").replace(/\/+$/, "") || "/";

  if (cleanPath === "/") {
    return [];
  }

  const blogArticleRoutes: PublicRoute[] = getPublishedBlogPosts().map((post) => {
    const slot = imageSlots[post.coverImage];
    return {
      path: `/blog/${post.slug}`,
      title: post.title,
      parent: "/blog",
      group: "Blog articles",
      lastModified: post.updatedAt || post.publishedAt,
      imagePath: slot?.src || undefined,
    };
  });

  const routeByPath = new Map<string, PublicRoute>(
    [...getCorePublicRoutes(), ...blogArticleRoutes].map((route) => [
      route.path,
      route,
    ])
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
