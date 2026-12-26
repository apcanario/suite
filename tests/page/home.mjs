// The first page: it asks where to start. Nothing of an app runs behind it, one touch opens an app, and all ways lead back to it.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

const APPS = ['rdr', 'grv', 'esc', 'rstr', 'fnt', 'vdo'], SIZES = { small: [360, 640], phone: [390, 844], pixel: [412, 915], lies: [844, 390], side: [1024, 768], wide: [1180, 820] };
test.describe('the first page', () => {
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  const open = async (browser, [width, height] = SIZES.pixel, path = '/', first = () => {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), page = await c.newPage(), bad = [], asks = []; page.setDefaultTimeout(8000); page.on('pageerror', e => bad.push(e.message)); page.on('request', r => { asks.push(r.url().replace(site.origin, '')); }); await same(page); await page.addInitScript(first); await page.goto(site.origin + path); await page.waitForFunction(() => globalThis.suite);
    return { page, asks, home: page.locator('.home'), app: id => page.locator(`.home [data-app=${id}]`), stands: id => page.waitForFunction(id => !document.querySelector('.home') && suite.run.m.id === id && suite.run.settled, id), end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  const where = page => page.evaluate(() => location.hash);

  test('it asks where to start, and nothing of an app is made before the touch', async ({ browser }) => {
    const { page, home, app, asks, stands, end } = await open(browser, SIZES.pixel, '/', () => { globalThis.made = []; for (const k of ['Worker', 'AudioContext', 'FontFace']) { const C = globalThis[k]; globalThis[k] = class extends C { constructor(...a) { super(...a); made.push(k); } }; } });
    await expect(home.getByRole('heading')).toHaveText('Where do you want to start today?'); expect(await home.locator('.home-apps button').evaluateAll(l => l.map(b => b.dataset.app))).toEqual(APPS); await page.waitForTimeout(700);
    expect(await page.evaluate(() => [made.length, suite.runs.size, document.querySelectorAll('#app canvas').length])).toEqual([0, 0, 0]); expect(asks.filter(u => /packs|\.mp3|\.bin/.test(u))).toEqual([]); expect(await where(page)).toBe('');
    for (const b of await home.locator('.home-apps button').all()) expect(await b.locator('small').innerText()).not.toBe(''); expect(await home.locator('.sign').evaluateAll(l => new Set(l.map(s => getComputedStyle(s).color)).size)).toBe(6);
    await app('fnt').tap(); await stands('fnt'); expect(await page.evaluate(() => suite.runs.size)).toBe(1); expect(await where(page)).toBe('#fnt'); await end();
  });

  test('the names: Kuro Suite in the title and at the top, KS and capitals on each app, whole at 360 and 390 px, and a screen reader hears them', async ({ browser }) => {
    const { page, home, app, stands, end } = await open(browser, SIZES.small), names = APPS.map(id => `KS ${id.toUpperCase()}`), whole = l => l.evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(e); return r.left >= 0 && r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1 && t.getClientRects().length === 1; }));
    await expect(page).toHaveTitle('Kuro Suite'); await expect(home.locator('.home-top b')).toHaveText('Kuro Suite'); await expect(home.locator('.home-apps b')).toHaveText(names); for (const n of names) await expect(home.getByRole('button', { name: n })).toHaveCount(1);
    for (const width of [360, 390]) { await page.setViewportSize({ width, height: 780 }); expect(await whole(home.locator('.home-top b, .home-apps b')), `${width}`).toEqual(Array(7).fill(true)); }
    await app('rstr').tap(); await stands('rstr'); for (const [i, id] of APPS.entries()) { await page.evaluate(id => suite.go(id), id); await stands(id); for (const mode of ['simple', 'advanced']) { await page.evaluate(m => suite.f.setMode(m), mode); for (const width of [360, 390]) { await page.setViewportSize({ width, height: 780 }); await expect(page.locator('.sf-name')).toHaveText(names[i]); expect(await whole(page.locator('.sf-name span')), `${id}, ${mode}, ${width}`).toEqual([true]); expect(await page.evaluate(() => { const l = [...document.querySelector('.sf-top').children].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()); return l.every((r, k) => r.right <= innerWidth && (!k || r.left >= l[k - 1].right - .5)); }), `${id}, ${mode}, ${width}: the top`).toBe(true); } } }
    await page.locator('.sf-grid').tap(); await expect(page.locator('.apps b')).toHaveText(names); expect(await whole(page.locator('.apps b'))).toEqual(Array(6).fill(true)); await end();
  });

  for (const [name, size] of Object.entries(SIZES)) test(`${name}: all six are seen at once, large and whole, in both looks`, async ({ browser }) => {
    const { page, home, end } = await open(browser, size); for (const look of ['Light', 'Dark']) {
      await home.getByRole('button', { name: look }).tap(); expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(look.toLowerCase());
      const r = await page.evaluate(() => { const h = document.querySelector('.home'), t = document.querySelector('h1').getBoundingClientRect(); return { scrolls: h.scrollHeight > h.clientHeight || h.scrollWidth > h.clientWidth, head: t.top >= 0 && t.right <= innerWidth, l: [...h.querySelectorAll('button')].map(b => { const q = b.getBoundingClientRect(), k = [...b.querySelectorAll('b, small, svg')].map(e => e.getBoundingClientRect()); return { app: b.dataset.app, w: q.width, h: q.height, in: q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight, whole: k.every(e => e.left >= q.left && e.right <= q.right && e.top >= q.top && e.bottom <= q.bottom), apart: k.every((e, i) => k.every((f, j) => i === j || e.right <= f.left + .5 || f.right <= e.left + .5 || e.bottom <= f.top + .5 || f.bottom <= e.top + .5)) }; }) }; });
      // the signs of a row stand on one line and have one height, and each begins at the same edge of its field
      const signs = await home.locator('.home-apps button').evaluateAll(l => l.map(b => { const f = b.getBoundingClientRect(), q = b.querySelector('path').getBoundingClientRect(), s = b.querySelector('svg').getBoundingClientRect(); return { row: Math.round(f.top), top: s.top - f.top, high: s.height, left: s.left - f.left, path: q.width > 0 }; })); for (const k of ['top', 'high', 'left']) { const v = signs.map(q => q[k]); expect(Math.max(...v) - Math.min(...v), k).toBeLessThan(.6); } expect(signs[0].high).toBeGreaterThanOrEqual(54);
      expect([r.scrolls, r.head]).toEqual([false, true]); for (const b of r.l) { expect(b, JSON.stringify(b)).toMatchObject({ in: true, whole: true, apart: true }); expect(Math.min(b.w, b.h)).toBeGreaterThanOrEqual(b.app ? 80 : 44); }
    } await end();
  });

  test('the ways back: Home in the switch of apps and Back of the phone; the sound stops, the work stays, and Back collects no steps', async ({ browser }) => {
    const { page, home, app, stands, end } = await open(browser), menu = async what => { await page.locator('.sf-grid').tap(); await page.locator('.sheet').locator(what).tap(); }, sounds = () => page.evaluate(() => suite.runs.get('rdr').m.sound.playing()), steps = await page.evaluate(() => history.length);
    await app('rdr').tap(); await stands('rdr'); const h = await hand(page); await page.locator('.sf-acts .main').tap(); await expect.poll(sounds).toBe(true); await h.swipe(120); await h.still(); const work = (await h.state()).work; await menu('.first'); await expect(home).toBeVisible(); expect(await sounds()).toBe(false); expect(await where(page)).toBe(''); await expect(app('rdr')).toBeFocused();
    // the app behind it is not in reach of the keyboard, and hears no key
    const n = await page.evaluate(() => suite.run.undo.length); expect(n).toBeGreaterThan(0); await page.keyboard.press('Control+z'); expect(await page.evaluate(() => suite.run.undo.length)).toBe(n); for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('.home'))).toBe(true); }
    await app('rdr').tap(); await stands('rdr'); expect((await h.state()).work).toEqual(work); await menu('[data-app=esc]'); await stands('esc'); expect(await where(page)).toBe('#esc'); await menu('[data-app=grv]'); await stands('grv'); await page.goBack(); await expect(home).toBeVisible(); expect(await where(page)).toBe('');
    for (let i = 0; i < 3; i++) { await app('vdo').tap(); await stands('vdo'); await menu('.first'); await expect(home).toBeVisible(); } expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(steps + 1);
    // Back ends a mode that has the page first, and then goes home
    await app('vdo').tap(); await stands('vdo'); await page.locator('[data-name=alone]').tap(); await page.waitForFunction(() => pads.play.film?.stats.shown > 1); await page.evaluate(() => history.back()); await expect(page.locator('.play')).toHaveCount(0); expect(await where(page)).toBe('#vdo'); await expect(home).toHaveCount(0); await page.evaluate(() => history.back()); await expect(home).toBeVisible(); expect(await page.evaluate(() => suite.root.hidden)).toBe(false); await end();
  });

  test('an address opens its app, a reload stays there with the work, and an address that nobody knows opens the first page', async ({ browser }) => {
    const { page, home, app, stands, end } = await open(browser, SIZES.pixel, '/#grv'); await stands('grv'); await page.locator('.sf-grid').tap(); await page.locator('.first').tap(); await expect(home).toBeVisible(); expect(await where(page)).toBe(''); await app('rstr').tap(); await stands('rstr'); await page.locator('.sf-acts .main').tap(); await page.waitForFunction(() => suite.run.undo.length && suite.run.settled); const work = await page.evaluate(() => JSON.stringify(suite.run.s.work)); await page.evaluate(() => dispatchEvent(new Event('pagehide')));
    await page.reload(); await stands('rstr'); expect(await page.evaluate(() => JSON.stringify(suite.run.s.work))).toBe(work); await page.goBack(); await expect(home).toBeVisible(); await page.goto(`${site.origin}/`); await expect(home, 'a new start is the first page').toBeVisible(); await app('rstr').tap(); await stands('rstr'); expect(await page.evaluate(() => JSON.stringify(suite.run.s.work))).toBe(work);
    for (const bad of ['#nobody', '#%E0%A4%A']) { await page.evaluate(b => { location.hash = b; }, bad); await expect(home).toBeVisible(); await page.evaluate(() => { location.hash = '#fnt'; }); await stands('fnt'); } await end();
  });

  test('in a closed frame, which has no address of its own, it works the same', async ({ browser }) => {
    const { page, end } = await open(browser); await page.evaluate(() => { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99'; f.src = '/suite.html'; document.body.append(f); }); const f = page.frameLocator('iframe');
    await f.locator('.home [data-app=rstr]').tap(); await expect(f.locator('.sf-name')).toHaveText('KS RSTR'); await expect(f.locator('.home')).toHaveCount(0); await f.locator('.sf-grid').tap(); await f.locator('.first').tap(); await expect(f.locator('.home')).toBeVisible(); await f.locator('.home [data-app=fnt]').tap(); await expect(f.locator('.sf-name')).toHaveText('KS FNT'); await end();
  });
});
