// The chain from end to end, by touch and with no file moved by hand: a font of fnt goes into a poster of rstr, the poster into the film, and the sound of another app drives it.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

const FILM = 'KS VDO';
test.describe('the chain', () => {
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  /** One touch on the button under the picture. */
  const send = async (page, h, to) => { await page.locator('.pass').getByRole('button', { name: `Use in ${to}` }).tap(); await page.waitForFunction(to => suite.run.m.name === to && suite.run.settled, to); };
  for (const [name, width, height] of [['a phone', 412, 915], ['a tablet on its side', 1180, 820]]) test(`${name}: a font, a poster, a film, a sound, and all of it is there after a reload`, async ({ browser }) => {
    test.setTimeout(90000); const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), page = await c.newPage(), bad = []; page.setDefaultTimeout(12000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(`${site.origin}/#rstr`); await page.waitForFunction(() => suite.run.settled); const h = await hand(page), main = page.locator('.sf-acts .main'), shot = n => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${width}-${n}.png` }) : null;
    // the font: heavy and wide, so it is seen
    await page.evaluate(() => suite.go('fnt')); await page.waitForFunction(() => suite.run.settled); await h.choose('weight'); await h.swipe(400); await h.drawn(); await shot('1-font'); await send(page, h, 'KS RSTR');
    await page.waitForFunction(() => suite.run.settled && suite.run.n?.scene.pairing.startsWith('own:') && /in use/.test(document.querySelector('.toast').textContent)); await h.drawn(); await shot('2-poster');
    expect(await page.evaluate(() => suite.run.n.scene.items.filter(i => i.kind === 'text' && i.slot === 'title').some(i => i.font.family.includes(suite.run.n.scene.pairing.slice(4)))), 'the title has the font').toBe(true); const poster = await page.evaluate(() => JSON.stringify(suite.run.s.work));
    await send(page, h, FILM); await page.waitForFunction(() => mover.stats.posters > 0); expect(await page.evaluate(() => JSON.stringify(suite.run.s.work.poster.poster))).toBe(poster); await h.wait(300); await shot('3-film');
    // a sound of each app that has one
    for (const id of ['rdr', 'grv', 'esc']) {
      await h.choose('poster-source'); await page.evaluate(id => { const w = suite.f.strip.word, i = Array.from({ length: w.max + 1 }, (_, i) => w.say(i)).indexOf(`KS ${id.toUpperCase()}`); suite.f.strip.word.set(i); }, id); await h.still(); if ((await main.innerText()) === 'Play') await main.tap();
      await page.waitForFunction(id => suite.runs.get(id)?.m.sound.playing() && mover.stats.hears && mover.stats.ears.all > .05, id); const a = await page.evaluate(() => suite.run.stage.toDataURL()); await h.wait(600); expect(await page.evaluate(() => suite.run.stage.toDataURL()), `it moves to ${id}`).not.toBe(a); await shot(`4-${id}`);
    }
    await main.tap(); await expect(main).toHaveText('Play'); await h.wait(500); await page.reload(); await page.waitForFunction(() => suite.run.settled && mover.stats.posters > 0); expect(await page.evaluate(() => [suite.run.m.name, suite.run.s.work.poster.source, JSON.stringify(suite.run.s.work.poster.poster)])).toEqual([FILM, 'esc', poster]); await h.wait(300); await shot('5-reload'); expect(bad).toEqual([]); await c.close();
  });

  test('to vdo by the switch of apps: Show has the poster that stands in rstr now, one step away', async ({ browser }) => {
    const c = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, serviceWorkers: 'block' }), page = await c.newPage(); await same(page); await page.goto(`${site.origin}/#rstr`); await page.waitForFunction(() => suite.run.settled); const h = await hand(page), poster = () => page.evaluate(() => JSON.stringify(suite.runs.get('rstr').s.work)), open = async id => { await page.locator('.sf-grid').tap(); await page.locator(`[data-app=${id}]`).tap(); };
    await open('vdo'); await h.still(); expect([(await h.word()).name, (await h.word()).said]).toEqual(['Show', 'Own scenes']); await h.swipe(await page.evaluate(() => suite.f.strip.word.unit)); await h.still(); expect((await h.word()).v).toBe(1); await page.waitForFunction(() => mover.stats.posters > 0); await expect.poll(() => page.evaluate(() => JSON.stringify(suite.run.s.work.poster.poster))).toBe(await poster());
    // another poster, and back: the film has the new one
    await open('rstr'); const was = await poster(); await page.locator('.sf-acts .main').tap(); await expect.poll(poster).not.toBe(was); await page.waitForFunction(() => suite.run.settled); await open('vdo'); await expect.poll(() => page.evaluate(() => JSON.stringify(suite.run.s.work.poster.poster))).toBe(await poster()); await c.close();
  });

  test('every look of rstr goes into a film, whatever its graphic draws with', async ({ browser }) => {
    test.setTimeout(120000); const c = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }), page = await c.newPage(); await same(page); await page.goto(`${site.origin}/#rstr`); await page.waitForFunction(() => suite.run.settled);
    const got = await page.evaluate(async () => { const r = suite.run, c = r.control('style'), styles = c.steps(r.s, r.n), bad = [], n = 28, first = r.s.work; let ok = 0, letters = 0; for (let y = 0; y < styles.length; y++) for (let i = 0; i < n; i++) { const w = c.set({ ...r.s, work: { ...first, seeds: { ...first.seeds, layout: i * 37 + 1, colour: i * 11, graphic: i * 53 + 5, type: i * 17 } } }, y, r.n).work; try { const g = await r.give('parts', w); if (g.parts.length < 2) bad.push(`${styles[y].id} ${i}: ${g.parts.length} parts`); ok++; if (g.parts.some(p => p.kind !== 'title' && p.kind !== 'small' && p.picture)) letters++; for (const p of g.parts) p.picture?.close?.(); } catch (e) { bad.push(`${styles[y].id} ${i}: ${e.message}`); } } return { ok, letters, styles: styles.length, bad }; });
    console.log(`posters taken apart: ${got.ok} of ${got.styles} looks, ${got.letters} with a graphic that is a picture`); expect(got.bad).toEqual([]); expect(got.styles).toBeGreaterThan(5); await c.close();
  });
});
