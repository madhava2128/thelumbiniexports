import fs from "node:fs";
import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");
const SAVE_BASELINE = process.env.SAVE_BASELINE || "";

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

function getVisibleText(html) {
  return decodeHtml(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function sumMatches(regex, str) {
  let total = 0;
  for (const m of str.matchAll(regex)) {
    total += Buffer.byteLength(m[0], "utf8");
  }
  return total;
}

function countDomNodes(html) {
  const withoutScripts = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");
  return (withoutScripts.match(/<[a-zA-Z][a-zA-Z0-9-]*(?:\s|>|\/>)/g) || []).length;
}

function countDuplicatedBlocks(html) {
  const withoutScripts = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");
  const seen = new Map();
  let dupCount = 0;
  for (const m of withoutScripts.matchAll(/<(div|section|article|nav|ul|li|svg)\b[^>]*>[\s\S]{120,600}?<\/\1>/gi)) {
    const normalized = m[0].replace(/\s+/g, " ").trim();
    const prev = seen.get(normalized) || 0;
    if (prev === 1) dupCount += 1;
    seen.set(normalized, prev + 1);
  }
  return dupCount;
}

async function main() {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = Array.from(
    new Set([
      ...getPublicRoutes().map((r) => r.path),
      "/site-map",
      "/blog",
      "/blog/indian-granite-colours-finishes-applications",
    ])
  );

  const results = [];
  const baselineText = {};

  for (const routePath of routes) {
    const res = await fetch(`${TEST_HOST}${routePath}`, { headers: { Accept: "text/html" } });
    const html = await res.text();
    const totalBytes = Buffer.byteLength(html, "utf8");
    const visibleText = getVisibleText(html);
    const visibleBytes = Buffer.byteLength(visibleText, "utf8");
    const ratio = Number(((visibleBytes / totalBytes) * 100).toFixed(1));

    let scriptTotalBytes = 0;
    let flightBytes = 0;
    let jsonLdBytes = 0;
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1];
      const body = m[2];
      const bytes = Buffer.byteLength(m[0], "utf8");
      scriptTotalBytes += bytes;
      if (/application\/ld\+json/i.test(attrs)) {
        jsonLdBytes += bytes;
      } else if (body.includes("self.__next_f.push")) {
        flightBytes += bytes;
      }
    }

    const svgBytes = sumMatches(/<svg\b[\s\S]*?<\/svg>/gi, html);
    const classBytes = sumMatches(/\bclass="[^"]*"/gi, html);
    const srcsetBytes = sumMatches(/\bsrcset="[^"]*"/gi, html);
    const domNodes = countDomNodes(html);
    const dupBlocks = countDuplicatedBlocks(html);

    const contributors = [
      { name: "Next.js flight data", bytes: flightBytes },
      { name: "Other <script>", bytes: Math.max(0, scriptTotalBytes - flightBytes - jsonLdBytes) },
      { name: "class attributes", bytes: classBytes },
      { name: "srcset attributes", bytes: srcsetBytes },
      { name: "inline <svg>", bytes: svgBytes },
      { name: "JSON-LD", bytes: jsonLdBytes },
    ]
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 5)
      .map((c) => `${c.name}=${c.bytes}B`);

    results.push({
      route: routePath,
      totalBytes,
      visibleBytes,
      ratio,
      scriptTotalBytes,
      flightBytes,
      jsonLdBytes,
      svgBytes,
      classBytes,
      srcsetBytes,
      domNodes,
      dupBlocks,
      top5: contributors,
    });
    baselineText[routePath] = visibleText;
  }

  results.sort((a, b) => b.totalBytes - a.totalBytes);

  console.log("route | totalBytes | visibleBytes | ratio% | scriptTotal | flight | jsonLd | svg | class | srcset | domNodes | dupBlocks");
  console.log("---|---|---|---|---|---|---|---|---|---|---|---");
  for (const r of results) {
    console.log(
      `${r.route} | ${r.totalBytes} | ${r.visibleBytes} | ${r.ratio}% | ${r.scriptTotalBytes} | ${r.flightBytes} | ${r.jsonLdBytes} | ${r.svgBytes} | ${r.classBytes} | ${r.srcsetBytes} | ${r.domNodes} | ${r.dupBlocks}`
    );
  }
  console.log("\nTop 5 contributors per page:");
  for (const r of results) {
    console.log(`- ${r.route}: ${r.top5.join(", ")}`);
  }

  if (SAVE_BASELINE) {
    fs.writeFileSync(SAVE_BASELINE, JSON.stringify({ results, baselineText }, null, 2));
    console.log(`\nSaved baseline to ${SAVE_BASELINE}`);
  }
}

main().catch((err) => {
  console.error("❌ CHECK-WEIGHT FAILED:", err);
  process.exit(1);
});
