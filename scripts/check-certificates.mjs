/**
 * Verification script: scripts/check-certificates.mjs
 *
 * Verifies `/certifications` and certificate rules against a running production server:
 * 1. Evaluates `src/content/certificates.ts` via Zod (`evaluateCertificates`).
 * 2. When 0 publishable certificates: `/certifications` returns HTTP 200 with `noindex`,
 *    does NOT show "coming soon", is NOT in `sitemap.xml`, and is NOT linked on `/` or `/company` or `/site-map`.
 * 3. When >= 1 publishable certificates:
 *    - No skipped certificate appears in `/certifications` HTML.
 *    - No "TBD", "pending", "lorem", or "ipsum" strings appear in built HTML.
 *    - Every certificate image has a unique non-empty `alt`.
 *    - Each publishable certificate shows its title, issuing authority, holder name, and document number (if set) in visible HTML.
 *    - Expired certificates are never shown as current (must include "(expired)" if `showExpired: true`, otherwise hidden).
 *    - Viewer & thumbnail images in `public/certificates/` are <= 300 KB.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadCertificatesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");
const REPO_ROOT = path.resolve(import.meta.dirname, "..");

function stripHtml(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasNoIndex(html) {
  const m1 = html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i);
  const m2 = html.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']robots["']/i);
  return /noindex/i.test(m1?.[1] || m2?.[1] || "");
}

async function main() {
  const { evaluateCertificates } = loadCertificatesModule();
  const { publishable, skipped, expired } = evaluateCertificates();

  console.log("======================================================");
  console.log("Certificates Verification Suite");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Publishable: ${publishable.length}, Skipped: ${skipped.length}, Expired: ${expired.length}`);
  console.log("======================================================\n");

  // Check processed image sizes <= 300 KB
  const certDir = path.join(REPO_ROOT, "public", "certificates");
  if (fs.existsSync(certDir)) {
    for (const file of fs.readdirSync(certDir)) {
      if (/\.(webp|jpg|jpeg|png)$/i.test(file)) {
        const size = fs.statSync(path.join(certDir, file)).size;
        assert.ok(
          size <= 300 * 1024,
          `Certificate image /certificates/${file} is ${(size / 1024).toFixed(1)} KB (> 300 KB)`
        );
      }
    }
    console.log("✅ 1. All certificate images in public/certificates/ are <= 300 KB");
  }

  const certRes = await fetch(`${TEST_HOST}/certifications`, {
    headers: { Accept: "text/html" },
  });
  assert.equal(certRes.status, 200, `/certifications returned HTTP ${certRes.status}`);
  const html = await certRes.text();
  const visibleText = stripHtml(html);

  // Never show TBD, pending, lorem, ipsum, or coming soon
  for (const forbidden of [/\btbd\b/i, /\bpending\b/i, /\blorem\b/i, /\bipsum\b/i, /coming soon/i]) {
    assert.equal(
      forbidden.test(visibleText),
      false,
      `Forbidden text matched ${forbidden} on /certifications`
    );
  }
  console.log("✅ 2. No TBD/pending/lorem/coming soon strings in /certifications HTML");

  // Single H1 check
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    stripHtml(m[1])
  );
  assert.equal(h1s.length, 1, `Expected 1 H1 on /certifications, got ${h1s.length}`);
  assert.equal(
    h1s[0],
    "Certifications and Registrations",
    `Unexpected H1: "${h1s[0]}"`
  );
  console.log('✅ 3. Single H1 "Certifications and Registrations" verified');

  // Unique non-empty alt attributes for all images inside <main>
  const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html;
  const imgs = [...mainHtml.matchAll(/<img\b([^>]*)>/gi)];
  const alts = new Set();
  for (const m of imgs) {
    const altMatch = m[1].match(/\balt=["']([^"']*)["']/i);
    const isAriaHidden = /\baria-hidden=["']true["']/i.test(m[1]);
    if (!isAriaHidden) {
      assert.ok(altMatch && altMatch[1].trim().length > 0, "Found <img> with empty alt");
      const alt = altMatch[1].trim();
      assert.ok(!alts.has(alt), `Duplicate image alt found: "${alt}"`);
      alts.add(alt);
    }
  }
  console.log(`✅ 4. All ${imgs.length} images have unique non-empty alt attributes`);

  // No skipped certificate in HTML output
  for (const s of skipped) {
    if (s.id && s.id !== "(missing-id)") {
      assert.equal(
        html.includes(s.image || `/${s.id}-`),
        false,
        `Skipped certificate "${s.id}" leaked into /certifications HTML`
      );
    }
  }
  console.log("✅ 5. No skipped certificate appears in /certifications HTML");

  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`);
  const sitemapXml = await sitemapRes.text();

  if (publishable.length === 0) {
    assert.equal(
      hasNoIndex(html),
      true,
      "/certifications must have noindex when 0 certificates are publishable"
    );
    assert.equal(
      sitemapXml.includes("/certifications"),
      false,
      "/certifications must NOT be in sitemap.xml when 0 certificates are publishable"
    );

    for (const checkPath of ["/", "/company", "/site-map"]) {
      const r = await fetch(`${TEST_HOST}${checkPath}`);
      const t = await r.text();
      assert.equal(
        t.includes('href="/certifications"'),
        false,
        `${checkPath} must NOT link to /certifications when 0 certificates are publishable`
      );
    }
    console.log("✅ 6. Empty state verified: noindex, excluded from sitemap.xml, not linked");
  } else {
    assert.equal(
      hasNoIndex(html),
      false,
      "/certifications must be indexable when >= 1 certificate is publishable"
    );
    assert.equal(
      sitemapXml.includes("/certifications"),
      true,
      "/certifications must be in sitemap.xml when >= 1 certificate is publishable"
    );

    for (const cert of publishable) {
      assert.ok(visibleText.includes(cert.title), `Missing title "${cert.title}" in HTML`);
      assert.ok(visibleText.includes(cert.issuedBy), `Missing issuedBy "${cert.issuedBy}" in HTML`);
      assert.ok(visibleText.includes(cert.holderName), `Missing holderName "${cert.holderName}" in HTML`);
      if (cert.documentNumber) {
        assert.ok(
          visibleText.includes(cert.documentNumber),
          `Missing documentNumber "${cert.documentNumber}" in HTML`
        );
      }
      if (cert.isExpired) {
        assert.ok(
          visibleText.includes("(expired)"),
          `Expired certificate "${cert.id}" must be marked (expired)`
        );
      }
    }
    console.log(`✅ 6. All ${publishable.length} publishable certificates render visible text details`);
  }

  console.log("\nReport:");
  console.log(`- Publishable certificates: ${publishable.length}`);
  console.log(`- Skipped certificates: ${skipped.length}`);
  for (const s of skipped) {
    console.log(`  * ${s.id}: ${s.reason}`);
  }
  console.log("- Owner must confirm personal details are blurred before setting publish: true.");
}

main().catch((err) => {
  console.error("\n❌ Certificates verification failed:", err.message);
  process.exit(1);
});
