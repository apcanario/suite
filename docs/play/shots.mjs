// All pictures of the store page, from the built app: `npm run store`. Only some of them, after a build: `node docs/play/shots.mjs phone/2`, or `icon`, `banner`, `sheet`.
// Look at docs/play/sheet.png before they go in: the app draws in real time, so a second run gives another moment. Needs a Chromium (VERIFY_CHROMIUM, or the one of Playwright).
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { SIZES, banner, frame, icon, picture } from './look.mjs';
import { SHOTS } from './states.mjs';

const want = process.argv.slice(2), all = !want.length, exe = process.env.VERIFY_CHROMIUM, here = new URL('.', import.meta.url).pathname;
const site = await serve('dist'), browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });

/** In the page: a control by its id gets a step by its name, or a number. */
const set = (page, values) => page.evaluate(values => {
  const shell = globalThis.suite;
  for (const [id, v] of Object.entries(values)) {
    const run = shell.run, c = run.control(id); if (!c) throw new Error(`no control ${id}`); let to = v;
    if (c.kind === 'steps') { const l = c.steps(run.s, run.n); to = l.findIndex(x => (x.name ?? x) === v || x.id === v); if (to < 0) throw new Error(`${id} has no ${v}: ${l.map(x => x.name ?? x)}`); }
    run.put(s => c.set(s, to, run.n));
  }
}, values);
const open = async (viewport, deviceScaleFactor) => {
  const context = await browser.newContext({ viewport, deviceScaleFactor, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), page = await context.newPage();
  page.on('pageerror', e => { console.log('error in the page:', e.message); process.exitCode = 1; }); page.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(site.origin)) { console.log('asked outside:', r.url()); process.exitCode = 1; } });
  await page.addInitScript(() => { let n = 20261226; Math.random = () => { n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; }; });
  await page.goto(site.origin); await page.locator('.home').waitFor(); return { page, context };
};
const tools = page => ({ page, main: () => page.locator('.sf-acts .main').tap(), set: v => set(page, v), wait: s => page.waitForTimeout(s * 1000), word: k => page.evaluate(k => globalThis.suite.f.strip.choose(k), k), part: (s, t) => page.evaluate(([s, t]) => { globalThis.suite.f.setMode('advanced'); globalThis.suite.f.open(s, t); }, [s, t]), go: async id => { await page.evaluate(id => globalThis.suite.go(id), id); await page.waitForFunction(() => globalThis.suite.run?.settled); } });
/** HTML as a PNG of this size, 24 bits a pixel and no alpha. */
const draw = async (html, width, height, file) => {
  const page = await browser.newPage({ viewport: { width, height } }); await page.setContent(html); await page.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode())))); await page.waitForTimeout(200);
  const shot = await page.screenshot(); await page.close(); console.log(file); return shot;
};
/** An SVG as a PNG with 32 bits a pixel, which Play asks of the icon: a screenshot has 24 when nothing is transparent, a canvas always has 32. */
const draw32 = async (svg, side, file) => {
  const page = await browser.newPage(), url = await page.evaluate(async ([svg, side]) => {
    const i = new Image(), c = Object.assign(document.createElement('canvas'), { width: side, height: side }); i.src = `data:image/svg+xml,${encodeURIComponent(svg)}`; await i.decode(); c.getContext('2d').drawImage(i, 0, 0, side, side); return c.toDataURL('image/png');
  }, [svg, side]); writeFileSync(here + file, Buffer.from(url.split(',')[1], 'base64')); await page.close(); console.log(file);
};

if (all || want.includes('icon')) await draw32(icon(), 512, 'icon-512.png');
if (all || want.includes('banner')) writeFileSync(`${here}feature-graphic-1024x500.png`, await draw(banner(), 1024, 500, 'feature-graphic-1024x500.png'));
const made = new Map(), take = async ({ file, size, caption, make }) => {
  const z = SIZES[size], { page, context } = await open(frame(z).page, z.scale); await make(tools(page)); const shot = await page.screenshot(); await context.close();
  const { w, h } = frame(z).screen; if (shot.readUInt32BE(16) !== w || shot.readUInt32BE(20) !== h) throw new Error(`${size}/${file}: the screen is ${shot.readUInt32BE(16)} x ${shot.readUInt32BE(20)}, not ${w} x ${h}`);
  made.set(`${size}/${file}.png`, await draw(picture(z, caption, shot), z.width, z.height, `${size}/${file}.png`));
};
// three at a time: most of the time is waiting for a moment of the app
const left = SHOTS.filter(s => all || want.some(w => `${s.size}/${s.file}`.includes(w))); await Promise.all([1, 2, 3].map(async () => { while (left.length) await take(left.shift()); }));
// the old ones go only when all the new ones are there
for (const size of Object.keys(SIZES)) { if (all) rmSync(here + size, { recursive: true, force: true }); mkdirSync(here + size, { recursive: true }); }
for (const [file, png] of made) writeFileSync(here + file, png);
if (all || want.includes('sheet')) {
  const img = (f, high) => `<img height="${high}" src="data:image/png;base64,${readFileSync(here + f).toString('base64')}">`, row = l => `<div>${l.join('')}</div>`, of = (size, high) => readdirSync(here + size).sort().map(f => img(`${size}/${f}`, high)), phone = of('phone', 640);
  writeFileSync(`${here}sheet.png`, await draw(`<!doctype html><style>*{margin:0}body{padding:24px;background:#8a8a90}div{display:flex;gap:24px;margin-bottom:24px;align-items:flex-start}img{display:block}</style>${row([img('icon-512.png', 400), img('feature-graphic-1024x500.png', 400)])}${row(phone.slice(0, 4))}${row(phone.slice(4))}${row([...of('tablet-7', 640), ...of('tablet-10', 640)])}`, 1560, 24 + 424 + 3 * 664, 'sheet.png'));
}
await browser.close(); site.close();
