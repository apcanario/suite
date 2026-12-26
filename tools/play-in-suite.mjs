// docs/play-in-suite.png: Play of vdo in the suite. Above, a phone: the key in vdo, a scene on the pads, the poster of rstr on the pads, a hand on it, the sounds, the keys away with the square key, and vdo on the whole screen.
// Below, a tablet and a phone on its side. After `npm run build`: node tools/play-in-suite.mjs [file]
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';

const site = await serve('dist'), b = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined }), c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), p = await c.newPage(), l = [];
await p.addInitScript(() => { let n = 20261225; Math.random = () => { n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; }; });
const shot = async (word, w = 412, h = 915) => { l.push([word, w, h, (await p.screenshot()).toString('base64')]); }, wait = n => p.waitForTimeout(n), front = way => p.waitForFunction(w => pads.both.front === w, way), touch = await c.newCDPSession(p), finger = (type, ...q) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) });
await p.goto(`${site.origin}/#rstr`); await p.waitForFunction(() => suite.run.settled); await p.evaluate(() => suite.go('vdo')); await p.waitForFunction(() => film.stats.pictures > 3); await wait(1500); await shot('KS VDO: the key Play pads');
await p.locator('[data-name=alone]').tap(); await p.waitForFunction(() => pads.play.film?.stats.shown > 2); await p.evaluate(() => { pads.play.idle = () => false; }); await wait(700); await shot('Play: a tap on a pad calls a scene, on the bar');
await p.locator('.play-theme').tap(); await p.locator('.play-banks button', { hasText: 'Poster' }).tap(); await p.locator('.pad').nth(2).tap(); await front('wave'); await p.locator('.play-sign').tap(); await p.locator('[data-lends=rdr]').tap(); await wait(1800); await shot('The poster on the pads, with the sound of KS RDR');
await p.locator('.play-sign').tap(); await finger('touchStart', [250, 420]); for (let i = 1; i < 12; i++) { await finger('touchMove', [250 - i * 8, 420 + i * 12]); await wait(20); } await wait(300); await shot('A finger pushes its parts'); await finger('touchEnd');
await wait(1500); await p.evaluate(() => { pads.play.rest(); }); await wait(400); await shot('Nobody touches the keys: one square key brings them back');
for (const [word, w, h] of [['A tablet on its side', 1180, 820], ['A phone on its side', 850, 390]]) { await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { pads.play.wake(); }); await wait(900); await shot(word, w, h); }
// and vdo itself on the whole screen
await p.setViewportSize({ width: 412, height: 915 }); await p.locator('.play-home').tap(); await wait(600); await p.locator('#app .square').tap(); await wait(1200); await shot('KS VDO on the whole screen, by its square key');
const all = await c.newPage(); await all.setViewportSize({ width: 6 * 412 + 7 * 24, height: 915 + 820 + 72 + 80 });
l.splice(5, 0, l.pop());
await all.setContent(`<body style="margin:0;padding:24px;display:flex;flex-wrap:wrap;gap:24px;background:#8a8a90;font:16px system-ui;color:#161618">${l.map(([t, w, h, d]) => `<figure style="margin:0;width:${w}px"><figcaption style="height:28px;white-space:nowrap;font-size:15px">${t}</figcaption><img width=${w} height=${h} src="data:image/png;base64,${d}"></figure>`).join('')}`); await wait(300);
await all.screenshot({ path: process.argv[2] ?? 'docs/play-in-suite.png' }); await b.close(); site.close();
