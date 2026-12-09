import type { MetadataRoute } from "next";
import { getProductionWwwHost, isProductionEnvironment } from "@/lib/site-url";

export const dynamic = "force-dynamic";

/**
 * Authoritative list of allowed search engines, AI crawlers, AI assistants,
 * and AI training/control tokens. Edit this single array to add or remove crawlers.
 */
export const ALLOWED_CRAWLERS = [
  // Search engines
  "Googlebot",
  "Bingbot",
  "DuckDuckBot",
  "Applebot",
  // OpenAI
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google AI control token
  "Google-Extended",
  // Apple AI control token
  "Applebot-Extended",
  // Meta
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  // Amazon
  "Amazonbot",
  // Others
  "CCBot",
  "DuckAssistBot",
  "MistralAI-User",
  "cohere-ai",
  "Diffbot",
  "YouBot",
] as const;

export default function robots(): MetadataRoute.Robots {
  // Disallow all crawling and omit sitemap on non-production hosts (preview, staging, local)
  if (!isProductionEnvironment()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const uniqueCrawlers = Array.from(new Set(ALLOWED_CRAWLERS));
  const sitemapHost = getProductionWwwHost();
  // Only disallow the API / form submission endpoints; all pages, parameters, assets, and images remain crawlable.
  const disallowPaths = ["/api/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowPaths,
      },
      ...uniqueCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: disallowPaths,
      })),
    ],
    sitemap: `${sitemapHost}/sitemap.xml`,
  };
}
