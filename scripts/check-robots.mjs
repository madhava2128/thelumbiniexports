import assert from "node:assert/strict";
import { loadRobotsModule, loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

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

/**
 * Evaluates longest-prefix path allowance within a specific robots.txt group (RFC 9309).
 */
function isPathAllowedForGroup(group, pathname) {
  let bestRule = null;
  let bestLen = -1;

  for (const rule of group.allows) {
    if (rule && pathname.startsWith(rule) && rule.length > bestLen) {
      bestLen = rule.length;
      bestRule = "allow";
    }
  }
  for (const rule of group.disallows) {
    if (rule && pathname.startsWith(rule) && rule.length >= bestLen) {
      bestLen = rule.length;
      bestRule = "disallow";
    }
  }
  return bestRule !== "disallow";
}

async function runProductionChecks(body, ALLOWED_CRAWLERS) {
  const { groups, sitemaps } = parseRobotsTxt(body);

  // b) Sitemap line exists, is https on www host, and resolves to valid 200 XML
  assert.ok(sitemaps.length >= 1, "robots.txt must include a Sitemap line in production");
  assert.equal(sitemaps.length, 1, `Expected 1 Sitemap line, found ${sitemaps.length}`);
  const sitemapUrl = sitemaps[0];
  assert.ok(
    sitemapUrl === "https://www.thelumbiniexports.in/sitemap.xml",
    `Expected Sitemap URL on https://www.thelumbiniexports.in/sitemap.xml, got "${sitemapUrl}"`
  );

  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200, `/sitemap.xml returned HTTP ${sitemapRes.status}`);
  const sitemapXml = await sitemapRes.text();
  assert.ok(
    sitemapXml.includes("<?xml") && sitemapXml.includes("<urlset") && sitemapXml.includes("</urlset>"),
    "Sitemap response must be valid XML"
  );
  console.log(`✅ b) Sitemap directive "${sitemapUrl}" verified (HTTP 200 valid XML)`);

  // c) Verify default '*' group and each explicit crawler group (exactly one group per UA)
  const expectedAgents = ["*", ...ALLOWED_CRAWLERS];
  const groupByAgent = new Map();

  for (const g of groups) {
    assert.equal(g.crawlDelays.length, 0, `Found unexpected Crawl-delay for ${g.userAgents.join(", ")}`);
    for (const ua of g.userAgents) {
      assert.ok(!groupByAgent.has(ua), `Duplicate User-agent group found for "${ua}"`);
      groupByAgent.set(ua, g);
    }
  }

  for (const agent of expectedAgents) {
    const group = groupByAgent.get(agent);
    assert.ok(group, `Missing robots.txt group for User-agent: ${agent}`);
    assert.ok(group.allows.includes("/"), `User-agent ${agent} missing Allow: /`);
    assert.ok(group.disallows.includes("/api/"), `User-agent ${agent} missing Disallow: /api/`);
    assert.equal(
      isPathAllowedForGroup(group, "/api/quote"),
      false,
      `/api/quote should be disallowed for User-agent: ${agent}`
    );
    assert.equal(
      isPathAllowedForGroup(group, "/collection/tan-brown"),
      true,
      `/collection/tan-brown should be allowed for User-agent: ${agent}`
    );
  }
  console.log(`✅ c & e) All ${expectedAgents.length} groups verified (Allow: /, Disallow: /api/, /api/quote blocked, zero duplicates)`);

  // d & f) Request Home, Stone page, and /sitemap.xml with each crawler User-Agent
  for (const agent of ALLOWED_CRAWLERS) {
    for (const testPath of ["/", "/collection/tan-brown", "/sitemap.xml"]) {
      const res = await fetch(`${TEST_HOST}${testPath}`, {
        headers: { "User-Agent": agent },
      });
      assert.equal(
        res.status,
        200,
        `Request to ${testPath} with User-Agent "${agent}" returned HTTP ${res.status}`
      );

      const xRobots = res.headers.get("x-robots-tag") || "";
      assert.equal(
        /noindex/i.test(xRobots),
        false,
        `Unexpected X-Robots-Tag: noindex on ${testPath} in production mode: "${xRobots}"`
      );

      const payload = await res.text();
      if (testPath === "/sitemap.xml") {
        assert.ok(payload.includes("<urlset"), `Invalid sitemap XML for UA "${agent}"`);
      } else {
        assert.ok(
          payload.includes("<html") && payload.includes("<h1") && payload.length > 2000,
          `Empty or challenge response on ${testPath} for UA "${agent}" (len=${payload.length})`
        );
      }
    }
  }
  console.log(`✅ d & f) All ${ALLOWED_CRAWLERS.length} crawlers received HTTP 200 full content on /, /collection/tan-brown, and /sitemap.xml with no X-Robots-Tag: noindex`);
}

async function runNonProductionChecks(body) {
  const { groups, sitemaps } = parseRobotsTxt(body);
  assert.equal(sitemaps.length, 0, `Non-production robots.txt must omit Sitemap line, got: ${sitemaps.join(", ")}`);
  assert.equal(groups.length, 1, `Non-production robots.txt should have only User-agent: *, got ${groups.length} groups`);
  assert.deepEqual(groups[0].userAgents, ["*"]);
  assert.ok(groups[0].disallows.includes("/"), "Non-production robots.txt must include Disallow: /");
  assert.equal(groups[0].allows.length, 0, "Non-production robots.txt must not contain Allow directives");
  console.log("✅ Non-production robots.txt blocks everything (User-agent: * / Disallow: /) and omits Sitemap");

  const pathsToCheck = ["/", "/company", "/collection", "/collection/tan-brown", "/get-quote", "/site-map", "/sitemap.xml", "/robots.txt"];
  for (const p of pathsToCheck) {
    const res = await fetch(`${TEST_HOST}${p}`);
    const xRobots = res.headers.get("x-robots-tag") || "";
    assert.ok(
      /noindex/i.test(xRobots),
      `Expected X-Robots-Tag: noindex on non-production ${p}, got "${xRobots}"`
    );
  }
  console.log(`✅ All ${pathsToCheck.length} non-production routes/responses include header X-Robots-Tag: noindex`);
}

async function main() {
  const { ALLOWED_CRAWLERS } = loadRobotsModule();
  const { isProductionEnvironment, getCanonicalBaseUrl } = loadRoutesModule();
  const isProd = isProductionEnvironment();
  const siteUrl = getCanonicalBaseUrl();

  console.log("======================================================");
  console.log("Robots.txt & Crawler Accessibility Check");
  console.log(`Target Server: ${TEST_HOST}`);
  console.log(`NEXT_PUBLIC_SITE_URL: ${siteUrl} (${isProd ? "PRODUCTION" : "NON-PRODUCTION"})`);
  console.log("======================================================\n");

  // a) Fetch /robots.txt and verify status, Content-Type, UTF-8, byte size
  const res = await fetch(`${TEST_HOST}/robots.txt`);
  assert.equal(res.status, 200, `/robots.txt returned HTTP ${res.status}`);
  const contentType = res.headers.get("content-type") || "";
  assert.ok(
    contentType.toLowerCase().includes("text/plain") &&
      contentType.toLowerCase().includes("charset=utf-8"),
    `Expected Content-Type text/plain; charset=utf-8, got "${contentType}"`
  );
  const body = await res.text();
  assert.ok(!body.startsWith("\uFEFF"), "robots.txt must not contain a UTF-8 BOM");
  const byteSize = Buffer.byteLength(body, "utf8");

  console.log(`Status: ${res.status}`);
  console.log(`Content-Type: ${contentType}`);
  console.log(`Size: ${byteSize} bytes\n`);
  console.log("--- /robots.txt ---");
  console.log(body.trimEnd());
  console.log("-------------------\n");

  if (isProd) {
    await runProductionChecks(body, ALLOWED_CRAWLERS);
  } else {
    await runNonProductionChecks(body);
  }

  console.log("\n======================================================");
  console.log("ALL ROBOTS CHECKS PASSED!");
  console.log("======================================================\n");
}

main().catch((err) => {
  console.error("❌ ROBOTS CHECK FAILED:", err);
  process.exit(1);
});
