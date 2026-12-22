import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "in",
  "on",
  "of",
  "for",
  "to",
  "is",
  "what",
  "how",
  "vs",
]);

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

async function main() {
  const { getPublicRoutes } = loadRoutesModule();
  const testPaths = Array.from(
    new Set([...getPublicRoutes().map((r) => r.path), "/blog", "/site-map", "/non-existent-404"])
  );

  const seenTitles = new Map();
  const seenH1s = new Map();
  const failures = [];

  for (const routePath of testPaths) {
    const res = await fetch(`${TEST_HOST}${routePath}`, { redirect: "manual" });
    const html = await res.text();

    const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeHtml(titleMatch[1]).replace(/\s+/g, " ").trim() : "";

    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    if (h1Matches.length !== 1) {
      failures.push(`${routePath}: expected 1 <h1>, found ${h1Matches.length}`);
      continue;
    }

    const rawH1Inner = h1Matches[0][1];
    if (/<[a-z][\s\S]*?>/i.test(rawH1Inner)) {
      failures.push(`${routePath}: <h1> contains nested child elements`);
    }

    const h1 = decodeHtml(rawH1Inner.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (!title) failures.push(`${routePath}: missing <title>`);
    if (title.length > 60) failures.push(`${routePath}: title length ${title.length} > 60 ("${title}")`);
    if (title.length < 30) failures.push(`${routePath}: title length ${title.length} < 30 ("${title}")`);

    if (seenTitles.has(title)) {
      failures.push(`${routePath}: duplicate title "${title}" (already on ${seenTitles.get(title)})`);
    } else {
      seenTitles.set(title, routePath);
    }

    if (seenH1s.has(h1)) {
      failures.push(`${routePath}: duplicate H1 "${h1}" (already on ${seenH1s.get(h1)})`);
    } else {
      seenH1s.set(h1, routePath);
    }

    if (/^(?:About|Our|Welcome|Home)\b/i.test(h1)) {
      failures.push(`${routePath}: H1 starts with generic prefix ("${h1}")`);
    }

    const meaningful = h1
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, " ")
      .split(/\s+/)
      .filter((w) => w && !STOPWORDS.has(w))
      .slice(0, 2);

    const titleWordSet = new Set(
      title
        .toLowerCase()
        .replace(/[^a-z0-9\s]+/g, " ")
        .split(/\s+/)
        .filter(Boolean)
    );

    for (const mw of meaningful) {
      if (!titleWordSet.has(mw)) {
        failures.push(`${routePath}: title "${title}" missing meaningful H1 word "${mw}" (H1: "${h1}")`);
      }
    }
  }

  if (failures.length > 0) {
    console.error("FAIL [check-titles]:");
    for (const f of failures) console.error("  -", f);
    process.exit(1);
  }

  console.log(
    `PASS [check-titles]: Verified ${testPaths.length} routes — all titles <= 60 chars, unique titles & H1s, plain-text H1s, zero generic prefixes, H1 keywords in title.`
  );
}

main().catch((err) => {
  console.error("FAIL [check-titles]:", err);
  process.exit(1);
});
