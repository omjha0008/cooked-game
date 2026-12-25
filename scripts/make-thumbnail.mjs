// Renders the 1.91:1 Open Graph / Twitter thumbnail (1200×630) and retina copy (2400×1260)
// from the real pixel title screen, plus crisp PNG icons from public/favicon.svg.
//
//   node scripts/make-thumbnail.mjs                 # boots a throwaway Vite server on :5177
//   node scripts/make-thumbnail.mjs --url <base>    # use an already-running server
//
// Output: public/thumbnail.png, public/thumbnail@2x.png, public/apple-touch-icon.png,
//         public/icon-192.png, public/icon-512.png.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public', 'thumbnail.png');
const out2x = path.join(root, 'public', 'thumbnail@2x.png');
const svgPath = path.join(root, 'public', 'favicon.svg');
const PORT = 5177;
const argUrl = process.argv.includes('--url') ? process.argv[process.argv.indexOf('--url') + 1] : null;
const base = argUrl || `http://127.0.0.1:${PORT}`;

async function waitFor(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server did not start at ${url}`);
}

let server = null;
if (!argUrl) {
  server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
    detached: false,
  });
  await waitFor(base);
}

const browser = await chromium.launch();
try {
  // 1) OG / Twitter thumbnails (1200×630 and 2400×1260) in the default Paper Notebook theme.
  for (const [file, width, height, scale] of [
    [out, 1200, 630, 1],
    [out2x, 1200, 630, 2],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
    const page = await context.newPage();
    await page.goto(`${base}/?theme=paper&crt=on`, { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${base}/?theme=paper&crt=on`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForSelector('.title-screen');
    // Frame the OG card cleanly at 1200×630: topbar + hero + how-to-play + theme row, zero half-cropped bands.
    await page.addStyleTag({
      content: `
        html, body, .title-screen { overflow: hidden !important; height: 630px !important; }
        .title-screen { display: flex !important; align-items: center !important; justify-content: center !important; padding: 0 !important; }
        .title-frame { padding: 14px 28px 18px !important; max-width: 1120px !important; width: 100% !important; }
        .title-main { padding-top: 16px !important; gap: 18px !important; }
        .title-scene { min-height: 270px !important; padding-bottom: 34px !important; }
        .desk-chai { bottom: 10px !important; }
        .title-controls { margin-top: 14px !important; }
        .senders, .foot { display: none !important; }
      `,
    });
    await page.waitForTimeout(700);
    await page.screenshot({ path: file, animations: 'disabled' });
    await context.close();
    console.log(`${path.relative(root, file)}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }

  // 2) Crisp PNG icons rendered directly from public/favicon.svg (iOS apple-touch-icon + PWA manifest).
  const svg = fs.readFileSync(svgPath, 'utf8');
  for (const [name, size, bg] of [
    ['apple-touch-icon.png', 180, '#070a09'],
    ['icon-192.png', 192, 'transparent'],
    ['icon-512.png', 512, 'transparent'],
  ]) {
    const file = path.join(root, 'public', name);
    const context = await browser.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.setContent(
      `<!doctype html><html><head><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${size}px;height:${size}px;overflow:hidden;background:${bg}}svg{width:${size}px;height:${size}px;display:block}</style></head><body>${svg}</body></html>`,
    );
    await page.screenshot({ path: file, omitBackground: bg === 'transparent' });
    await context.close();
    console.log(`${path.relative(root, file)}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
} finally {
  await browser.close();
  if (server) server.kill('SIGTERM');
}
