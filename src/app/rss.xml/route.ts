import { getPublishedBlogPosts } from "@/lib/blog";
import { getProductionWwwHost, toAbsoluteUrl } from "@/lib/routes";
import { siteConfig } from "@/content/site";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822Date(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00.000Z`).toUTCString();
}

export async function GET() {
  const baseUrl = getProductionWwwHost();
  const blogUrl = toAbsoluteUrl("/blog", baseUrl);
  const feedUrl = toAbsoluteUrl("/rss.xml", baseUrl);
  const posts = getPublishedBlogPosts();

  const lastBuildDate = posts[0]
    ? toRfc822Date(posts[0].updatedAt || posts[0].publishedAt)
    : new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const postUrl = toAbsoluteUrl(`/blog/${post.slug}`, baseUrl);
      const pubDate = toRfc822Date(post.publishedAt);
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(postUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(post.description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`Granite Blog | ${siteConfig.name}`)}</title>`,
    `    <link>${escapeXml(blogUrl)}</link>`,
    `    <description>${escapeXml("Technical granite guides, finish comparisons, and export resources from The Lumbini Exports in Hanamkonda, Telangana.")}</description>`,
    "    <language>en-in</language>",
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");

  return new Response(rssXml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
