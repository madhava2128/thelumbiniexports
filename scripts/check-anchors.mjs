import assert from "node:assert/strict";
import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

const GENERIC_ANCHORS = new Set([
  "here",
  "click here",
  "more",
  "read more",
  "learn more",
  "view",
  "details",
  "link",
]);

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(str) {
  return str
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<span\b[^>]*class=["'][^"']*\bsr-only\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(str) {
  const cleaned = str.replace(/[^\p{L}\p{N}\s'-]+/gu, " ").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function extractImageOrSvgName(innerHtml) {
  const imgAlt = innerHtml.match(/<img\b[^>]*\balt=["']([^"']*)["']/i)?.[1];
  if (imgAlt && countWords(decodeHtml(imgAlt)) >= 2) return decodeHtml(imgAlt).trim();
  const svgLabel = innerHtml.match(/<svg\b[^>]*\baria-label=["']([^"']*)["']/i)?.[1];
  if (svgLabel && countWords(decodeHtml(svgLabel)) >= 2) return decodeHtml(svgLabel).trim();
  const svgTitle = innerHtml.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  if (svgTitle && countWords(decodeHtml(svgTitle)) >= 2) return decodeHtml(svgTitle).trim();
  return "";
}

function classifySource(attrs, innerHtml, visibleText, href) {
  if (/aria-label=["'][^"']*logo/i.test(attrs) || /<svg\b/i.test(innerHtml)) {
    if (href === "/") return "Header/Footer Logo";
  }
  if (/breadcrumb/i.test(attrs)) return "Breadcrumbs";
  if (visibleText === "Home" && href === "/") return "HeaderNav / Breadcrumbs";
  return "Page/Component";
}

async function main() {
  const { getPublicRoutes, PRODUCTION_WWW_HOST } = loadRoutesModule();
  const publicRoutes = getPublicRoutes();
  const routeSet = new Set([
    ...publicRoutes.map((r) => r.path),
    "/site-map",
    "/blog",
    "/blog/indian-granite-colours-finishes-applications",
  ]);
  const routes = Array.from(routeSet);
  const testHostOrigin = new URL(TEST_HOST).host;
  const prodHostOrigin = new URL(PRODUCTION_WWW_HOST).host;

  const violations = [];
  const duplicateViolations = [];
  const summaryByKey = new Map();
  const companyGroups = new Map();

  for (const routePath of routes) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    assert.equal(res.status, 200, `${routePath} returned HTTP ${res.status}`);
    const html = await res.text();

    const anchorCounts = new Map();

    for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1];
      const inner = m[2];
      const hrefMatch = attrs.match(/\bhref=["']([^"']*)["']/i);
      if (!hrefMatch) continue;
      const rawHref = decodeHtml(hrefMatch[1].trim());

      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        continue;
      }

      let targetPath;
      try {
        const parsed = new URL(rawHref, TEST_HOST);
        if (parsed.host !== testHostOrigin && parsed.host !== prodHostOrigin) {
          continue;
        }
        targetPath = parsed.pathname.replace(/\/+$/, "") || "/";
      } catch {
        continue;
      }

      const visibleText = decodeHtml(stripTags(inner));
      const ariaLabelMatch = attrs.match(/\baria-label=["']([^"']*)["']/i);
      const ariaLabel = ariaLabelMatch ? decodeHtml(ariaLabelMatch[1].trim()) : "";

      // Skip-to-content link check
      if (/skip to/i.test(visibleText)) continue;

      // Ignore links whose content is an image or SVG with an accessible name of 2+ words (and no short visible text)
      const mediaName = extractImageOrSvgName(inner);
      if (!visibleText && (mediaName || countWords(ariaLabel) >= 2)) {
        continue;
      }

      const effectiveText = visibleText || ariaLabel;
      const words = countWords(effectiveText);
      const normalized = effectiveText.toLowerCase().trim();

      if (words < 2 || GENERIC_ANCHORS.has(normalized)) {
        const key = `${effectiveText}|||${targetPath}`;
        if (!summaryByKey.has(key)) {
          summaryByKey.set(key, {
            anchor: effectiveText || "(empty)",
            href: targetPath,
            source: classifySource(attrs, inner, effectiveText, targetPath),
            pages: new Set(),
          });
        }
        summaryByKey.get(key).pages.add(routePath);
        violations.push({ page: routePath, anchor: effectiveText, href: targetPath });
      }

      if (effectiveText) {
        const dupKey = `${targetPath}|||${normalized}`;
        anchorCounts.set(dupKey, (anchorCounts.get(dupKey) || 0) + 1);
        if (routePath === "/company") {
          if (!companyGroups.has(dupKey)) companyGroups.set(dupKey, { anchor: effectiveText, href: targetPath, sources: [] });
          companyGroups.get(dupKey).sources.push(classifySource(attrs, inner, effectiveText, targetPath));
        }
      }
    }

    for (const [dupKey, count] of anchorCounts.entries()) {
      if (count > 2) {
        const [href, text] = dupKey.split("|||");
        duplicateViolations.push({ page: routePath, href, text, count });
      }
    }
  }

  console.log("======================================================");
  console.log(`INTERNAL ANCHOR AUDIT (${routes.length} routes)`);
  console.log("======================================================\n");

  if (summaryByKey.size === 0) {
    console.log("No single-word or generic internal anchors found.");
  } else {
    console.log("anchor text | href | component/source | pages affected");
    console.log("---|---|---|---");
    for (const item of summaryByKey.values()) {
      const pagesList =
        item.pages.size === routes.length
          ? `ALL (${item.pages.size} routes)`
          : Array.from(item.pages).join(", ");
      console.log(`${item.anchor} | ${item.href} | ${item.source} | ${pagesList}`);
    }
  }

  if (duplicateViolations.length > 0) {
    console.log("\nDuplicate anchor (>2 identical to same URL on one page):");
    for (const d of duplicateViolations) {
      console.log(`❌ ${d.page}: "${d.text}" -> ${d.href} (${d.count}x)`);
    }
  }

  console.log("\n/company anchor groups (count >= 2):");
  console.log("anchor | href | count | component or file");
  console.log("---|---|---|---");
  for (const g of companyGroups.values()) {
    if (g.sources.length >= 2) {
      console.log(`${g.anchor} | ${g.href} | ${g.sources.length} | ${g.sources.join(", ")}`);
    }
  }

  console.log("\n======================================================");
  console.log(
    `Summary: ${summaryByKey.size} unique short/generic anchor(s), ${violations.length} total occurrences, ${duplicateViolations.length} duplicate-anchor violations`
  );
  console.log("======================================================\n");

  if (violations.length > 0 || duplicateViolations.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ CHECK-ANCHORS FAILED:", err);
  process.exit(1);
});
