// docs/tv.png: the TV on a cable, before and after. The phone and its TV, a scene of vdo and the poster of rstr. After `npm run build`: node tools/tv.mjs <dist of before> [file]
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { cable } from '../tests/page/cable.mjs';

const b = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined }), l = [], shot = async (word, q) => { l.push([word, (await q.page.screenshot()).toString('base64'), (await q.screen.screenshot()).toString('base64')]); };
for (const [name, dist] of [['Before', process.argv[2]], ['After', 'dist']]) {
  const one = await serve(dist), two = await serve(dist), q = await cable(b, one.origin, two.origin, { tv: [1280, 720] }), { page } = q; await q.play();
  if (name === 'After') await q.out(); else { await page.locator('.play-sign').tap(); await page.locator('.play-out').tap(); await page.waitForTimeout(3000); }
  await page.waitForTimeout(1500); await shot(`${name}: a scene of vdo`, q);
  if (name === 'After') { await q.poster(2); await page.waitForTimeout(1500); } else { await page.locator('.play-banks button', { hasText: 'Poster' }).tap(); await page.waitForTimeout(2500); await page.locator('.pad').nth(2).tap(); await page.waitForTimeout(4000); }
  await shot(`${name}: the poster of rstr`, q); console.log(name, q.bad); await page.context().close(); one.close(); two.close();
}
const all = await b.newPage({ viewport: { width: 2 * 1000 + 72, height: 2 * 700 } });
await all.setContent(`<body style="margin:0;padding:24px;display:grid;grid-template-columns:1000px 1000px;gap:24px;background:#8a8a90;font:18px system-ui;color:#161618">${l.map(([t, p, s]) => `<figure style="margin:0"><figcaption style="height:32px">${t}</figcaption><div style="display:flex;gap:16px;align-items:flex-start"><img width=268 src="data:image/png;base64,${p}"><img width=716 src="data:image/png;base64,${s}"></div></figure>`).join('')}`);
await all.screenshot({ path: process.argv[3] ?? 'docs/tv.png', fullPage: true }); await b.close();
