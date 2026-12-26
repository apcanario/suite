// docs/chooser.png: the switch of apps at 412 px, closed and open, dark and light, and on a tablet. After `npm run build`: node tools/chooser.mjs [file]
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';

const site = await serve('dist'), b = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined }), c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), l = [];
await p.addInitScript(() => { let n = 20261225; Math.random = () => { n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; }; });
await p.goto(`${site.origin}/#rstr`); await p.waitForFunction(() => suite.run.settled);
for (const look of ['dark', 'light']) { await p.evaluate(t => suite.setTheme(t), look); await p.waitForTimeout(300); l.push(await p.screenshot()); await p.locator('.sf-grid').tap(); await p.waitForTimeout(200); l.push(await p.screenshot()); await p.locator('.sf-grid').tap(); }
// the tablet on its side, open
await p.evaluate(() => suite.setTheme('dark')); await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(500); await p.locator('.sf-grid').tap(); await p.waitForTimeout(300); const tablet = await p.screenshot();
const all = await c.newPage(); await all.setViewportSize({ width: 4 * 412 + 5 * 24, height: 915 + 820 + 72 }); await all.setContent(`<body style="margin:0;padding:24px;display:flex;flex-wrap:wrap;gap:24px;background:#8a8a90">${l.map(i => `<img width=412 height=915 src="data:image/png;base64,${i.toString('base64')}">`).join('')}<img width=1180 height=820 src="data:image/png;base64,${tablet.toString('base64')}">`); await all.waitForTimeout(300);
await all.screenshot({ path: process.argv[2] ?? 'docs/chooser.png' }); await b.close(); site.close();
