import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");
const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const REPORT_ONLY = process.argv.includes("--report");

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

function normalizeImgFilePath(src) {
  if (!src) return "";
  try {
    if (src.includes("/_next/image")) {
      const parsed = new URL(src, "http://localhost");
      const innerUrl = parsed.searchParams.get("url");
      if (innerUrl) return innerUrl.split("?")[0];
    }
    const parsed = new URL(src, "http://localhost");
    return parsed.pathname;
  } catch {
    return src.split("?")[0];
  }
}

function loadImageSlotLookup() {
  const imagesTs = fs.readFileSync(path.join(REPO_ROOT, "src", "content", "images.ts"), "utf8");
  const slotBySrc = new Map();
  const re = /(\w+):\s*\{[\s\S]*?src:\s*"([^"]+)"[\s\S]*?\}/g;
  for (const m of imagesTs.matchAll(re)) {
    slotBySrc.set(m[2], m[1]);
  }
  return slotBySrc;
}

function inspectImagesInHtml(html, slotBySrc) {
  const headerRange = findTagRange(html, "header");
  const footerRange = findTagRange(html, "footer");

  const linkRanges = [];
  for (const lm of html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)) {
    linkRanges.push({ start: lm.index ?? 0, end: (lm.index ?? 0) + lm[0].length });
  }
  const buttonRanges = [];
  for (const bm of html.matchAll(/<button\b([^>]*)>[\s\S]*?<\/button>/gi)) {
    buttonRanges.push({
      start: bm.index ?? 0,
      end: (bm.index ?? 0) + bm[0].length,
      attrs: bm[1],
    });
  }

  const pictures = [...html.matchAll(/<picture\b[\s\S]*?<\/picture>/gi)].length;
  const sources = [...html.matchAll(/<source\b[^>]*>/gi)].length;

  const imgs = [...html.matchAll(/<img\b([^>]*)>/gi)].map((m) => {
    const attrs = m[1];
    const idx = m.index ?? 0;
    const src = decodeHtml(attrs.match(/\bsrc=["']([^"']*)["']/i)?.[1] || "");
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    const hasAlt = altMatch !== null;
    const alt = altMatch ? decodeHtml(altMatch[1]) : "";
    const filePath = normalizeImgFilePath(src);
    const insideLink = linkRanges.some((r) => idx >= r.start && idx <= r.end);
    const enclosingBtn = buttonRanges.find((r) => idx >= r.start && idx <= r.end);

    let sourceLocation = slotBySrc.get(filePath) || "unknown";
    if (filePath.startsWith("/brand/logo")) {
      if (headerRange && idx >= headerRange.start && idx <= headerRange.end) {
        sourceLocation = "Header > Logo.tsx";
      } else if (footerRange && idx >= footerRange.start && idx <= footerRange.end) {
        sourceLocation = "Footer > Logo.tsx";
      } else {
        sourceLocation = "MobileNav > Logo.tsx";
      }
    }

    return {
      src,
      filePath,
      hasAlt,
      alt,
      insideLink,
      insideButton: Boolean(enclosingBtn),
      sourceLocation,
    };
  });

  return { imgs, pictures, sources };
}

function findTagRange(html, tag) {
  const m = html.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "i"));
  if (!m || m.index === undefined) return null;
  return { start: m.index, end: m.index + m[0].length };
}

async function main() {
  const { getPublicRoutes } = loadRoutesModule();
  const slotBySrc = loadImageSlotLookup();

  const routes = getPublicRoutes().map((r) => r.path);

  console.log("======================================================");
  console.log(`ALT TEXT AUDIT (${REPORT_ONLY ? "DIAGNOSTIC REPORT" : "STRICT ENFORCEMENT"})`);
  console.log(`Target Server: ${TEST_HOST}`);
  console.log(`Routes checked: ${routes.length}`);
  console.log("======================================================\n");

  let totalFailures = 0;

  for (const routePath of routes) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const html = await res.text();
    const { imgs, pictures, sources } = inspectImagesInHtml(html, slotBySrc);
    const routeFailures = [];

    if (res.status !== 200) {
      routeFailures.push(`HTTP ${res.status}`);
    }

    const altCounts = new Map();

    console.log(`\nRoute: ${routePath} (${imgs.length} <img>, ${pictures} <picture>, ${sources} <source>)`);
    for (const img of imgs) {
      const trimmedAlt = img.alt.trim();
      const statusFlags = [];

      if (!img.hasAlt) {
        statusFlags.push("MISSING_ALT");
        routeFailures.push(`Missing alt attribute on ${img.filePath}`);
      } else if (trimmedAlt.length === 0) {
        statusFlags.push("EMPTY_ALT");
        routeFailures.push(`Empty alt="" on ${img.filePath} (${img.sourceLocation})`);
      } else {
        altCounts.set(trimmedAlt, (altCounts.get(trimmedAlt) || 0) + 1);
        if (trimmedAlt.length > 125) {
          statusFlags.push(`TOO_LONG(${trimmedAlt.length})`);
          routeFailures.push(`Alt > 125 chars (${trimmedAlt.length}) on ${img.filePath}: "${trimmedAlt}"`);
        }
        if (/^(image|picture|photo)\s+of\b/i.test(trimmedAlt)) {
          statusFlags.push("STARTS_WITH_GENERIC_PREFIX");
          routeFailures.push(`Alt starts with generic prefix on ${img.filePath}: "${trimmedAlt}"`);
        }
      }

      const flagStr = statusFlags.length > 0 ? ` [${statusFlags.join(", ")}]` : "";
      console.log(
        `  - src=${img.filePath} | alt=${img.hasAlt ? `"${img.alt}"` : "(missing)"} | inLink=${img.insideLink} | source=${img.sourceLocation}${flagStr}`
      );
    }

    for (const [altText, count] of altCounts.entries()) {
      if (count > 1) {
        routeFailures.push(`Duplicate non-empty alt (${count}x) on ${routePath}: "${altText}"`);
      }
    }

    if (routeFailures.length > 0) {
      totalFailures += routeFailures.length;
      console.log(`❌ ${routePath}: ${routeFailures.join(" | ")}`);
    } else {
      console.log(`✅ ${routePath}: PASS (${imgs.length} images, all unique non-empty <= 125 chars)`);
    }
  }

  console.log("\n======================================================");
  console.log(`Check-Alt Summary: ${routes.length} routes checked, ${totalFailures} violation(s)`);
  console.log("======================================================\n");

  if (!REPORT_ONLY) {
    assert.equal(totalFailures, 0, `${totalFailures} alt attribute violation(s) detected`);
  }
}

main().catch((err) => {
  console.error("❌ CHECK-ALT FAILED:", err);
  process.exit(1);
});
