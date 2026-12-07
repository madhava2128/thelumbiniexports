import fs from "node:fs";
import path from "node:path";
import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "-")
    .replace(/&bull;/g, " ")
    .replace(/&nbsp;/g, " ");
}

function byteLen(str) {
  return Buffer.byteLength(str, "utf8");
}

function extractVisibleText(html) {
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeHtml(clean).replace(/\s+/g, " ").trim();
}

function analyzeHtml(routePath, html) {
  const totalBytes = byteLen(html);
  const visibleText = extractVisibleText(html);
  const visibleTextBytes = byteLen(visibleText);
  const ratioPct = totalBytes > 0 ? (visibleTextBytes / totalBytes) * 100 : 0;

  let nextFlightBytes = 0;
  let jsonLdBytes = 0;
  let otherScriptBytes = 0;

  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] || "";
    const body = m[2] || "";
    const fullBytes = byteLen(m[0]);
    if (/type=["']application\/ld\+json["']/i.test(attrs)) {
      jsonLdBytes += fullBytes;
    } else if (!/\bsrc=/i.test(attrs) && body.includes("self.__next_f")) {
      nextFlightBytes += fullBytes;
    } else {
      otherScriptBytes += fullBytes;
    }
  }

  // Strip scripts before scanning DOM elements so RSC payload strings aren't double-counted
  const domHtml = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");

  let inlineSvgBytes = 0;
  let svgCount = 0;
  const seenSvgs = new Set();
  let duplicateSvgBytes = 0;
  for (const m of domHtml.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) {
    const b = byteLen(m[0]);
    inlineSvgBytes += b;
    svgCount++;
    if (seenSvgs.has(m[0])) {
      duplicateSvgBytes += b;
    } else {
      seenSvgs.add(m[0]);
    }
  }

  let classAttrBytes = 0;
  let classAttrCount = 0;
  for (const m of domHtml.matchAll(/\bclass=["'][^"']*["']/gi)) {
    classAttrBytes += byteLen(m[0]);
    classAttrCount++;
  }

  let base64Bytes = 0;
  for (const m of html.matchAll(/data:[^"'\s<>]*;base64,[A-Za-z0-9+/=]+/gi)) {
    base64Bytes += byteLen(m[0]);
  }

  // Check duplicate navigation / header / footer landmarks in raw DOM
  const navMatches = [...domHtml.matchAll(/<nav\b([^>]*)>/gi)];
  const duplicateNavCount = navMatches.filter((m) =>
    /aria-label=["']Primary Navigation["']/i.test(m[1])
  ).length > 1
    ? 1
    : 0;

  // Check unused/redundant data-* attributes in DOM
  let dataAttrBytes = 0;
  for (const m of domHtml.matchAll(/\bdata-[a-z0-9-]+(?:=["'][^"']*["'])?/gi)) {
    dataAttrBytes += byteLen(m[0]);
  }

  return {
    path: routePath,
    totalBytes,
    visibleTextBytes,
    ratioPct: Number(ratioPct.toFixed(2)),
    nextFlightBytes,
    jsonLdBytes,
    otherScriptBytes,
    inlineSvgBytes,
    svgCount,
    duplicateSvgBytes,
    classAttrBytes,
    classAttrCount,
    dataAttrBytes,
    base64Bytes,
    duplicateNavCount,
  };
}

function kb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function pct(bytes, total) {
  return total > 0 ? `${((bytes / total) * 100).toFixed(1)}%` : "0.0%";
}

function buildMarkdownReport(rows, baselineMap = null) {
  const lines = [];
  lines.push("# Text-to-Code Ratio & Markup Bloat Report");
  lines.push("");
  lines.push(`Measured against raw SSR HTML from production server (\`${TEST_HOST}\`).`);
  lines.push("");

  if (baselineMap) {
    lines.push("## 1. Before vs. After Summary");
    lines.push("");
    lines.push("| Route | Before HTML | Before Text | Before Ratio | After HTML | After Text | After Ratio | Delta |");
    lines.push("|:---|---:|---:|---:|---:|---:|---:|---:|");
    for (const r of rows) {
      const b = baselineMap.get(r.path);
      if (b) {
        const delta = r.ratioPct - b.ratioPct;
        const sign = delta >= 0 ? "+" : "";
        lines.push(
          `| \`${r.path}\` | ${kb(b.totalBytes)} | ${kb(b.visibleTextBytes)} | ${b.ratioPct.toFixed(2)}% | ${kb(r.totalBytes)} | ${kb(r.visibleTextBytes)} | ${r.ratioPct.toFixed(2)}% | ${sign}${delta.toFixed(2)} pp |`
        );
      } else {
        lines.push(
          `| \`${r.path}\` | — | — | — | ${kb(r.totalBytes)} | ${kb(r.visibleTextBytes)} | ${r.ratioPct.toFixed(2)}% | — |`
        );
      }
    }
    lines.push("");
  }

  lines.push(baselineMap ? "## 2. Current HTML Size Breakdown" : "## 1. Raw HTML Size Breakdown");
  lines.push("");
  lines.push("| Route | Total HTML | Visible Text | Ratio | Next.js RSC (`__next_f`) | Class Attrs | Inline SVG (count) | JSON-LD | Other Scripts | Base64 |");
  lines.push("|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const r of rows) {
    lines.push(
      `| \`${r.path}\` | ${kb(r.totalBytes)} | ${kb(r.visibleTextBytes)} | **${r.ratioPct.toFixed(2)}%** | ${kb(r.nextFlightBytes)} (${pct(r.nextFlightBytes, r.totalBytes)}) | ${kb(r.classAttrBytes)} (${pct(r.classAttrBytes, r.totalBytes)}) | ${kb(r.inlineSvgBytes)} (${r.svgCount}) | ${kb(r.jsonLdBytes)} | ${kb(r.otherScriptBytes)} | ${kb(r.base64Bytes)} |`
    );
  }
  lines.push("");

  const belowTen = rows.filter((r) => r.ratioPct < 10);
  if (belowTen.length > 0) {
    lines.push("## 3. Notes on Pages Below 10%");
    lines.push("");
    lines.push(
      "In Next.js App Router SSR responses, the `self.__next_f` React Server Component (RSC) flight payload, `<script src>` chunk manifest, and Tailwind responsive utility classes are emitted alongside the rendered HTML. Rather than padding pages with hidden text or stripping visible content/structured data:"
    );
    lines.push("");
    for (const r of belowTen) {
      lines.push(
        `- \`${r.path}\` (**${r.ratioPct.toFixed(2)}%**, ${kb(r.visibleTextBytes)} visible text / ${kb(r.totalBytes)} HTML): Next.js \`__next_f\` payload (${kb(r.nextFlightBytes)}, ${pct(r.nextFlightBytes, r.totalBytes)}) + framework scripts (${kb(r.otherScriptBytes)}) + class attributes (${kb(r.classAttrBytes)}, ${pct(r.classAttrBytes, r.totalBytes)}) account for the majority of non-text bytes.`
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const saveBaselineIdx = args.indexOf("--save-baseline");
  const baselineIdx = args.indexOf("--baseline");
  const writeFlag = args.includes("--write");

  const saveBaselinePath = saveBaselineIdx !== -1 ? args[saveBaselineIdx + 1] : null;
  const baselinePath = baselineIdx !== -1 ? args[baselineIdx + 1] : null;

  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();
  const rows = [];

  console.log("======================================================");
  console.log(`Text-to-Code Ratio Audit: ${TEST_HOST}`);
  console.log("======================================================\n");

  for (const route of routes) {
    const res = await fetch(`${TEST_HOST}${route.path}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    if (res.status !== 200) {
      throw new Error(`Expected HTTP 200 for ${route.path}, got ${res.status}`);
    }
    const html = await res.text();
    const row = analyzeHtml(route.path, html);
    rows.push(row);
    console.log(
      `${route.path.padEnd(36)} | HTML=${kb(row.totalBytes).padStart(8)} | Text=${kb(row.visibleTextBytes).padStart(7)} | Ratio=${row.ratioPct.toFixed(2).padStart(5)}% | __next_f=${kb(row.nextFlightBytes).padStart(7)} | classes=${kb(row.classAttrBytes).padStart(7)} | svgs=${row.svgCount} (${kb(row.inlineSvgBytes)}) | jsonld=${kb(row.jsonLdBytes)}`
    );
  }

  if (saveBaselinePath) {
    fs.mkdirSync(path.dirname(saveBaselinePath), { recursive: true });
    fs.writeFileSync(saveBaselinePath, JSON.stringify(rows, null, 2));
    console.log(`\nSaved baseline snapshot to ${saveBaselinePath}`);
  }

  let baselineMap = null;
  if (baselinePath && fs.existsSync(baselinePath)) {
    const parsed = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
    baselineMap = new Map(parsed.map((item) => [item.path, item]));
  }

  if (writeFlag || !saveBaselinePath) {
    const reportPath = path.join(process.cwd(), "docs", "text-code-ratio.md");
    const md = buildMarkdownReport(rows, baselineMap);
    fs.writeFileSync(reportPath, md);
    console.log(`\nWrote report to ${reportPath}`);
  }
}

main().catch((err) => {
  console.error("❌ TEXT-CODE-RATIO FAILED:", err);
  process.exit(1);
});
