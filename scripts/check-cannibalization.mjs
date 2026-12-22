import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&nbsp;/g, " ");
}

function normalizePhrase(str) {
  return str
    .toLowerCase()
    .replace(/\b(in|for|of|the|and|&)\b/g, " ")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTagText(html, tag) {
  const regex = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  return [...html.matchAll(regex)].map((m) =>
    decodeHtml(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()
  );
}

function extractMeta(html, name) {
  const regex = new RegExp(
    `<meta\\b[^>]*name=["']${name}["'][^>]*content=["']([^"']*)["']|<meta\\b[^>]*content=["']([^"']*)["'][^>]*name=["']${name}["']`,
    "i"
  );
  const m = html.match(regex);
  return m ? decodeHtml((m[1] ?? m[2] ?? "").trim()) : "";
}

function parseKeywordMap() {
  const src = fs.readFileSync(
    path.join(process.cwd(), "src", "content", "keyword-map.ts"),
    "utf8"
  );

  const rawSection = src.split("const rawKeywordMap")[1]?.split("];")[0] || "";
  const entries = [];
  for (const block of rawSection.split(/\n\s*\{/).slice(1)) {
    const p = block.match(/path:\s*"([^"]+)"/)?.[1];
    const pk = block.match(/primaryKeyword:\s*"([^"]*)"/)?.[1] ?? "";
    const sk = block.match(/secondaryKeyword:\s*"([^"]*)"/)?.[1];
    if (p) entries.push({ path: p, primaryKeyword: pk, secondaryKeyword: sk });
  }

  const excSection = src.split("cannibalizationExceptions")[1] || "";
  const exceptions = [];
  for (const block of excSection.split(/\n\s*\{/).slice(1)) {
    const p = block.match(/path:\s*"([^"]+)"/)?.[1];
    const target = block.match(/overlapsWithPath:\s*"([^"]+)"/)?.[1];
    const reason = block.match(/reason:\s*\n?\s*"([^"]+)"/)?.[1];
    if (p && target) exceptions.push({ path: p, overlapsWithPath: target, reason });
  }

  return { entries, exceptions };
}

function checkStaticStoneConsistency() {
  const stonesSource = fs.readFileSync(
    path.join(process.cwd(), "src", "content", "stones.ts"),
    "utf8"
  );
  const stoneBlocks = stonesSource.split(/\n\s*\{\s*\n\s*slug:/).slice(1);
  assert.equal(stoneBlocks.length, 7, `Expected 7 stones in stones.ts`);
  const seenTitles = new Set();
  const seenH1s = new Set();
  for (const rawBlock of stoneBlocks) {
    const b = `slug:${rawBlock}`;
    const slug = b.match(/slug:\s*"([^"]+)"/)?.[1] || "";
    const h1 = b.match(/h1:\s*"([^"]+)"/)?.[1] || "";
    const metaTitle = b.match(/metaTitle:\s*"([^"]+)"/)?.[1] || "";
    const metaDescription = b.match(/metaDescription:\s*(?:\n\s*)?"([^"]+)"/, "m")?.[1] || "";
    assert.ok(`${metaTitle} | The Lumbini Exports`.length <= 60, `Title > 60 for ${slug}`);
    assert.ok(metaDescription.length >= 120 && metaDescription.length <= 155, `Description out of 120-155 for ${slug}`);
    assert.ok(!seenTitles.has(metaTitle.toLowerCase()), `Duplicate stone metaTitle: ${metaTitle}`);
    assert.ok(!seenH1s.has(h1.toLowerCase()), `Duplicate stone H1: ${h1}`);
    seenTitles.add(metaTitle.toLowerCase());
    seenH1s.add(h1.toLowerCase());
  }
}

async function isServerUp() {
  try {
    const res = await fetch(`${TEST_HOST}/`, { redirect: "manual" });
    return res.status === 200;
  } catch {
    return false;
  }
}

async function main() {
  checkStaticStoneConsistency();
  const { entries, exceptions } = parseKeywordMap();

  const seenKeywords = new Set();
  const targeted = entries.filter((e) => e.primaryKeyword.trim().length > 0);
  for (const item of targeted) {
    const norm = item.primaryKeyword.trim().toLowerCase();
    assert.ok(!seenKeywords.has(norm), `Duplicate primaryKeyword in keyword-map.ts: "${norm}"`);
    seenKeywords.add(norm);
  }

  const serverRunning = await isServerUp();
  if (!serverRunning) {
    console.log(
      `PASS [cannibalization-static]: ${targeted.length} unique primary keywords validated cleanly in keyword-map.ts and stones.ts (start production server on ${TEST_HOST} for HTML title/H1 cross-page check).`
    );
    return;
  }

  // Collect all HTML routes (map entries + published blog posts from sitemap)
  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`);
  const sitemapXml = await sitemapRes.text();
  const sitemapPaths = [
    ...sitemapXml.matchAll(/<loc>https:\/\/www\.thelumbiniexports\.in([^<]*)<\/loc>/g),
  ].map((m) => m[1] || "/");

  const allPaths = Array.from(
    new Set([...entries.map((e) => e.path), ...sitemapPaths])
  );

  const pageMeta = new Map();
  for (const routePath of allPaths) {
    const res = await fetch(`${TEST_HOST}${routePath}`, { redirect: "manual" });
    if (res.status !== 200) continue;
    const html = await res.text();
    const title = extractTagText(html, "title")[0] || "";
    const h1 = extractTagText(html, "h1")[0] || "";
    const desc = extractMeta(html, "description");
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    const firstPara = extractTagText(mainMatch ? mainMatch[1] : html, "p")[0] || "";
    pageMeta.set(routePath, {
      title,
      h1,
      desc,
      firstPara,
      normTitle: normalizePhrase(title),
      normH1: normalizePhrase(h1),
    });
  }

  // Home vs /granite-exporter-telangana specific verification
  const home = pageMeta.get("/");
  assert.ok(home, "Missing / page data");
  assert.ok(
    !home.normTitle.includes("granite exporter telangana") &&
      !normalizePhrase(home.desc).includes("granite exporter telangana") &&
      !home.normH1.includes("granite exporter telangana") &&
      !normalizePhrase(home.firstPara).includes("granite exporter telangana"),
    `Home page still targets "Granite Exporter in Telangana" in title/H1/meta/first paragraph`
  );

  const exporter = pageMeta.get("/granite-exporter-telangana");
  assert.ok(exporter, "Missing /granite-exporter-telangana page data");
  assert.equal(exporter.title, "Granite Exporter in Telangana | The Lumbini Exports");
  assert.equal(exporter.h1, "Granite Exporter in Telangana");

  // Cross-page title/H1 phrase cannibalization check across all pages
  const matchedExceptions = [];
  for (const owner of targeted) {
    const normKeyword = normalizePhrase(owner.primaryKeyword);
    for (const [pagePath, meta] of pageMeta.entries()) {
      if (pagePath === owner.path) continue;
      const inTitle = meta.normTitle.includes(normKeyword);
      const inH1 = meta.normH1.includes(normKeyword);
      if (inTitle || inH1) {
        const exc = exceptions.find(
          (e) => e.path === pagePath && e.overlapsWithPath === owner.path
        );
        if (exc) {
          matchedExceptions.push({
            pagePath,
            ownerPath: owner.path,
            keyword: owner.primaryKeyword,
            where: [inTitle ? "title" : "", inH1 ? "H1" : ""].filter(Boolean).join("+"),
            reason: exc.reason,
          });
        } else {
          assert.fail(
            `Keyword cannibalization: page "${pagePath}" ${
              inTitle ? `title ("${meta.title}")` : `H1 ("${meta.h1}")`
            } contains primary phrase "${owner.primaryKeyword}" owned by "${owner.path}"`
          );
        }
      }
    }
  }

  console.log(
    `PASS [cannibalization]: Checked ${pageMeta.size} live pages against ${targeted.length} primary keywords — zero unapproved title/H1 overlaps.`
  );
  if (matchedExceptions.length > 0) {
    console.log("Documented Exceptions:");
    for (const ex of matchedExceptions) {
      console.log(`  - ${ex.pagePath} (${ex.where}) vs ${ex.ownerPath} ("${ex.keyword}"): ${ex.reason}`);
    }
  }
}

main().catch((err) => {
  console.error("FAIL [check-cannibalization]:", err.message);
  process.exit(1);
});
