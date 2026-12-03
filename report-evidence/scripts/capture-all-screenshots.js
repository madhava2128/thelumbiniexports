const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';

const PAGES = [
  { num: '01', name: 'home', path: '/' },
  { num: '02', name: 'company', path: '/company' },
  { num: '03', name: 'collection-all', path: '/collection' },
  { num: '04', name: 'collection-colours', path: '/collection?category=colour' },
  { num: '05', name: 'collection-finishes', path: '/collection?category=finish' },
  { num: '06', name: 'stone-tan-brown', path: '/collection/tan-brown' },
  { num: '07', name: 'stone-lapotra', path: '/collection/lapotra' },
  { num: '08', name: 'infrastructure', path: '/infrastructure' },
  { num: '09', name: 'get-quote', path: '/get-quote' },
  { num: '10', name: 'terms', path: '/terms' },
  { num: '11', name: 'privacy', path: '/privacy' },
  { num: '12', name: 'not-found', path: '/non-existent-page-404' },
];

async function scrollPage(page) {
  await page.evaluate(async () => {
    const distance = 400;
    const delay = 100;
    while (document.scrollingElement.scrollTop + window.innerHeight < document.scrollingElement.scrollHeight) {
      document.scrollingElement.scrollBy(0, distance);
      await new Promise(r => setTimeout(r, delay));
    }
    await new Promise(r => setTimeout(r, 200));
    window.scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 200));
  });
}

async function run() {
  console.log('Launching browser for screenshot capture...');
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  // 1. DESKTOP PASS (1440 x 900)
  console.log('\n--- CAPTURING DESKTOP SCREENSHOTS (1440x900) ---');
  for (const p of PAGES) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const fullUrl = BASE_URL + p.path;
    console.log(`Desktop: [${p.num}] ${p.name} -> ${fullUrl}`);
    await page.goto(fullUrl, { waitUntil: 'networkidle' });
    await scrollPage(page);
    await page.waitForTimeout(300);

    const outPath = path.join('report-evidence/screenshots/desktop', `${p.num}-${p.name}-desktop.png`);
    await page.screenshot({ path: outPath, fullPage: true });

    // Hero section on Home page
    if (p.num === '01') {
      const heroPath = 'report-evidence/screenshots/desktop/13-home-hero-desktop.png';
      await page.screenshot({ path: heroPath, clip: { x: 0, y: 0, width: 1440, height: 900 } });
      console.log('Saved: 13-home-hero-desktop.png');
    }

    // Footer on Home page
    if (p.num === '01') {
      const footerEl = await page.$('footer');
      if (footerEl) {
        await footerEl.screenshot({ path: 'report-evidence/screenshots/desktop/15-footer-desktop.png' });
        console.log('Saved: 15-footer-desktop.png');
      }
    }

    await page.close();
  }

  // 2. MOBILE PASS (390 x 844, scale 2)
  console.log('\n--- CAPTURING MOBILE SCREENSHOTS (390x844 @2x) ---');
  for (const p of PAGES) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const fullUrl = BASE_URL + p.path;
    console.log(`Mobile: [${p.num}] ${p.name} -> ${fullUrl}`);
    await page.goto(fullUrl, { waitUntil: 'networkidle' });
    await scrollPage(page);
    await page.waitForTimeout(300);

    const outPath = path.join('report-evidence/screenshots/mobile', `${p.num}-${p.name}-mobile.png`);
    await page.screenshot({ path: outPath, fullPage: true });

    // Mobile Hero on Home page
    if (p.num === '01') {
      const heroPath = 'report-evidence/screenshots/mobile/13-home-hero-mobile.png';
      await page.screenshot({ path: heroPath, clip: { x: 0, y: 0, width: 390, height: 844 } });
      console.log('Saved: 13-home-hero-mobile.png');

      // Capture Mobile Menu Open
      const menuBtn = await page.$('button[aria-label="Open mobile navigation menu"]');
      if (menuBtn) {
        await menuBtn.click();
        await page.waitForTimeout(400);
        await page.screenshot({ path: 'report-evidence/screenshots/mobile/14-mobile-menu-mobile.png' });
        console.log('Saved: 14-mobile-menu-mobile.png');
      }
    }

    // Mobile Footer on Home page
    if (p.num === '01') {
      const footerEl = await page.$('footer');
      if (footerEl) {
        await footerEl.screenshot({ path: 'report-evidence/screenshots/mobile/15-footer-mobile.png' });
        console.log('Saved: 15-footer-mobile.png');
      }
    }

    await page.close();
  }

  // 3. QUOTE JOURNEY FLOWS (Desktop and Mobile)
  console.log('\n--- CAPTURING QUOTE JOURNEY (flows/) ---');
  for (const mode of ['desktop', 'mobile']) {
    const isDesktop = mode === 'desktop';
    const vp = isDesktop ? { width: 1440, height: 900 } : { width: 390, height: 844 };
    const dsf = isDesktop ? 1 : 2;

    const page = await browser.newPage({
      viewport: vp,
      deviceScaleFactor: dsf,
      isMobile: !isDesktop,
      hasTouch: !isDesktop,
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // Step a: Stone page with quote panel options chosen
    console.log(`Flow (${mode}) Step a: Configuring options on Tan Brown stone page...`);
    await page.goto(`${BASE_URL}/collection/tan-brown`, { waitUntil: 'networkidle' });
    await scrollPage(page);

    // Scroll to quote panel
    const panel = await page.$('#quote-quantity');
    if (panel) {
      await panel.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);

      // Select / input options
      await page.selectOption('#quote-finish', { label: 'Polished – Smooth mirror-gloss reflective surface' }).catch(() => {});
      await page.fill('#quote-quantity', '500');
      await page.selectOption('#quote-unit', 'sq_m').catch(() => {});
      await page.selectOption('#quote-thickness', '20mm').catch(() => {});
      await page.selectOption('#quote-size', 'slabs').catch(() => {});
      await page.selectOption('#quote-delivery', 'fob').catch(() => {});
      await page.fill('#quote-destination', 'Port of Sample City');
      await page.waitForTimeout(300);
    }

    await page.screenshot({
      path: `report-evidence/flows/flow-01-stone-options-chosen-${mode}.png`,
      fullPage: true,
    });
    console.log(`Saved: flow-01-stone-options-chosen-${mode}.png`);

    // Step b: Submit panel to arrive at Request a Quote page pre-filled
    console.log(`Flow (${mode}) Step b: Submitting to pre-filled /get-quote...`);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle' }),
      page.click('button[type="submit"]:has-text("Request a Quote")'),
    ]).catch(async () => {
      // Fallback if client-side pushState
      await page.waitForTimeout(500);
    });
    await scrollPage(page);
    await page.waitForTimeout(400);

    await page.screenshot({
      path: `report-evidence/flows/flow-02-quote-prefilled-${mode}.png`,
      fullPage: true,
    });
    console.log(`Saved: flow-02-quote-prefilled-${mode}.png`);

    // Step c: Form validation error state
    console.log(`Flow (${mode}) Step c: Triggering validation errors...`);
    // Clear required fields if pre-filled, or click submit with name & email blank
    await page.fill('#quote-field-name', '');
    await page.fill('#quote-field-company', '');
    await page.fill('#quote-field-email', '');
    // Ensure consent is unchecked
    const consentBox = await page.$('#quote-field-consent');
    if (consentBox) {
      const isChecked = await consentBox.isChecked();
      if (isChecked) await consentBox.uncheck();
    }
    // Click submit
    const submitBtn = await page.$('button[type="submit"]:has-text("Submit Quote Request")') || await page.$('form button[type="submit"]');
    if (submitBtn) {
      await submitBtn.click();
      await page.waitForTimeout(500);
    }

    await page.screenshot({
      path: `report-evidence/flows/flow-03-validation-error-${mode}.png`,
      fullPage: true,
    });
    console.log(`Saved: flow-03-validation-error-${mode}.png`);

    // Step d: Success confirmation with valid submission
    console.log(`Flow (${mode}) Step d: Submitting valid fictional quote...`);
    await page.fill('#quote-field-name', 'Sample Buyer');
    await page.fill('#quote-field-company', 'Sample Trading Co.');
    await page.fill('#quote-field-email', 'sample@example.com');
    await page.fill('#quote-field-phone', '+1 555 019 2834');
    await page.fill('#quote-field-country', 'Sample Country');
    await page.fill('#quote-field-message', 'Please provide an FOB quotation for 500 sqm of 20mm polished Tan Brown slabs.');
    if (consentBox) {
      await consentBox.check();
    }
    await page.waitForTimeout(300);

    // Submit valid form
    if (submitBtn) {
      await submitBtn.click();
      // Wait for success status
      await page.waitForSelector('div[role="status"]', { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(600);
    }

    await page.screenshot({
      path: `report-evidence/flows/flow-04-success-confirmation-${mode}.png`,
      fullPage: true,
    });
    console.log(`Saved: flow-04-success-confirmation-${mode}.png`);

    await page.close();
  }

  await browser.close();
  console.log('\nAll screenshots and flows captured successfully!');
}

run().catch((err) => {
  console.error('Fatal capture error:', err);
  process.exit(1);
});
