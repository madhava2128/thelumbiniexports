import assert from "node:assert/strict";
import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

function extractCanonical(html) {
  const m1 = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  if (m1) return m1[1];
  const m2 = html.match(/<link\s+[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["']/i);
  return m2 ? m2[1] : null;
}

function hasNoIndexMeta(html, headers) {
  const robotsMeta =
    html.match(/<meta\s+[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i)?.[1] ||
    html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']robots["']/i)?.[1] ||
    "";
  const xRobotsTag = headers.get("x-robots-tag") || "";
  return /noindex/i.test(robotsMeta) || /noindex/i.test(xRobotsTag);
}

function validateSitemapXml(xml) {
  assert.ok(xml.includes("<?xml"), "sitemap.xml must start with XML declaration");
  assert.ok(
    xml.includes("<urlset") && xml.includes("</urlset>"),
    "sitemap.xml must contain balanced <urlset> tags"
  );

  const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.ok(urlBlocks.length > 0, "sitemap.xml must contain at least one <url> entry");

  const openUrls = (xml.match(/<url>/g) || []).length;
  const closeUrls = (xml.match(/<\/url>/g) || []).length;
  assert.equal(openUrls, closeUrls, "sitemap.xml has unbalanced <url> tags");

  const locs = [];
  for (const [, block] of urlBlocks) {
    const locMatch = block.match(/<loc>([^<]+)<\/loc>/);
    const lastModMatch = block.match(/<lastmod>([^<]+)<\/lastmod>/);
    assert.ok(locMatch && locMatch[1], "Every <url> block must contain a non-empty <loc>");
    assert.ok(
      lastModMatch && lastModMatch[1],
      `Missing <lastmod> for ${locMatch[1]}`
    );
    locs.push(locMatch[1].trim());
  }
  return locs;
}

async function main() {
  const { getPublicRoutes, getCanonicalBaseUrl, toAbsoluteUrl } = loadRoutesModule();
  const canonicalHost = getCanonicalBaseUrl();
  const expectedRoutes = getPublicRoutes();
  const expectedUrls = expectedRoutes.map((r) => toAbsoluteUrl(r.path, canonicalHost));

  console.log("======================================================");
  console.log("Sitemap & Robots Verification Suite");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Expected Canonical Host: ${canonicalHost}`);
  console.log("======================================================\n");

  // 1. Fetch /sitemap.xml and /robots.txt
  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200, `/sitemap.xml returned HTTP ${sitemapRes.status}`);
  const sitemapXml = await sitemapRes.text();
  const sitemapUrls = validateSitemapXml(sitemapXml);

  const robotsRes = await fetch(`${TEST_HOST}/robots.txt`);
  assert.equal(robotsRes.status, 200, `/robots.txt returned HTTP ${robotsRes.status}`);
  const robotsTxt = await robotsRes.text();

  assert.ok(
    robotsTxt.includes(`Sitemap: ${canonicalHost}/sitemap.xml`),
    `robots.txt must reference ${canonicalHost}/sitemap.xml`
  );
  console.log(`✅ 1. /sitemap.xml (well-formed XML) & /robots.txt verified against ${canonicalHost}`);

  // 2. Confirm exact match between sitemap URLs and src/lib/routes.ts
  const missingFromSitemap = expectedUrls.filter((u) => !sitemapUrls.includes(u));
  const extraInSitemap = sitemapUrls.filter((u) => !expectedUrls.includes(u));
  if (missingFromSitemap.length > 0 || extraInSitemap.length > 0) {
    console.error("Missing from sitemap.xml:", missingFromSitemap);
    console.error("Extra in sitemap.xml:", extraInSitemap);
  }
  assert.equal(missingFromSitemap.length, 0, "Sitemap is missing routes from src/lib/routes.ts");
  assert.equal(extraInSitemap.length, 0, "Sitemap contains unexpected routes not in src/lib/routes.ts");
  console.log(`✅ 2. URL list matches src/lib/routes.ts exactly (${sitemapUrls.length} routes)`);

  // 3 & 4. Check duplicates, forbidden patterns, HTTP 200, canonical === self, and no noindex
  const seen = new Set();
  for (const absUrl of sitemapUrls) {
    assert.ok(!seen.has(absUrl), `Duplicate URL in sitemap.xml: ${absUrl}`);
    seen.add(absUrl);

    assert.ok(
      absUrl.startsWith(canonicalHost),
      `URL host mismatch in sitemap.xml: ${absUrl} (expected ${canonicalHost})`
    );
    assert.ok(!absUrl.includes("?"), `Query string found in sitemap URL: ${absUrl}`);
    assert.ok(!absUrl.includes("/api"), `/api route found in sitemap: ${absUrl}`);
    assert.ok(!absUrl.includes("404") && !absUrl.includes("not-found"), `404 path found in sitemap: ${absUrl}`);
    assert.ok(!absUrl.includes("/styleguide"), `/styleguide found in sitemap: ${absUrl}`);
    assert.ok(!absUrl.includes("/verify"), `/verify found in sitemap: ${absUrl}`);

    const parsed = new URL(absUrl);
    const localFetchUrl = `${TEST_HOST}${parsed.pathname}`;
    const pageRes = await fetch(localFetchUrl, { headers: { Accept: "text/html" } });
    assert.equal(pageRes.status, 200, `${parsed.pathname} returned HTTP ${pageRes.status}`);

    const html = await pageRes.text();
    assert.equal(
      hasNoIndexMeta(html, pageRes.headers),
      false,
      `Sitemap URL ${parsed.pathname} has noindex`
    );

    const canonical = extractCanonical(html);
    assert.equal(
      canonical,
      absUrl,
      `Canonical mismatch on ${parsed.pathname}: got "${canonical}", expected "${absUrl}"`
    );
  }
  console.log(`✅ 3 & 4. All ${sitemapUrls.length} URLs unique, HTTP 200, canonical===self, indexable, clean`);

  // 5. Fetch /site-map and confirm every sitemap route is linked and returns HTTP 200
  const siteMapRes = await fetch(`${TEST_HOST}/site-map`, { headers: { Accept: "text/html" } });
  assert.equal(siteMapRes.status, 200, `/site-map returned HTTP ${siteMapRes.status}`);
  const siteMapHtml = await siteMapRes.text();

  const hrefs = new Set(
    [...siteMapHtml.matchAll(/href=["']([^"']+)["']/gi)].map((m) => m[1].trim())
  );

  for (const route of expectedRoutes) {
    assert.ok(
      hrefs.has(route.path),
      `/site-map HTML is missing link to "${route.path}"`
    );
    const linkRes = await fetch(`${TEST_HOST}${route.path}`, { headers: { Accept: "text/html" } });
    assert.equal(linkRes.status, 200, `Link on /site-map (${route.path}) returned HTTP ${linkRes.status}`);
  }
  console.log(`✅ 5. /site-map links to all ${expectedRoutes.length} sitemap routes and all return HTTP 200`);

  // 6. Print total number of URLs
  console.log(`\nTotal Sitemap URLs: ${sitemapUrls.length}`);
  console.log("======================================================\n");
}

main().catch((err) => {
  console.error("❌ SITEMAP CHECK FAILED:", err);
  process.exit(1);
});
