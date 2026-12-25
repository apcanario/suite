// The suite as one app: what holds in every app, and what goes from one to another. A new mirror is in these tests by its line in the list.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

const SIZES = { small: [360, 640], phone: [390, 844], flat: [844, 390], side: [1024, 768], wide: [1180, 820] };
test.describe('one app', () => { test.describe.configure({ mode: 'parallel' });
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site.close());
  const open = async (browser, [width, height] = SIZES.phone, first = () => {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), page = await c.newPage(), bad = []; page.setDefaultTimeout(8000); page.on('pageerror', e => bad.push(e.message)); page.on('request', r => { if (!r.url().startsWith(site.origin) && !r.url().startsWith('blob:')) bad.push(`asks ${r.url()}`); });
    await same(page); await page.addInitScript(first); await page.goto(site.origin); await page.waitForFunction(() => suite.run.settled); const h = await hand(page);
    return { page, h, c, go: async id => { await page.evaluate(id => suite.go(id), id); await page.waitForFunction(() => suite.run.settled); }, end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  /** Every app that is there: by a tap on it in the menu of Advanced. */
  const apps = page => page.evaluate(() => { suite.f.setMode('advanced'); suite.leadEl.click(); const l = [...document.querySelectorAll('.apps button')].filter(b => !/Later/.test(b.textContent)).map(b => b.querySelector('canvas').dataset.sign); suite.shut(); suite.f.setMode('simple'); return l; });

  test('a font from fnt stays in the poster through Shuffle, until the person takes another one; then Shuffle never puts it back', async ({ browser }) => {
    const { page, h, go, end } = await open(browser), main = page.locator('.sf-acts .main'), type = () => page.evaluate(() => suite.run.s.work.pick.pairing), shuffle = async () => { const n = await page.evaluate(() => JSON.stringify(suite.run.s.work.seeds)); await main.tap(); await page.waitForFunction(n => JSON.stringify(suite.run.s.work.seeds) !== n, n); };
    await go('fnt'); await page.evaluate(() => suite.setExtra('export')); await page.locator('.strip-ruler').focus(); await page.keyboard.press('End'); await h.still(); await page.getByRole('button', { name: 'Use in rstr' }).tap(); await page.waitForFunction(() => suite.m.id === 'rstr' && suite.run.s.work.pick.pairing === 'own:My letters' && suite.run.settled);
    for (let i = 0; i < 8; i++) { await shuffle(); expect(await type()).toBe('own:My letters'); } await h.drawn(); expect((await h.word()).said).toContain('My letters');
    await h.choose('mood'); await page.locator('.strip-ruler').focus(); await page.keyboard.press('ArrowRight'); await h.drawn(); expect(await type(), 'a new mood').toBe('own:My letters');
    await h.choose('pairing'); await page.locator('.strip-ruler').focus(); const v = (await h.word()).v; await page.keyboard.press(v ? 'ArrowLeft' : 'ArrowRight'); await h.drawn(); expect(await type()).not.toBe('own:My letters'); for (let i = 0; i < 12; i++) { await shuffle(); expect(await type()).toBeNull(); } await end();
  });

  test('in every app: a kept one that was changed comes back by a tap on its own number', async ({ browser }) => {
    const { page, h, go, end } = await open(browser), work = () => page.evaluate(() => JSON.stringify(suite.run.s.work)), tap = async () => { const r = await page.locator('.strip-ruler').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
    for (const id of await apps(page)) {
      await go(id); if (!await page.evaluate(() => !!suite.m.keep)) continue; const was = await work(); await page.locator('.sf-acts [data-name=keep]').tap(); await h.choose('suite:kept');
      // another work, while the number stays: as after Shuffle
      await page.evaluate(() => { const r = suite.run; for (const c of suite.m.strip(r.s, false).map(k => r.control(k))) { if (c.kind !== 'range' && c.kind !== 'steps') continue; const s = c.set(r.s, c.get(r.s, r.n) ? 0 : 1, r.n); if (JSON.stringify(s.work) !== JSON.stringify(r.s.work)) return r.put(() => s); } }); await page.waitForFunction(() => suite.run.settled); expect(await work(), id).not.toBe(was);
      await tap(); await h.still(); expect(await work(), id).toBe(was); await expect(page.locator('.toast')).toHaveText('Kept one opened. Undo goes back'); await tap(); await h.still(); expect(await work(), `${id}: a second tap changes nothing`).toBe(was);
    } await end();
  });

  for (const [name, size] of Object.entries(SIZES)) test(`${name}: the work has its room in Advanced, and a panel beside it is never an empty hole`, async ({ browser }) => {
    const { page, go, end } = await open(browser, size), bad = [], side = size[0] > size[1];
    for (const id of await apps(page)) {
      await go(id); await page.evaluate(() => suite.f.setMode('advanced')); const all = await page.evaluate(() => suite.m.sections.map(s => [s.name, s.tabs.map(t => t.name)]));
      for (const [s, tabs] of all) for (const t of tabs) {
        await page.evaluate(([s, t]) => suite.f.open(s, t), [s, t]); const q = await page.evaluate(() => ({ stage: document.querySelector('.stage').clientHeight / innerHeight, rows: document.querySelectorAll('.sf-panel .ctl').length, close: !!document.querySelector('.sf-close'), tabs: document.querySelectorAll('.sf-tabs button').length, heads: [...document.querySelectorAll('.sf-body [data-tab]')].map(h => h.dataset.tab), wide: document.querySelector('.sf-body').scrollWidth - document.querySelector('.sf-body').clientWidth }));
        if (q.stage < .36) bad.push(`${id} ${s}, ${t}: the work has ${Math.round(q.stage * 100)} % of the height`); if (!q.rows) bad.push(`${id} ${s}, ${t}: nothing in the panel`); if (q.wide > 0) bad.push(`${id} ${s}, ${t}: ${q.wide} px too wide`); if (q.close === side) bad.push(`${id} ${s}: Close`);
        if (size[1] >= 700 && side && tabs.length > 1 && (q.tabs || q.heads.join() !== tabs.join())) bad.push(`${id} ${s}: the groups do not stand under each other`);
      }
      if (side) { await page.keyboard.press('Escape'); if (!await page.locator('.sf-panel').count()) bad.push(`${id}: a hole after Escape`); }
    } expect(bad).toEqual([]); await end();
  });

  test('in every app: one word for Full, in one place, and one way back to where it was', async ({ browser }) => {
    const { page, go, end } = await open(browser);
    for (const id of await apps(page)) {
      await go(id); await page.evaluate(() => suite.f.setMode('advanced')); await expect(page.getByRole('button', { name: 'Full', exact: true }), id).toHaveCount(1); await page.locator('.views button', { hasText: 'Full' }).tap(); await expect(page.locator('.full'), id).toHaveCount(1); await page.keyboard.press('Escape'); await expect(page.locator('.full'), id).toHaveCount(0); await expect(page.locator('.stage canvas')).toBeVisible();
      await page.locator('.views button', { hasText: 'Full' }).tap(); await expect(page.locator('.full'), `${id}, again`).toHaveCount(1); await page.keyboard.press('Escape');
    } await end();
  });
});
