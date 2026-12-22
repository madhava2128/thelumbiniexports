import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { loadRoutesModule, loadSiteModule } from "./load-routes.mjs";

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

function normalizeImgFilePath(src) {
  if (!src) return "";
  try {
    if (src.includes("/_next/image")) {
      const parsed = new URL(src, "http://localhost");
      const innerUrl = parsed.searchParams.get("url");
      if (innerUrl) return innerUrl.split("?")[0];
    }
    const parsed = new URL(src, "http://localhost");
    return parsed.pathname;
  } catch {
    return src.split("?")[0];
  }
}

function extractImagesFromHtml(html) {
  const buttonRanges = [];
  for (const bm of html.matchAll(/<button\b([^>]*)>[\s\S]*?<\/button>/gi)) {
    const bAttrs = bm[1];
    const bAriaLabel = decodeHtml(bAttrs.match(/\baria-label=["']([^"']*)["']/i)?.[1] || "").trim();
    if (bAriaLabel) {
      buttonRanges.push({
        start: bm.index ?? 0,
        end: (bm.index ?? 0) + bm[0].length,
        ariaLabel: bAriaLabel,
      });
    }
  }

  return [...html.matchAll(/<img\b([^>]*)>/gi)].map((m) => {
    const attrs = m[1];
    const src = decodeHtml(attrs.match(/\bsrc=["']([^"']*)["']/i)?.[1] || "");
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    const hasAlt = altMatch !== null;
    const alt = altMatch ? decodeHtml(altMatch[1]) : "";
    const idx = m.index ?? 0;
    const enclosingButton = buttonRanges.find((r) => idx >= r.start && idx <= r.end);
    const isAriaHidden = /\baria-hidden=["']true["']/i.test(attrs);
    const isPresentation = /\brole=["'](?:presentation|none)["']/i.test(attrs);

    return {
      src,
      filePath: normalizeImgFilePath(src),
      hasAlt,
      alt,
      isDecorative: isAriaHidden || isPresentation || Boolean(enclosingButton),
      buttonAriaLabel: enclosingButton?.ariaLabel || null,
    };
  });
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
      imgCount: document.querySelectorAll("img").length,
      inlineStyles: Array.from(document.querySelectorAll("[style]")).map((el) => ({
        tag: el.tagName.toLowerCase(),
        style: (el.getAttribute("style") || "").trim(),
        outerSnippet: el.outerHTML.slice(0, 140),
      })),
      httpHits: (() => {
        const hits = [];
        for (const el of document.querySelectorAll("*")) {
          for (const attr of el.attributes) {
            if (attr.value.includes("http://")) {
              hits.push({
                kind: "dom-attr:" + el.tagName.toLowerCase() + "[" + attr.name + "]",
                url: attr.value,
              });
            }
          }
        }
        if (document.body) {
          const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let n;
          while ((n = tw.nextNode())) {
            if (n.nodeValue && n.nodeValue.includes("http://")) {
              hits.push({ kind: "dom-text", url: n.nodeValue.trim().slice(0, 120) });
            }
          }
        }
        return hits;
      })(),
      tables: Array.from(document.querySelectorAll("table")).map((t) => ({
        hasCaption: Boolean(t.querySelector("caption")),
        captionIsFirstChild: t.firstElementChild?.tagName === "CAPTION",
        captionText: (t.querySelector("caption")?.textContent || "").trim(),
        thCount: t.querySelectorAll("th").length,
        scopedThCount: t.querySelectorAll('th[scope="col"], th[scope="row"]').length,
      })),
      gtmAudit: (() => {
        const scripts = Array.from(document.querySelectorAll("script"));
        const isNextFlight = (s) => {
          const src = s.getAttribute("src") || "";
          const txt = s.textContent || "";
          return !src && (txt.includes("self.__next_f") || s.getAttribute("type") === "application/ld+json");
        };
        const gtmScripts = scripts
          .filter((s) => {
            if (isNextFlight(s)) return false;
            const src = s.getAttribute("src") || "";
            const txt = s.textContent || "";
            return (
              src.includes("googletagmanager.com") ||
              src.includes("gtm.js") ||
              txt.includes("googletagmanager.com/gtm.js") ||
              /\\bGTM-[A-Z0-9]+\\b/.test(txt)
            );
          })
          .map((s) => ({
            id: s.id || "",
            src: s.getAttribute("src") || "",
          }));
        const gtagScripts = scripts
          .filter((s) => {
            if (isNextFlight(s)) return false;
            const src = s.getAttribute("src") || "";
            const txt = s.textContent || "";
            return src.includes("googletagmanager.com/gtag/js") || /\\bgtag\\s*\\(/.test(txt);
          })
          .map((s) => ({
            id: s.id || "",
            src: s.getAttribute("src") || "",
          }));
        const htmlStr = document.documentElement ? document.documentElement.innerHTML : "";
        const containerIds = Array.from(new Set(htmlStr.match(/\\bGTM-[A-Z0-9]+\\b/g) || []));
        const nsIframes = Array.from(document.querySelectorAll("noscript"))
          .map((n) => n.textContent || n.innerHTML || "")
          .filter((t) => t.includes("googletagmanager.com/ns.html") || /\\bns\\.html\\b/i.test(t));
        const domIframes = Array.from(document.querySelectorAll("iframe"))
          .map((f) => f.getAttribute("src") || "")
          .filter((src) => src.includes("googletagmanager.com/ns.html"));
        return {
          gtmScripts,
          gtagScripts,
          containerIds,
          nsIframeCount: nsIframes.length + domIframes.length,
        };
      })(),
      strongAudit: (() => {
        const strongEls = Array.from(document.querySelectorAll("strong"));
        const bEls = Array.from(document.querySelectorAll("b"));
        const items = strongEls.map((el) => {
          const ancestor = el.closest("h1, h2, h3, h4, h5, h6, a, button");
          const cs = getComputedStyle(el);
          const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
          return {
            text: (el.textContent || "").trim(),
            forbiddenAncestor: ancestor ? ancestor.tagName.toLowerCase() : null,
            fontWeight: cs.fontWeight,
            sameColorAsParent: parentCs ? cs.color === parentCs.color : true,
          };
        });
        return {
          count: strongEls.length,
          bCount: bEls.length,
          items,
        };
      })(),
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
    "/blog": 90,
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
    "/": "Indian Granite Slabs and Tiles Exporter",
    "/company": "Granite Company in Telangana",
    "/collection": "Granite Slabs Supplier: 7 Varieties",
    "/collection/flaming": "Flamed Finish Granite",
    "/infrastructure": "Granite Factory and Infrastructure",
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

function extractInlineStylesFromHtml(html) {
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  return [...withoutScripts.matchAll(/<([a-z0-9-]+)\b([^>]*\bstyle=["']([^"']*)["'][^>]*)>/gi)].map((m) => ({
    tag: m[1].toLowerCase(),
    style: decodeHtml(m[3]).trim(),
    outerSnippet: m[0].slice(0, 140),
  }));
}

function extractHttpUrlsFromHtml(html) {
  const hits = [];
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  for (const m of withoutScripts.matchAll(/http:\/\/[^\s"'<>\\)]+/gi)) {
    hits.push({ kind: "raw-html", url: decodeHtml(m[0]) });
  }
  for (const sm of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    for (const m of sm[1].matchAll(/http:\/\/[^\s"'<>\\)]+/gi)) {
      hits.push({ kind: "raw-jsonld", url: m[0] });
    }
  }
  return hits;
}

async function runRenderingSection(chromePort, styleAuditMap = null, httpAuditMap = null, tagsAuditMap = null, strongAuditMap = null) {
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

    // Header desktop nav and footer links in raw HTML (mobile drawer mounts on open to avoid duplicate nav anchors)
    const headerHtml = extractTagInner(rawHtml, "header");
    const footerHtml = extractTagInner(rawHtml, "footer");

    const headerLinks = new Set(extractLinksFromHtml(headerHtml));
    const footerLinks = new Set(extractLinksFromHtml(footerHtml));

    for (const p of ["/", "/company", "/collection", "/infrastructure", "/get-quote"]) {
      if (!headerLinks.has(p)) routeFailures.push(`Header raw HTML missing link "${p}"`);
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
      if (!img.hasAlt) routeFailures.push(`<img> missing alt attribute (${img.src})`);
      else if (!img.alt.trim() && !img.isDecorative) {
        routeFailures.push(`Meaningful <img> has empty alt attribute (${img.filePath || img.src})`);
      }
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
    for (const [idx, t] of (jsView.tables || []).entries()) {
      if (!t.hasCaption || !t.captionText) {
        routeFailures.push(`DOM table #${idx + 1} has no <caption>`);
      } else if (!t.captionIsFirstChild) {
        routeFailures.push(`DOM table #${idx + 1} <caption> is not the first child`);
      }
      if (t.thCount === 0) {
        routeFailures.push(`DOM table #${idx + 1} has no <th> header cells`);
      }
    }

    if (styleAuditMap) {
      styleAuditMap.set(spec.path, {
        raw: extractInlineStylesFromHtml(rawHtml),
        dom: jsView.inlineStyles || [],
      });
    }
    if (httpAuditMap) {
      httpAuditMap.set(spec.path, {
        raw: extractHttpUrlsFromHtml(rawHtml),
        dom: jsView.httpHits || [],
      });
    }
    if (tagsAuditMap) {
      tagsAuditMap.set(spec.path, {
        rawHtml,
        dom: jsView.gtmAudit || {
          gtmScripts: [],
          gtagScripts: [],
          containerIds: [],
          nsIframeCount: 0,
        },
      });
    }
    if (strongAuditMap) {
      strongAuditMap.set(spec.path, {
        rawHtml,
        dom: jsView.strongAudit || {
          count: 0,
          bCount: 0,
          items: [],
        },
      });
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${spec.path} (status=${rawRes.status})`);
      for (const f of routeFailures) {
        console.log(`   - ${f}`);
      }
    } else {
      console.log(
        `✅ PASS ${spec.path} — status=${rawRes.status}, mainWords=${mainWordCount}, imgs=${rawImgs.length}, headerLinks=${headerLinks.size}, footerLinks=${footerLinks.size}, raw==JS=true, warnings=0`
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

function extractAllMetaValues(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const keyRe = new RegExp(`(?:name|property)=["']${escaped}["']`, "i");
  const values = [];
  for (const m of html.matchAll(/<meta\b([^>]*)>/gi)) {
    const attrs = m[1];
    if (!keyRe.test(attrs)) continue;
    const contentMatch = attrs.match(/\bcontent=["']([^"']*)["']/i);
    if (contentMatch) values.push(decodeHtml(contentMatch[1]));
  }
  return values;
}

function extractMetaContent(html, key) {
  return extractAllMetaValues(html, key)[0] ?? null;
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

    if (rawTitle.length < 30 || rawTitle.length > 60) {
      routeFailures.push(`Title length ${rawTitle.length} outside [30, 60] range`);
    }

    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    const rawH1Inner = h1Matches[0] ? h1Matches[0][1] : "";
    const h1Text = decodeHtml(rawH1Inner.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (/<[a-z][\s\S]*?>/i.test(rawH1Inner)) {
      routeFailures.push(`<h1> contains nested child HTML elements`);
    }
    if (/^(?:About|Our|Welcome|Home)\b/i.test(h1Text)) {
      routeFailures.push(`<h1> starts with generic prefix ("${h1Text}")`);
    }
    const stopwords = new Set(["a", "an", "the", "and", "or", "in", "on", "of", "for", "to", "is", "what", "how", "vs"]);
    const meaningfulWords = h1Text
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, " ")
      .split(/\s+/)
      .filter((w) => w && !stopwords.has(w))
      .slice(0, 2);
    const titleWords = new Set(
      rawTitle
        .toLowerCase()
        .replace(/[^a-z0-9\s]+/g, " ")
        .split(/\s+/)
        .filter(Boolean)
    );
    for (const mw of meaningfulWords) {
      if (!titleWords.has(mw)) {
        routeFailures.push(`Title "${rawTitle}" missing meaningful H1 word "${mw}" from "${h1Text}"`);
      }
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
  console.log("HEADINGS VERIFICATION (Single Visible H1, Plain-Text H1 Raw+DOM, No Header/Nav/Footer H1, Heading Order)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Routes: ${testPaths.length} (15 public + 404 page)`);
  console.log("======================================================\n");

  let failures = 0;

  for (const routePath of testPaths) {
    const rawRes = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const rawHtml = await rawRes.text();
    const rawHtmlClean = rawHtml
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ");
    const rawH1Matches = [...rawHtmlClean.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];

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
            childCount: el.children.length,
            childTags: [...el.querySelectorAll("*")].map((c) => c.tagName.toLowerCase()),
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

    if (rawH1Matches.length !== 1) {
      routeFailures.push(`Expected 1 <h1> in raw HTML, found ${rawH1Matches.length}`);
    } else {
      const rawChildTags = [...rawH1Matches[0][1].matchAll(/<([a-zA-Z][^\s/>]*)/g)].map((m) =>
        m[1].toLowerCase()
      );
      if (rawChildTags.length > 0) {
        routeFailures.push(`Raw HTML <h1> contains child tag(s): <${rawChildTags.join(">, <")}>`);
      }
    }

    if (h1s.length !== 1) {
      routeFailures.push(`Expected exactly 1 <h1>, found ${h1s.length}`);
    } else {
      const h1 = h1s[0];
      if (!h1.text) routeFailures.push("H1 text is empty");
      if (h1.childCount > 0) {
        routeFailures.push(
          `Hydrated DOM <h1> contains child element(s): <${h1.childTags.join(">, <")}>`
        );
      }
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
            const expectedHtmlName =
              expected.path === "/" ? "The Lumbini Exports" : expected.name;

            if (itemText !== expectedHtmlName) {
              routeFailures.push(
                `Item #${i + 1} visible text "${itemText}" !== expected "${expectedHtmlName}"`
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
    const imgAlts = [...inner.matchAll(/<img\b[^>]*\balt=["']([^"']*)["']/gi)]
      .map((m) => decodeHtml(m[1].trim()))
      .filter(Boolean)
      .join(" ");

    let text = normalizeText(stripTags(inner))
      .replace(/^[\u2190\u2192\u2197\s]+|[\u2190\u2192\u2197\s]+$/g, "")
      .trim();
    if (!text) {
      text = imgAlts || ariaLabel;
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

  const genericAnchorRe = /^(click here|here|read more|more|learn more|view details|details|link|view|this page|go)$/i;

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
    const perPageAnchorCounts = new Map(); // `${destHref}|||${anchor.text}` -> count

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
      } else {
        const anchorWords = anchor.text
          .split(/\s+/)
          .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
          .filter(Boolean);
        if (anchorWords.length < 2) {
          linkIssues.push(
            `${currentPath}: single-word anchor "${anchor.text}" for href="${anchor.href}"`
          );
        }
        if (genericAnchorRe.test(anchor.text)) {
          linkIssues.push(`${currentPath}: generic anchor "${anchor.text}" for href="${anchor.href}"`);
        }
      }

      const targetDestKey =
        classified.kind === "hash" ? `${currentPath}${classified.rawHref}` : classified.path;
      if (anchor.text) {
        const pairKey = `${targetDestKey}|||${anchor.text}`;
        perPageAnchorCounts.set(pairKey, (perPageAnchorCounts.get(pairKey) || 0) + 1);
      }

      if (classified.kind === "hash") {
        const hashKey = `${currentPath}${classified.rawHref}`;
        if (!anchorsByDest.has(hashKey)) anchorsByDest.set(hashKey, new Set());
        if (anchor.text) anchorsByDest.get(hashKey).add(anchor.text);
        continue;
      }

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

    for (const [pairKey, count] of perPageAnchorCounts.entries()) {
      if (count >= 3) {
        const [destHref, anchorText] = pairKey.split("|||");
        linkIssues.push(
          `${currentPath}: ${count} links to "${destHref}" share anchor text "${anchorText}" (max 2)`
        );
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
    const isBlogArticle = sitemapPath.startsWith("/blog/");
    const minInbound = isLegal || isBlogArticle ? 2 : 3;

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

  console.log("\n--- Every Anchor Text by Destination ---");
  for (const [dest, set] of [...anchorsByDest.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    console.log(`  ${dest}: ${[...set].join(" | ")}`);
  }

  console.log("\n======================================================");
  console.log(
    `Links Checks Summary: ${sitemapPaths.length} sitemap routes crawled, ${linkIssues.length} link issues, ${failures} total failures`
  );
  console.log("======================================================\n");

  return failures;
}

async function runAltSection() {
  const baseUrl = TEST_HOST;
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();

  console.log("======================================================");
  console.log(`Image Alt Audit & Checks: ${baseUrl}`);
  console.log("======================================================\n");

  let failures = 0;

  for (const route of routes) {
    const routeUrl = `${baseUrl}${route.path}`;
    const res = await fetch(routeUrl, { headers: { Accept: "text/html" }, redirect: "manual" });
    const status = res.status;
    const rawHtml = await res.text();
    const routeFailures = [];

    if (status !== 200) {
      routeFailures.push(`Expected HTTP 200, got ${status}`);
    }

    const imgs = extractImagesFromHtml(rawHtml);
    const altCounts = new Map();

    console.log(`\nRoute: ${route.path} (${imgs.length} images)`);
    for (const img of imgs) {
      const fileKey = img.filePath || img.src;
      const trimmedAlt = img.alt.trim();

      if (!img.hasAlt) {
        routeFailures.push(`<img> missing alt attribute (${fileKey})`);
      } else if (trimmedAlt === "") {
        routeFailures.push(`<img> has empty alt="" (${fileKey})`);
      } else {
        altCounts.set(trimmedAlt, (altCounts.get(trimmedAlt) || 0) + 1);
        if (trimmedAlt.length > 125) {
          routeFailures.push(`<img> alt exceeds 125 chars (${trimmedAlt.length}) (${fileKey})`);
        }
        if (/^(image|picture|photo)\s+of\b/i.test(trimmedAlt)) {
          routeFailures.push(`<img> alt starts with forbidden phrase ("${trimmedAlt}") (${fileKey})`);
        }
      }

      console.log(`  - ${fileKey} -> "${trimmedAlt}"`);
    }

    for (const [altText, count] of altCounts.entries()) {
      if (count > 1) {
        routeFailures.push(
          `Duplicate non-empty alt (${count}x): "${altText}"`
        );
      }
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${route.path} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(`✅ PASS ${route.path} | imgs=${imgs.length} | unique non-empty alts=${altCounts.size}`);
    }
  }

  console.log("\n======================================================");
  console.log(`Alt Checks Summary: ${routes.length} routes tested, ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runTablesSection() {
  const baseUrl = TEST_HOST;
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();

  console.log("======================================================");
  console.log(`Table Accessibility Audit & Checks: ${baseUrl}`);
  console.log("======================================================\n");

  let failures = 0;
  let totalTables = 0;

  for (const route of routes) {
    const routeUrl = `${baseUrl}${route.path}`;
    const res = await fetch(routeUrl, { headers: { Accept: "text/html" }, redirect: "manual" });
    const status = res.status;
    const rawHtml = await res.text();
    const routeFailures = [];

    if (status !== 200) {
      routeFailures.push(`Expected HTTP 200, got ${status}`);
    }

    const tableMatches = [...rawHtml.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
    for (const [idx, tm] of tableMatches.entries()) {
      totalTables++;
      const inner = tm[1].replace(/<!--[\s\S]*?-->/g, "").trimStart();
      const firstCapMatch = inner.match(/^<caption\b[^>]*>([\s\S]*?)<\/caption>/i);
      const anyCapMatch = inner.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i);
      const thMatches = [...inner.matchAll(/<th\b([^>]*)>/gi)];
      const scopedThs = thMatches.filter((m) => /\bscope=["'](?:col|row)["']/i.test(m[1]));

      if (!anyCapMatch) {
        routeFailures.push(`Table #${idx + 1} has no <caption>`);
      } else if (!firstCapMatch) {
        routeFailures.push(`Table #${idx + 1} <caption> is not the first child`);
      }

      const captionText = anyCapMatch ? normalizeText(stripTags(anyCapMatch[1])) : "";
      if (anyCapMatch && !captionText) {
        routeFailures.push(`Table #${idx + 1} <caption> is empty`);
      }

      if (thMatches.length === 0) {
        routeFailures.push(`Table #${idx + 1} has no <th> header cells`);
      } else if (scopedThs.length === 0) {
        routeFailures.push(`Table #${idx + 1} <th> header cells lack scope="col" or scope="row"`);
      }

      if (captionText) {
        console.log(
          `  - ${route.path} [Table #${idx + 1}]: caption="${captionText}" | th=${thMatches.length} (scoped=${scopedThs.length})`
        );
      }
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${route.path} -> ${routeFailures.join(" | ")}`);
    } else if (tableMatches.length > 0) {
      console.log(`✅ PASS ${route.path} | tables=${tableMatches.length}`);
    }
  }

  console.log("\n======================================================");
  console.log(`Table Checks Summary: ${routes.length} routes inspected, ${totalTables} table(s), ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runInlineStylesSection(styleAuditMap) {
  const exceptionsPath = path.join(process.cwd(), "docs", "inline-style-exceptions.json");
  let exceptions = [];
  if (fs.existsSync(exceptionsPath)) {
    exceptions = JSON.parse(fs.readFileSync(exceptionsPath, "utf8"));
  }

  console.log("======================================================");
  console.log("Inline Style Attributes Audit (Raw SSR HTML & Hydrated DOM)");
  console.log(`Exceptions loaded: ${exceptions.length} pattern(s) from docs/inline-style-exceptions.json`);
  console.log("======================================================\n");

  const isExcepted = (item) =>
    exceptions.some(
      (ex) =>
        ex.tag === item.tag &&
        new RegExp(ex.styleRegex, "i").test(item.style)
    );

  let failures = 0;

  for (const [routePath, audit] of styleAuditMap.entries()) {
    const rawUnexcepted = audit.raw.filter((item) => !isExcepted(item));
    const domUnexcepted = audit.dom.filter((item) => !isExcepted(item));

    if (rawUnexcepted.length > 0 || domUnexcepted.length > 0) {
      failures++;
      console.log(
        `❌ FAIL ${routePath} | raw=${audit.raw.length} (unexcepted=${rawUnexcepted.length}) | dom=${audit.dom.length} (unexcepted=${domUnexcepted.length})`
      );
      for (const bad of rawUnexcepted) {
        console.log(`   - RAW <${bad.tag} style="${bad.style}"> (${bad.outerSnippet})`);
      }
      for (const bad of domUnexcepted) {
        console.log(`   - DOM <${bad.tag} style="${bad.style}"> (${bad.outerSnippet})`);
      }
    } else {
      console.log(
        `✅ PASS ${routePath} | raw=${audit.raw.length} (all excepted) | dom=${audit.dom.length} (all excepted)`
      );
    }
  }

  console.log("\n======================================================");
  console.log(`Inline Styles Checks Summary: ${styleAuditMap.size} routes audited, ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runHttpUrlsSection(httpAuditMap) {
  const exceptionsPath = path.join(process.cwd(), "docs", "http-exceptions.json");
  let exceptions = [];
  if (fs.existsSync(exceptionsPath)) {
    exceptions = JSON.parse(fs.readFileSync(exceptionsPath, "utf8"));
  }

  console.log("======================================================");
  console.log("Insecure http:// URL Audit (Raw SSR HTML & Hydrated DOM)");
  console.log(`Exceptions loaded: ${exceptions.length} entry(s) from docs/http-exceptions.json`);
  console.log("======================================================\n");

  const extraRes = await fetch(`${TEST_HOST}/verify/TLE-INT-2026-005`, {
    headers: { Accept: "text/html" },
    redirect: "manual",
  });
  if (extraRes.status === 200) {
    const extraHtml = await extraRes.text();
    httpAuditMap.set("/verify/TLE-INT-2026-005 (raw)", {
      raw: extractHttpUrlsFromHtml(extraHtml),
      dom: [],
    });
  }

  const isExcepted = (url) =>
    exceptions.some((ex) => {
      const pattern = typeof ex === "string" ? ex : ex?.pattern;
      return Boolean(pattern && url.includes(pattern));
    });

  let failures = 0;

  for (const [routePath, audit] of httpAuditMap.entries()) {
    const combined = [...audit.raw, ...audit.dom];
    const unexcepted = combined.filter((item) => !isExcepted(item.url));

    if (unexcepted.length > 0) {
      failures++;
      console.log(`❌ FAIL ${routePath} | found=${unexcepted.length} unexcepted http:// reference(s)`);
      for (const hit of unexcepted) {
        console.log(`   - [${hit.kind}] ${hit.url}`);
      }
    } else {
      console.log(`✅ PASS ${routePath} | http:// hits=${combined.length} (0 unexcepted)`);
    }
  }

  console.log("\n======================================================");
  console.log(`HTTP URL Checks Summary: ${httpAuditMap.size} routes audited, ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runSocialSection() {
  const { getPublicRoutes, getProductionWwwHost } = loadRoutesModule();
  const baseUrl = getProductionWwwHost();
  const routes = [
    ...getPublicRoutes().map((r) => ({ path: r.path, is404: false })),
    { path: "/non-existent-404", is404: true },
    { path: "/verify", is404: false, skipCanonicalCheck: false },
    { path: "/verify/TLE-INT-2026-005", is404: false, skipCanonicalCheck: false },
  ];

  const { socials = [] } = loadSiteModule();
  const rawXHandle = socials.find((s) => s.id === "x")?.handle?.trim() || "@tle143";
  const expectedTwitterHandle = rawXHandle.startsWith("@") ? rawXHandle : `@${rawXHandle}`;

  console.log("======================================================");
  console.log("SOCIAL METADATA VERIFICATION (Twitter Card + Complete Open Graph + Image JPEG 200)");
  console.log(`Server: ${TEST_HOST} | Canonical Host: ${baseUrl}`);
  console.log(`Routes: ${routes.length} | Expected twitter:site: ${expectedTwitterHandle}`);
  console.log("======================================================\n");

  const imageCheckCache = new Map();
  let failures = 0;

  async function verifyShareImage(absImageUrl) {
    if (imageCheckCache.has(absImageUrl)) return imageCheckCache.get(absImageUrl);
    const localUrl = absImageUrl.startsWith(baseUrl)
      ? `${TEST_HOST}${absImageUrl.slice(baseUrl.length)}`
      : absImageUrl;
    let info;
    try {
      const imgRes = await fetch(localUrl, { redirect: "manual" });
      const contentType = imgRes.headers.get("content-type") || "";
      info = {
        ok: imgRes.status === 200 && contentType.toLowerCase().includes("image/jpeg"),
        status: imgRes.status,
        contentType,
      };
    } catch (err) {
      info = { ok: false, status: 0, contentType: err.message };
    }
    imageCheckCache.set(absImageUrl, info);
    return info;
  }

  for (const spec of routes) {
    const res = await fetch(`${TEST_HOST}${spec.path}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const html = await res.text();
    const routeFailures = [];

    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const pageTitle = titleMatch ? decodeHtml(titleMatch[1].trim()) : "";
    const metaDesc = extractMetaContent(html, "description") || "";
    const canonical = extractCanonicalTags(html)[0] || "";

    const requiredKeys = [
      "twitter:card",
      "twitter:title",
      "twitter:description",
      "twitter:image",
      "twitter:image:alt",
      "og:title",
      "og:description",
      "og:url",
      "og:site_name",
      "og:locale",
      "og:type",
      "og:image",
      "og:image:width",
      "og:image:height",
      "og:image:type",
      "og:image:alt",
    ];

    const values = {};
    for (const key of requiredKeys) {
      const list = extractAllMetaValues(html, key);
      if (list.length === 0) {
        routeFailures.push(`Missing ${key}`);
      } else if (list.length > 1) {
        routeFailures.push(`Duplicate ${key} (${list.length}x)`);
      } else if (!list[0].trim()) {
        routeFailures.push(`Empty ${key}`);
      }
      values[key] = list[0] || "";
    }

    if (values["twitter:card"] && values["twitter:card"] !== "summary_large_image") {
      routeFailures.push(`twitter:card="${values["twitter:card"]}" !== "summary_large_image"`);
    }
    if (values["twitter:title"] && values["twitter:title"] !== pageTitle) {
      routeFailures.push(`twitter:title mismatch`);
    }
    if (values["og:title"] && values["og:title"] !== pageTitle) {
      routeFailures.push(`og:title mismatch`);
    }
    if (values["twitter:description"] && values["twitter:description"] !== metaDesc) {
      routeFailures.push(`twitter:description mismatch`);
    }
    if (values["og:description"] && values["og:description"] !== metaDesc) {
      routeFailures.push(`og:description mismatch`);
    }
    if (values["og:site_name"] && values["og:site_name"] !== "The Lumbini Exports") {
      routeFailures.push(`og:site_name="${values["og:site_name"]}" !== "The Lumbini Exports"`);
    }
    if (values["og:locale"] && values["og:locale"] !== "en_IN") {
      routeFailures.push(`og:locale="${values["og:locale"]}" !== "en_IN"`);
    }
    const expectedOgType =
      spec.path.startsWith("/blog/") && !spec.path.startsWith("/blog/page/")
        ? "article"
        : "website";
    if (values["og:type"] && values["og:type"] !== expectedOgType) {
      routeFailures.push(`og:type="${values["og:type"]}" !== "${expectedOgType}"`);
    }

    const expectedOgUrl = spec.is404 ? baseUrl : canonical;
    if (values["og:url"]) {
      if (!values["og:url"].startsWith("https://")) {
        routeFailures.push(`og:url is relative/non-https: "${values["og:url"]}"`);
      } else if (expectedOgUrl && values["og:url"] !== expectedOgUrl) {
        routeFailures.push(`og:url="${values["og:url"]}" !== "${expectedOgUrl}"`);
      }
    }

    for (const imgKey of ["og:image", "twitter:image"]) {
      const imgUrl = values[imgKey];
      if (imgUrl && !imgUrl.startsWith("https://")) {
        routeFailures.push(`${imgKey} must be absolute https:// URL, got "${imgUrl}"`);
      }
    }
    if (values["og:image"] && values["twitter:image"] && values["og:image"] !== values["twitter:image"]) {
      routeFailures.push(`twitter:image "${values["twitter:image"]}" != og:image "${values["og:image"]}"`);
    }

    if (values["og:image:width"] && values["og:image:width"] !== "1200") {
      routeFailures.push(`og:image:width="${values["og:image:width"]}" !== "1200"`);
    }
    if (values["og:image:height"] && values["og:image:height"] !== "630") {
      routeFailures.push(`og:image:height="${values["og:image:height"]}" !== "630"`);
    }
    if (values["og:image:type"] && values["og:image:type"] !== "image/jpeg") {
      routeFailures.push(`og:image:type="${values["og:image:type"]}" !== "image/jpeg"`);
    }

    if (values["og:image"] && values["og:image"].startsWith("https://")) {
      const imgCheck = await verifyShareImage(values["og:image"]);
      if (!imgCheck.ok) {
        routeFailures.push(
          `Image check failed for ${values["og:image"]} (status=${imgCheck.status}, type=${imgCheck.contentType})`
        );
      }
    }

    const twitterSiteList = extractAllMetaValues(html, "twitter:site");
    if (twitterSiteList[0] !== expectedTwitterHandle) {
      routeFailures.push(`twitter:site="${twitterSiteList[0] || ""}" !== "${expectedTwitterHandle}"`);
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${spec.path} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(
        `✅ PASS ${spec.path} | card=${values["twitter:card"]} | og:url=${values["og:url"]} | img=${values["og:image"]} (1200x630 ${values["og:image:type"]}) | twitter:alt=ok`
      );
    }
  }

  console.log("\n======================================================");
  console.log(`Social Metadata Checks Summary: ${routes.length} routes audited, ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runSocialLinksSection() {
  const { socials = [] } = loadSiteModule();
  const expectedSocialUrls = socials.map((s) => s.url);
  const expectedSameAsUrls = socials.filter((s) => s.includeInSameAs).map((s) => s.url);

  const knownSocialDomains = [
    "instagram.com",
    "linkedin.com",
    "facebook.com",
    "x.com",
    "twitter.com",
    "youtube.com",
    "jsdl.in",
    "justdial.com",
    "maps.app.goo.gl",
    "google.com/maps",
    "g.page",
  ];

  const isKnownSocialUrl = (url) =>
    knownSocialDomains.some((domain) => url.toLowerCase().includes(domain));

  console.log("======================================================");
  console.log("SOCIAL LINKS & ORGANIZATION sameAs VERIFICATION (/ and /get-quote)");
  console.log(`Server: ${TEST_HOST}`);
  console.log("======================================================\n");

  const [homeRes, contactRes] = await Promise.all([
    fetch(`${TEST_HOST}/`, { headers: { Accept: "text/html" }, redirect: "manual" }),
    fetch(`${TEST_HOST}/get-quote`, { headers: { Accept: "text/html" }, redirect: "manual" }),
  ]);
  const rawHtml = await homeRes.text();
  const contactHtml = await contactRes.text();
  const failuresList = [];

  // 0. Verify every social URL in site.ts is absolute https:// without tracking params
  for (const s of socials) {
    try {
      const parsed = new URL(s.url);
      if (parsed.protocol !== "https:") {
        failuresList.push(`Social "${s.id}" URL "${s.url}" is not https://`);
      }
      for (const k of parsed.searchParams.keys()) {
        if (/^(?:utm_|fbclid$|gclid$|mc_|avpt$|ref$|source$)/i.test(k)) {
          failuresList.push(`Social "${s.id}" URL "${s.url}" contains tracking param "${k}"`);
        }
      }
    } catch {
      failuresList.push(`Social "${s.id}" URL "${s.url}" is not a valid absolute URL`);
    }
  }

  // 1. Check all anchors pointing to known social domains on /
  const socialDomainAnchors = [];
  for (const m of rawHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = m[1];
    const inner = m[2];
    const hrefMatch = attrs.match(/\bhref=["']([^"']*)["']/i);
    if (!hrefMatch) continue;
    const href = decodeHtml(hrefMatch[1].trim());
    if (!isKnownSocialUrl(href)) continue;

    const relMatch = attrs.match(/\brel=["']([^"']*)["']/i);
    const relTokens = (relMatch ? relMatch[1] : "").toLowerCase().split(/\s+/).filter(Boolean);
    const ariaMatch = attrs.match(/\baria-label=["']([^"']*)["']/i);
    const ariaLabel = ariaMatch ? decodeHtml(ariaMatch[1].trim()) : "";
    const text = normalizeText(stripTags(inner));
    const accessibleName = ariaLabel || text;

    if (!accessibleName) {
      failuresList.push(`Social link "${href}" lacks an accessible name`);
    }
    if (!relTokens.includes("noopener") || !relTokens.includes("noreferrer")) {
      failuresList.push(`Social link "${href}" missing rel="noopener noreferrer" (got "${relTokens.join(" ")}")`);
    }
    socialDomainAnchors.push({ href, accessibleName, rel: relTokens.join(" ") });
  }

  if (socialDomainAnchors.length === 0) {
    failuresList.push("Home page raw HTML has zero links to known social domains");
  }

  // 2. Check dedicated footer social links nav contains all 3 socials with rel="me noopener noreferrer"
  const socialNavMatch = rawHtml.match(
    /<nav\b[^>]*aria-label=["']Social and business profiles["'][^>]*>([\s\S]*?)<\/nav>/i
  );
  const visibleSocialUrls = [];
  if (!socialNavMatch) {
    failuresList.push('Footer <nav aria-label="Social and business profiles"> missing on /');
  } else {
    for (const m of socialNavMatch[1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1];
      const inner = m[2];
      const hrefMatch = attrs.match(/\bhref=["']([^"']*)["']/i);
      const targetMatch = attrs.match(/\btarget=["']([^"']*)["']/i);
      const relMatch = attrs.match(/\brel=["']([^"']*)["']/i);
      const relTokens = (relMatch ? relMatch[1] : "").toLowerCase().split(/\s+/).filter(Boolean);
      const ariaMatch = attrs.match(/\baria-label=["']([^"']*)["']/i);
      const accessibleName = (ariaMatch ? decodeHtml(ariaMatch[1].trim()) : "") || normalizeText(stripTags(inner));
      if (!hrefMatch) continue;
      const href = decodeHtml(hrefMatch[1].trim());
      if (!expectedSocialUrls.includes(href)) {
        failuresList.push(`Unexpected href in footer social nav: "${href}"`);
      }
      if (!accessibleName) {
        failuresList.push(`Footer social link "${href}" lacks an accessible name`);
      }
      if (!relTokens.includes("me") || !relTokens.includes("noopener") || !relTokens.includes("noreferrer")) {
        failuresList.push(`Footer social link "${href}" missing rel="me noopener noreferrer" (got "${relTokens.join(" ")}")`);
      }
      if ((targetMatch?.[1] || "") !== "_blank") {
        failuresList.push(`Footer social link "${href}" missing target="_blank"`);
      }
      visibleSocialUrls.push(href);
    }
    for (const expectedUrl of expectedSocialUrls) {
      if (!visibleSocialUrls.includes(expectedUrl)) {
        failuresList.push(`Footer social nav missing "${expectedUrl}"`);
      }
    }
  }

  // 3. Check Contact page (/get-quote) contains all 3 social links with accessible names and rel="me noopener noreferrer"
  for (const expectedUrl of expectedSocialUrls) {
    const escapedUrl = expectedUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const anchorMatch = contactHtml.match(new RegExp(`<a\\b([^>]*href=["']${escapedUrl}["'][^>]*)>([\\s\\S]*?)<\\/a>`, "i"));
    if (!anchorMatch) {
      failuresList.push(`Contact page (/get-quote) missing social link "${expectedUrl}"`);
    } else {
      const attrs = anchorMatch[1];
      const inner = anchorMatch[2];
      const relMatch = attrs.match(/\brel=["']([^"']*)["']/i);
      const relTokens = (relMatch ? relMatch[1] : "").toLowerCase().split(/\s+/).filter(Boolean);
      const ariaMatch = attrs.match(/\baria-label=["']([^"']*)["']/i);
      const accessibleName = (ariaMatch ? decodeHtml(ariaMatch[1].trim()) : "") || normalizeText(stripTags(inner));
      if (!accessibleName) {
        failuresList.push(`Contact page social link "${expectedUrl}" lacks an accessible name`);
      }
      if (!relTokens.includes("me") || !relTokens.includes("noopener") || !relTokens.includes("noreferrer")) {
        failuresList.push(`Contact page social link "${expectedUrl}" missing rel="me noopener noreferrer"`);
      }
    }
  }

  // 4. Extract Organization sameAs from JSON-LD on / and verify it matches includeInSameAs entries
  const sameAsUrls = [];
  for (const sm of rawHtml.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(sm[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const node of items) {
        const types = Array.isArray(node?.["@type"]) ? node["@type"] : [node?.["@type"]];
        if (types.includes("Organization") && Array.isArray(node.sameAs)) {
          sameAsUrls.push(...node.sameAs);
        }
      }
    } catch (e) {
      failuresList.push(`Invalid JSON-LD on /: ${e.message}`);
    }
  }

  const sortedExpectedSameAs = [...expectedSameAsUrls].sort();
  const sortedSameAs = [...sameAsUrls].sort();
  if (JSON.stringify(sortedExpectedSameAs) !== JSON.stringify(sortedSameAs)) {
    failuresList.push(
      `Organization JSON-LD sameAs [${sortedSameAs.join(", ")}] !== includeInSameAs [${sortedExpectedSameAs.join(", ")}]`
    );
  }

  for (const a of socialDomainAnchors) {
    console.log(`  - ${a.href} | name="${a.accessibleName}" | rel="${a.rel}"`);
  }
  console.log(`  - JSON-LD Organization.sameAs: [${sameAsUrls.join(", ")}]`);

  if (failuresList.length > 0) {
    for (const f of failuresList) console.log(`❌ FAIL ${f}`);
  } else {
    console.log(`✅ PASS / & /get-quote | footer socials (${visibleSocialUrls.length}) | Organization.sameAs (${sameAsUrls.length})`);
  }

  console.log("\n======================================================");
  console.log(`Social Links Checks Summary: ${failuresList.length === 0 ? "1/1 PASSED, 0 FAILED" : `0/1 PASSED, ${failuresList.length} issues`}`);
  console.log("======================================================\n");

  return failuresList.length;
}

function readLocalEnvVar(key) {
  if (process.env[key] !== undefined) return process.env[key];
  const envFile = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envFile)) return undefined;
  const raw = fs.readFileSync(envFile, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const k = trimmed.slice(0, eqIdx).trim();
    if (k !== key) continue;
    let v = trimmed.slice(eqIdx + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    return v;
  }
  return undefined;
}

function collectFilesRecursive(dirPath, exts) {
  const out = [];
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFilesRecursive(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function extractRawGtmDetails(html) {
  // Strip Next.js RSC flight chunks (`self.__next_f.push(...)`) and JSON-LD blocks
  // when counting actual HTML <script> tags so serialized props aren't double-counted.
  const withoutFlight = html.replace(
    /<script\b[^>]*>\s*(?:\(self\.__next_f=self\.__next_f\|\|\[\]\)\.push|self\.__next_f\.push)[\s\S]*?<\/script>/gi,
    ""
  );
  const scriptTags = [...withoutFlight.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const rawGtmScripts = [];
  const rawGtagScripts = [];
  for (const m of scriptTags) {
    const attrs = m[1] || "";
    const body = m[2] || "";
    const src = attrs.match(/\bsrc=["']([^"']*)["']/i)?.[1] || "";
    if (
      src.includes("googletagmanager.com/gtm.js") ||
      src.includes("gtm.js") ||
      body.includes("googletagmanager.com/gtm.js") ||
      /\bGTM-[A-Z0-9]+\b/.test(body)
    ) {
      rawGtmScripts.push(src || "[inline-gtm]");
    }
    if (src.includes("googletagmanager.com/gtag/js") || /\bgtag\s*\(/.test(body)) {
      rawGtagScripts.push(src || "[inline-gtag]");
    }
  }

  const rawNsIframes = [
    ...withoutFlight.matchAll(/<iframe\b[^>]*src=["'][^"']*googletagmanager\.com\/ns\.html[^"']*["'][^>]*>/gi),
  ].map((m) => m[0]);

  const rawPreloads = [
    ...withoutFlight.matchAll(/<link\b[^>]*href=["'][^"']*googletagmanager\.com\/gtm\.js[^"']*["'][^>]*>/gi),
  ].map((m) => m[0]);

  // Unique container IDs across the entire raw HTML payload (head, body, noscript, RSC)
  const uniqueIds = [...new Set(html.match(/\bGTM-[A-Z0-9]+\b/g) || [])];

  return {
    rawGtmScripts,
    rawGtagScripts,
    rawNsIframes,
    rawPreloads,
    uniqueIds,
  };
}

async function runTagsSection(tagsAuditMap) {
  console.log("======================================================");
  console.log("GOOGLE TAG MANAGER & ANALYTICS DEDUPLICATION CHECKS");
  console.log(`Server: ${TEST_HOST}`);
  console.log("======================================================\n");

  let failures = 0;

  // 1. Repo-level source check: no GTM or analytics code outside src/components/analytics/Tags.tsx
  const rootDir = process.cwd();
  const allowedRelPath = path.join("src", "components", "analytics", "Tags.tsx");
  const allowedAbsPath = path.join(rootDir, allowedRelPath);

  if (!fs.existsSync(allowedAbsPath)) {
    failures++;
    console.log(`❌ FAIL Missing required component: ${allowedRelPath}`);
  } else {
    const tagsSrc = fs.readFileSync(allowedAbsPath, "utf8");
    if (!tagsSrc.includes("next/script") || !tagsSrc.includes("afterInteractive") || !tagsSrc.includes("NEXT_PUBLIC_GTM_ID")) {
      failures++;
      console.log(`❌ FAIL ${allowedRelPath} must use next/script with strategy="afterInteractive" gated by NEXT_PUBLIC_GTM_ID`);
    } else {
      console.log(`✅ PASS Component check: ${allowedRelPath} uses next/script (afterInteractive) gated by NEXT_PUBLIC_GTM_ID`);
    }
  }

  const sourceFiles = [
    ...collectFilesRecursive(path.join(rootDir, "src"), [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]),
    ...collectFilesRecursive(path.join(rootDir, "public"), [".html", ".js", ".mjs"]),
    path.join(rootDir, "next.config.ts"),
  ].filter((f) => fs.existsSync(f));

  const forbiddenPatterns = [
    { label: "googletagmanager.com", regex: /googletagmanager\.com/i },
    { label: "gtm.js", regex: /\bgtm\.js\b/i },
    { label: "ns.html", regex: /\bns\.html\b/i },
    { label: "GTM- ID", regex: /\bGTM-[A-Z0-9]{4,}\b/ },
    { label: "gtag()", regex: /\bgtag\s*\(/ },
    { label: "dataLayer", regex: /\bdataLayer\b/ },
  ];

  let outsideHits = 0;
  let totalMounts = 0;
  for (const absFile of sourceFiles) {
    const relFile = path.relative(rootDir, absFile);
    if (relFile === allowedRelPath) continue;
    const content = fs.readFileSync(absFile, "utf8");
    const contentToScan =
      relFile === "next.config.ts"
        ? content
            .split(/\r?\n/)
            .filter((line) => !line.includes("script-src") && !line.includes("frame-src"))
            .join("\n")
        : content;
    for (const pat of forbiddenPatterns) {
      if (pat.regex.test(contentToScan)) {
        outsideHits++;
        failures++;
        console.log(`❌ FAIL GTM/analytics code outside ${allowedRelPath} in ${relFile} (matched ${pat.label})`);
      }
    }
    const mountMatches = content.match(/<Tags\b/g) || [];
    if (mountMatches.length > 0) {
      totalMounts += mountMatches.length;
      if (relFile !== path.join("src", "app", "layout.tsx")) {
        outsideHits++;
        failures++;
        console.log(`❌ FAIL <Tags /> mounted outside src/app/layout.tsx in ${relFile}`);
      }
    }
  }

  const layoutAbs = path.join(rootDir, "src", "app", "layout.tsx");
  if (fs.existsSync(layoutAbs)) {
    const layoutSrc = fs.readFileSync(layoutAbs, "utf8");
    const layoutMounts = (layoutSrc.match(/<Tags\b/g) || []).length;
    if (layoutMounts !== 1) {
      failures++;
      console.log(`❌ FAIL Expected <Tags /> mounted exactly once in src/app/layout.tsx, found ${layoutMounts}`);
    } else if (outsideHits === 0 && totalMounts === 1) {
      console.log(`✅ PASS Repo scan: 0 GTM/analytics references outside ${allowedRelPath}; <Tags /> mounted once in src/app/layout.tsx`);
    }
  }

  // 2. Per-page raw HTML & hydrated DOM checks
  const extraVerifyPaths = ["/verify", "/verify/TLE-INT-2026-005"];
  const auditEntries = new Map(tagsAuditMap);
  for (const vp of extraVerifyPaths) {
    const res = await fetch(`${TEST_HOST}${vp}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    auditEntries.set(vp, {
      rawHtml: await res.text(),
      dom: null,
    });
  }

  const rawEnvGtm = readLocalEnvVar("NEXT_PUBLIC_GTM_ID")?.trim() || "";
  const validEnvGtm = /^GTM-[A-Z0-9]{6,10}$/.test(rawEnvGtm) ? rawEnvGtm : null;
  console.log(`Configured NEXT_PUBLIC_GTM_ID: ${validEnvGtm || "(unset/invalid — expecting 0 containers)"}`);

  for (const [routePath, entry] of auditEntries.entries()) {
    const rawInfo = extractRawGtmDetails(entry.rawHtml);
    const domInfo = entry.dom;
    const allUniqueIds = [
      ...new Set([...rawInfo.uniqueIds, ...(domInfo ? domInfo.containerIds : [])]),
    ];
    const routeFailures = [];

    if (allUniqueIds.length > 1) {
      routeFailures.push(`More than one GTM container ID found: [${allUniqueIds.join(", ")}]`);
    }
    if (rawInfo.rawGtmScripts.length > 1) {
      routeFailures.push(`More than one GTM <script> in raw HTML (${rawInfo.rawGtmScripts.length})`);
    }
    if (domInfo && domInfo.gtmScripts.length > 1) {
      routeFailures.push(`More than one GTM <script> in hydrated DOM (${domInfo.gtmScripts.length})`);
    }
    if (rawInfo.rawNsIframes.length > 1) {
      routeFailures.push(`More than one GTM <noscript> iframe in raw HTML (${rawInfo.rawNsIframes.length})`);
    }
    if (rawInfo.rawGtagScripts.length > 0 || (domInfo && domInfo.gtagScripts.length > 0)) {
      routeFailures.push(
        `Unexpected/duplicate gtag() script found (raw=${rawInfo.rawGtagScripts.length}, dom=${domInfo ? domInfo.gtagScripts.length : 0})`
      );
    }

    if (validEnvGtm) {
      if (allUniqueIds.length !== 1 || allUniqueIds[0] !== validEnvGtm) {
        routeFailures.push(`Expected GTM container "${validEnvGtm}", found [${allUniqueIds.join(", ")}]`);
      }
      if (rawInfo.rawNsIframes.length !== 1) {
        routeFailures.push(`Expected 1 GTM <noscript> iframe in raw HTML, found ${rawInfo.rawNsIframes.length}`);
      }
      if (domInfo && domInfo.gtmScripts.length !== 1) {
        routeFailures.push(`Expected 1 GTM <script> in hydrated DOM, found ${domInfo.gtmScripts.length}`);
      }
    } else {
      if (allUniqueIds.length > 0 || rawInfo.rawGtmScripts.length > 0 || rawInfo.rawNsIframes.length > 0) {
        routeFailures.push("GTM markup emitted while NEXT_PUBLIC_GTM_ID is unset or invalid");
      }
      if (domInfo && (domInfo.gtmScripts.length > 0 || domInfo.nsIframeCount > 0)) {
        routeFailures.push("GTM DOM elements emitted while NEXT_PUBLIC_GTM_ID is unset or invalid");
      }
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${routePath} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(
        `✅ PASS ${routePath} | ids=[${allUniqueIds.join(", ") || "none"}] | domGtmScripts=${domInfo ? domInfo.gtmScripts.length : "n/a"} | rawNsIframes=${rawInfo.rawNsIframes.length}`
      );
    }
  }

  console.log("\n======================================================");
  console.log(`GTM & Analytics Tags Summary: ${auditEntries.size} routes audited, ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runStrongSection(strongAuditMap) {
  const { getPublicRoutes } = loadRoutesModule();
  const contentPagePaths = new Set(
    getPublicRoutes()
      .filter((r) => r.group !== "Legal" && r.path !== "/site-map")
      .map((r) => r.path)
  );

  console.log("======================================================");
  console.log("STRONG IMPORTANCE ELEMENTS VERIFICATION");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Content pages requiring 1..6 <strong>: ${contentPagePaths.size}`);
  console.log("======================================================\n");

  let failures = 0;

  for (const [routePath, entry] of strongAuditMap.entries()) {
    const isContentPage = contentPagePaths.has(routePath);
    const withoutFlight = entry.rawHtml.replace(
      /<script\b[^>]*>[\s\S]*?<\/script>/gi,
      ""
    );
    const rawStrongMatches = [...withoutFlight.matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi)];
    const rawBMatches = [...withoutFlight.matchAll(/<b\b[^>]*>([\s\S]*?)<\/b>/gi)];
    const dom = entry.dom;
    const routeFailures = [];

    if (rawBMatches.length > 0 || dom.bCount > 0) {
      routeFailures.push(`Forbidden <b> element found (raw=${rawBMatches.length}, dom=${dom.bCount})`);
    }

    if (isContentPage) {
      if (dom.count === 0 || rawStrongMatches.length === 0) {
        routeFailures.push(`Content page has no <strong> elements (raw=${rawStrongMatches.length}, dom=${dom.count})`);
      }
    }

    if (dom.count > 6 || rawStrongMatches.length > 6) {
      routeFailures.push(`More than 6 <strong> elements found (raw=${rawStrongMatches.length}, dom=${dom.count})`);
    }

    for (const item of dom.items) {
      if (item.forbiddenAncestor) {
        routeFailures.push(`<strong> inside <${item.forbiddenAncestor}>: "${item.text}"`);
      }
      if (isContentPage && item.fontWeight !== "600") {
        routeFailures.push(`<strong> font-weight is ${item.fontWeight} (expected 600): "${item.text}"`);
      }
      if (isContentPage && !item.sameColorAsParent) {
        routeFailures.push(`<strong> colour differs from surrounding text: "${item.text}"`);
      }
    }

    // Raw HTML ancestor check inside h1-h6, a, button
    for (const tag of ["h1", "h2", "h3", "h4", "h5", "h6", "a", "button"]) {
      const containerRe = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi");
      for (const m of withoutFlight.matchAll(containerRe)) {
        if (/<strong\b/i.test(m[0])) {
          routeFailures.push(`Raw HTML has <strong> inside <${tag}>`);
        }
      }
    }

    const phrases = dom.items.map((i) => `"${i.text}"`).join(", ");
    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${routePath} | strong=${dom.count} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(
        `✅ PASS ${routePath} (${isContentPage ? "content" : "non-content"}) | strong=${dom.count}${phrases ? ` | [${phrases}]` : ""}`
      );
    }
  }

  console.log("\n======================================================");
  console.log(`Strong Elements Summary: ${strongAuditMap.size} routes audited, ${failures} failed`);
  console.log("======================================================\n");

  return failures;
}

async function runZeroImpressionsTargetsSection() {
  const { siteMapIndexable } = loadSiteModule();
  const { PRODUCTION_WWW_HOST } = loadRoutesModule();
  const targets = [
    "/blog",
    "/collection/flaming",
    "/collection/royal-blue",
    "/granite-manufacturers-warangal",
    "/site-map",
  ];

  console.log("======================================================");
  console.log("TARGET URLS VERIFICATION (5 zero-impression pages)");
  console.log(`Server: ${TEST_HOST} | siteMapIndexable=${Boolean(siteMapIndexable)}`);
  console.log("======================================================\n");

  const smRes = await fetch(`${TEST_HOST}/sitemap.xml`, { headers: { Accept: "application/xml" } });
  const smXml = await smRes.text();
  const smPaths = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => {
    try {
      return new URL(m[1]).pathname.replace(/\/+$/, "") || "/";
    } catch {
      return m[1];
    }
  });

  const inboundCounts = Object.fromEntries(targets.map((t) => [t, 0]));
  const seenTitles = new Map();
  const seenDescs = new Map();
  const allCrawlPaths = Array.from(new Set(["/", ...smPaths, ...targets]));

  for (const p of allCrawlPaths) {
    const res = await fetch(`${TEST_HOST}${p}`, { headers: { Accept: "text/html" } });
    if (!res.ok) continue;
    const html = await res.text();
    const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "");
    const desc = decodeHtml(
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ||
        html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i)?.[1] ||
        ""
    );
    if (title) {
      if (!seenTitles.has(title)) seenTitles.set(title, []);
      seenTitles.get(title).push(p);
    }
    if (desc) {
      if (!seenDescs.has(desc)) seenDescs.set(desc, []);
      seenDescs.get(desc).push(p);
    }
    for (const m of html.matchAll(/<a\b([^>]*)>/gi)) {
      const hrefM = m[1].match(/\bhref=["']([^"']+)["']/i);
      if (!hrefM) continue;
      let href = decodeHtml(hrefM[1].trim());
      try {
        const u = new URL(href, TEST_HOST);
        if (u.host !== new URL(TEST_HOST).host) continue;
        href = u.pathname.replace(/\/+$/, "") || "/";
      } catch {
        continue;
      }
      if (href !== p && inboundCounts[href] !== undefined) {
        inboundCounts[href] += 1;
      }
    }
  }

  let failures = 0;
  for (const t of targets) {
    const res = await fetch(`${TEST_HOST}${t}`, { headers: { Accept: "text/html" }, redirect: "manual" });
    const html = await res.text();
    const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "");
    const desc = decodeHtml(
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ||
        html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i)?.[1] ||
        ""
    );
    const canonical =
      html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i)?.[1] || "";
    const robotsMeta =
      html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i)?.[1] ||
      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']robots["']/i)?.[1] ||
      "";
    const xRobots = res.headers.get("x-robots-tag") || "";
    const h1Count = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)].length;
    const inSitemap = smPaths.includes(t);
    const expectsNoindex = t === "/site-map" && !siteMapIndexable;

    const issues = [];
    if (res.status !== 200) issues.push(`HTTP ${res.status}`);
    if (!title || (seenTitles.get(title)?.length || 0) > 1) issues.push(`title not unique ("${title}")`);
    if (!desc || (seenDescs.get(desc)?.length || 0) > 1) issues.push(`description not unique`);
    if (h1Count !== 1) issues.push(`expected 1 H1, got ${h1Count}`);
    if (!canonical.startsWith(`${PRODUCTION_WWW_HOST}/`)) issues.push(`canonical not on www host (${canonical})`);
    if (expectsNoindex) {
      if (!/noindex/i.test(robotsMeta) || !/follow/i.test(robotsMeta)) {
        issues.push(`expected robots "noindex, follow", got "${robotsMeta}"`);
      }
      if (inSitemap) issues.push(`must be excluded from sitemap.xml when siteMapIndexable=false`);
    } else {
      if (/noindex/i.test(robotsMeta) || /noindex/i.test(xRobots)) {
        issues.push(`unexpected noindex (meta="${robotsMeta}", x-robots="${xRobots}")`);
      }
      if (!inSitemap) issues.push(`missing from sitemap.xml`);
    }
    if ((inboundCounts[t] || 0) < 3) {
      issues.push(`fewer than 3 inbound internal links (${inboundCounts[t] || 0})`);
    }

    if (issues.length > 0) {
      failures += 1;
      console.log(`❌ FAIL ${t}: ${issues.join("; ")}`);
    } else {
      console.log(
        `✅ PASS ${t} | H1=1 | canonical=www | inSitemap=${inSitemap} | inbound=${inboundCounts[t]}`
      );
    }
  }

  console.log("\n======================================================");
  console.log(
    `Target URLs Summary: ${targets.length - failures}/${targets.length} PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");
  return failures;
}

const SITE_JSONLD_URL_KEYS = new Set([
  "@id",
  "url",
  "item",
  "image",
  "logo",
  "mainEntityOfPage",
]);

function walkJsonLdNodes(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkJsonLdNodes(item, visit);
    return;
  }
  visit(node);
  for (const val of Object.values(node)) {
    if (val && typeof val === "object") {
      walkJsonLdNodes(val, visit);
    }
  }
}

async function runStructuredDataSection() {
  const { getPublicRoutes, getProductionWwwHost } = loadRoutesModule();
  const baseUrl = getProductionWwwHost();
  const expectedHost = new URL(baseUrl).host;
  const publicRoutes = getPublicRoutes();
  const testPaths = Array.from(
    new Set([...publicRoutes.map((r) => r.path), "/site-map", "/non-existent-404"])
  );

  console.log("======================================================");
  console.log("STRUCTURED DATA AUDIT (No Stone Product Schema, Valid JSON-LD, Absolute WWW URLs)");
  console.log(`Server: ${TEST_HOST}`);
  console.log(`Expected JSON-LD Origin: https://${expectedHost}`);
  console.log("======================================================\n");

  let failures = 0;

  for (const routePath of testPaths) {
    const res = await fetch(`${TEST_HOST}${routePath}`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    const html = await res.text();
    const isStonePage = routePath.startsWith("/collection/");
    const routeFailures = [];
    const foundTypes = [];

    // Check Microdata / RDFa for Product on stone pages
    if (isStonePage) {
      if (/\bitemtype\s*=\s*["'][^"']*Product\b/i.test(html) || /\btypeof\s*=\s*["'][^"']*Product\b/i.test(html)) {
        routeFailures.push("Stone page contains Microdata/RDFa Product markup");
      }
      if (/\b(itemtype|itemprop|itemscope|typeof|vocab)\s*=/i.test(html)) {
        // Also guard against any unexpected schema attributes claiming Product
        for (const m of html.matchAll(/\b(?:itemtype|typeof)\s*=\s*["']([^"']*)["']/gi)) {
          if (/product/i.test(m[1])) {
            routeFailures.push(`Stone page contains prohibited Product attribute: ${m[1]}`);
          }
        }
      }
    }

    const scriptMatches = [
      ...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
    ];

    for (const [idx, m] of scriptMatches.entries()) {
      const rawJson = m[1].trim();
      if (!rawJson) {
        routeFailures.push(`JSON-LD block #${idx + 1} is empty`);
        continue;
      }

      let parsed;
      try {
        parsed = JSON.parse(rawJson);
      } catch (err) {
        routeFailures.push(`JSON-LD block #${idx + 1} failed to parse: ${err.message}`);
        continue;
      }

      const topNodes = Array.isArray(parsed) ? parsed : [parsed];
      for (const topNode of topNodes) {
        if (topNode && typeof topNode === "object") {
          const topTypes = Array.isArray(topNode["@type"])
            ? topNode["@type"]
            : [topNode["@type"]];
          for (const t of topTypes) {
            if (t) foundTypes.push(t);
          }
        }
      }

      walkJsonLdNodes(parsed, (node) => {
        const types = Array.isArray(node["@type"])
          ? node["@type"]
          : node["@type"]
          ? [node["@type"]]
          : [];

        if (types.includes("Product")) {
          if (isStonePage) {
            routeFailures.push(`Stone page must not contain Product schema (@type=Product)`);
          } else if (!node.offers && !node.review && !node.aggregateRating) {
            routeFailures.push(`Product JSON-LD missing offers, review, and aggregateRating`);
          }
        }

        for (const [key, val] of Object.entries(node)) {
          if (!SITE_JSONLD_URL_KEYS.has(key) || typeof val !== "string") continue;
          let urlObj;
          try {
            urlObj = new URL(val);
          } catch {
            routeFailures.push(`JSON-LD "${key}" is not an absolute URL: "${val}"`);
            continue;
          }
          if (urlObj.protocol !== "https:" || urlObj.host !== expectedHost) {
            routeFailures.push(
              `JSON-LD "${key}" must use https://${expectedHost}, got "${val}"`
            );
          }
        }
      });
    }

    if (routeFailures.length > 0) {
      failures++;
      console.log(`❌ FAIL ${routePath} -> ${routeFailures.join(" | ")}`);
    } else {
      console.log(
        `✅ PASS ${routePath} | blocks=${scriptMatches.length} | @types=[${foundTypes.join(", ")}]`
      );
    }
  }

  console.log("\n======================================================");
  console.log(
    `Structured Data Checks Summary: ${testPaths.length - failures}/${testPaths.length} PASSED, ${failures} FAILED`
  );
  console.log("======================================================\n");
  return failures;
}

async function main() {
  const styleAuditMap = new Map();
  const httpAuditMap = new Map();
  const tagsAuditMap = new Map();
  const strongAuditMap = new Map();
  const chrome = await launchHeadlessChrome();
  let renderingFailures = 0;
  let headingFailures = 0;
  try {
    renderingFailures = await runRenderingSection(chrome.port, styleAuditMap, httpAuditMap, tagsAuditMap, strongAuditMap);
    headingFailures = await runHeadingsSection(chrome.port);
  } finally {
    await chrome.close();
  }

  const titleFailures = await runTitlesSection();
  const descriptionFailures = await runDescriptionsSection();
  const canonicalFailures = await runCanonicalsSection();
  const breadcrumbFailures = await runBreadcrumbsSection();
  const linkFailures = await runLinksSection();
  const altFailures = await runAltSection();
  const tableFailures = await runTablesSection();
  const inlineStyleFailures = await runInlineStylesSection(styleAuditMap);
  const httpFailures = await runHttpUrlsSection(httpAuditMap);
  const socialFailures = await runSocialSection();
  const socialLinkFailures = await runSocialLinksSection();
  const targetUrlFailures = await runZeroImpressionsTargetsSection();
  const tagFailures = await runTagsSection(tagsAuditMap);
  const strongFailures = await runStrongSection(strongAuditMap);
  const structuredDataFailures = await runStructuredDataSection();
  const totalFailures =
    renderingFailures +
    headingFailures +
    titleFailures +
    descriptionFailures +
    canonicalFailures +
    breadcrumbFailures +
    linkFailures +
    altFailures +
    tableFailures +
    inlineStyleFailures +
    httpFailures +
    socialFailures +
    socialLinkFailures +
    targetUrlFailures +
    tagFailures +
    strongFailures +
    structuredDataFailures;
  assert.equal(totalFailures, 0, `${totalFailures} SEO check failure(s)`);
}

main().catch((err) => {
  console.error("❌ CHECK-SEO FAILED:", err);
  process.exit(1);
});
