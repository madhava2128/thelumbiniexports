import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import robotsParser from "robots-parser";
import { loadRobotsModule, loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");
const REPO_ROOT = path.resolve(import.meta.dirname, "..");

const BINGBOT_UA = "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/**
 * Parses robots.txt text into `{ groups, sitemaps }`.
 * Each group tracks `{ userAgents, allows, disallows, crawlDelays }`.
 */
function parseRobotsTxt(text) {
  const lines = text.split(/\r?\n/);
  const groups = [];
  const sitemaps = [];
  let currentGroup = null;
  let lastWasDirective = false;

  for (const rawLine of lines) {
    const cleaned = rawLine.replace(/#.*$/, "").trim();
    if (!cleaned) {
      currentGroup = null;
      lastWasDirective = false;
      continue;
    }

    const colonIdx = cleaned.indexOf(":");
    assert.ok(colonIdx > 0, `Invalid robots.txt line (expected key: value): "${rawLine}"`);

    const key = cleaned.slice(0, colonIdx).trim().toLowerCase();
    const value = cleaned.slice(colonIdx + 1).trim();

    if (key === "user-agent") {
      if (!currentGroup || lastWasDirective) {
        currentGroup = {
          userAgents: [],
          allows: [],
          disallows: [],
          crawlDelays: [],
        };
        groups.push(currentGroup);
      }
      currentGroup.userAgents.push(value);
      lastWasDirective = false;
    } else if (key === "allow") {
      assert.ok(currentGroup, `Allow directive outside User-agent group: "${rawLine}"`);
      currentGroup.allows.push(value);
      lastWasDirective = true;
    } else if (key === "disallow") {
      assert.ok(currentGroup, `Disallow directive outside User-agent group: "${rawLine}"`);
      currentGroup.disallows.push(value);
      lastWasDirective = true;
    } else if (key === "crawl-delay") {
      assert.ok(currentGroup, `Crawl-delay directive outside User-agent group: "${rawLine}"`);
      currentGroup.crawlDelays.push(value);
      lastWasDirective = true;
    } else if (key === "sitemap") {
      sitemaps.push(value);
    } else {
      assert.fail(`Unsupported robots.txt directive "${key}" in line: "${rawLine}"`);
    }
  }

  return { groups, sitemaps };
}

function getRegisteredImagePaths() {
  const imagesTs = fs.readFileSync(path.join(REPO_ROOT, "src", "content", "images.ts"), "utf8");
  const srcs = [...imagesTs.matchAll(/src:\s*"([^"]+)"/g)].map((m) => m[1]);
  return [...new Set([...srcs, "/brand/logo.png", "/brand/logo-light.png"])];
}

function getIndexNowKeyPaths() {
  const paths = [];
  const publicDir = path.join(REPO_ROOT, "public");
  if (fs.existsSync(publicDir)) {
    for (const file of fs.readdirSync(publicDir)) {
      if (/^[0-9a-f]{32}\.txt$/i.test(file)) {
        paths.push(`/${file}`);
      }
    }
  }
  const envLocal = path.join(REPO_ROOT, ".env.local");
  if (fs.existsSync(envLocal)) {
    const text = fs.readFileSync(envLocal, "utf8");
    const match = text.match(/^INDEXNOW_KEY=["']?([0-9a-f]{32})["']?/im);
    if (match) {
      const p = `/${match[1]}.txt`;
      if (!paths.includes(p)) paths.push(p);
    }
  }
  return paths;
}

function hasNoIndexMeta(html) {
  const m1 = html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i);
  const m2 = html.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']robots["']/i);
  const content = (m1?.[1] || m2?.[1] || "").trim();
  return /noindex/i.test(content);
}

async function fetchNoRedirect(url, userAgent) {
  const res = await fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": userAgent },
  });
  const buf = Buffer.from(await res.arrayBuffer());
  const text = buf.toString("utf8");
  return {
    status: res.status,
    contentType: res.headers.get("content-type") || "",
    xRobots: res.headers.get("x-robots-tag") || "",
    location: res.headers.get("location") || "",
    text,
    bytes: buf.length,
  };
}

async function runProductionChecks(body, ALLOWED_CRAWLERS, canonicalProdOrigin) {
  const { groups, sitemaps } = parseRobotsTxt(body);

  // b) Sitemap line exists, is https on www host, and resolves to valid 200 XML
  assert.ok(sitemaps.length >= 1, "robots.txt must include a Sitemap line in production");
  assert.equal(sitemaps.length, 1, `Expected 1 Sitemap line, found ${sitemaps.length}`);
  const sitemapUrl = sitemaps[0];
  assert.equal(
    sitemapUrl,
    `${canonicalProdOrigin}/sitemap.xml`,
    `Expected Sitemap URL "${canonicalProdOrigin}/sitemap.xml", got "${sitemapUrl}"`
  );

  const sitemapRes = await fetchNoRedirect(`${TEST_HOST}/sitemap.xml`, BINGBOT_UA);
  assert.equal(sitemapRes.status, 200, `/sitemap.xml returned HTTP ${sitemapRes.status}`);
  assert.ok(
    sitemapRes.text.includes("<?xml") &&
      sitemapRes.text.includes("<urlset") &&
      sitemapRes.text.includes("</urlset>"),
    "Sitemap response must be valid XML"
  );
  console.log(`✅ b) Sitemap directive "${sitemapUrl}" verified (HTTP 200 valid XML)`);

  // c) Verify default '*' group and each explicit crawler group (exactly one group per UA, only Disallow: /api/)
  const expectedAgents = ["*", ...ALLOWED_CRAWLERS];
  const groupByAgent = new Map();

  for (const g of groups) {
    assert.equal(
      g.crawlDelays.length,
      0,
      `Found unexpected Crawl-delay for ${g.userAgents.join(", ")}`
    );
    for (const ua of g.userAgents) {
      assert.ok(!groupByAgent.has(ua), `Duplicate User-agent group found for "${ua}"`);
      groupByAgent.set(ua, g);
    }
  }

  for (const agent of expectedAgents) {
    const group = groupByAgent.get(agent);
    assert.ok(group, `Missing robots.txt group for User-agent: ${agent}`);
    assert.deepEqual(
      group.allows,
      ["/"],
      `User-agent "${agent}" must have Allow: / only, got [${group.allows.join(", ")}]`
    );
    assert.deepEqual(
      group.disallows,
      ["/api/"],
      `User-agent "${agent}" must disallow ONLY /api/, got [${group.disallows.join(", ")}]`
    );
  }
  console.log(
    `✅ c) All ${expectedAgents.length} crawler groups have Allow: / and Disallow: /api/ only (zero duplicate groups)`
  );

  // d) Collect complete Bingbot URL test set and evaluate with standards-compliant robots-parser
  const sitemapPaths = [...sitemapRes.text.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(
    (m) => new URL(m[1].trim()).pathname || "/"
  );
  const homeResp = await fetchNoRedirect(`${TEST_HOST}/`, BINGBOT_UA);
  assert.equal(homeResp.status, 200, `Home page returned HTTP ${homeResp.status}`);

  const jsSample = [
    ...new Set(
      [...homeResp.text.matchAll(/["'](\/_next\/static\/[^"']+\.js)["']/g)].map((m) => m[1])
    ),
  ].slice(0, 3);
  const cssSample = [
    ...new Set(
      [...homeResp.text.matchAll(/["'](\/_next\/static\/[^"']+\.css)["']/g)].map((m) => m[1])
    ),
  ].slice(0, 2);
  const nextImageSample = [
    ...new Set(
      [...homeResp.text.matchAll(/\/_next\/image\?url=[^"'\s,>]+/g)].map((m) =>
        m[0].replace(/&amp;/g, "&")
      )
    ),
  ].slice(0, 2);
  assert.ok(jsSample.length > 0, "Expected at least one /_next/static JS chunk on Home");
  assert.ok(cssSample.length > 0, "Expected at least one /_next/static CSS chunk on Home");
  assert.ok(nextImageSample.length > 0, "Expected at least one /_next/image URL on Home");

  const iconManifestPaths = [
    "/favicon.ico",
    "/favicon.png",
    "/favicon.svg",
    "/apple-touch-icon.png",
    "/icon.png",
    "/apple-icon.png",
    "/opengraph-image.png",
    "/twitter-image.png",
    "/manifest.webmanifest",
  ];
  const imagePaths = getRegisteredImagePaths();
  const indexNowPaths = getIndexNowKeyPaths();

  const shouldAllowPaths = [
    ...sitemapPaths,
    "/sitemap.xml",
    "/robots.txt",
    ...jsSample,
    ...cssSample,
    ...nextImageSample,
    ...imagePaths,
    ...iconManifestPaths,
    ...indexNowPaths,
    "/collection?category=colour",
    "/get-quote?stone=tan-brown",
  ];

  const parser = robotsParser(`${canonicalProdOrigin}/robots.txt`, body);

  console.log("\n--- robots-parser Decision Table (User-Agent: bingbot) ---");
  for (const p of [...shouldAllowPaths, "/api/quote"]) {
    const absUrl = `${canonicalProdOrigin}${p}`;
    const allowed = parser.isAllowed(absUrl, "bingbot");
    const ruleLine = parser.getMatchingLineNumber(absUrl, "bingbot");
    const expectBlocked = p === "/api/quote";
    const statusLabel = allowed ? "ALLOWED" : "BLOCKED";
    console.log(`  ${statusLabel.padEnd(7)} | ${p} | ruleLine=${ruleLine}`);

    if (expectBlocked) {
      assert.equal(allowed, false, `Expected /api/quote to be blocked by Disallow: /api/`);
    } else {
      assert.equal(allowed, true, `Bingbot is disallowed by robots.txt on "${p}" (line ${ruleLine})`);
    }
  }
  console.log(
    `✅ d) robots-parser confirmed Bingbot ALLOWED on all ${shouldAllowPaths.length} URLs & assets, BLOCKED only on /api/quote`
  );

  // e) HTTP parity check: Bingbot UA vs Browser UA (no redirects, 200 OK, no X-Robots-Tag / noindex)
  console.log("\n--- Bingbot vs Browser HTTP Parity Checks ---");
  for (const p of shouldAllowPaths) {
    const bing = await fetchNoRedirect(`${TEST_HOST}${p}`, BINGBOT_UA);
    const browser = await fetchNoRedirect(`${TEST_HOST}${p}`, BROWSER_UA);

    assert.equal(
      bing.status,
      200,
      `Bingbot received HTTP ${bing.status} (redirect="${bing.location}") for ${p}`
    );
    assert.equal(
      browser.status,
      200,
      `Browser received HTTP ${browser.status} for ${p}`
    );
    assert.equal(
      bing.status,
      browser.status,
      `Status mismatch on ${p}: Bingbot=${bing.status}, Browser=${browser.status}`
    );
    assert.equal(
      /noindex/i.test(bing.xRobots),
      false,
      `Unexpected X-Robots-Tag: noindex for Bingbot on ${p}: "${bing.xRobots}"`
    );

    if (bing.contentType.toLowerCase().includes("text/html")) {
      assert.equal(
        hasNoIndexMeta(bing.text),
        false,
        `Unexpected <meta name="robots" content="noindex"> for Bingbot on ${p}`
      );
      const bingTitle = bing.text.match(/<title>([^<]*)<\/title>/i)?.[1] || "";
      const browserTitle = browser.text.match(/<title>([^<]*)<\/title>/i)?.[1] || "";
      assert.equal(
        bingTitle,
        browserTitle,
        `HTML <title> differed for Bingbot vs Browser on ${p}`
      );
      assert.ok(
        bing.text.includes("<h1") && bing.bytes > 2000,
        `Unexpectedly small or empty HTML payload for Bingbot on ${p} (${bing.bytes} bytes)`
      );
    }
  }

  // Verify /api/quote returns 405 Method Not Allowed on GET for both Bingbot & Browser
  const apiBing = await fetchNoRedirect(`${TEST_HOST}/api/quote`, BINGBOT_UA);
  const apiBrowser = await fetchNoRedirect(`${TEST_HOST}/api/quote`, BROWSER_UA);
  assert.equal(apiBing.status, 405, `Expected GET /api/quote to return 405 for Bingbot, got ${apiBing.status}`);
  assert.equal(apiBing.status, apiBrowser.status, "/api/quote GET status differed between Bingbot and Browser");

  console.log(
    `✅ e) All ${shouldAllowPaths.length} URLs returned HTTP 200 identically for Bingbot and Browser (zero X-Robots-Tag/noindex, /api/quote GET=405)`
  );

  // f) Verify all ALLOWED_CRAWLERS receive HTTP 200 on core entrypoints without challenge or noindex
  for (const agent of ALLOWED_CRAWLERS) {
    for (const testPath of ["/", "/collection/tan-brown", "/sitemap.xml"]) {
      const resp = await fetchNoRedirect(`${TEST_HOST}${testPath}`, agent);
      assert.equal(resp.status, 200, `${testPath} with UA "${agent}" returned HTTP ${resp.status}`);
      assert.equal(/noindex/i.test(resp.xRobots), false, `Unexpected noindex for UA "${agent}" on ${testPath}`);
    }
  }
  console.log(
    `✅ f) All ${ALLOWED_CRAWLERS.length} allowed crawler User-Agents verified on /, /collection/tan-brown, and /sitemap.xml`
  );
}

async function runNonProductionChecks(body) {
  const { groups, sitemaps } = parseRobotsTxt(body);
  assert.equal(sitemaps.length, 0, `Non-production robots.txt must omit Sitemap line, got: ${sitemaps.join(", ")}`);
  assert.equal(groups.length, 1, `Non-production robots.txt should have only User-agent: *, got ${groups.length} groups`);
  assert.deepEqual(groups[0].userAgents, ["*"]);
  assert.ok(groups[0].disallows.includes("/"), "Non-production robots.txt must include Disallow: /");
  assert.equal(groups[0].allows.length, 0, "Non-production robots.txt must not contain Allow directives");
  console.log("✅ Non-production robots.txt blocks everything (User-agent: * / Disallow: /) and omits Sitemap");

  const pathsToCheck = [
    "/",
    "/company",
    "/collection",
    "/collection/tan-brown",
    "/get-quote",
    "/site-map",
    "/sitemap.xml",
    "/robots.txt",
  ];
  for (const p of pathsToCheck) {
    const res = await fetchNoRedirect(`${TEST_HOST}${p}`, BINGBOT_UA);
    assert.ok(
      /noindex/i.test(res.xRobots),
      `Expected X-Robots-Tag: noindex on non-production ${p}, got "${res.xRobots}"`
    );
  }
  console.log(`✅ All ${pathsToCheck.length} non-production routes/responses include header X-Robots-Tag: noindex`);
}

async function main() {
  const { ALLOWED_CRAWLERS } = loadRobotsModule();
  const { isProductionEnvironment, getCanonicalBaseUrl, PRODUCTION_WWW_HOST } = loadRoutesModule();
  const isProd = isProductionEnvironment();
  const siteUrl = getCanonicalBaseUrl();

  console.log("======================================================");
  console.log("Robots.txt & Bingbot Crawlability Verification");
  console.log(`Target Server: ${TEST_HOST}`);
  console.log(`NEXT_PUBLIC_SITE_URL: ${siteUrl} (${isProd ? "PRODUCTION" : "NON-PRODUCTION"})`);
  console.log("======================================================\n");

  // a) Fetch /robots.txt directly without following redirects and verify 200 text/plain
  const res = await fetchNoRedirect(`${TEST_HOST}/robots.txt`, BINGBOT_UA);
  assert.equal(
    res.status,
    200,
    `/robots.txt returned HTTP ${res.status} (location="${res.location}") — must return 200 without redirect`
  );
  assert.ok(
    res.contentType.toLowerCase().startsWith("text/plain"),
    `Expected Content-Type text/plain, got "${res.contentType}"`
  );
  assert.ok(!res.text.startsWith("\uFEFF"), "robots.txt must not contain a UTF-8 BOM");

  console.log(`Status: ${res.status}`);
  console.log(`Content-Type: ${res.contentType}`);
  console.log(`Size: ${res.bytes} bytes\n`);
  console.log("--- /robots.txt ---");
  console.log(res.text.trimEnd());
  console.log("-------------------\n");

  if (isProd) {
    await runProductionChecks(res.text, ALLOWED_CRAWLERS, PRODUCTION_WWW_HOST);
  } else {
    await runNonProductionChecks(res.text);
  }

  console.log("\n======================================================");
  console.log("ALL ROBOTS CHECKS PASSED!");
  console.log("======================================================\n");
}

main().catch((err) => {
  console.error("❌ ROBOTS CHECK FAILED:", err);
  process.exit(1);
});
