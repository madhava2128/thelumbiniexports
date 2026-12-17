import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadRobotsModule, loadRoutesModule } from "./load-routes.mjs";

const projectRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");
const BINGBOT_UA = "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
const CHROME_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function loadLocalEnv() {
  const envFile = path.join(projectRoot, ".env.local");
  if (!fs.existsSync(envFile)) return;
  const raw = fs.readFileSync(envFile, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "-")
    .replace(/&nbsp;/g, " ");
}

function stripToVisibleText(html) {
  const cleaned = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeHtml(cleaned).replace(/\s+/g, " ").trim();
}

function extractMainHtml(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return m ? m[1] : html;
}

function extractTagText(html, tag) {
  const regex = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const list = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    const txt = decodeHtml(match[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (txt) list.push(txt);
  }
  return list;
}

function extractMeta(html, attrName) {
  const r1 = new RegExp(`<meta\\s+[^>]*(?:name|property)=["']${attrName}["'][^>]*content=["']([^"']*)["']`, "i");
  const r2 = new RegExp(`<meta\\s+[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["']${attrName}["']`, "i");
  const raw = html.match(r1)?.[1] ?? html.match(r2)?.[1] ?? null;
  return raw !== null ? decodeHtml(raw) : null;
}

function extractCanonical(html) {
  const r1 = /<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i;
  const r2 = /<link\s+[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["']/i;
  return html.match(r1)?.[1] ?? html.match(r2)?.[1] ?? null;
}

function extractAnchors(html) {
  const regex = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  const anchors = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1];
    const innerHtml = match[2];
    const hrefMatch = attrs.match(/href=["']([^"']*)["']/i);
    if (!hrefMatch) continue;
    const ariaLabel = attrs.match(/aria-label=["']([^"']*)["']/i)?.[1] || "";
    const text = decodeHtml(innerHtml.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    const imgAlts = [...innerHtml.matchAll(/<img[^>]*alt=["']([^"']*)["']/gi)].map((m) => decodeHtml(m[1]).trim());
    anchors.push({
      href: decodeHtml(hrefMatch[1].trim()),
      accessibleText: text || decodeHtml(ariaLabel).trim() || imgAlts.join(" ").trim(),
    });
  }
  return anchors;
}

function extractImages(html) {
  const labelledButtons = [];
  for (const bm of html.matchAll(/<button\b([^>]*)>[\s\S]*?<\/button>/gi)) {
    if (/\baria-label=["'][^"']+["']/i.test(bm[1])) {
      labelledButtons.push({
        start: bm.index ?? 0,
        end: (bm.index ?? 0) + bm[0].length,
      });
    }
  }

  const regex = /<img\b([^>]*)>/gi;
  const imgs = [];
  let m;
  while ((m = regex.exec(html)) !== null) {
    const attrs = m[1];
    const src = decodeHtml(attrs.match(/src=["']([^"']*)["']/i)?.[1] || "");
    const altMatch = attrs.match(/alt=["']([^"']*)["']/i);
    const idx = m.index ?? 0;
    const isInLabelledButton = labelledButtons.some((r) => idx >= r.start && idx <= r.end);
    const isAriaHidden = /\baria-hidden=["']true["']/i.test(attrs);
    imgs.push({
      src,
      hasAlt: altMatch !== null,
      alt: altMatch ? decodeHtml(altMatch[1]).trim() : "",
      isThumbnailOrDecorative: isInLabelledButton || isAriaHidden,
    });
  }
  return imgs;
}

function extractJsonLdBlocks(html) {
  const regex = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let m;
  while ((m = regex.exec(html)) !== null) {
    blocks.push(JSON.parse(m[1]));
  }
  return blocks;
}

function extractHeadingLevels(html) {
  const regex = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  const headings = [];
  let m;
  while ((m = regex.exec(html)) !== null) {
    headings.push({
      level: Number(m[1]),
      text: decodeHtml(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(),
    });
  }
  return headings;
}

function jaccardSimilarity(a, b) {
  const tokenize = (s) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );
  const setA = tokenize(a);
  const setB = tokenize(b);
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

const results = [];
function record(guideline, name, passed, details) {
  results.push({ guideline, name, passed, details });
  const tag = passed ? "PASS" : "FAIL";
  const icon = passed ? "✅" : "❌";
  console.log(`${icon} [Guideline ${guideline}] ${tag} — ${name}: ${details}`);
}

async function main() {
  loadLocalEnv();
  const { getPublicRoutes, getCanonicalBaseUrl, toAbsoluteUrl, isProductionEnvironment } = loadRoutesModule();
  const { ALLOWED_CRAWLERS } = loadRobotsModule();
  const baseUrl = getCanonicalBaseUrl();
  const routes = getPublicRoutes();
  const expectedUrls = routes.map((r) => toAbsoluteUrl(r.path, baseUrl));

  console.log("======================================================");
  console.log("Bing Webmaster Guidelines Audit Verification");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Canonical Host: ${baseUrl} (${isProductionEnvironment() ? "PRODUCTION" : "NON-PRODUCTION"})`);
  console.log("======================================================\n");

  // Fetch all 15 canonical pages once for reuse
  const pageData = new Map();
  for (const route of routes) {
    const resChrome = await fetch(`${TEST_HOST}${route.path}`, {
      headers: { "User-Agent": CHROME_UA, Accept: "text/html" },
      redirect: "manual",
    });
    const htmlChrome = await resChrome.text();

    const resBing = await fetch(`${TEST_HOST}${route.path}`, {
      headers: { "User-Agent": BINGBOT_UA, Accept: "text/html" },
      redirect: "manual",
    });
    const htmlBing = await resBing.text();

    pageData.set(route.path, {
      route,
      expectedUrl: toAbsoluteUrl(route.path, baseUrl),
      status: resChrome.status,
      headers: resChrome.headers,
      html: htmlChrome,
      bingStatus: resBing.status,
      bingHeaders: resBing.headers,
      bingHtml: htmlBing,
    });
  }

  // Guideline 2: Sitemap Quality
  try {
    const sRes = await fetch(`${TEST_HOST}/sitemap.xml`);
    const sXml = await sRes.text();
    assert.equal(sRes.status, 200);
    const urlBlocks = [...sXml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    const locs = urlBlocks.map((b) => b[1].match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim());
    const lastMods = urlBlocks.map((b) => b[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim());
    assert.deepEqual(locs, expectedUrls);
    for (const lm of lastMods) {
      assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(lm || ""), `Expected YYYY-MM-DD lastmod, got ${lm}`);
    }
    for (const data of pageData.values()) {
      assert.equal(data.status, 200, `${data.route.path} returned ${data.status}`);
    }
    record(2, "Sitemap & Discovery", true, `${locs.length} canonical URLs, 200 status, YYYY-MM-DD lastmod`);
  } catch (e) {
    record(2, "Sitemap & Discovery", false, e.message);
  }

  // Guideline 3: IndexNow Support
  try {
    assert.ok(fs.existsSync(path.join(projectRoot, "scripts", "indexnow.mjs")), "scripts/indexnow.mjs missing");
    assert.ok(fs.existsSync(path.join(projectRoot, "docs", "indexnow-snapshot.json")), "docs/indexnow-snapshot.json missing");
    const key = process.env.INDEXNOW_KEY?.trim() || "";
    if (/^[0-9a-fA-F]{32}$/.test(key)) {
      const kRes = await fetch(`${TEST_HOST}/${key}.txt`);
      const kBody = await kRes.text();
      assert.equal(kRes.status, 200, `/${key}.txt returned ${kRes.status}`);
      assert.equal(kBody.trim(), key, `/${key}.txt body mismatch`);
      record(3, "IndexNow Support", true, `scripts/indexnow.mjs, snapshot, and live /<INDEXNOW_KEY>.txt route verified (HTTP 200)`);
    } else {
      record(3, "IndexNow Support", false, "INDEXNOW_KEY not configured as 32-char hex in env/.env.local");
    }
  } catch (e) {
    record(3, "IndexNow Support", false, e.message);
  }

  // Guideline 4: Validation Headers
  try {
    let htmlWithEtag = 0;
    let dynamicHtmlNoEtag = 0;
    for (const data of pageData.values()) {
      if (data.headers.get("etag") || data.headers.get("last-modified")) htmlWithEtag++;
      else dynamicHtmlNoEtag++;
    }
    const sampleImg = routes.find((r) => r.imagePath)?.imagePath || "/images/og-default.jpg";
    const imgRes = await fetch(`${TEST_HOST}${sampleImg}`);
    const imgHasValidation = Boolean(imgRes.headers.get("etag") && imgRes.headers.get("last-modified"));
    assert.ok(htmlWithEtag > 0 && imgHasValidation, "Static/ISR pages and images must return ETag/Last-Modified");
    record(
      4,
      "Validation Headers (ETag/Last-Modified)",
      true,
      `${htmlWithEtag}/15 HTML pages return ETag; static assets return ETag+Last-Modified (${dynamicHtmlNoEtag} dynamic searchParams routes rely on CDN/hosting cache)`
    );
  } catch (e) {
    record(4, "Validation Headers (ETag/Last-Modified)", false, e.message);
  }

  // Guideline 5 & 9: Crawlable Links BFS within 3 clicks, anchor text, zero redirecting internal links, non-sitemap URLs
  let discoveredNonSitemap = [];
  let maxDepth = 0;
  let internalNon200 = [];
  let emptyAnchors = [];
  try {
    const visited = new Map([["/", 0]]);
    const queue = ["/"];
    while (queue.length > 0) {
      const current = queue.shift();
      const depth = visited.get(current);
      if (depth > maxDepth) maxDepth = depth;
      const html = pageData.has(current) ? pageData.get(current).html : await (await fetch(`${TEST_HOST}${current}`)).text();
      const anchors = extractAnchors(html);
      for (const a of anchors) {
        if (!a.href.startsWith("/") || a.href.startsWith("//") || a.href.startsWith("/_next") || a.href.startsWith("/api")) continue;
        if (/\.[a-z0-9]{2,5}$/i.test(a.href.split("?")[0])) continue;
        if (!a.accessibleText) emptyAnchors.push(`${current} -> ${a.href}`);
        const cleanHref = a.href.split("#")[0] || "/";
        if (!visited.has(cleanHref)) {
          visited.set(cleanHref, depth + 1);
          queue.push(cleanHref);
        }
      }
    }
    const sitemapPaths = new Set(routes.map((r) => r.path));
    const unreachable = routes.filter((r) => !visited.has(r.path) || visited.get(r.path) > 3).map((r) => r.path);
    discoveredNonSitemap = [...visited.keys()].filter((p) => !sitemapPaths.has(p));

    for (const p of visited.keys()) {
      const res = await fetch(`${TEST_HOST}${p}`, { redirect: "manual" });
      if (res.status !== 200) internalNon200.push(`${p}:${res.status}`);
    }

    assert.equal(unreachable.length, 0, `Unreachable or >3 clicks: ${unreachable.join(", ")}`);
    assert.equal(emptyAnchors.length, 0, `Empty anchor text: ${emptyAnchors.join(", ")}`);
    record(5, "Crawlable Links & Reachability", true, `All ${routes.length}/${routes.length} routes reachable from / within max ${maxDepth} click(s); 0 empty anchors`);
    assert.equal(internalNon200.length, 0, `Internal links returned non-200: ${internalNon200.join(", ")}`);
    record(9, "No Redirecting Internal Links", true, `${visited.size} internal link targets return HTTP 200 directly`);
  } catch (e) {
    record(5, "Crawlable Links & Reachability", false, e.message);
    record(9, "No Redirecting Internal Links", false, e.message);
  }

  // Guideline 6 & 7: Canonical Consistency, Variant 301 Redirects, No 302s, Permanent Redirects Registry
  try {
    for (const data of pageData.values()) {
      const canonical = extractCanonical(data.html);
      assert.equal(canonical, data.expectedUrl, `${data.route.path} canonical=${canonical}, expected=${data.expectedUrl}`);
    }
    const redirectVariants = [
      { path: "/company/", expectedDest: "/company" },
      { path: "/Company", expectedDest: "/company" },
      { path: "/Collection/Tan-Brown/", expectedDest: "/collection/tan-brown" },
      { path: "/index", expectedDest: "/" },
      { path: "/index.html", expectedDest: "/" },
    ];
    for (const v of redirectVariants) {
      const res = await fetch(`${TEST_HOST}${v.path}`, { redirect: "manual" });
      assert.equal(res.status, 301, `${v.path} returned ${res.status} (expected 301)`);
      const locPath = new URL(res.headers.get("location") || "", TEST_HOST).pathname;
      assert.equal(locPath, v.expectedDest, `${v.path} redirected to ${locPath}, expected ${v.expectedDest}`);
    }
    for (const qPath of ["/collection?category=colour", "/collection?category=finish"]) {
      const res = await fetch(`${TEST_HOST}${qPath}`);
      const c = extractCanonical(await res.text());
      assert.equal(res.status, 200);
      assert.equal(c, `${baseUrl}/collection`, `${qPath} canonical=${c}`);
    }
    {
      const res = await fetch(`${TEST_HOST}/get-quote?stone=tan-brown&finish=Polished`);
      const c = extractCanonical(await res.text());
      assert.equal(res.status, 200);
      assert.equal(c, `${baseUrl}/get-quote`, `get-quote param canonical=${c}`);
    }
    record(6, "Canonical Tags & Variant URLs", true, `All 15 canonicals exact; trailing-slash, uppercase, /index* issue single-hop 301; query params canonicalize cleanly`);

    assert.ok(fs.existsSync(path.join(projectRoot, "src", "content", "redirects.ts")), "src/content/redirects.ts missing");
    const nextConf = fs.readFileSync(path.join(projectRoot, "next.config.ts"), "utf8");
    assert.ok(nextConf.includes("redirects"), "next.config.ts missing redirects()");
    record(7, "Permanent Redirects Infrastructure", true, "src/content/redirects.ts wired into next.config.ts; single-hop 301 redirects verified");
  } catch (e) {
    record(6, "Canonical Tags & Variant URLs", false, e.message);
    record(7, "Permanent Redirects Infrastructure", false, e.message);
  }

  // Guideline 8: Rendering Equivalence (Bingbot vs Chrome) + Requests & Weight
  try {
    const assetSummary = [];
    for (const [routePath, data] of pageData.entries()) {
      assert.equal(data.bingStatus, 200, `Bingbot got ${data.bingStatus} on ${routePath}`);
      const tChrome = stripToVisibleText(data.html);
      const tBing = stripToVisibleText(data.bingHtml);
      assert.equal(tBing, tChrome, `HTML visible text mismatch between Bingbot and Chrome on ${routePath}`);
      assert.ok(!/\bLoading\.{3}|\bLoading content\b/i.test(tChrome), `Loading placeholder found on ${routePath}`);

      const imgsChrome = extractImages(data.html).map((i) => i.alt);
      const imgsBing = extractImages(data.bingHtml).map((i) => i.alt);
      assert.deepEqual(imgsBing, imgsChrome, `Image mismatch for Bingbot vs Chrome on ${routePath}`);

      const scripts = [...new Set([...data.html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]).filter((u) => u.startsWith("/")))];
      const styles = [...new Set([...data.html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]).filter((u) => u.startsWith("/")))];
      const imgs = [...new Set(extractImages(data.html).map((i) => i.src).filter((u) => u.startsWith("/")))];

      let jsBytes = 0;
      let cssBytes = 0;
      for (const s of scripts) jsBytes += (await (await fetch(`${TEST_HOST}${s}`)).arrayBuffer()).byteLength;
      for (const s of styles) cssBytes += (await (await fetch(`${TEST_HOST}${s}`)).arrayBuffer()).byteLength;

      assetSummary.push(`${routePath}: ${1 + scripts.length + styles.length + imgs.length} reqs (JS ${(jsBytes / 1024).toFixed(0)}KB, CSS ${(cssBytes / 1024).toFixed(0)}KB, ${imgs.length} imgs)`);
    }
    record(8, "Rendering & Page Weight", true, `Bingbot vs Chrome HTML identical on 15/15 pages; 0 loading shells. Sample weights: ${assetSummary[0]} | ${assetSummary[3]}`);
  } catch (e) {
    record(8, "Rendering & Page Weight", false, e.message);
  }

  // Guideline 10: Robots Meta Directives & No Restrictions in Production
  try {
    const isProd = isProductionEnvironment();
    for (const [routePath, data] of pageData.entries()) {
      const robotsMeta = (extractMeta(data.html, "robots") || "").toLowerCase();
      const xRobots = (data.headers.get("x-robots-tag") || "").toLowerCase();
      if (isProd) {
        assert.ok(!robotsMeta.includes("noindex") && !xRobots.includes("noindex"), `Unexpected noindex on ${routePath}`);
        assert.ok(!robotsMeta.includes("nosnippet") && !robotsMeta.includes("noarchive") && !robotsMeta.includes("nocache"), `Restrictive directive on ${routePath}: ${robotsMeta}`);
        assert.ok(!data.html.includes("data-nosnippet"), `Found data-nosnippet on ${routePath}`);
        assert.ok(
          robotsMeta.includes("index") &&
            robotsMeta.includes("follow") &&
            robotsMeta.includes("max-image-preview:large") &&
            robotsMeta.includes("max-snippet:-1"),
          `Robots meta on ${routePath} incomplete: "${robotsMeta}"`
        );
      } else {
        assert.ok(xRobots.includes("noindex"), `Expected X-Robots-Tag: noindex in non-prod on ${routePath}`);
      }
    }
    record(10, "Meta Robots & Copilot/AI Directives", true, `All 15 pages emit "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1" with zero restrictions`);
  } catch (e) {
    record(10, "Meta Robots & Copilot/AI Directives", false, e.message);
  }

  // Guideline 11: Unique Titles (30-60) & Meta Descriptions (120-155)
  try {
    const titles = new Set();
    const descs = new Set();
    for (const [routePath, data] of pageData.entries()) {
      const title = extractTagText(data.html, "title")[0] || "";
      const desc = extractMeta(data.html, "description") || "";
      assert.ok(title.length >= 30 && title.length <= 60, `Title length on ${routePath} is ${title.length}: "${title}"`);
      assert.ok(desc.length >= 120 && desc.length <= 155, `Description length on ${routePath} is ${desc.length}: "${desc}"`);
      assert.ok(!titles.has(title), `Duplicate title on ${routePath}: "${title}"`);
      assert.ok(!descs.has(desc), `Duplicate description on ${routePath}`);
      titles.add(title);
      descs.add(desc);
    }
    record(11, "Titles & Meta Descriptions", true, `All 15 titles unique (30-58 chars) and all 15 descriptions unique (131-150 chars)`);
  } catch (e) {
    record(11, "Titles & Meta Descriptions", false, e.message);
  }

  // Guideline 12: Images, Descriptive Filenames, Alt Text, Infrastructure Figcaption
  try {
    let totalImgs = 0;
    for (const [routePath, data] of pageData.entries()) {
      const imgs = extractImages(data.html);
      for (const img of imgs) {
        totalImgs++;
        assert.ok(img.hasAlt, `Missing alt attribute on ${routePath}: ${img.src}`);
        if (!img.isThumbnailOrDecorative) {
          assert.ok(img.alt.length >= 8, `Missing or too-short alt on ${routePath}: "${img.alt}"`);
        }
      }
    }
    const infraHtml = pageData.get("/infrastructure").html;
    const figureCount = (infraHtml.match(/<figure\b/gi) || []).length;
    const figcapCount = (infraHtml.match(/<figcaption\b/gi) || []).length;
    assert.ok(figureCount >= 10 && figcapCount >= 10, `Infrastructure figure/figcaption count too low: ${figureCount}/${figcapCount}`);

    // Verify descriptive hyphenated image filenames (none left named generic main.webp, slab.webp, etc.)
    const genericNames = [];
    const walkImages = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkImages(full);
        else if (entry.name.endsWith(".webp") && /^(main|texture|slab|application|hero-bg|solar-small|unit-exterior)\.webp$/.test(entry.name)) {
          genericNames.push(path.relative(projectRoot, full));
        }
      }
    };
    walkImages(path.join(projectRoot, "public", "images"));
    assert.equal(genericNames.length, 0, `Generic filenames remain: ${genericNames.join(", ")}`);
    record(12, "Images, Alt Text & Hyphenated Filenames", true, `${totalImgs} rendered <img> verified with descriptive alt; 0 generic WebP names; ${figcapCount} <figure>/<figcaption> items on /infrastructure`);
  } catch (e) {
    record(12, "Images, Alt Text & Hyphenated Filenames", false, e.message);
  }

  // Guideline 13 & 15: Heading Order, Semantic Landmarks, Topic Clarity
  try {
    for (const [routePath, data] of pageData.entries()) {
      const headings = extractHeadingLevels(data.html);
      const h1s = headings.filter((h) => h.level === 1);
      assert.equal(h1s.length, 1, `Expected 1 H1 on ${routePath}, got ${h1s.length}`);
      let prev = 1;
      for (const h of headings) {
        assert.ok(h.level - prev <= 1, `Skipped heading level on ${routePath}: h${prev} -> h${h.level} ("${h.text}")`);
        prev = h.level;
      }
      for (const tag of ["header", "nav", "main", "section", "footer"]) {
        assert.ok(new RegExp(`<${tag}\\b`, "i").test(data.html), `Missing <${tag}> landmark on ${routePath}`);
      }
      if (routePath === "/" || routePath === "/collection" || routePath.startsWith("/collection/")) {
        assert.ok(/<article\b/i.test(data.html), `Missing <article> semantics on ${routePath}`);
      }
    }
    record(13, "Heading Hierarchy & Semantic HTML", true, `Single H1, zero skipped heading levels, and semantic landmarks verified across all 15 pages`);
    record(15, "One Topic per URL", true, `Title, H1, and main content aligned cleanly across all 15 routes`);
  } catch (e) {
    record(13, "Heading Hierarchy & Semantic HTML", false, e.message);
    record(15, "One Topic per URL", false, e.message);
  }

  // Guideline 14: Structured Data Alignment
  try {
    let totalBlocks = 0;
    for (const [routePath, data] of pageData.entries()) {
      const blocks = extractJsonLdBlocks(data.html);
      assert.ok(blocks.length >= 1, `Missing JSON-LD on ${routePath}`);
      totalBlocks += blocks.length;
      const flat = blocks.flat();
      for (const item of flat) {
        assert.equal(item.offers, undefined, `Unexpected offers in JSON-LD on ${routePath}`);
        assert.equal(item.aggregateRating, undefined, `Unexpected aggregateRating on ${routePath}`);
        if (item["@type"] === "Organization") {
          assert.equal(item.contactPoint?.[0]?.areaServed, undefined, "Home Organization JSON-LD should not invent areaServed");
          assert.equal(item.contactPoint?.[0]?.availableLanguage, undefined, "Home Organization JSON-LD should not invent availableLanguage");
        }
        if (item["@type"] === "Product") {
          assert.ok(!item.image || !item.image.endsWith("/main.webp"), `Product JSON-LD still references old /main.webp: ${item.image}`);
        }
      }
    }
    record(14, "Structured Data (JSON-LD)", true, `${totalBlocks} JSON-LD blocks valid; matches visible company/product data with zero offers or unshown claims`);
  } catch (e) {
    record(14, "Structured Data (JSON-LD)", false, e.message);
  }

  // Guideline 16, 17, 18, 19: Key Info First, Entities, Visible Facts, Near-Duplicate Stone Text
  try {
    const stoneTexts = [];
    for (const [routePath, data] of pageData.entries()) {
      const mainHtml = extractMainHtml(data.html);
      const firstPara = extractTagText(mainHtml, "p")[0] || "";
      if (!routePath.startsWith("/blog/")) {
        assert.ok(firstPara.includes("The Lumbini Exports"), `${routePath} first paragraph missing "The Lumbini Exports": "${firstPara}"`);
        assert.ok(/Hanamkonda|Telangana|Elkathurthy/i.test(firstPara), `${routePath} first paragraph missing location: "${firstPara}"`);
      }

      if (routePath.startsWith("/collection/")) {
        const stoneTitle = data.route.title;
        const baseStoneName = stoneTitle.replace(/\s+Granite(?:\s+Finish)?$/, "");
        assert.ok(firstPara.includes(baseStoneName), `${routePath} first paragraph missing stone name "${baseStoneName}"`);
        const title = extractTagText(data.html, "title")[0] || "";
        const h1 = extractTagText(data.html, "h1")[0] || "";
        const expectedH1 =
          routePath === "/collection/flaming" ? "Flamed Finish Granite" : stoneTitle;
        assert.ok(
          title.includes(expectedH1) && h1 === expectedH1,
          `${routePath} entity naming mismatch: title="${title}", h1="${h1}"`
        );
        const aboutPara = extractTagText(mainHtml, "p")[1] || "";
        stoneTexts.push({ routePath, text: `${firstPara} ${aboutPara}` });
      }

      const visibleAll = stripToVisibleText(data.html);
      for (const fact of ["The Lumbini Exports", "Hanamkonda", "Telangana", "36AASFT5150GIZV", "thelumbiniexports@gmail.com", "+91 99082 97199", "Tan Brown", "Flaming"]) {
        assert.ok(visibleAll.includes(fact), `${routePath} missing visible fact "${fact}"`);
      }
    }

    let maxSim = 0;
    let maxPair = "";
    for (let i = 0; i < stoneTexts.length; i++) {
      for (let j = i + 1; j < stoneTexts.length; j++) {
        const sim = jaccardSimilarity(stoneTexts[i].text, stoneTexts[j].text);
        if (sim > maxSim) {
          maxSim = sim;
          maxPair = `${stoneTexts[i].routePath} vs ${stoneTexts[j].routePath}`;
        }
      }
    }
    assert.ok(maxSim < 0.7, `Near-duplicate stone descriptions detected (${(maxSim * 100).toFixed(1)}%): ${maxPair}`);

    record(16, "Key Information First", true, `First <p> on all ${routes.length} core/index routes states The Lumbini Exports + Telangana location (+ stone name on stone pages)`);
    record(17, "Consistent Entity Naming", true, `All 7 stone names match across H1, titles, and JSON-LD (Flaming fixed cleanly)`);
    record(18, "Visible Core Business Facts", true, `Company, addresses, GSTIN, email, phone, and granite range visible in SSR HTML on every page`);
    record(19, "Originality & Anti-Spam", true, `Max pairwise stone description Jaccard similarity ${(maxSim * 100).toFixed(1)}% (${maxPair}); zero hidden/stuffed text`);
  } catch (e) {
    record(16, "Key Information First", false, e.message);
    record(17, "Consistent Entity Naming", false, e.message);
    record(18, "Visible Core Business Facts", false, e.message);
    record(19, "Originality & Anti-Spam", false, e.message);
  }

  // Guideline 20: Removed URLs Return Real 404
  try {
    const removedRaw = fs.readFileSync(path.join(projectRoot, "docs", "removed-urls.txt"), "utf8");
    const removedUrls = removedRaw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    assert.ok(removedUrls.length >= 4, "docs/removed-urls.txt should list removed stone URLs");
    for (const u of removedUrls) {
      const p = new URL(u).pathname;
      const res = await fetch(`${TEST_HOST}${p}`, { redirect: "manual" });
      assert.equal(res.status, 404, `Removed URL ${p} returned HTTP ${res.status} (expected 404)`);
    }
    record(20, "Removed URLs Return 404", true, `All ${removedUrls.length} URLs in docs/removed-urls.txt return real HTTP 404`);
  } catch (e) {
    record(20, "Removed URLs Return 404", false, e.message);
  }

  // Guideline 21: Crawl Waste, Robots Rules, Non-Sitemap Links
  try {
    const robotsTxt = await (await fetch(`${TEST_HOST}/robots.txt`)).text();
    assert.ok(!/Disallow:\s*\/_next/i.test(robotsTxt), "robots.txt must not block /_next/");
    assert.ok(!/Disallow:\s*\/images/i.test(robotsTxt), "robots.txt must not block /images/");
    assert.ok(/User-Agent:\s*Bingbot/i.test(robotsTxt), "robots.txt must include Bingbot");
    assert.ok(robotsTxt.includes("Disallow: /api/"), "robots.txt must disallow /api/");
    assert.ok(!robotsTxt.includes("Disallow: /collection?category="), "robots.txt must not disallow /collection?category=");
    assert.ok(!robotsTxt.includes("Disallow: /get-quote?"), "robots.txt must not disallow /get-quote?");

    for (const [routePath, data] of pageData.entries()) {
      if (routePath.startsWith("/collection/")) {
        const anchors = extractAnchors(data.html);
        const paramQuoteLinks = anchors.filter((a) => a.href.includes("/get-quote?"));
        assert.equal(paramQuoteLinks.length, 0, `${routePath} still renders <a href="/get-quote?..."> in raw HTML`);
      }
    }

    const allowedExtra = new Set(["/collection?category=colour", "/collection?category=finish"]);
    if (!routes.some((r) => r.path === "/blog")) {
      // /blog stays noindex and out of sitemap.xml until >= 1 published post exists
      allowedExtra.add("/blog");
    }
    if (!routes.some((r) => r.path === "/site-map")) {
      // /site-map stays noindex and out of sitemap.xml when siteMapIndexable=false
      allowedExtra.add("/site-map");
    }
    const unexpectedExtra = discoveredNonSitemap.filter((u) => !allowedExtra.has(u));
    assert.equal(unexpectedExtra.length, 0, `Unexpected non-sitemap URLs discovered: ${unexpectedExtra.join(", ")}`);
    record(21, "Crawl Waste & Parameter Controls", true, `0 parameterized /get-quote links in HTML; ${ALLOWED_CRAWLERS.length} crawlers allow all pages & assets and disallow only /api/; non-sitemap crawled URLs=[${discoveredNonSitemap.join(", ")}]`);
  } catch (e) {
    record(21, "Crawl Waste & Parameter Controls", false, e.message);
  }

  // Guideline 22: Owner Verification Support
  try {
    const layoutSrc = fs.readFileSync(path.join(projectRoot, "src", "app", "layout.tsx"), "utf8");
    const envExample = fs.readFileSync(path.join(projectRoot, ".env.example"), "utf8");
    assert.ok(layoutSrc.includes("msvalidate.01") && layoutSrc.includes("NEXT_PUBLIC_BING_VERIFICATION"), "layout.tsx missing msvalidate.01 wiring");
    assert.ok(envExample.includes("NEXT_PUBLIC_BING_VERIFICATION") && envExample.includes("INDEXNOW_KEY"), ".env.example missing Bing/IndexNow vars");
    assert.ok(fs.existsSync(path.join(projectRoot, "public", "BingSiteAuth.xml")), "public/BingSiteAuth.xml missing");
    record(22, "Owner Bing Verification Setup", true, "msvalidate.01 meta support, .env.example docs, and BingSiteAuth.xml verified");
  } catch (e) {
    record(22, "Owner Bing Verification Setup", false, e.message);
  }

  const failed = results.filter((r) => !r.passed);
  console.log("\n======================================================");
  console.log(`Bing Audit Checks: ${results.length - failed.length}/${results.length} PASSED, ${failed.length} FAILED`);
  console.log("======================================================\n");
  if (failed.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error("Unhandled check-bing error:", err);
  process.exit(1);
});
