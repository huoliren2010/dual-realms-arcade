import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from '/Users/huoliren/workspace/neon-overclock/node_modules/playwright/index.mjs';

const DIST_DIR = '/Users/huoliren/workspace/dual-realms-arcade/dist';
const SHOT_DIR = '/tmp/hub_shots';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const SUBPATH = '/dual-realms-arcade';

const server = http.createServer((req, res) => {
  const rawUrl = (req.url || '/').split('?')[0];
  if (rawUrl === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  let rel = rawUrl;
  if (rel.startsWith(SUBPATH)) {
    rel = rel.slice(SUBPATH.length) || '/';
  }
  if (rel === '/' || rel === '') {
    rel = '/index.html';
  }

  const safePath = path.normalize(path.join(DIST_DIR, rel));
  if (!safePath.startsWith(DIST_DIR) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found: ' + rawUrl);
    return;
  }

  const ext = path.extname(safePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(safePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}${SUBPATH}/`;

const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];
const badResponses = [];

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle'],
});

try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });

  // Intercept external GitHub Pages navigations during click tests so tests remain fast, hermetic & deterministic
  await context.route('https://huoliren2010.github.io/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: '<!doctype html><title>External Launch Stub</title><h1>OK</h1>',
    });
  });

  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('requestfailed', (req) => failedRequests.push(`${req.method()} ${req.url()} -> ${req.failure()?.errorText}`));
  page.on('response', (res) => {
    if (res.status() >= 400) {
      badResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);

  // 1. Verify Title, Images, Canvases, Single-Viewport Fit & Exact Links on Desktop (1280x720)
  const desktopCheck = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    const brokenImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);

    const checkCanvasNonEmpty = (id) => {
      const c = document.getElementById(id);
      if (!c) return false;
      const ctx = c.getContext('2d');
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let nonZero = 0;
      for (let i = 3; i < data.length; i += 64) {
        if (data[i] > 0) nonZero++;
      }
      return nonZero > 20;
    };

    const spLink = document.querySelector('a[href="https://huoliren2010.github.io/spirit-pact/"]');
    const noLink = document.querySelector('a[href="https://huoliren2010.github.io/neon-overclock/"]');
    const spRect = spLink?.getBoundingClientRect();
    const noRect = noLink?.getBoundingClientRect();

    return {
      title: document.title,
      imgCount: imgs.length,
      brokenImgs,
      spCanvasAlive: checkCanvasNonEmpty('canvas-spirit'),
      noCanvasAlive: checkCanvasNonEmpty('canvas-neon'),
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      spLinkVisible: Boolean(spRect && spRect.width > 120 && spRect.height >= 48 && spRect.bottom <= window.innerHeight),
      noLinkVisible: Boolean(noRect && noRect.width > 120 && noRect.height >= 48 && noRect.bottom <= window.innerHeight),
    };
  });

  console.log('Desktop Check (1280x720):', JSON.stringify(desktopCheck, null, 2));
  assert.equal(desktopCheck.title, '双界游廊 · Dual Realms Arcade');
  assert.equal(desktopCheck.imgCount, 8);
  assert.deepEqual(desktopCheck.brokenImgs, []);
  assert.equal(desktopCheck.spCanvasAlive, true);
  assert.equal(desktopCheck.noCanvasAlive, true);
  assert.ok(desktopCheck.scrollWidth <= 1280, `Desktop horizontal overflow: ${desktopCheck.scrollWidth}`);
  assert.ok(desktopCheck.scrollHeight <= 720, `Desktop vertical overflow: ${desktopCheck.scrollHeight}`);
  assert.equal(desktopCheck.spLinkVisible, true, 'Spirit Pact CTA must fit within 1280x720 viewport');
  assert.equal(desktopCheck.noLinkVisible, true, 'Neon Overclock CTA must fit within 1280x720 viewport');

  // Capture 01-hub-desktop-zh.jpg
  await page.screenshot({
    path: path.join(SHOT_DIR, '01-hub-desktop-zh.jpg'),
    type: 'jpeg',
    quality: 92,
  });

  // Verify clicking both links opens exact target URLs on Desktop
  const [spPopupDesktop] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('a[href="https://huoliren2010.github.io/spirit-pact/"]').click(),
  ]);
  await spPopupDesktop.waitForLoadState();
  assert.equal(spPopupDesktop.url(), 'https://huoliren2010.github.io/spirit-pact/');
  await spPopupDesktop.close();

  const [noPopupDesktop] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('a[href="https://huoliren2010.github.io/neon-overclock/"]').click(),
  ]);
  await noPopupDesktop.waitForLoadState();
  assert.equal(noPopupDesktop.url(), 'https://huoliren2010.github.io/neon-overclock/');
  await noPopupDesktop.close();

  // 2. Hover Left Realm (Spirit Pact) -> Capture 02-hub-hover-left.jpg
  await page.locator('#realm-spirit').hover({ position: { x: 240, y: 300 } });
  await page.waitForTimeout(700);
  const leftWidths = await page.evaluate(() => ({
    spW: document.getElementById('realm-spirit').getBoundingClientRect().width,
    noW: document.getElementById('realm-neon').getBoundingClientRect().width,
  }));
  console.log('Hover Left Widths:', leftWidths);
  assert.ok(leftWidths.spW > leftWidths.noW * 1.32, 'Left realm should expand cleanly on hover');

  await page.screenshot({
    path: path.join(SHOT_DIR, '02-hub-hover-left.jpg'),
    type: 'jpeg',
    quality: 92,
  });

  // 3. Toggle Bilingual EN Mode + Hover Right Realm (Neon Overclock) -> Capture 03-hub-hover-right-en.jpg
  await page.locator('#lang-toggle').click();
  await page.locator('#realm-neon').hover({ position: { x: 280, y: 300 } });
  await page.waitForTimeout(700);

  const enCheck = await page.evaluate(() => ({
    langAttr: document.documentElement.lang,
    spCta: document.querySelector('#cta-spirit .cta-label')?.textContent?.trim(),
    noCta: document.querySelector('#cta-neon .cta-label')?.textContent?.trim(),
    spW: document.getElementById('realm-spirit').getBoundingClientRect().width,
    noW: document.getElementById('realm-neon').getBoundingClientRect().width,
  }));
  console.log('EN + Hover Right Check:', enCheck);
  assert.equal(enCheck.langAttr, 'en');
  assert.equal(enCheck.spCta, 'ENTER NIGHT PARADE →');
  assert.equal(enCheck.noCta, 'LAUNCH NEON OVERCLOCK →');
  assert.ok(enCheck.noW > enCheck.spW * 1.32, 'Right realm should expand cleanly on hover');

  await page.screenshot({
    path: path.join(SHOT_DIR, '03-hub-hover-right-en.jpg'),
    type: 'jpeg',
    quality: 92,
  });

  // 4. Mobile Responsive Check (375x667, ZH mode) -> Capture 04-hub-mobile-375x667.jpg
  await page.locator('#lang-toggle').click(); // toggle back to ZH
  await page.setViewportSize({ width: 375, height: 667 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(450);

  const mobileCheck = await page.evaluate(() => {
    const spBtn = document.getElementById('cta-spirit').getBoundingClientRect();
    const noBtn = document.getElementById('cta-neon').getBoundingClientRect();
    // Check if any element overflows 375px horizontally
    const offenders = [];
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 0.5 || r.left < -0.5) {
        offenders.push(`${el.tagName}.${el.className} [${r.left.toFixed(1)}..${r.right.toFixed(1)}]`);
      }
    }
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      spBtnHeight: spBtn.height,
      noBtnHeight: noBtn.height,
      offenders: offenders.slice(0, 10),
    };
  });
  console.log('Mobile 375x667 Check:', JSON.stringify(mobileCheck, null, 2));
  assert.ok(mobileCheck.scrollWidth <= mobileCheck.innerWidth, `Mobile horizontal overflow: ${mobileCheck.scrollWidth} > ${mobileCheck.innerWidth}`);
  assert.ok(mobileCheck.spBtnHeight >= 48, `Spirit CTA height < 48px on mobile: ${mobileCheck.spBtnHeight}`);
  assert.ok(mobileCheck.noBtnHeight >= 48, `Neon CTA height < 48px on mobile: ${mobileCheck.noBtnHeight}`);

  // Verify both mobile CTAs are clickable
  const spMobileLoc = page.locator('a[href="https://huoliren2010.github.io/spirit-pact/"]');
  await spMobileLoc.scrollIntoViewIfNeeded();
  const [spPopupMob] = await Promise.all([context.waitForEvent('page'), spMobileLoc.click()]);
  assert.equal(spPopupMob.url(), 'https://huoliren2010.github.io/spirit-pact/');
  await spPopupMob.close();

  const noMobileLoc = page.locator('a[href="https://huoliren2010.github.io/neon-overclock/"]');
  await noMobileLoc.scrollIntoViewIfNeeded();
  const [noPopupMob] = await Promise.all([context.waitForEvent('page'), noMobileLoc.click()]);
  assert.equal(noPopupMob.url(), 'https://huoliren2010.github.io/neon-overclock/');
  await noPopupMob.close();

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(SHOT_DIR, '04-hub-mobile-375x667.jpg'),
    type: 'jpeg',
    quality: 90,
    fullPage: true,
  });

  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('; ')}`);
  assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('; ')}`);
  assert.deepEqual(failedRequests, [], `Failed requests: ${failedRequests.join('; ')}`);
  assert.deepEqual(badResponses, [], `HTTP >=400 responses: ${badResponses.join('; ')}`);

  console.log('ALL SMOKE CHECKS & 4 SCREENSHOTS PASSED CLEANLY!');
} finally {
  await browser.close();
  server.close();
}
