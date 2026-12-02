import type { MetadataRoute } from "next";
import { getCanonicalBaseUrl, PRODUCTION_HOSTS } from "@/lib/routes";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getCanonicalBaseUrl();
  const isProductionDomain =
    PRODUCTION_HOSTS.includes(baseUrl) && process.env.VERCEL_ENV !== "preview";

  // Disallow all crawling on staging, preview, or non-production hosts
  if (!isProductionDomain) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
