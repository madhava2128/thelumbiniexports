import assert from "node:assert/strict";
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
    .replace(/&nbsp;/g, " ");
}

function normalizeWhitespace(str) {
  return decodeHtml(str).replace(/\s+/g, " ").trim();
}

function stripMainIgnores(html) {
  let mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let content = mainMatch ? mainMatch[1] : html;
  // Ignore embedded forms / quote panel labels, breadcrumbs, addresses, and scripts
  content = content
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<form\b[\s\S]*?<\/form>/gi, " ")
    .replace(/<aside\b[^>]*data-quote-panel[^>]*>[\s\S]*?<\/aside>/gi, " ")
    .replace(/<nav\b[^>]*aria-label=["']Breadcrumb["'][^>]*>[\s\S]*?<\/nav>/gi, " ")
    .replace(/<address\b[\s\S]*?<\/address>/gi, " ");
  return content;
}

function extractBlockSentences(htmlFragment) {
  const blocks = [];
  for (const m of htmlFragment.matchAll(/<(?:p|li|td)\b[^>]*>([\s\S]*?)<\/(?:p|li|td)>/gi)) {
    // Strip nested block children when inspecting an outer <li> so child <p> / <h3> headings aren't fused together
    const innerRaw = m[1].replace(/<(?:p|h[1-6]|div)\b[^>]*>[\s\S]*?<\/(?:p|h[1-6]|div)>/gi, " ");
    const clean = normalizeWhitespace(innerRaw.replace(/<[^>]+>/g, " "));
    if (!clean) continue;
    // Split on sentence boundaries ('. ', '! ', '? ', or end punctuation)
    const parts = clean.split(/(?<=[.!?])\s+/);
    for (const part of parts) {
      const normalized = part
        .toLowerCase()
        .replace(/[“”"'`()]/g, "")
        .replace(/\s+([,.;:!?])/g, "$1")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[.!?]+$/, "");
      const words = normalized.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
      if (words.length >= 8) {
        blocks.push(normalized);
      }
    }
  }
  return Array.from(new Set(blocks));
}

function extractCardSentences(htmlFragment) {
  const cards = [];
  for (const m of htmlFragment.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)) {
    const sentences = extractBlockSentences(m[1]);
    if (sentences.length > 0) {
      cards.push(sentences);
    }
  }
  return cards;
}

async function main() {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes()
    .map((r) => r.path)
    .filter((p) => p !== "/terms" && p !== "/privacy");

  const sentencePages = new Map();
  const cardSentenceCounts = new Map();

  for (const routePath of routes) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
    });
    assert.equal(res.status, 200, `${routePath} returned HTTP ${res.status}`);
    const html = await res.text();
    const cleanedMain = stripMainIgnores(html);

    // Strip the main collection/home card grids when checking cross-page sentence reuse
    // on individual cards, then check cards across cards separately.
    const sentences = extractBlockSentences(cleanedMain);
    for (const s of sentences) {
      if (!sentencePages.has(s)) sentencePages.set(s, new Set());
      sentencePages.get(s).add(routePath);
    }

    // Check card sentences on listing pages (/ and /collection and /company and /blog)
    if (["/", "/collection", "/company", "/blog"].includes(routePath)) {
      const cards = extractCardSentences(cleanedMain);
      for (const cardSentences of cards) {
        for (const s of new Set(cardSentences)) {
          if (!cardSentenceCounts.has(s)) cardSentenceCounts.set(s, []);
          cardSentenceCounts.get(s).push(routePath);
        }
      }
    }
  }

  const pageDuplicates = [];
  for (const [sentence, pagesSet] of sentencePages.entries()) {
    if (pagesSet.size >= 3) {
      pageDuplicates.push({
        sentence,
        count: pagesSet.size,
        pages: Array.from(pagesSet),
      });
    }
  }

  const cardDuplicates = [];
  for (const [sentence, occurrences] of cardSentenceCounts.entries()) {
    if (occurrences.length >= 3) {
      cardDuplicates.push({
        sentence,
        count: occurrences.length,
        pages: occurrences,
      });
    }
  }

  if (pageDuplicates.length > 0 || cardDuplicates.length > 0) {
    if (pageDuplicates.length > 0) {
      console.error("FAIL [duplicates - pages]: Sentences of >= 8 words appearing on 3+ pages:");
      for (const item of pageDuplicates) {
        console.error(`  (${item.count} pages: ${item.pages.join(", ")}) -> "${item.sentence}"`);
      }
    }
    if (cardDuplicates.length > 0) {
      console.error("FAIL [duplicates - cards]: Sentences of >= 8 words appearing on 3+ cards:");
      for (const item of cardDuplicates) {
        console.error(`  (${item.count} cards across ${item.pages.join(", ")}) -> "${item.sentence}"`);
      }
    }
    process.exit(1);
  }

  console.log(
    `PASS [duplicates]: Inspected ${routes.length} content pages and card grids — zero sentences of 8+ words repeat on 3+ pages or 3+ cards.`
  );
}

main().catch((err) => {
  console.error("check-duplicates failed:", err);
  process.exit(1);
});
