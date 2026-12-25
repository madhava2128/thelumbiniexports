import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const HERO_MEDIA_DIR = path.join(REPO_ROOT, "public", "media", "hero");
const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

const MEDIA_LIMITS = [
  { file: "hero-desktop.mp4", maxBytes: 6 * 1024 * 1024, label: "6 MB" },
  { file: "hero-desktop.webm", maxBytes: 5 * 1024 * 1024, label: "5 MB" },
  { file: "hero-mobile.mp4", maxBytes: 3 * 1024 * 1024, label: "3 MB" },
  { file: "hero-poster-desktop.webp", maxBytes: 150 * 1024, label: "150 KB" },
  { file: "hero-poster-mobile.webp", maxBytes: 150 * 1024, label: "150 KB" },
];

async function getHomeHtml() {
  try {
    const res = await fetch(`${TEST_HOST}/`, { headers: { Accept: "text/html" } });
    if (res.status === 200) {
      return { source: `${TEST_HOST}/`, html: await res.text() };
    }
  } catch {
    // Fall back to static build output when no server is listening
  }

  const builtHtmlCandidates = [
    path.join(REPO_ROOT, ".next", "server", "app", "index.html"),
    path.join(REPO_ROOT, ".next", "server", "app", "page.html"),
  ];
  for (const candidate of builtHtmlCandidates) {
    if (fs.existsSync(candidate)) {
      return { source: path.relative(REPO_ROOT, candidate), html: fs.readFileSync(candidate, "utf8") };
    }
  }

  throw new Error(
    `Could not fetch ${TEST_HOST}/ and no built HTML found in .next/server/app/. Start the server or run next build first.`
  );
}

async function main() {
  console.log("======================================================");
  console.log("Hero Media & Markup Verification (scripts/check-hero.mjs)");
  console.log("======================================================\n");

  // 1. Verify all hero media files exist and are under their size limits
  for (const spec of MEDIA_LIMITS) {
    const fullPath = path.join(HERO_MEDIA_DIR, spec.file);
    assert.ok(fs.existsSync(fullPath), `Missing required hero media file: public/media/hero/${spec.file}`);
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 0, `Hero media file is empty: public/media/hero/${spec.file}`);
    assert.ok(
      stat.size <= spec.maxBytes,
      `Hero media file public/media/hero/${spec.file} is ${stat.size} bytes (exceeds ${spec.label} limit of ${spec.maxBytes} bytes)`
    );
    console.log(`✅ ${spec.file}: ${stat.size} bytes (limit ${spec.maxBytes} bytes / ${spec.label})`);
  }

  // 2. Verify Home page SSR HTML hero structure
  const { source, html } = await getHomeHtml();
  console.log(`\nInspecting Home HTML from ${source}...`);

  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(h1Matches.length, 1, `Expected exactly 1 <h1> on Home, found ${h1Matches.length}`);
  const h1Text = h1Matches[0][1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.ok(h1Text.length > 0, "Hero <h1> text must not be empty");
  console.log(`✅ Hero H1 present: "${h1Text}"`);

  const videoMatch = html.match(/<video\b([^>]*)>/i);
  assert.ok(videoMatch, "Hero <video> element missing from Home HTML");
  const videoAttrs = videoMatch[1];
  assert.ok(/\bmuted\b/i.test(videoAttrs), "Hero <video> must have muted attribute");
  assert.ok(/\bloop\b/i.test(videoAttrs), "Hero <video> must have loop attribute");
  assert.ok(/\bplaysinline\b/i.test(videoAttrs), "Hero <video> must have playsinline attribute");
  assert.ok(/\bpreload=["']none["']/i.test(videoAttrs), 'Hero <video> must have preload="none"');
  assert.ok(/\bposter=["']\/media\/hero\/hero-poster-(?:desktop|mobile)\.webp["']/i.test(videoAttrs), "Hero <video> missing valid poster attribute");
  assert.ok(/\baria-hidden=["']true["']/i.test(videoAttrs), 'Hero <video> must have aria-hidden="true"');
  assert.ok(!/\btabindex\b/i.test(videoAttrs), "Hero <video> must not have tabindex");
  console.log("✅ Hero <video> attributes verified (muted, loop, playsinline, preload=\"none\", poster, aria-hidden=\"true\", no tabindex)");

  // Poster <img> LCP element check
  assert.ok(
    html.includes("hero-poster-mobile.webp") && html.includes("hero-poster-desktop.webp"),
    "Hero HTML must reference both mobile and desktop poster WebP images"
  );
  const posterImgMatch = html.match(/<img\b[^>]*hero-poster-mobile\.webp[^>]*>/i);
  assert.ok(posterImgMatch, "Hero poster <img> element missing");
  const posterImgAttrs = posterImgMatch[0];
  assert.ok(/\bfetchpriority=["']high["']/i.test(posterImgAttrs), 'Hero poster <img> must have fetchpriority="high"');
  assert.ok(/\bwidth=["']\d+["']/i.test(posterImgAttrs) && /\bheight=["']\d+["']/i.test(posterImgAttrs), "Hero poster <img> must have explicit width and height");
  console.log("✅ Hero poster <img> LCP element verified (width, height, fetchpriority=\"high\")");

  // Old hero image removed from visible Home HTML (ignoring sitewide Organization JSON-LD schema)
  const htmlWithoutScripts = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
  assert.ok(
    !htmlWithoutScripts.includes("the-lumbini-exports-granite-unit-hero.webp"),
    "Old hero background image is still present in visible Home HTML"
  );
  console.log("✅ Old hero background image removed from visible Home HTML");

  // Pause/play control present in SSR HTML
  assert.ok(
    /<button\b[^>]*aria-label=["'](?:Play|Pause) background video["']/i.test(html),
    "Accessible background video pause/play button missing from Home HTML"
  );
  console.log("✅ Accessible pause/play button present in Home HTML");

  console.log("\nPASS [check-hero]: All hero media size limits, poster, video markup, and H1 checks passed.");
}

main().catch((err) => {
  console.error("❌ CHECK-HERO FAILED:", err.message);
  process.exit(1);
});
