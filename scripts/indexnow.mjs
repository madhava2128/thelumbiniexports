import fs from "node:fs";
import path from "node:path";
import { loadRoutesModule } from "./load-routes.mjs";

const projectRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const snapshotPath = path.join(projectRoot, "docs", "indexnow-snapshot.json");
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

/**
 * Loads `.env.local` if variables are not already defined in `process.env`.
 */
function loadLocalEnv() {
  const envFile = path.join(projectRoot, ".env.local");
  if (!fs.existsSync(envFile)) return;
  const raw = fs.readFileSync(envFile, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function readSnapshot() {
  if (!fs.existsSync(snapshotPath)) {
    return { updatedAt: null, urls: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
    return {
      updatedAt: parsed.updatedAt || null,
      urls: parsed.urls && typeof parsed.urls === "object" ? parsed.urls : {},
    };
  } catch {
    return { updatedAt: null, urls: {} };
  }
}

async function main() {
  loadLocalEnv();

  const shouldSubmit = process.argv.includes("--submit");
  const key = process.env.INDEXNOW_KEY?.trim() || "";
  const isValidKey = /^[0-9a-fA-F]{32}$/.test(key);

  const {
    getPublicRoutes,
    toAbsoluteUrl,
    getCanonicalBaseUrl,
    getProductionWwwHost,
    isProductionEnvironment,
    PRODUCTION_WWW_HOST,
  } = loadRoutesModule();

  const configuredSiteUrl = getCanonicalBaseUrl();
  const isProd =
    Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim()) &&
    isProductionEnvironment();

  const targetBaseUrl = isProd ? getProductionWwwHost() : PRODUCTION_WWW_HOST;
  const targetHost = new URL(targetBaseUrl).host;

  const routes = getPublicRoutes();
  const currentUrls = {};
  for (const route of routes) {
    const absUrl = toAbsoluteUrl(route.path, targetBaseUrl);
    currentUrls[absUrl] = route.lastModified;
  }

  const snapshot = readSnapshot();
  const previousUrls = snapshot.urls || {};

  const added = [];
  const updated = [];
  const removed = [];

  for (const [url, lastMod] of Object.entries(currentUrls)) {
    if (!(url in previousUrls)) {
      added.push(url);
    } else if (previousUrls[url] !== lastMod) {
      updated.push(url);
    }
  }

  for (const oldUrl of Object.keys(previousUrls)) {
    if (!(oldUrl in currentUrls)) {
      removed.push(oldUrl);
    }
  }

  const changedUrls = [...added, ...updated, ...removed];
  const displayKey = isValidKey ? key : "<SET_32_CHAR_HEX_INDEXNOW_KEY>";

  const payload = {
    host: targetHost,
    key: displayKey,
    keyLocation: `https://${targetHost}/${displayKey}.txt`,
    urlList: changedUrls,
  };

  console.log("======================================================");
  console.log(`IndexNow Sync (${shouldSubmit ? "LIVE SUBMIT" : "DRY RUN"})`);
  console.log(`Configured NEXT_PUBLIC_SITE_URL: ${process.env.NEXT_PUBLIC_SITE_URL || "(unset)"}`);
  console.log(`Snapshot file: docs/indexnow-snapshot.json`);
  console.log(`Snapshot baseline date: ${snapshot.updatedAt || "none (initial run)"}`);
  console.log("------------------------------------------------------");
  console.log(`Added:   ${added.length}`);
  console.log(`Updated: ${updated.length}`);
  console.log(`Removed: ${removed.length}`);
  console.log(`Total changed URLs: ${changedUrls.length}`);
  console.log("======================================================\n");

  if (changedUrls.length === 0) {
    console.log("No URL additions, lastModified changes, or removals detected.");
    return;
  }

  console.log("IndexNow JSON payload:");
  console.log(JSON.stringify(payload, null, 2));
  console.log("");

  if (!shouldSubmit) {
    console.log("DRY RUN ONLY: no network request was sent.");
    console.log("Run with `--submit` (and NEXT_PUBLIC_SITE_URL=https://www.thelumbiniexports.in) to submit live.");
    return;
  }

  // Strict production safety guards before live submission
  if (!isProd || configuredSiteUrl !== PRODUCTION_WWW_HOST) {
    console.error(
      `ERROR: Refusing live IndexNow submission because NEXT_PUBLIC_SITE_URL ("${
        process.env.NEXT_PUBLIC_SITE_URL || "unset"
      }") is not "${PRODUCTION_WWW_HOST}".`
    );
    process.exit(1);
  }

  if (!isValidKey) {
    console.error(
      "ERROR: INDEXNOW_KEY must be set to a valid 32-character hexadecimal key before running with --submit."
    );
    process.exit(1);
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const responseText = await res.text();
  if (!res.ok) {
    console.error(`ERROR: IndexNow submission failed (HTTP ${res.status}): ${responseText}`);
    process.exit(1);
  }

  console.log(`✅ IndexNow submission succeeded (HTTP ${res.status}).`);
  const nextSnapshot = {
    updatedAt: new Date().toISOString(),
    urls: currentUrls,
  };
  fs.writeFileSync(snapshotPath, `${JSON.stringify(nextSnapshot, null, 2)}\n`, "utf8");
  console.log("Updated docs/indexnow-snapshot.json with current state.");
}

main().catch((err) => {
  console.error("Unhandled IndexNow error:", err);
  process.exit(1);
});
