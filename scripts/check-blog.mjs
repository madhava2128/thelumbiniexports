import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadBlogModule, loadRoutesModule } from "./load-routes.mjs";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

function wordCount(str) {
  return String(str).trim().split(/\s+/).filter(Boolean).length;
}

function collectHtmlFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectHtmlFiles(full));
    } else if (entry.isFile() && /\.(html|rsc|xml)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function extractMeta(html, key) {
  const m1 = html.match(
    new RegExp(`<meta\\s+[^>]*(?:name|property)=["']${key}["'][^>]*content=["']([^"']*)["']`, "i")
  );
  if (m1) return m1[1];
  const m2 = html.match(
    new RegExp(`<meta\\s+[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["']${key}["']`, "i")
  );
  return m2 ? m2[1] : null;
}

function extractCanonical(html) {
  const m1 = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  if (m1) return m1[1];
  const m2 = html.match(/<link\s+[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["']/i);
  return m2 ? m2[1] : null;
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractJsonLdBlocks(html) {
  const blocks = [];
  for (const m of html.matchAll(
    /<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  )) {
    const parsed = JSON.parse(m[1]);
    if (Array.isArray(parsed)) blocks.push(...parsed);
    else blocks.push(parsed);
  }
  return blocks;
}

function relativeLuminance(hex) {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(clean.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function assertNoDisallowedSchemaTypes(blocks, routePath) {
  const forbiddenTypes = new Set(["FAQPage", "HowTo", "Review", "AggregateRating", "Person"]);
  const serialized = JSON.stringify(blocks);
  for (const typeName of forbiddenTypes) {
    assert.ok(
      !serialized.includes(`"${typeName}"`),
      `${routePath}: forbidden schema type "${typeName}" found in JSON-LD`
    );
  }
  for (const b of blocks) {
    assert.equal(b.offers, undefined, `${routePath}: unexpected Product offers in JSON-LD`);
  }
}

function verifyBuiltHtmlJsonLdParity(html, routePath, canonicalHost) {
  const blocks = extractJsonLdBlocks(html);
  assert.ok(blocks.length > 0, `${routePath}: expected JSON-LD blocks in built HTML`);
  assertNoDisallowedSchemaTypes(blocks, routePath);

  const visibleMainText = stripTags(html);
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? stripTags(h1Match[1]) : "";
  const canonicalHref = extractCanonical(html);

  const breadcrumbSchema = blocks.find((b) => b["@type"] === "BreadcrumbList");
  assert.ok(breadcrumbSchema, `${routePath}: missing BreadcrumbList JSON-LD`);
  for (const item of breadcrumbSchema.itemListElement || []) {
    assert.ok(
      visibleMainText.includes(item.name),
      `${routePath}: BreadcrumbList name "${item.name}" not found in visible page text`
    );
  }

  if (routePath === "/blog") {
    const blogNode = blocks.find((b) => b["@type"] === "Blog");
    assert.ok(blogNode, "/blog: missing Blog JSON-LD");
    assert.equal(blogNode.name, h1Text, "/blog: Blog.name must match H1");
    assert.equal(blogNode.url, canonicalHref, "/blog: Blog.url must match canonical");
    assert.equal(
      blogNode.publisher?.["@id"],
      `${canonicalHost}/#organization`,
      "/blog: Blog.publisher must reference Organization by @id"
    );
    if (blogNode.mainEntity?.itemListElement) {
      for (const li of blogNode.mainEntity.itemListElement) {
        assert.ok(
          visibleMainText.includes(li.name),
          `/blog: ItemList post "${li.name}" not visible on page`
        );
        const relPath = li.url.startsWith(canonicalHost)
          ? li.url.slice(canonicalHost.length)
          : li.url;
        assert.ok(
          html.includes(`href="${relPath}"`),
          `/blog: ItemList URL "${li.url}" link missing from HTML`
        );
      }
    }
    return;
  }

  // Article page JSON-LD parity checks
  const posting = blocks.find((b) => b["@type"] === "BlogPosting");
  assert.ok(posting, `${routePath}: missing BlogPosting JSON-LD`);
  assert.equal(posting.headline, h1Text, `${routePath}: BlogPosting.headline must equal H1`);
  assert.ok(
    visibleMainText.includes(posting.description),
    `${routePath}: BlogPosting.description not found visibly on page`
  );
  assert.equal(
    posting.mainEntityOfPage,
    canonicalHref,
    `${routePath}: BlogPosting.mainEntityOfPage must equal canonical`
  );
  assert.equal(
    posting.publisher?.["@id"],
    `${canonicalHost}/#organization`,
    `${routePath}: BlogPosting.publisher must reference Organization by @id`
  );
  assert.ok(
    html.includes(`dateTime="${posting.datePublished}"`) ||
      html.includes(`datetime="${posting.datePublished}"`),
    `${routePath}: BlogPosting.datePublished (${posting.datePublished}) <time> missing on page`
  );
  if (posting.dateModified) {
    assert.ok(
      html.includes(`dateTime="${posting.dateModified}"`) ||
        html.includes(`datetime="${posting.dateModified}"`),
      `${routePath}: BlogPosting.dateModified (${posting.dateModified}) <time> missing on page`
    );
  }
  if (posting.image) {
    const imgPath = posting.image.startsWith(canonicalHost)
      ? posting.image.slice(canonicalHost.length)
      : posting.image;
    const encodedImgPath = encodeURIComponent(imgPath);
    assert.ok(
      html.includes(imgPath) || html.includes(encodedImgPath),
      `${routePath}: BlogPosting.image "${posting.image}" not rendered on page`
    );
  }
}

async function runNegativeValidationTests(parseBlogSourceFile) {
  const baseValidFrontmatter = {
    title: "Understanding Brushed Lapotra Granite Finish",
    slug: "sample-test-post",
    description:
      "Technical overview of mechanically brushed Lapotra granite finish, texture characteristics, and outdoor architectural applications.",
    answerBlock:
      "Lapotra finish is a mechanically brushed granite surface created using diamond abrasive heads after honing, yielding a slightly textured satin anti-skid feel without heavy heat scaling. Builders and specifiers select Lapotra granite across damp hallways, courtyards, and commercial lobbies requiring reliable grip.",
    primaryQuery: "what is lapotra granite finish",
    canonicalTopicPage: "/collection/lapotra",
    publishedAt: "2026-12-07",
    status: "published",
    coverImage: "hero_primary",
    coverAlt: "Lapotra brushed granite finish texture photographed inside processing shed",
    relatedStones: ["lapotra"],
    reviewNotes: "SECRET_INTERNAL_REVIEW_NOTE",
  };

  function toMdx(fm, body = "## Sample descriptive section heading\n\nBody text with **key granite finish** details.\n") {
    const yaml = Object.entries(fm)
      .map(([k, v]) => {
        if (Array.isArray(v)) {
          return `${k}:\n${v.map((x) => `  - ${JSON.stringify(x)}`).join("\n")}`;
        }
        return `${k}: ${JSON.stringify(v)}`;
      })
      .join("\n");
    return `---\n${yaml}\n---\n\n${body}`;
  }

  const ok = parseBlogSourceFile(toMdx(baseValidFrontmatter), "sample-test-post.mdx");
  assert.equal("reviewNotes" in ok.post, false, "Public BlogPost must never carry reviewNotes");
  const wc = wordCount(ok.post.answerBlock);
  assert.ok(wc >= 40 && wc <= 60, `Expected 40-60 words in valid answerBlock, got ${wc}`);

  // Reject bad answerBlock word count, canonicalTopicPage, coverImage, relatedStones, description
  assert.throws(
    () =>
      parseBlogSourceFile(
        toMdx({ ...baseValidFrontmatter, answerBlock: "Too short answer block." }),
        "sample-test-post.mdx"
      ),
    (err) => err instanceof Error && err.message.includes("sample-test-post.mdx") && err.message.includes("answerBlock")
  );
  assert.throws(
    () =>
      parseBlogSourceFile(
        toMdx({ ...baseValidFrontmatter, canonicalTopicPage: "/nonexistent-topic" }),
        "sample-test-post.mdx"
      ),
    (err) => err instanceof Error && err.message.includes("sample-test-post.mdx") && err.message.includes("canonicalTopicPage")
  );
  assert.throws(
    () =>
      parseBlogSourceFile(
        toMdx({ ...baseValidFrontmatter, coverImage: "missing_slot_key" }),
        "sample-test-post.mdx"
      ),
    (err) => err instanceof Error && err.message.includes("sample-test-post.mdx") && err.message.includes("coverImage")
  );
  assert.throws(
    () =>
      parseBlogSourceFile(
        toMdx({ ...baseValidFrontmatter, relatedStones: ["fake-marble"] }),
        "sample-test-post.mdx"
      ),
    (err) => err instanceof Error && err.message.includes("sample-test-post.mdx") && err.message.includes("relatedStones")
  );
  assert.throws(
    () =>
      parseBlogSourceFile(
        toMdx({ ...baseValidFrontmatter, description: "Too short." }),
        "sample-test-post.mdx"
      ),
    (err) => err instanceof Error && err.message.includes("sample-test-post.mdx") && err.message.includes("description")
  );
}

async function main() {
  console.log("======================================================");
  console.log("Granite Blog Verification Suite");
  console.log(`Server: ${TEST_HOST}`);
  console.log("======================================================\n");

  const blogMod = loadBlogModule();
  const { getCanonicalBaseUrl, toAbsoluteUrl } = loadRoutesModule();
  const baseUrl = getCanonicalBaseUrl();

  // 1. Contrast check for derived Stone Grey meta text on Ivory & Ivory Surface
  const cssSrc = fs.readFileSync(path.join(REPO_ROOT, "src", "app", "globals.css"), "utf8");
  const stoneMetaHex = cssSrc.match(/--stone-grey-text:\s*(#[0-9a-fA-F]{6})/)?.[1] || "#4F5455";
  const ivoryHex = cssSrc.match(/--ivory:\s*(#[0-9a-fA-F]{6})/)?.[1] || "#F3F0E8";
  const surfaceHex = cssSrc.match(/--ivory-surface:\s*(#[0-9a-fA-F]{6})/)?.[1] || "#FAF8F5";
  const ratioOnIvory = contrastRatio(stoneMetaHex, ivoryHex);
  const ratioOnSurface = contrastRatio(stoneMetaHex, surfaceHex);
  assert.ok(ratioOnIvory >= 4.5, `Meta text contrast vs ivory too low: ${ratioOnIvory.toFixed(2)}`);
  assert.ok(ratioOnSurface >= 4.5, `Meta text contrast vs ivory-surface too low: ${ratioOnSurface.toFixed(2)}`);
  console.log(
    `PASS 0. Meta text (${stoneMetaHex}) contrast ratio: ${ratioOnIvory.toFixed(2)}:1 on Ivory (${ivoryHex}), ${ratioOnSurface.toFixed(2)}:1 on Surface (${surfaceHex})`
  );

  // 2. Validate Zod schema rules + negative failure behavior
  await runNegativeValidationTests(blogMod.parseBlogSourceFile);
  console.log("PASS 1. Frontmatter Zod schema & negative failure tests verified (filename + field errors, 40-60 word answerBlock)");

  // 3. Load all real MDX files in content/blog/
  const allRecords = blogMod.getAllBlogRecords();
  const published = blogMod.getPublishedBlogPosts();
  const drafts = allRecords.filter((r) => r.post.status === "draft");

  for (const { post } of allRecords) {
    const wc = wordCount(post.answerBlock);
    assert.ok(
      wc >= 40 && wc <= 60,
      `${post.sourceFile}: answerBlock word count is ${wc} (must be 40-60)`
    );
    assert.equal("reviewNotes" in post, false, `${post.sourceFile}: reviewNotes leaked onto BlogPost`);
  }
  console.log(`PASS 2. Loaded ${allRecords.length} MDX files (${published.length} published, ${drafts.length} drafts); all valid`);

  // 4. Verify live routes (/blog, /rss.xml, /sitemap.xml, /site-map)
  const blogRes = await fetch(`${TEST_HOST}/blog`, { headers: { Accept: "text/html" }, redirect: "manual" });
  assert.equal(blogRes.status, 200, `/blog returned HTTP ${blogRes.status}`);
  const blogHtml = await blogRes.text();

  assert.ok(
    blogHtml.includes('type="application/rss+xml"') && blogHtml.includes("/rss.xml"),
    "/blog HTML <head> missing <link rel='alternate' type='application/rss+xml' href='.../rss.xml'>"
  );

  const robotsMeta = (extractMeta(blogHtml, "robots") || "").toLowerCase();
  const blogXRobots = (blogRes.headers.get("x-robots-tag") || "").toLowerCase();
  const blogHasNoindex = robotsMeta.includes("noindex") || blogXRobots.includes("noindex");
  if (published.length === 0) {
    assert.ok(
      robotsMeta.includes("noindex"),
      `/blog must emit noindex while 0 published posts exist; got robots="${robotsMeta}"`
    );
    assert.ok(
      blogHtml.includes("Articles are coming soon"),
      "/blog empty state must show 'Articles are coming soon'"
    );
  } else {
    assert.ok(
      !robotsMeta.includes("noindex"),
      `/blog must be indexable once published posts exist; got robots="${robotsMeta}"`
    );
    assert.ok(
      !blogXRobots.includes("noindex"),
      `/blog must not send X-Robots-Tag: noindex once published posts exist; got X-Robots-Tag="${blogXRobots}"`
    );
  }

  verifyBuiltHtmlJsonLdParity(blogHtml, "/blog", baseUrl);

  const rssRes = await fetch(`${TEST_HOST}/rss.xml`, { redirect: "manual" });
  assert.equal(rssRes.status, 200, `/rss.xml returned HTTP ${rssRes.status}`);
  const rssContentType = rssRes.headers.get("content-type") || "";
  assert.ok(rssContentType.includes("xml"), `/rss.xml returned unexpected Content-Type: ${rssContentType}`);
  const rssXml = await rssRes.text();
  assert.ok(rssXml.includes('<rss version="2.0"'), "/rss.xml must be RSS 2.0");
  assert.ok(!/http:\/\/(?!www\.sitemaps\.org|www\.w3\.org)/i.test(rssXml), "/rss.xml must not use non-HTTPS links");

  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`, { redirect: "manual" });
  assert.equal(sitemapRes.status, 200, `/sitemap.xml returned HTTP ${sitemapRes.status}`);
  const sitemapXml = await sitemapRes.text();
  const blogInSitemap = sitemapXml.includes(`<loc>${toAbsoluteUrl("/blog", baseUrl)}</loc>`);
  assert.ok(
    !(blogHasNoindex && blogInSitemap),
    `/blog has noindex (meta="${robotsMeta}", header="${blogXRobots}") while appearing in /sitemap.xml`
  );
  if (published.length === 0) {
    assert.ok(
      !blogInSitemap,
      "/sitemap.xml must exclude /blog while empty & noindex"
    );
  } else {
    assert.ok(
      blogInSitemap,
      "/sitemap.xml missing /blog entry"
    );
  }

  const siteMapRes = await fetch(`${TEST_HOST}/site-map`, { headers: { Accept: "text/html" }, redirect: "manual" });
  assert.equal(siteMapRes.status, 200, `/site-map returned HTTP ${siteMapRes.status}`);
  const siteMapHtml = await siteMapRes.text();

  // 5. Draft exclusion checks across sitemap, RSS, /blog, /site-map, and live 404
  for (const { post, reviewNotes } of drafts) {
    const draftPath = `/blog/${post.slug}`;
    const draftAbsUrl = toAbsoluteUrl(draftPath, baseUrl);
    assert.ok(!blogHtml.includes(draftPath), `Draft ${post.slug} leaked into /blog HTML`);
    assert.ok(!siteMapHtml.includes(draftPath), `Draft ${post.slug} leaked into /site-map HTML`);
    assert.ok(!sitemapXml.includes(draftAbsUrl), `Draft ${post.slug} leaked into /sitemap.xml`);
    assert.ok(!rssXml.includes(draftAbsUrl), `Draft ${post.slug} leaked into /rss.xml`);

    const draftFetch = await fetch(`${TEST_HOST}${draftPath}`, { redirect: "manual" });
    assert.equal(draftFetch.status, 404, `Draft ${draftPath} must return 404, got HTTP ${draftFetch.status}`);

    if (reviewNotes && reviewNotes.length >= 6) {
      assert.ok(!blogHtml.includes(reviewNotes), `Draft reviewNotes leaked into /blog HTML`);
      assert.ok(!rssXml.includes(reviewNotes), `Draft reviewNotes leaked into /rss.xml`);
    }
  }
  console.log(`PASS 3. Draft exclusion, /blog noindex state (${published.length} published), & RSS feed verified`);

  // 6. Published article checks + built HTML JSON-LD parity checks
  for (const post of published) {
    const postPath = `/blog/${post.slug}`;
    const postAbsUrl = toAbsoluteUrl(postPath, baseUrl);
    assert.ok(blogHtml.includes(postPath), `/blog missing link to published post ${postPath}`);
    assert.ok(sitemapXml.includes(postAbsUrl), `/sitemap.xml missing published post ${postAbsUrl}`);
    assert.ok(rssXml.includes(`<link>${postAbsUrl}</link>`), `/rss.xml missing published post ${postAbsUrl}`);
    assert.ok(siteMapHtml.includes(postPath), `/site-map missing published post ${postPath}`);

    const builtHtmlPath = path.join(REPO_ROOT, ".next", "server", "app", "blog", `${post.slug}.html`);
    const postHtml = fs.existsSync(builtHtmlPath)
      ? fs.readFileSync(builtHtmlPath, "utf8")
      : await (await fetch(`${TEST_HOST}${postPath}`, { headers: { Accept: "text/html" }, redirect: "manual" })).text();

    const postRes = await fetch(`${TEST_HOST}${postPath}`, { headers: { Accept: "text/html" }, redirect: "manual" });
    assert.equal(postRes.status, 200, `${postPath} returned HTTP ${postRes.status}`);
    const livePostHtml = await postRes.text();
    const postRobotsMeta = (extractMeta(livePostHtml, "robots") || "").toLowerCase();
    const postXRobots = (postRes.headers.get("x-robots-tag") || "").toLowerCase();
    assert.ok(
      !postRobotsMeta.includes("noindex"),
      `${postPath} must not emit robots noindex; got robots="${postRobotsMeta}"`
    );
    assert.ok(
      !postXRobots.includes("noindex"),
      `${postPath} must not send X-Robots-Tag: noindex; got X-Robots-Tag="${postXRobots}"`
    );
    assert.equal(extractMeta(postHtml, "og:type"), "article", `${postPath} missing og:type=article`);
    verifyBuiltHtmlJsonLdParity(postHtml, postPath, baseUrl);
  }

  // Verify any pre-rendered .next/server/app/blog.html too when present
  const builtIndexHtmlPath = path.join(REPO_ROOT, ".next", "server", "app", "blog.html");
  if (fs.existsSync(builtIndexHtmlPath)) {
    const builtIndexHtml = fs.readFileSync(builtIndexHtmlPath, "utf8");
    verifyBuiltHtmlJsonLdParity(builtIndexHtml, "/blog", baseUrl);
  }

  // 7. Verify unknown /blog/unknown-post returns real 404
  const notFoundRes = await fetch(`${TEST_HOST}/blog/definitely-does-not-exist-granite`, { redirect: "manual" });
  assert.equal(notFoundRes.status, 404, `Unknown blog slug must return HTTP 404, got ${notFoundRes.status}`);

  // 8. Verify reviewNotes never appear in built Next.js artifacts (.next/server/app) or live RSS/HTML
  const nextServerApp = path.join(REPO_ROOT, ".next", "server", "app");
  const builtFiles = collectHtmlFiles(nextServerApp);
  const reviewStrings = allRecords
    .map((r) => r.reviewNotes?.trim())
    .filter((note) => Boolean(note && note.length >= 6));

  for (const note of reviewStrings) {
    assert.ok(!blogHtml.includes(note), `reviewNotes leaked into /blog HTML`);
    assert.ok(!rssXml.includes(note), `reviewNotes leaked into /rss.xml`);
    for (const file of builtFiles) {
      const content = fs.readFileSync(file, "utf8");
      assert.ok(!content.includes(note), `reviewNotes leaked into built artifact: ${path.relative(REPO_ROOT, file)}`);
    }
  }
  console.log(`PASS 4. JSON-LD visible parity, reviewNotes absence across ${builtFiles.length} built artifacts, and 404 confirmed`);
  console.log("======================================================\n");
}

main().catch((err) => {
  console.error("BLOG CHECK FAILED:", err);
  process.exit(1);
});
