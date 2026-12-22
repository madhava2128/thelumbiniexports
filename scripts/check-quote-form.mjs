import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const IS_LIVE_MODE = process.argv.includes("--live");
const SCREENSHOT_DIR =
  process.env.QUOTE_SCREENSHOT_DIR ||
  "/Users/madhava/.gemini/antigravity/brain/c817518e-72fe-492f-84d1-d6f45291cdb1";

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("Chrome / Chromium executable not found for Playwright/CDP check");
}

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  const out = {};
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const rawVal = trimmed.slice(eq + 1).trim();
    const val = rawVal.replace(/^["']|["']$/g, "");
    out[key] = val;
  }
  return out;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = http.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
    srv.on("error", reject);
  });
}

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for server at ${url}`);
}

function startNextServer(port, extraEnv, omitKeys = []) {
  const childEnv = { ...process.env, PORT: String(port) };
  for (const k of omitKeys) {
    delete childEnv[k];
  }
  Object.assign(childEnv, extraEnv);

  const logs = [];
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: process.cwd(),
    env: childEnv,
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (d) => logs.push(d.toString()));
  child.stderr.on("data", (d) => logs.push(d.toString()));

  return {
    child,
    getLogs: () => logs.join(""),
    stop: async () => {
      child.kill("SIGTERM");
      await new Promise((r) => setTimeout(r, 300));
      if (!child.killed) child.kill("SIGKILL");
    },
  };
}

function createMockResendServer(port) {
  const captured = [];
  const server = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/emails") {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        try {
          const body = JSON.parse(raw);
          captured.push({
            authPresent: Boolean(req.headers.authorization),
            body,
          });
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ id: `mock_resend_${captured.length}` }));
        } catch {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Invalid JSON" }));
        }
      });
      return;
    }
    res.writeHead(404);
    res.end();
  });

  return {
    start: () =>
      new Promise((resolve) => server.listen(port, "127.0.0.1", resolve)),
    stop: () => new Promise((resolve) => server.close(resolve)),
    captured,
  };
}

async function createBrowserSession(chromePort) {
  const target = await (
    await fetch(`http://127.0.0.1:${chromePort}/json/new?about:blank`, {
      method: "PUT",
    })
  ).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let seq = 0;
  const pending = new Map();
  const consoleErrors = [];
  const quoteResponses = [];

  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    } else if (
      msg.method === "Runtime.consoleAPICalled" &&
      msg.params.type === "error"
    ) {
      const text = msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ");
      // Filter expected HTTP 500 fetch logs when deliberately testing missing env
      consoleErrors.push(text);
    } else if (
      msg.method === "Network.responseReceived" &&
      msg.params.response.url.includes("/api/quote")
    ) {
      quoteResponses.push({
        status: msg.params.response.status,
        requestId: msg.params.requestId,
      });
    }
  };

  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++seq;
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");

  const evalJs = async (expression) => {
    const out = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (out.exceptionDetails) {
      throw new Error(out.exceptionDetails.text || "Runtime evaluation failed");
    }
    return out.result?.value;
  };

  const setViewport = async (w, h) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: w < 500,
    });
  };

  const screenshot = async (filename) => {
    if (!fs.existsSync(SCREENSHOT_DIR)) return;
    const { data } = await send("Page.captureScreenshot", {
      format: "png",
      fromSurface: true,
    });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, filename), Buffer.from(data, "base64"));
  };

  const close = async () => {
    ws.close();
    await fetch(`http://127.0.0.1:${chromePort}/json/close/${target.id}`);
  };

  return {
    send,
    evalJs,
    setViewport,
    screenshot,
    close,
    consoleErrors,
    quoteResponses,
  };
}

async function fillReactInput(session, elementId, value) {
  await session.evalJs(`(() => {
    const el = document.getElementById(${JSON.stringify(elementId)});
    if (!el) throw new Error("Missing element: " + ${JSON.stringify(elementId)});
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
}

async function runLiveCheck() {
  const localEnv = loadEnvLocal();
  const merged = { ...localEnv, ...process.env };
  const missing = ["RESEND_API_KEY", "QUOTE_FROM_EMAIL", "QUOTE_TO_EMAIL"].filter(
    (k) => !merged[k] || /placeholder|your_api_key|your-verified-domain/i.test(merged[k])
  );
  if (missing.length > 0) {
    throw new Error(
      `Cannot run --live test; missing/placeholder environment variables: ${missing.join(", ")}`
    );
  }

  const port = await getFreePort();
  const server = startNextServer(port, merged);
  try {
    await waitForServer(`http://127.0.0.1:${port}/get-quote`);
    const res = await fetch(`http://127.0.0.1:${port}/api/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stone: "tan-brown",
        finish: "Polished",
        quantity: "100",
        unit: "sq_ft",
        thickness: "20mm",
        size: "slabs",
        delivery: "fob",
        name: "[LIVE TEST] Verification Check",
        company: "The Lumbini Exports Test",
        email: merged.QUOTE_TO_EMAIL,
        country: "India",
        message: "Automated live smoke verification message.",
        consent: true,
        website_hp: "",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200, `Live send failed with status ${res.status}: ${body.error}`);
    assert.equal(body.success, true);
    console.log(`PASS [check-quote-form --live]: Real email sent via Resend (id=${body.id || "ok"}).`);
  } finally {
    await server.stop();
  }
}

async function runMockedChecks() {
  const mockPort = await getFreePort();
  const portA = await getFreePort();
  const portB = await getFreePort();
  const chromePort = await getFreePort();

  const mockResend = createMockResendServer(mockPort);
  await mockResend.start();

  const serverA = startNextServer(portA, {
    RESEND_BASE_URL: `http://127.0.0.1:${mockPort}`,
    RESEND_API_KEY: "re_mocked_integration_key",
    QUOTE_FROM_EMAIL: "The Lumbini Exports <quotes@thelumbiniexports.in>",
    QUOTE_TO_EMAIL: "quotes-inbox@example.com",
    NEXT_PUBLIC_SITE_URL: "https://www.thelumbiniexports.in",
  });

  // Server B: deliberate missing RESEND_API_KEY / sender / recipient
  const serverB = startNextServer(
    portB,
    { NEXT_PUBLIC_SITE_URL: "https://www.thelumbiniexports.in" },
    ["RESEND_API_KEY", "QUOTE_FROM_EMAIL", "QUOTE_TO_EMAIL", "RESEND_BASE_URL"]
  );

  const chromeDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "chrome-quote-"));
  const chromeProc = spawn(
    findChrome(),
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      `--remote-debugging-port=${chromePort}`,
      `--user-data-dir=${chromeDataDir}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    await waitForServer(`http://127.0.0.1:${portA}/get-quote`);
    await waitForServer(`http://127.0.0.1:${portB}/get-quote`);
    await waitForServer(`http://127.0.0.1:${chromePort}/json/version`);

    // Assert startup warning logged without secrets on Server B
    const bLogs = serverB.getLogs();
    assert.ok(
      bLogs.includes("[quote-config] Missing or placeholder required environment variable(s)"),
      `Server B missing startup config warning. Logs: ${bLogs}`
    );

    // 1. Direct API checks on Server A: 400 validation + honeypot
    const badRes = await fetch(`http://127.0.0.1:${portA}/api/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stone: "tan-brown",
        quantity: "-5",
        unit: "sq_ft",
        thickness: "20mm",
        size: "slabs",
        delivery: "fob",
        name: "A",
        company: "",
        email: "not-an-email",
        country: "",
        consent: false,
      }),
    });
    const badJson = await badRes.json();
    assert.equal(badRes.status, 400, "Invalid payload must return 400");
    assert.ok(badJson.fieldErrors?.quantity, "Expected fieldError for quantity");
    assert.ok(badJson.fieldErrors?.email, "Expected fieldError for email");
    assert.ok(badJson.fieldErrors?.consent, "Expected fieldError for consent");

    const hpRes = await fetch(`http://127.0.0.1:${portA}/api/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stone: "tan-brown",
        quantity: "100",
        unit: "sq_ft",
        thickness: "20mm",
        size: "slabs",
        delivery: "fob",
        name: "Spam Bot",
        company: "Bot Co",
        email: "bot@example.com",
        country: "India",
        consent: true,
        website_hp: "http://spam.example",
      }),
    });
    assert.equal(hpRes.status, 200);
    assert.equal(mockResend.captured.length, 0, "Honeypot submission must NOT send email");

    // 2. End-to-end Playwright 3-step valid submission + screenshots (1280px & 390px)
    const s1 = await createBrowserSession(chromePort);
    try {
      await s1.setViewport(1280, 800);
      await s1.send("Page.navigate", { url: `http://127.0.0.1:${portA}/get-quote` });
      await new Promise((r) => setTimeout(r, 900));

      // Verify invalid Step 1 blocks advancement & shows error
      await s1.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 200));
      const qtyErr = await s1.evalJs(`document.getElementById("quote-error-quantity")?.innerText || ""`);
      assert.ok(qtyErr.includes("quantity"), `Expected inline Step 1 quantity error, got: "${qtyErr}"`);

      await fillReactInput(s1, "quote-field-quantity", "420");
      await s1.screenshot("quote-step1-1280.png");
      await s1.setViewport(390, 844);
      await new Promise((r) => setTimeout(r, 150));
      await s1.screenshot("quote-step1-390.png");
      await s1.setViewport(1280, 800);

      // Step 2
      await s1.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 400));
      await fillReactInput(s1, "quote-field-name", "Arjun <script>alert(1)</script> Rao");
      await fillReactInput(s1, "quote-field-company", "Rao & Partners");
      await fillReactInput(s1, "quote-field-email", "arjun.rao@example.com");
      await fillReactInput(s1, "quote-field-phone", "+91 98765 43210");
      await fillReactInput(s1, "quote-field-country", "India");
      await s1.screenshot("quote-step2-1280.png");
      await s1.setViewport(390, 844);
      await new Promise((r) => setTimeout(r, 150));
      await s1.screenshot("quote-step2-390.png");
      await s1.setViewport(1280, 800);

      // Step 3
      await s1.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 400));
      await fillReactInput(s1, "quote-field-message", "Need slab lot photo & crate dims <urgent>.");
      await s1.evalJs(`document.getElementById("quote-field-consent").click()`);
      await s1.screenshot("quote-step3-1280.png");
      await s1.setViewport(390, 844);
      await new Promise((r) => setTimeout(r, 150));
      await s1.screenshot("quote-step3-390.png");
      await s1.setViewport(1280, 800);

      await s1.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 1200));

      const confirmHeading = await s1.evalJs(`document.querySelector("main h2")?.innerText || ""`);
      assert.ok(
        confirmHeading.includes("Thank you, Arjun"),
        `Expected confirmation heading, got: "${confirmHeading}"`
      );
      await s1.screenshot("quote-success-1280.png");
      await s1.setViewport(390, 844);
      await new Promise((r) => setTimeout(r, 150));
      await s1.screenshot("quote-success-390.png");

      assert.equal(mockResend.captured.length, 1, "Expected 1 Resend call");
      const mail = mockResend.captured[0].body;
      assert.equal(mail.from, "The Lumbini Exports <quotes@thelumbiniexports.in>");
      assert.deepEqual(mail.to, ["quotes-inbox@example.com"]);
      assert.equal(mail.reply_to, "arjun.rao@example.com");
      assert.ok(mail.subject.startsWith("Quote request: Tan Brown - Arjun"));
      assert.ok(mail.text.includes("420 Square Feet"));
      assert.ok(mail.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "HTML must escape user input");
      assert.ok(!mail.html.includes("<script>alert(1)</script>"), "Raw <script> found in email HTML");
      assert.equal(s1.consoleErrors.length, 0, `Unexpected browser console errors: ${s1.consoleErrors.join(" | ")}`);
    } finally {
      await s1.close();
    }

    // 3. Stone pre-fill test (/get-quote?stone=royal-blue&finish=Lapotra&quantity=500)
    const s2 = await createBrowserSession(chromePort);
    try {
      await s2.setViewport(1280, 800);
      await s2.send("Page.navigate", {
        url: `http://127.0.0.1:${portA}/get-quote?stone=royal-blue&finish=Lapotra&quantity=500`,
      });
      await new Promise((r) => setTimeout(r, 900));
      const prefillText = await s2.evalJs(`document.querySelector('[role="status"]')?.innerText || ""`);
      assert.ok(prefillText.includes("Pre-filled from Royal Blue"), `Missing stone prefill banner: "${prefillText}"`);

      await s2.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 350));
      await fillReactInput(s2, "quote-field-name", "Meera Nair");
      await fillReactInput(s2, "quote-field-company", "Cochin Stone Hub");
      await fillReactInput(s2, "quote-field-email", "meera@example.com");
      await fillReactInput(s2, "quote-field-country", "India");
      await s2.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 350));
      await s2.evalJs(`document.getElementById("quote-field-consent").click()`);
      await s2.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 1200));

      assert.equal(mockResend.captured.length, 2, "Expected 2nd Resend call from pre-fill");
      const mail2 = mockResend.captured[1].body;
      assert.ok(mail2.subject.includes("Royal Blue"), `Expected Royal Blue in subject: "${mail2.subject}"`);
      assert.ok(mail2.text.includes("Royal Blue"), "Missing Royal Blue in text body");
      assert.ok(mail2.text.includes("Lapotra"), "Missing Lapotra in text body");
      assert.ok(mail2.text.includes("500"), "Missing 500 in text body");
    } finally {
      await s2.close();
    }

    // 4. Missing env var test against Server B (must return 500 and render UI error + WhatsApp/email fallback)
    const s3 = await createBrowserSession(chromePort);
    try {
      await s3.setViewport(1280, 800);
      await s3.send("Page.navigate", { url: `http://127.0.0.1:${portB}/get-quote` });
      await new Promise((r) => setTimeout(r, 900));
      await fillReactInput(s3, "quote-field-quantity", "200");
      await s3.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 350));
      await fillReactInput(s3, "quote-field-name", "Kiran Das");
      await fillReactInput(s3, "quote-field-company", "Das Exports");
      await fillReactInput(s3, "quote-field-email", "kiran@example.com");
      await fillReactInput(s3, "quote-field-country", "India");
      await s3.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 350));
      await s3.evalJs(`document.getElementById("quote-field-consent").click()`);
      await s3.evalJs(`document.querySelector("form button[type=submit]").click()`);
      await new Promise((r) => setTimeout(r, 1200));

      assert.equal(s3.quoteResponses.length, 1);
      assert.equal(s3.quoteResponses[0].status, 500, "Missing env vars must return HTTP 500");

      const alertText = await s3.evalJs(`document.querySelector('[role="alert"]')?.innerText || ""`);
      assert.ok(
        alertText.includes("You can also email thelumbiniexports@gmail.com or message us on WhatsApp"),
        `Error alert missing required fallback line: "${alertText}"`
      );
      const isBtnDisabled = await s3.evalJs(`document.querySelector("form button[type=submit]")?.disabled`);
      assert.equal(isBtnDisabled, false, "Submit button must be re-enabled after error");
      const msgPreserved = await s3.evalJs(`document.getElementById("quote-field-consent")?.checked`);
      assert.equal(msgPreserved, true, "User consent/entries must be preserved on error");

      await s3.screenshot("quote-error-1280.png");
      await s3.setViewport(390, 844);
      await new Promise((r) => setTimeout(r, 150));
      await s3.screenshot("quote-error-390.png");
    } finally {
      await s3.close();
    }

    console.log(
      "PASS [check-quote-form]: Valid 3-step submit, stone pre-fill, XSS escaping, 400 validation, honeypot, and 500 missing-env UI error handling verified end-to-end."
    );
  } finally {
    chromeProc.kill("SIGKILL");
    await serverA.stop();
    await serverB.stop();
    await mockResend.stop();
    fs.rmSync(chromeDataDir, { recursive: true, force: true });
  }
}

async function main() {
  if (IS_LIVE_MODE) {
    await runLiveCheck();
  } else {
    await runMockedChecks();
  }
}

main().catch((err) => {
  console.error("FAIL [check-quote-form]:", err);
  process.exit(1);
});
