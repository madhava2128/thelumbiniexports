import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { loadRoutesModule } from "./load-routes.mjs";

const TEST_HOST = (process.env.TEST_HOST || "http://localhost:3000").replace(/\/+$/, "");

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "-")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html) {
  const clean = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeHtml(clean).replace(/\s+/g, " ").trim();
}

function normalizeText(str) {
  return str.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

function extractTagInner(html, tag, attrMatch = "") {
  const regex = attrMatch
    ? new RegExp(`<${tag}\\b[^>]*${attrMatch}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i")
    : new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  return html.match(regex)?.[1] || "";
}

function extractLinksFromHtml(html) {
  return [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map((m) =>
    decodeHtml(m[1].trim())
  );
}

function extractImagesFromHtml(html) {
  return [...html.matchAll(/<img\b([^>]*)>/gi)].map((m) => ({
    src: decodeHtml(m[1].match(/src=["']([^"']*)["']/i)?.[1] || ""),
    alt: decodeHtml(m[1].match(/alt=["']([^"']*)["']/i)?.[1] || ""),
  }));
}

function firstTextDifference(a, b) {
  const wordsA = a.split(" ");
  const wordsB = b.split(" ");
  const len = Math.max(wordsA.length, wordsB.length);
  for (let i = 0; i < len; i++) {
    if (wordsA[i] !== wordsB[i]) {
      return `at word #${i}: noJS="${wordsA.slice(Math.max(0, i - 3), i + 5).join(" ")}" vs JS="${wordsB
        .slice(Math.max(0, i - 3), i + 5)
        .join(" ")}"`;
    }
  }
  return "identical";
}

async function launchHeadlessChrome() {
  const chromePath = findChromeExecutable();
  if (!chromePath) {
    throw new Error(
      "Could not find Chrome executable. Set CHROME_PATH to run headless browser rendering checks."
    );
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "lumbini-seo-chrome-"));
  const port = 9223 + Math.floor(Math.random() * 200);
  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--window-size=1280,800",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) {
        return {
          port,
          close: async () => {
            proc.kill("SIGKILL");
            await new Promise((r) => setTimeout(r, 200));
            fs.rmSync(userDataDir, { recursive: true, force: true });
          },
        };
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  proc.kill("SIGKILL");
  throw new Error("Timed out starting headless Chrome DevTools instance.");
}

async function inspectInChrome(port, url, disableJs) {
  const target = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {
      method: "PUT",
    })
  ).json();

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let seq = 0;
  const pending = new Map();
  const consoleIssues = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === "Runtime.consoleAPICalled") {
      if (msg.params.type === "error" || msg.params.type === "warning") {
        const text = msg.params.args
          .map((a) => a.value ?? a.description ?? "")
          .join(" ")
          .trim();
        if (text) consoleIssues.push(`${msg.params.type}: ${text}`);
      }
    } else if (msg.method === "Runtime.exceptionThrown") {
      const desc =
        msg.params.exceptionDetails.exception?.description ||
        msg.params.exceptionDetails.text;
      if (desc) consoleIssues.push(`exception: ${desc}`);
    }
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setScriptExecutionDisabled", { value: disableJs });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await send("Page.navigate", { url });
  await new Promise((r) => setTimeout(r, disableJs ? 450 : 1200));

  const res = await send("Runtime.evaluate", {
    expression: `(() => ({
      bodyText: document.body ? document.body.innerText : "",
      mainText: document.querySelector("main") ? document.querySelector("main").innerText : "",
      h1Text: document.querySelector("h1") ? document.querySelector("h1").innerText : "",
      imgCount: document.querySelectorAll("img").length
    }))()`,
    returnByValue: true,
  });

  ws.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`);

  return {
    ...res.result.value,
    consoleIssues,
  };
}

function getRouteExpectations(publicRoutes) {
  const minWordsByPath = {
    "/": 180,
    "/company": 300,
    "/collection": 150,
    "/infrastructure": 250,
    "/get-quote": 150,
    "/terms": 350,
    "/privacy": 300,
    "/site-map": 50,
  };

  const minImgsByPath = {
    "/": 14,
    "/company": 4,
    "/collection": 9,
    "/infrastructure": 12,
    "/get-quote": 9,
    "/terms": 2,
    "/privacy": 2,
    "/site-map": 2,
  };

  const expectedH1ByPath = {
    "/": "Granite cutting and polishing",
    "/company": "About The Lumbini Exports",
    "/collection": "Our Granite Collection",
    "/infrastructure": "Our Infrastructure and Facilities",
    "/get-quote": "Request a Quote",
    "/terms": "Terms and Conditions",
    "/privacy": "Privacy Policy",
    "/site-map": "Site Map",
  };

  const entries = publicRoutes.map((route) => {
    const isStone = route.path.startsWith("/collection/");
    return {
      path: route.path,
      expectedStatus: 200,
      minWords: minWordsByPath[route.path] ?? (isStone ? 200 : 100),
      minImgs: minImgsByPath[route.path] ?? (isStone ? 13 : 2),
      expectedH1Substr: expectedH1ByPath[route.path] ?? route.title,
    };
  });

  entries.push({
    path: "/non-existent-404",
    expectedStatus: 404,
    minWords: 20,
    minImgs: 2,
    expectedH1Substr: "Page Not Found",
  });

  return entries;
}

async function runRenderingSection(chromePort) {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();
  const stoneSlugs = routes
    .filter((r) => r.group.startsWith("Collection - "))
    .map((r) => r.path);

  const expectations = getRouteExpectations(routes);
  const requiredNavPaths = [
    "/",
    "/company",
    "/collection",
    "/infrastructure",
    "/get-quote",
    "/terms",
    "/privacy",
    "/site-map",
  ];

  console.log("======================================================");
  console.log("RENDERING VERIFICATION (Raw SSR HTML vs Headless JS DOM)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Routes: ${expectations.length} (15 public + 404 page)`);
  console.log("======================================================\n");

  let failures = 0;

  for (const spec of expectations) {
    const routeUrl = `${TEST_HOST}${spec.path}`;
    const routeFailures = [];

    // 1. Raw HTML fetch (zero JS)
    const rawRes = await fetch(routeUrl, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const rawHtml = await rawRes.text();

    if (rawRes.status !== spec.expectedStatus) {
      routeFailures.push(`HTTP status=${rawRes.status} (expected ${spec.expectedStatus})`);
    }

    const mainHtml = extractTagInner(rawHtml, "main");
    const h1Matches = [...mainHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    const h1Text = h1Matches[0] ? stripTags(h1Matches[0][1]) : "";
    if (h1Matches.length !== 1 || !h1Text || !h1Text.includes(spec.expectedH1Substr)) {
      routeFailures.push(`Missing/unexpected H1 in <main> (count=${h1Matches.length}, text="${h1Text}")`);
    }

    const mainVisibleText = stripTags(mainHtml);
    const mainWordCount = mainVisibleText.split(/\s+/).filter(Boolean).length;
    if (mainWordCount < spec.minWords) {
      routeFailures.push(`Main body word count too low: ${mainWordCount} < ${spec.minWords}`);
    }

    // Header desktop nav, full mobile drawer (nav + Request a Quote CTA), and footer links in raw HTML
    const headerHtml = extractTagInner(rawHtml, "header");
    const mobileIdx = rawHtml.indexOf('aria-label="Mobile Navigation Menu"');
    const mainIdx = rawHtml.indexOf("<main");
    const mobileDrawerHtml =
      mobileIdx !== -1 && mainIdx > mobileIdx ? rawHtml.slice(mobileIdx, mainIdx) : "";
    const footerHtml = extractTagInner(rawHtml, "footer");

    const headerLinks = new Set(extractLinksFromHtml(headerHtml));
    const mobileLinks = new Set(extractLinksFromHtml(mobileDrawerHtml));
    const footerLinks = new Set(extractLinksFromHtml(footerHtml));

    for (const p of ["/", "/company", "/collection", "/infrastructure", "/get-quote"]) {
      if (!headerLinks.has(p)) routeFailures.push(`Header raw HTML missing link "${p}"`);
      if (!mobileLinks.has(p)) routeFailures.push(`MobileNav raw HTML missing link "${p}"`);
    }
    for (const p of requiredNavPaths) {
      if (!footerLinks.has(p)) routeFailures.push(`Footer raw HTML missing link "${p}"`);
    }

    // Images in raw HTML
    const rawImgs = extractImagesFromHtml(rawHtml);
    if (rawImgs.length < spec.minImgs) {
      routeFailures.push(`Raw HTML <img> count=${rawImgs.length} < expected ${spec.minImgs}`);
    }
    for (const img of rawImgs) {
      if (!img.alt) routeFailures.push(`<img> missing alt attribute (${img.src})`);
    }

    // Route-specific raw HTML assertions
    if (spec.path === "/collection") {
      const mainLinks = new Set(extractLinksFromHtml(mainHtml));
      const missingStones = stoneSlugs.filter((s) => !mainLinks.has(s));
      if (missingStones.length > 0) {
        routeFailures.push(`/collection raw HTML missing stone cards: ${missingStones.join(", ")}`);
      }
    }
    if (spec.path === "/get-quote") {
      if (!mainVisibleText.includes("Your requirement") || !mainVisibleText.includes("Granite selection")) {
        routeFailures.push("/get-quote Step 1 missing in raw <main> HTML");
      }
      if (rawHtml.includes("animate-pulse") || rawHtml.includes('<template id="B:')) {
        routeFailures.push("/get-quote still renders Suspense fallback skeleton in raw HTML");
      }
    }

    // Forbidden placeholder/loading strings
    const rawBodyText = stripTags(extractTagInner(rawHtml, "body") || rawHtml);
    for (const forbidden of ["Photo Slot", "pending", "TBC", "TODO"]) {
      if (new RegExp(`\\b${forbidden}\\b`, "i").test(rawBodyText)) {
        routeFailures.push(`Raw HTML contains forbidden string "${forbidden}"`);
      }
    }
    const loadingMatches = [...rawBodyText.matchAll(/\bLoading\b/gi)];
    if (spec.path === "/infrastructure") {
      // /infrastructure intentionally has card heading "Loading" + "Loading crated granite slabs"
      if (loadingMatches.length > 2) {
        routeFailures.push(`Unexpected extra "Loading" occurrences on /infrastructure (${loadingMatches.length})`);
      }
    } else if (loadingMatches.length > 0 || /Loading\.{3}|Loading content/i.test(rawBodyText)) {
      routeFailures.push(`Raw HTML contains unexpected "Loading" text`);
    }

    // 2. Headless Chrome comparison: JS Disabled (raw HTML rendered with CSS) vs JS Enabled
    const noJsView = await inspectInChrome(chromePort, routeUrl, true);
    const jsView = await inspectInChrome(chromePort, routeUrl, false);

    const noJsNorm = normalizeText(noJsView.bodyText);
    const jsNorm = normalizeText(jsView.bodyText);

    if (noJsNorm !== jsNorm) {
      routeFailures.push(`Visible text differs between JS-disabled and JS-enabled Chrome (${firstTextDifference(noJsNorm, jsNorm)})`);
    }
    if (jsView.consoleIssues.length > 0) {
      routeFailures.push(`Browser console errors/hydration warnings: ${jsView.consoleIssues.join(" | ")}`);
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${spec.path} (status=${rawRes.status})`);
      for (const f of routeFailures) {
        console.log(`   - ${f}`);
      }
    } else {
      console.log(
        `✅ PASS ${spec.path} — status=${rawRes.status}, mainWords=${mainWordCount}, imgs=${rawImgs.length}, mobileNavLinks=${mobileLinks.size}, footerLinks=${footerLinks.size}, raw==JS=true, warnings=0`
      );
    }
  }

  console.log("\n======================================================");
  console.log(
    `Rendering Checks Summary: ${expectations.length - failures}/${expectations.length} PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");

  return failures;
}

function extractMetaContent(html, key) {
  const r1 = new RegExp(`<meta\\s+[^>]*(?:name|property)=["']${key}["'][^>]*content=["']([^"']*)["']`, "i");
  const r2 = new RegExp(`<meta\\s+[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["']${key}["']`, "i");
  const raw = html.match(r1)?.[1] ?? html.match(r2)?.[1] ?? null;
  return raw !== null ? decodeHtml(raw) : null;
}

async function runTitlesSection() {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();
  const testPaths = [...routes.map((r) => r.path), "/non-existent-404"];

  console.log("======================================================");
  console.log("TITLES VERIFICATION (Unique <title>, Length 30-62, OG/Twitter Mirror)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Routes: ${testPaths.length} (15 public + 404 page)`);
  console.log("======================================================\n");

  const seenTitles = new Map();
  const rows = [];
  let failures = 0;

  for (const routePath of testPaths) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const html = await res.text();
    const titleMatches = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    const rawTitle = titleMatches[0] ? decodeHtml(titleMatches[0][1]).replace(/\s+/g, " ").trim() : "";
    const ogTitle = extractMetaContent(html, "og:title");
    const twitterTitle = extractMetaContent(html, "twitter:title");
    const routeFailures = [];

    if (titleMatches.length === 0 || !rawTitle) {
      routeFailures.push("Missing <title> tag");
    } else if (titleMatches.length > 1) {
      routeFailures.push(`Multiple <title> tags found (${titleMatches.length})`);
    }

    if (rawTitle.length < 30 || rawTitle.length > 62) {
      routeFailures.push(`Title length ${rawTitle.length} outside [30, 62] range`);
    }

    if (rawTitle) {
      if (seenTitles.has(rawTitle)) {
        routeFailures.push(`Duplicate title also used on "${seenTitles.get(rawTitle)}"`);
      } else {
        seenTitles.set(rawTitle, routePath);
      }
    }

    if (ogTitle !== rawTitle) {
      routeFailures.push(`og:title mismatch: "${ogTitle}" != "${rawTitle}"`);
    }
    if (twitterTitle !== rawTitle) {
      routeFailures.push(`twitter:title mismatch: "${twitterTitle}" != "${rawTitle}"`);
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${routePath} (${rawTitle.length} chars): "${rawTitle}"`);
      for (const f of routeFailures) {
        console.log(`   - ${f}`);
      }
    } else {
      console.log(`✅ PASS ${routePath} (${rawTitle.length} chars): "${rawTitle}"`);
    }

    rows.push({
      Route: routePath,
      Status: routeFailures.length === 0 ? "PASS" : "FAIL",
      Length: rawTitle.length,
      Title: rawTitle,
    });
  }

  console.log("\n======================================================");
  console.log(`Titles Checks Summary: ${testPaths.length - failures}/${testPaths.length} PASSED, ${failures} FAILED`);
  console.log("======================================================\n");

  return failures;
}

function jaccardSimilarity(a, b) {
  const tokenize = (s) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 0)
    );
  const setA = tokenize(a);
  const setB = tokenize(b);
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

async function runDescriptionsSection() {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();
  const testPaths = [...routes.map((r) => r.path), "/non-existent-404"];

  console.log("======================================================");
  console.log("DESCRIPTIONS VERIFICATION (Unique Meta, Length 110-160, <80% Sim, OG/Twitter)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Routes: ${testPaths.length} (15 public + 404 page)`);
  console.log("======================================================\n");

  const collected = [];
  for (const routePath of testPaths) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const html = await res.text();
    const metaDescTags = [
      ...html.matchAll(/<meta\s+[^>]*name=["']description["'][^>]*>/gi),
    ];
    const desc = extractMetaContent(html, "description") || "";
    const ogDesc = extractMetaContent(html, "og:description");
    const twitterDesc = extractMetaContent(html, "twitter:description");

    collected.push({
      routePath,
      tagCount: metaDescTags.length,
      desc,
      ogDesc,
      twitterDesc,
    });
  }

  const seenDescs = new Map();
  let failures = 0;
  let maxSim = 0;
  let maxPair = "";

  for (let i = 0; i < collected.length; i++) {
    const item = collected[i];
    const routeFailures = [];

    if (item.tagCount === 0 || !item.desc) {
      routeFailures.push("Missing <meta name=\"description\">");
    } else if (item.tagCount > 1) {
      routeFailures.push(`Multiple <meta name="description"> tags found (${item.tagCount})`);
    }

    if (item.desc.length < 110 || item.desc.length > 160) {
      routeFailures.push(`Description length ${item.desc.length} outside [110, 160] range`);
    }

    if (item.desc) {
      if (seenDescs.has(item.desc)) {
        routeFailures.push(`Duplicate description also used on "${seenDescs.get(item.desc)}"`);
      } else {
        seenDescs.set(item.desc, item.routePath);
      }
    }

    if (item.ogDesc !== item.desc) {
      routeFailures.push(`og:description mismatch`);
    }
    if (item.twitterDesc !== item.desc) {
      routeFailures.push(`twitter:description mismatch`);
    }

    for (let j = 0; j < collected.length; j++) {
      if (i === j) continue;
      const sim = jaccardSimilarity(item.desc, collected[j].desc);
      if (sim > maxSim) {
        maxSim = sim;
        maxPair = `${item.routePath} vs ${collected[j].routePath}`;
      }
      if (sim > 0.8) {
        routeFailures.push(
          `Too similar (${(sim * 100).toFixed(1)}%) to ${collected[j].routePath}`
        );
      }
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${item.routePath} (${item.desc.length} chars): "${item.desc}"`);
      for (const f of routeFailures) {
        console.log(`   - ${f}`);
      }
    } else {
      console.log(`✅ PASS ${item.routePath} (${item.desc.length} chars): "${item.desc}"`);
    }
  }

  console.log(`\nMax pairwise description similarity: ${(maxSim * 100).toFixed(1)}% (${maxPair})`);
  console.log("======================================================");
  console.log(
    `Descriptions Checks Summary: ${testPaths.length - failures}/${testPaths.length} PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");

  return failures;
}

function extractCanonicalTags(html) {
  const tags = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)];
  return tags.map((m) =>
    decodeHtml(m[0].match(/href=["']([^"']*)["']/i)?.[1] || "")
  );
}

function validateCanonicalHtml({ html, expectedUrl, baseUrl, failuresList }) {
  const canonicals = extractCanonicalTags(html);
  const ogUrl = extractMetaContent(html, "og:url");
  const hreflangs = [...html.matchAll(/<link\b[^>]*hreflang=/gi)];

  if (canonicals.length !== 1) {
    failuresList.push(`Expected 1 <link rel="canonical">, found ${canonicals.length}`);
    return null;
  }

  const canonical = canonicals[0];
  if (!canonical.startsWith("https://")) {
    failuresList.push(`Canonical is not https absolute URL: "${canonical}"`);
  }
  const expectedHost = new URL(baseUrl).host;
  let parsed;
  try {
    parsed = new URL(canonical);
    if (parsed.host !== expectedHost) {
      failuresList.push(`Canonical host "${parsed.host}" != expected "${expectedHost}"`);
    }
    if (parsed.search) {
      failuresList.push(`Canonical contains query string: "${canonical}"`);
    }
  } catch {
    failuresList.push(`Invalid canonical URL syntax: "${canonical}"`);
  }

  if (canonical.endsWith("/")) {
    failuresList.push(`Canonical has trailing slash: "${canonical}"`);
  }
  if (canonical !== expectedUrl) {
    failuresList.push(`Canonical "${canonical}" != expected sitemap URL "${expectedUrl}"`);
  }
  if (ogUrl !== canonical) {
    failuresList.push(`og:url "${ogUrl}" != canonical "${canonical}"`);
  }
  if (hreflangs.length > 0) {
    failuresList.push(`Unexpected hreflang tags found (${hreflangs.length})`);
  }

  return canonical;
}

function rawHttpRequest(urlStr, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const transport = parsed.protocol === "https:" ? https : http;
    const req = transport.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === "https:" ? 443 : 80),
        path: `${parsed.pathname}${parsed.search}`,
        method: "GET",
        headers,
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          resolve({
            status: res.statusCode || 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    req.end();
  });
}

async function runCanonicalsSection() {
  const { getPublicRoutes, getProductionWwwHost, toAbsoluteUrl } = loadRoutesModule();
  const baseUrl = getProductionWwwHost();
  const routes = getPublicRoutes();

  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`);
  const sitemapXml = await sitemapRes.text();
  const sitemapLocs = new Set(
    [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim())
  );

  console.log("======================================================");
  console.log("CANONICALS VERIFICATION (1 Canonical/Page, Sitemap Match, Variants, og:url)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Expected Canonical Host: ${baseUrl}`);
  console.log("======================================================\n");

  let failures = 0;

  // 1. Every public route
  for (const route of routes) {
    const expectedUrl = toAbsoluteUrl(route.path, baseUrl);
    const res = await fetch(`${TEST_HOST}${route.path}`, { redirect: "manual" });
    const html = await res.text();
    const routeFailures = [];

    if (!sitemapLocs.has(expectedUrl)) {
      routeFailures.push(`Expected URL "${expectedUrl}" missing from /sitemap.xml`);
    }
    const found = validateCanonicalHtml({
      html,
      expectedUrl,
      baseUrl,
      failuresList: routeFailures,
    });

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${route.path} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(`✅ PASS ${route.path} -> canonical=${found} (og:url match, 0 hreflang)`);
    }
  }

  // 2. 404 page should have ZERO canonical tags and zero hreflang
  {
    const res404 = await fetch(`${TEST_HOST}/non-existent-404`, { redirect: "manual" });
    const html404 = await res404.text();
    const canon404 = extractCanonicalTags(html404);
    const hreflang404 = [...html404.matchAll(/<link\b[^>]*hreflang=/gi)];
    if (res404.status !== 404 || canon404.length !== 0 || hreflang404.length !== 0) {
      failures++;
      console.log(`❌ FAIL /non-existent-404 -> status=${res404.status}, canonicals=${canon404.length}, hreflangs=${hreflang404.length}`);
    } else {
      console.log(`✅ PASS /non-existent-404 -> status=404, 0 canonicals, 0 hreflang`);
    }
  }

  // 3. Variants table
  console.log("\n--- Variant Canonical & Redirect Checks ---");
  const variantCases = [
    {
      label: "http (X-Forwarded-Proto: http)",
      path: "/company",
      headers: { Host: "www.thelumbiniexports.in", "X-Forwarded-Proto": "http" },
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/company", baseUrl),
    },
    {
      label: "non-www (Host: thelumbiniexports.in)",
      path: "/collection",
      headers: { Host: "thelumbiniexports.in" },
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/collection", baseUrl),
    },
    {
      label: "trailing slash (/company/)",
      path: "/company/",
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/company", baseUrl),
    },
    {
      label: "trailing slash (/collection/)",
      path: "/collection/",
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/collection", baseUrl),
    },
    {
      label: "uppercase (/Company)",
      path: "/Company",
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/company", baseUrl),
    },
    {
      label: "uppercase (/Collection/Tan-Brown)",
      path: "/Collection/Tan-Brown",
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/collection/tan-brown", baseUrl),
    },
    {
      label: "index path (/index.html)",
      path: "/index.html",
      expectRedirect: 301,
      expectedCanonical: toAbsoluteUrl("/", baseUrl),
    },
    {
      label: "query param (/collection?category=colour)",
      path: "/collection?category=colour",
      expectRedirect: null,
      expectedCanonical: toAbsoluteUrl("/collection", baseUrl),
    },
    {
      label: "query param (/collection?category=finish)",
      path: "/collection?category=finish",
      expectRedirect: null,
      expectedCanonical: toAbsoluteUrl("/collection", baseUrl),
    },
    {
      label: "query param (/get-quote?stone=tan-brown&quantity=100)",
      path: "/get-quote?stone=tan-brown&quantity=100",
      expectRedirect: null,
      expectedCanonical: toAbsoluteUrl("/get-quote", baseUrl),
    },
  ];

  for (const vc of variantCases) {
    const vFailures = [];
    const res = await rawHttpRequest(`${TEST_HOST}${vc.path}`, vc.headers || {});

    let targetHtml = "";
    let redirectLocation = null;

    if (vc.expectRedirect) {
      if (res.status !== vc.expectRedirect) {
        vFailures.push(`Expected HTTP ${vc.expectRedirect}, got ${res.status}`);
      }
      redirectLocation = String(res.headers["location"] || "");
      const resolvedDest = new URL(redirectLocation, vc.expectedCanonical);
      const normalizedRedirectUrl = resolvedDest.href.replace(/\/+$/, "");
      if (normalizedRedirectUrl !== vc.expectedCanonical) {
        vFailures.push(
          `Redirect location "${redirectLocation}" resolved to "${normalizedRedirectUrl}", expected "${vc.expectedCanonical}"`
        );
      }
      const destPath = resolvedDest.pathname === "" ? "/" : resolvedDest.pathname;
      const followRes = await rawHttpRequest(`${TEST_HOST}${destPath}`);
      if (followRes.status !== 200) {
        vFailures.push(`Redirect target ${destPath} returned HTTP ${followRes.status}`);
      }
      targetHtml = followRes.body;
    } else {
      if (res.status !== 200) {
        vFailures.push(`Expected HTTP 200, got ${res.status}`);
      }
      targetHtml = res.body;
    }

    const foundCanonical = validateCanonicalHtml({
      html: targetHtml,
      expectedUrl: vc.expectedCanonical,
      baseUrl,
      failuresList: vFailures,
    });

    if (vFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${vc.label} -> ${vFailures.join(" | ")}`);
    } else {
      const via = vc.expectRedirect ? `301 -> ${redirectLocation} -> ` : "200 -> ";
      console.log(`✅ PASS ${vc.label}: ${via}canonical=${foundCanonical}`);
    }
  }

  console.log("\n======================================================");
  console.log(
    `Canonicals Checks Summary: ${routes.length + 1 + variantCases.length - failures}/${routes.length + 1 + variantCases.length} PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");

  return failures;
}

async function runHeadingsSection(chromePort) {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();
  const testPaths = [...routes.map((r) => r.path), "/non-existent-404"];

  console.log("======================================================");
  console.log("HEADINGS VERIFICATION (Single Visible H1, No Header/Nav/Footer H1, Heading Order)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Routes: ${testPaths.length} (15 public + 404 page)`);
  console.log("======================================================\n");

  let failures = 0;

  for (const routePath of testPaths) {
    const target = await (
      await fetch(`http://127.0.0.1:${chromePort}/json/new?about:blank`, { method: "PUT" })
    ).json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });

    let seq = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++seq;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: `${TEST_HOST}${routePath}` });
    await new Promise((r) => setTimeout(r, 700));

    const evalRes = await send("Runtime.evaluate", {
      expression: `(() => {
        const nodes = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")];
        const list = nodes.map((el) => {
          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          const inLandmark = Boolean(el.closest("header, nav, footer"));
          const inMain = Boolean(el.closest("main"));
          const isVisible =
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            parseFloat(style.opacity || "1") > 0 &&
            rect.width > 1 &&
            rect.height > 1;
          return {
            tag: el.tagName.toLowerCase(),
            level: Number(el.tagName.slice(1)),
            text: (el.innerText || "").replace(/\\u00a0/g, " ").replace(/\\s+/g, " ").trim(),
            inLandmark,
            inMain,
            isVisible,
          };
        });
        const chromeHeadings = document.querySelectorAll("header h1, header h2, header h3, nav h1, nav h2, nav h3, footer h1, footer h2, footer h3").length;
        return { list, chromeHeadings };
      })()`,
      returnByValue: true,
    });

    ws.close();
    await fetch(`http://127.0.0.1:${chromePort}/json/close/${target.id}`);

    const { list, chromeHeadings } = evalRes.result.value;
    const h1s = list.filter((h) => h.level === 1);
    const routeFailures = [];

    if (h1s.length !== 1) {
      routeFailures.push(`Expected exactly 1 <h1>, found ${h1s.length}`);
    } else {
      const h1 = h1s[0];
      if (!h1.text) routeFailures.push("H1 text is empty");
      if (!h1.isVisible) routeFailures.push("H1 is hidden/invisible");
      if (h1.inLandmark) routeFailures.push("H1 is inside <header>, <nav>, or <footer>");
      if (!h1.inMain) routeFailures.push("H1 is not inside <main>");
    }

    if (chromeHeadings > 0) {
      routeFailures.push(`Found ${chromeHeadings} heading(s) (h1-h3) inside header/nav/footer`);
    }

    if (list.length === 0 || list[0].level !== 1) {
      routeFailures.push(`First heading must be <h1>, got ${list[0]?.tag || "none"}`);
    } else {
      let prevLevel = list[0].level;
      for (let i = 1; i < list.length; i++) {
        if (list[i].level - prevLevel > 1) {
          routeFailures.push(
            `Heading level skipped: <h${prevLevel}> -> <h${list[i].level}> ("${list[i].text}")`
          );
        }
        prevLevel = list[i].level;
      }
    }

    const outline = list.map((h) => `${h.tag}: ${h.text}`).join(" | ");
    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${routePath} — H1="${h1s[0]?.text || ""}" -> ${routeFailures.join(" ; ")}`);
      console.log(`   Outline: ${outline}`);
    } else {
      console.log(`✅ PASS ${routePath} — H1: "${h1s[0].text}"`);
      console.log(`   Outline: ${outline}`);
    }
  }

  console.log("\n======================================================");
  console.log(
    `Headings Checks Summary: ${testPaths.length - failures}/${testPaths.length} PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");

  return failures;
}

function extractBreadcrumbJsonLds(html) {
  const scripts = [
    ...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];
  const results = [];
  for (const m of scripts) {
    const raw = m[1].trim();
    if (!raw) continue;
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }
    const candidates = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.["@graph"])
      ? parsed["@graph"]
      : [parsed];
    for (const node of candidates) {
      const types = Array.isArray(node?.["@type"]) ? node["@type"] : [node?.["@type"]];
      if (types.includes("BreadcrumbList")) {
        results.push(node);
      }
    }
  }
  return results;
}

async function runBreadcrumbsSection() {
  const { getPublicRoutes, getBreadcrumbs, getProductionWwwHost, toAbsoluteUrl } =
    loadRoutesModule();
  const baseUrl = getProductionWwwHost();
  const routes = getPublicRoutes();

  console.log("======================================================");
  console.log("BREADCRUMBS VERIFICATION (Visible HTML, CSS Separators, 200 Links, JSON-LD Match)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Expected Origin: ${baseUrl}`);
  console.log("======================================================\n");

  let failures = 0;
  const parentStatusCache = new Map();

  async function getParentStatus(hrefPath) {
    if (parentStatusCache.has(hrefPath)) return parentStatusCache.get(hrefPath);
    const res = await fetch(`${TEST_HOST}${hrefPath}`, { redirect: "manual" });
    parentStatusCache.set(hrefPath, res.status);
    return res.status;
  }

  // 1. Pages that MUST have zero breadcrumbs: Home (/) and 404
  for (const excluded of ["/", "/non-existent-404"]) {
    const res = await fetch(`${TEST_HOST}${excluded}`, { redirect: "manual" });
    const html = await res.text();
    const navMatches = [...html.matchAll(/<nav\b[^>]*aria-label=["']Breadcrumb["'][^>]*>/gi)];
    const jsonLds = extractBreadcrumbJsonLds(html);
    const expectedStatus = excluded === "/non-existent-404" ? 404 : 200;

    if (res.status !== expectedStatus || navMatches.length !== 0 || jsonLds.length !== 0) {
      failures++;
      console.log(
        `❌ FAIL ${excluded} -> status=${res.status}, breadcrumbNavs=${navMatches.length}, BreadcrumbList=${jsonLds.length}`
      );
    } else {
      console.log(`✅ PASS ${excluded} -> status=${res.status}, 0 breadcrumb nav, 0 BreadcrumbList`);
    }
  }

  // 2. All other public routes
  const breadcrumbRoutes = routes.filter((r) => r.path !== "/");
  for (const route of breadcrumbRoutes) {
    const routeFailures = [];
    const expectedItems = getBreadcrumbs(route.path);

    if (expectedItems.length < 2) {
      routeFailures.push(`getBreadcrumbs("${route.path}") returned ${expectedItems.length} items`);
    }

    const res = await fetch(`${TEST_HOST}${route.path}`, { redirect: "manual" });
    const html = await res.text();
    if (res.status !== 200) {
      routeFailures.push(`HTTP status ${res.status}`);
    }

    const navMatches = [
      ...html.matchAll(/<nav\b[^>]*aria-label=["']Breadcrumb["'][^>]*>([\s\S]*?)<\/nav>/gi),
    ];
    if (navMatches.length !== 1) {
      routeFailures.push(`Expected 1 <nav aria-label="Breadcrumb">, found ${navMatches.length}`);
    } else {
      const navMatch = navMatches[0];
      const headerCloseIdx = html.search(/<\/header>/i);
      const h1OpenIdx = html.search(/<h1\b/i);
      const mainOpenIdx = html.search(/<main\b/i);

      if (headerCloseIdx === -1 || h1OpenIdx === -1 || mainOpenIdx === -1) {
        routeFailures.push("Missing </header>, <main>, or <h1> in raw HTML");
      } else if (
        !(
          navMatch.index > headerCloseIdx &&
          navMatch.index > mainOpenIdx &&
          navMatch.index < h1OpenIdx
        )
      ) {
        routeFailures.push(
          `Breadcrumb nav placement invalid (headerClose=${headerCloseIdx}, mainOpen=${mainOpenIdx}, nav=${navMatch.index}, h1=${h1OpenIdx})`
        );
      }

      const navInner = navMatch[1];
      const olMatch = navInner.match(/<ol\b[^>]*>([\s\S]*?)<\/ol>/i);
      if (!olMatch) {
        routeFailures.push("Missing <ol> inside <nav aria-label=\"Breadcrumb\">");
      } else {
        const olHtml = olMatch[1];
        const strippedOlText = stripTags(olHtml);
        if (/[\/<>]/.test(strippedOlText)) {
          routeFailures.push(`Found text separator character in <ol>: "${strippedOlText}"`);
        }

        const liMatches = [...olHtml.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)];
        if (liMatches.length !== expectedItems.length) {
          routeFailures.push(
            `Expected ${expectedItems.length} <li> items, found ${liMatches.length}`
          );
        } else {
          for (let i = 0; i < liMatches.length; i++) {
            const liHtml = liMatches[i][1];
            const expected = expectedItems[i];
            const itemText = normalizeText(stripTags(liHtml));

            if (itemText !== expected.name) {
              routeFailures.push(
                `Item #${i + 1} visible text "${itemText}" !== expected "${expected.name}"`
              );
            }

            if (i > 0) {
              const sepMatch = liHtml.match(/aria-hidden=["']true["']/i);
              if (!sepMatch) {
                routeFailures.push(`Item #${i + 1} missing aria-hidden="true" CSS separator`);
              }
            }

            const isLast = i === liMatches.length - 1;
            const linkMatch = liHtml.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
            const hasAriaCurrent = /aria-current=["']page["']/i.test(liHtml);

            if (!isLast) {
              if (!linkMatch) {
                routeFailures.push(`Parent item #${i + 1} ("${expected.name}") missing <a href>`);
              } else {
                const href = decodeHtml(linkMatch[1].trim());
                if (href !== expected.path) {
                  routeFailures.push(
                    `Parent item #${i + 1} href="${href}" !== expected "${expected.path}"`
                  );
                } else {
                  const status = await getParentStatus(href);
                  if (status !== 200) {
                    routeFailures.push(`Parent link "${href}" returned HTTP ${status}`);
                  }
                }
              }
              if (hasAriaCurrent) {
                routeFailures.push(`Parent item #${i + 1} unexpectedly has aria-current="page"`);
              }
            } else {
              if (!hasAriaCurrent) {
                routeFailures.push(`Final item "${expected.name}" missing aria-current="page"`);
              }
              if (linkMatch) {
                routeFailures.push(`Final item "${expected.name}" must be plain text, not <a>`);
              }
            }
          }
        }
      }
    }

    const jsonLds = extractBreadcrumbJsonLds(html);
    if (jsonLds.length !== 1) {
      routeFailures.push(`Expected 1 BreadcrumbList JSON-LD block, found ${jsonLds.length}`);
    } else {
      const elements = jsonLds[0]?.itemListElement;
      if (!Array.isArray(elements) || elements.length !== expectedItems.length) {
        routeFailures.push(
          `BreadcrumbList.itemListElement count (${elements?.length}) !== visible trail count (${expectedItems.length})`
        );
      } else {
        for (let i = 0; i < expectedItems.length; i++) {
          const entry = elements[i];
          const expected = expectedItems[i];
          const expectedAbs = toAbsoluteUrl(expected.path, baseUrl);
          if (entry?.["@type"] !== "ListItem") {
            routeFailures.push(`JSON-LD item #${i + 1} @type="${entry?.["@type"]}" !== "ListItem"`);
          }
          if (entry?.position !== i + 1) {
            routeFailures.push(`JSON-LD item #${i + 1} position=${entry?.position} !== ${i + 1}`);
          }
          if (entry?.name !== expected.name) {
            routeFailures.push(
              `JSON-LD item #${i + 1} name="${entry?.name}" !== "${expected.name}"`
            );
          }
          if (entry?.item !== expectedAbs) {
            routeFailures.push(
              `JSON-LD item #${i + 1} item="${entry?.item}" !== "${expectedAbs}"`
            );
          }
        }
      }
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${route.path} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(
        `✅ PASS ${route.path} -> ${expectedItems.map((x) => x.name).join(" > ")} (JSON-LD & HTML 1:1)`
      );
    }
  }

  console.log("\n======================================================");
  console.log(
    `Breadcrumbs Checks Summary: ${breadcrumbRoutes.length + 2 - failures}/${
      breadcrumbRoutes.length + 2
    } PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");

  return failures;
}

function extractAnchorsWithText(htmlFragment, stripBreadcrumbs = false) {
  let targetHtml = htmlFragment;
  if (stripBreadcrumbs) {
    targetHtml = targetHtml.replace(
      /<nav\b[^>]*aria-label=["']Breadcrumb["'][^>]*>[\s\S]*?<\/nav>/gi,
      ""
    );
  }
  const anchors = [];
  const regex = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(targetHtml)) !== null) {
    const attrs = match[1];
    const inner = match[2];
    const hrefMatch = attrs.match(/\bhref=["']([^"']*)["']/i);
    if (!hrefMatch) continue;
    const href = decodeHtml(hrefMatch[1].trim());
    const relMatch = attrs.match(/\brel=["']([^"']*)["']/i);
    const rel = relMatch ? relMatch[1].toLowerCase() : "";
    const ariaLabelMatch = attrs.match(/\baria-label=["']([^"']*)["']/i);
    const ariaLabel = ariaLabelMatch ? decodeHtml(ariaLabelMatch[1].trim()) : "";
    const imgAltMatch = inner.match(/<img\b[^>]*\balt=["']([^"']*)["']/i);
    const imgAlt = imgAltMatch ? decodeHtml(imgAltMatch[1].trim()) : "";

    let text = normalizeText(stripTags(inner))
      .replace(/^[\u2190\u2192\u2197\s]+|[\u2190\u2192\u2197\s]+$/g, "")
      .trim();
    if (!text) {
      text = ariaLabel || imgAlt;
    }

    anchors.push({ href, rel, text });
  }
  return anchors;
}

async function runLinksSection() {
  const { getProductionWwwHost, toAbsoluteUrl } = loadRoutesModule();
  const baseUrl = getProductionWwwHost();

  const sitemapRes = await fetch(`${TEST_HOST}/sitemap.xml`);
  const sitemapXml = await sitemapRes.text();
  const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
  const sitemapPaths = sitemapUrls.map((u) => new URL(u).pathname.replace(/\/+$/, "") || "/");

  console.log("======================================================");
  console.log("INTERNAL LINKS CRAWL (Raw HTML BFS from /, Depth <= 2, Anchors, Status 200)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Sitemap URLs: ${sitemapPaths.length}`);
  console.log("======================================================\n");

  let failures = 0;
  const visited = new Map(); // path -> { depth, status, html, mainContextualCount }
  const queue = [{ path: "/", depth: 0 }];
  const inboundAllSources = new Map(); // dest -> Set(source)
  const inboundMainSources = new Map(); // dest -> Set(source)
  const anchorsByDest = new Map(); // dest -> Set(anchorText)
  const linkIssues = [];

  const genericAnchorRe = /^(click here|here|read more|more|learn more|view details|details|link|this page|go)$/i;

  function classifyInternalHref(rawHref) {
    if (!rawHref) return { kind: "empty" };
    if (/^(mailto:|tel:|javascript:)/i.test(rawHref)) return { kind: "protocol" };
    if (rawHref.startsWith("#")) return { kind: "hash", rawHref };
    if (rawHref.startsWith("//")) return { kind: "external" };

    let parsed;
    try {
      if (rawHref.startsWith("/")) {
        parsed = new URL(rawHref, TEST_HOST);
      } else if (/^https?:\/\//i.test(rawHref)) {
        const candidate = new URL(rawHref);
        const prodHost = new URL(baseUrl).host;
        const testHost = new URL(TEST_HOST).host;
        if (candidate.host !== prodHost && candidate.host !== testHost) {
          return { kind: "external" };
        }
        parsed = candidate;
      } else {
        parsed = new URL(rawHref, `${TEST_HOST}/`);
      }
    } catch {
      return { kind: "invalid" };
    }

    const cleanPath = parsed.pathname.replace(/\/+$/, "") || "/";
    return {
      kind: "internal",
      path: cleanPath,
      hasQuery: parsed.search.length > 0,
      fullHref: rawHref,
    };
  }

  const fetchCache = new Map();
  async function fetchNoRedirect(routePath) {
    if (fetchCache.has(routePath)) return fetchCache.get(routePath);
    const res = await fetch(`${TEST_HOST}${routePath}`, { redirect: "manual" });
    const html = await res.text();
    const record = { status: res.status, html };
    fetchCache.set(routePath, record);
    return record;
  }

  while (queue.length > 0) {
    const { path: currentPath, depth } = queue.shift();
    if (visited.has(currentPath)) {
      const existing = visited.get(currentPath);
      if (depth < existing.depth) existing.depth = depth;
      continue;
    }

    const { status, html } = await fetchNoRedirect(currentPath);
    const mainInner = extractTagInner(html, "main");
    const mainAnchors = extractAnchorsWithText(mainInner, true);
    const allAnchors = extractAnchorsWithText(html, false);

    let mainPageLinksCount = 0;

    for (const anchor of allAnchors) {
      const classified = classifyInternalHref(anchor.href);
      if (classified.kind === "external" || classified.kind === "protocol") continue;

      if (classified.kind === "empty" || classified.kind === "invalid") {
        linkIssues.push(`${currentPath}: invalid/empty href="${anchor.href}"`);
        continue;
      }

      if (anchor.rel.split(/\s+/).includes("nofollow")) {
        linkIssues.push(`${currentPath}: internal link to "${anchor.href}" has rel="nofollow"`);
      }

      if (!anchor.text) {
        linkIssues.push(`${currentPath}: empty anchor text for href="${anchor.href}"`);
      } else if (genericAnchorRe.test(anchor.text)) {
        linkIssues.push(`${currentPath}: generic anchor "${anchor.text}" for href="${anchor.href}"`);
      }

      if (classified.kind === "hash") continue;

      if (classified.hasQuery) {
        linkIssues.push(`${currentPath}: internal link contains query string "${anchor.href}"`);
      }

      const destPath = classified.path;
      const targetResp = await fetchNoRedirect(destPath);
      if (targetResp.status !== 200) {
        linkIssues.push(
          `${currentPath} -> ${anchor.href} returned HTTP ${targetResp.status} (expected 200, no redirect/error)`
        );
      }

      if (destPath !== currentPath) {
        if (!inboundAllSources.has(destPath)) inboundAllSources.set(destPath, new Set());
        inboundAllSources.get(destPath).add(currentPath);
      }

      if (!anchorsByDest.has(destPath)) anchorsByDest.set(destPath, new Set());
      if (anchor.text) anchorsByDest.get(destPath).add(anchor.text);

      if (!visited.has(destPath) && !queue.some((q) => q.path === destPath)) {
        queue.push({ path: destPath, depth: depth + 1 });
      }
    }

    for (const anchor of mainAnchors) {
      const classified = classifyInternalHref(anchor.href);
      if (classified.kind === "internal" && classified.path !== currentPath) {
        mainPageLinksCount++;
        if (!inboundMainSources.has(classified.path)) {
          inboundMainSources.set(classified.path, new Set());
        }
        inboundMainSources.get(classified.path).add(currentPath);
      }
    }

    if (mainPageLinksCount < 3) {
      linkIssues.push(
        `${currentPath}: expected >= 3 contextual internal links inside <main>, found ${mainPageLinksCount}`
      );
    }

    visited.set(currentPath, {
      depth,
      status,
      mainContextualCount: mainPageLinksCount,
    });
  }

  for (const issue of linkIssues) {
    failures++;
    console.log(`❌ FAIL ${issue}`);
  }

  const flaggedAnchors = [];
  for (const sitemapPath of sitemapPaths) {
    const info = visited.get(sitemapPath);
    const inboundAll = inboundAllSources.get(sitemapPath)?.size || 0;
    const inboundMain = inboundMainSources.get(sitemapPath)?.size || 0;
    const anchors = [...(anchorsByDest.get(sitemapPath) || [])];
    const isLegal = sitemapPath === "/terms" || sitemapPath === "/privacy";
    const minInbound = isLegal ? 2 : 3;

    const routeErrors = [];
    if (!info) {
      routeErrors.push("orphan/unreachable from /");
    } else if (info.depth > 2) {
      routeErrors.push(`click depth ${info.depth} > 2`);
    }
    if (inboundAll < minInbound) {
      routeErrors.push(`inbound links ${inboundAll} < ${minInbound}`);
    }

    const flagNote = anchors.length > 3 ? ` ⚠️ FLAG (>3 distinct anchors: ${anchors.length})` : "";
    if (anchors.length > 3) {
      flaggedAnchors.push({ path: sitemapPath, count: anchors.length, anchors });
    }

    if (routeErrors.length > 0) {
      failures++;
      console.log(`❌ FAIL ${toAbsoluteUrl(sitemapPath, baseUrl)} -> ${routeErrors.join(" | ")}`);
    } else {
      console.log(
        `✅ PASS ${sitemapPath} | depth=${info.depth} | mainOut=${info.mainContextualCount} | inAll=${inboundAll} (inMain=${inboundMain}) | anchors(${anchors.length})=[${anchors.join(" | ")}]${flagNote}`
      );
    }
  }

  if (flaggedAnchors.length > 0) {
    console.log("\n--- Flagged Destinations (>3 Distinct Anchor Texts) ---");
    for (const f of flaggedAnchors) {
      console.log(`⚠️ ${f.path} (${f.count}): ${f.anchors.join(" | ")}`);
    }
  }

  console.log("\n======================================================");
  console.log(
    `Links Checks Summary: ${sitemapPaths.length} sitemap routes crawled, ${linkIssues.length} link issues, ${failures} total failures`
  );
  console.log("======================================================\n");

  return failures;
}

async function main() {
  const chrome = await launchHeadlessChrome();
  let renderingFailures = 0;
  let headingFailures = 0;
  try {
    renderingFailures = await runRenderingSection(chrome.port);
    headingFailures = await runHeadingsSection(chrome.port);
  } finally {
    await chrome.close();
  }

  const titleFailures = await runTitlesSection();
  const descriptionFailures = await runDescriptionsSection();
  const canonicalFailures = await runCanonicalsSection();
  const breadcrumbFailures = await runBreadcrumbsSection();
  const linkFailures = await runLinksSection();
  const totalFailures =
    renderingFailures +
    headingFailures +
    titleFailures +
    descriptionFailures +
    canonicalFailures +
    breadcrumbFailures +
    linkFailures;
  assert.equal(totalFailures, 0, `${totalFailures} SEO check failure(s)`);
}

main().catch((err) => {
  console.error("❌ CHECK-SEO FAILED:", err);
  process.exit(1);
});
