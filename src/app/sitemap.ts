import type { MetadataRoute } from "next";
import { getPublicRoutes, getCanonicalBaseUrl, toAbsoluteUrl } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getCanonicalBaseUrl();
  const routes = getPublicRoutes();

  return routes.map((route) => {
    const entry: MetadataRoute.Sitemap[number] = {
      url: toAbsoluteUrl(route.path, baseUrl),
      lastModified: route.lastModified,
    };

    if (route.imagePath) {
      entry.images = [toAbsoluteUrl(route.imagePath, baseUrl)];
    }

    return entry;
  });
}
