// docs/home.png and docs/home-light.png: the first page at 412 px. Then docs/home-sizes.png: both looks, a small phone, a phone and a tablet on their side, and the way back in the switch of apps.
// After `npm run build`: node tools/home.mjs [folder]
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';

const site = await serve('dist'), to = process.argv[2] ?? 'docs', b = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined }), c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), l = [];
const shot = async (w, h, path) => { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); const d = await p.screenshot(path ? { path } : {}); l.push([w, h, d.toString('base64')]); };
await p.goto(site.origin); await p.locator('.home').waitFor(); await shot(412, 915, `${to}/home.png`); await p.getByRole('button', { name: 'Light' }).tap(); await shot(412, 915, `${to}/home-light.png`); await p.getByRole('button', { name: 'Dark' }).tap(); await shot(360, 640);
await p.setViewportSize({ width: 412, height: 915 }); await p.locator('[data-app=rstr]').tap(); await p.waitForFunction(() => suite.run?.settled); await p.locator('.sf-grid').tap(); await shot(412, 915); await p.locator('.first').tap(); await p.locator('.home').waitFor(); await shot(1180, 820); await shot(915, 412);
const all = await c.newPage(); await all.setViewportSize({ width: 2160, height: 2280 }); await all.setContent(`<body style="margin:0;padding:24px;display:flex;flex-wrap:wrap;align-items:flex-start;gap:24px;background:#8a8a90">${l.map(([w, h, d]) => `<img width=${w} height=${h} src="data:image/png;base64,${d}">`).join('')}`); await all.waitForTimeout(300); await all.screenshot({ path: `${to}/home-sizes.png` }); await b.close(); site.close();
