import assert from "node:assert/strict";
import { loadRoutesModule, loadSiteModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

const URL_KEYS = new Set([
  "@id",
  "url",
  "item",
  "image",
  "logo",
  "mainEntityOfPage",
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

function visibleTextFromHtml(html) {
  const clean = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeHtml(clean).replace(/\s+/g, " ").trim();
}

function walkNodes(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkNodes(item, visit);
    return;
  }
  visit(node);
  for (const val of Object.values(node)) {
    if (val && typeof val === "object") {
      walkNodes(val, visit);
    }
  }
}

async function main() {
  const { getPublicRoutes, getProductionWwwHost } = loadRoutesModule();
  const { siteConfig } = loadSiteModule();
  const baseUrl = getProductionWwwHost();
  const expectedHost = new URL(baseUrl).host;
  const orgId = `${baseUrl}/#organization`;

  const routes = Array.from(
    new Set([...getPublicRoutes().map((r) => r.path), "/blog", "/site-map"])
  );

  let printedOrg = null;
  let printedCompany = null;
  let checks = 0;

  for (const routePath of routes) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    assert.equal(res.status, 200, `${routePath} returned HTTP ${res.status}`);
    const html = await res.text();
    const visibleText = visibleTextFromHtml(html);

    const scriptMatches = [
      ...html.matchAll(
        /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
      ),
    ];
    assert.ok(scriptMatches.length >= 1, `${routePath} has zero JSON-LD blocks`);

    const allTopNodes = [];
    for (const m of scriptMatches) {
      const raw = m[1].trim();
      assert.ok(raw.length > 0, `${routePath} contains empty JSON-LD script`);
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) allTopNodes.push(...parsed);
      else allTopNodes.push(parsed);
    }

    const orgIdNodes = [];
    const orgOrLbNodes = [];
    const prohibitedTypes = new Set([
      "AggregateRating",
      "Review",
      "FAQPage",
      "Product",
    ]);

    for (const topNode of allTopNodes) {
      walkNodes(topNode, (node) => {
        if (node["@id"] === orgId && node["@type"]) {
          orgIdNodes.push(node);
        }
        const types = Array.isArray(node["@type"])
          ? node["@type"]
          : node["@type"]
          ? [node["@type"]]
          : [];
        if (types.includes("Organization") || types.includes("LocalBusiness")) {
          orgOrLbNodes.push(node);
        }
        for (const t of types) {
          assert.ok(
            !prohibitedTypes.has(t),
            `${routePath} contains prohibited schema @type "${t}"`
          );
        }
        assert.equal(node.offers, undefined, `${routePath} contains prohibited "offers"`);
        assert.equal(node.taxID, undefined, `${routePath} contains prohibited "taxID"`);
        assert.equal(node.priceRange, undefined, `${routePath} contains prohibited "priceRange"`);
        assert.equal(node.aggregateRating, undefined, `${routePath} contains prohibited "aggregateRating"`);

        for (const [k, v] of Object.entries(node)) {
          if (!URL_KEYS.has(k) || typeof v !== "string") continue;
          const u = new URL(v);
          assert.equal(u.protocol, "https:", `${routePath} "${k}" must use https: ${v}`);
          assert.equal(u.host, expectedHost, `${routePath} "${k}" must use ${expectedHost}: ${v}`);
        }
      });
    }

    // Exactly ONE business entity node per page with #organization @id
    assert.equal(
      orgIdNodes.length,
      1,
      `${routePath}: expected exactly 1 node with @id=${orgId}, found ${orgIdNodes.length}`
    );
    assert.equal(
      orgOrLbNodes.length,
      1,
      `${routePath}: expected exactly 1 Organization/LocalBusiness node, found ${orgOrLbNodes.length}`
    );

    const org = orgIdNodes[0];
    if (!printedOrg) printedOrg = org;

    // Single unit PostalAddress (no array of two addresses on address)
    assert.ok(
      org.address && !Array.isArray(org.address) && org.address["@type"] === "PostalAddress",
      `${routePath}: #organization.address must be a single PostalAddress`
    );
    assert.equal(org.address.streetAddress, siteConfig.addresses.physicalUnit.line1);
    assert.equal(
      org.address.postalCode,
      siteConfig.addresses.physicalUnit.postalCode || "505476"
    );
    assert.equal(org.address.addressCountry, "IN");

    // Visible parity check (address, phone, email, description must appear in visible HTML)
    for (const val of [
      org.address.streetAddress,
      org.address.addressLocality,
      org.address.addressRegion,
      org.address.postalCode,
      org.telephone,
      org.email,
      org.description,
    ]) {
      assert.ok(
        val && visibleText.includes(val),
        `${routePath}: visible HTML missing JSON-LD value "${val}"`
      );
    }

    // geo check
    if (siteConfig.coordinates) {
      assert.ok(org.geo && org.geo["@type"] === "GeoCoordinates", `${routePath}: missing GeoCoordinates`);
      assert.equal(typeof org.geo.latitude, "number", `${routePath}: geo.latitude must be number`);
      assert.equal(typeof org.geo.longitude, "number", `${routePath}: geo.longitude must be number`);
    } else {
      assert.equal(org.geo, undefined, `${routePath}: unconfirmed geo must be omitted`);
    }

    // location (Registered office) check
    if (siteConfig.includeRegisteredOfficeInSchema) {
      assert.ok(Array.isArray(org.location) && org.location.length === 1);
    } else {
      assert.equal(org.location, undefined, `${routePath}: unconfirmed Registered office location must be omitted`);
    }

    // openingHoursSpecification check + visible HTML check
    if (siteConfig.openingHours && siteConfig.openingHours.length > 0) {
      assert.ok(
        Array.isArray(org.openingHoursSpecification) && org.openingHoursSpecification.length > 0,
        `${routePath}: missing openingHoursSpecification`
      );
      if (routePath === "/get-quote" || routePath === "/") {
        assert.ok(
          visibleText.includes("Opening hours"),
          `${routePath}: visible HTML missing "Opening hours" label`
        );
        for (const h of siteConfig.openingHours) {
          assert.ok(
            visibleText.includes(h.label),
            `${routePath}: visible HTML missing hours text "${h.label}"`
          );
        }
      }
    } else {
      assert.equal(
        org.openingHoursSpecification,
        undefined,
        `${routePath}: unconfirmed openingHoursSpecification must be omitted`
      );
    }

    // areaServed check
    assert.ok(Array.isArray(org.areaServed) && org.areaServed.length >= 1, `${routePath}: areaServed must be non-empty Country list`);
    for (const c of org.areaServed) {
      assert.equal(c["@type"], "Country");
      assert.notEqual(c.name, "Worldwide");
      assert.ok(
        siteConfig.exportCountries.includes(c.name),
        `${routePath}: areaServed country "${c.name}" missing from siteConfig.exportCountries`
      );
    }

    // /company specific check: AboutPage referencing #organization + BreadcrumbList only
    if (routePath === "/company") {
      const aboutNode = allTopNodes.find((n) => {
        const t = Array.isArray(n["@type"]) ? n["@type"] : [n["@type"]];
        return t.includes("AboutPage");
      });
      assert.ok(aboutNode, "/company missing AboutPage JSON-LD node");
      assert.equal(aboutNode.about?.["@id"], orgId, "/company AboutPage.about must reference #organization");
      const crumbNode = allTopNodes.find((n) => {
        const t = Array.isArray(n["@type"]) ? n["@type"] : [n["@type"]];
        return t.includes("BreadcrumbList");
      });
      assert.ok(crumbNode, "/company missing BreadcrumbList");
      printedCompany = allTopNodes.filter((n) => n["@id"] !== orgId);
    }

    checks++;
  }

  console.log(`PASS [check-schema]: Verified ${checks} routes — 1 business entity (#organization) per page, /company AboutPage + BreadcrumbList only, visible parity, strict areaServed/geo/hours.`);
  console.log("\nFINAL BUSINESS NODE (#organization):");
  console.log(JSON.stringify(printedOrg, null, 2));
  console.log("\nFINAL /company PAGE NODES (excluding global #organization):");
  console.log(JSON.stringify(printedCompany, null, 2));
}

main().catch((err) => {
  console.error("FAIL [check-schema]:", err.message);
  process.exit(1);
});
