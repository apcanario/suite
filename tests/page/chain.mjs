// The chain from end to end, by touch and with no file moved by hand: a font of fnt goes into a poster of rstr, the poster into the film, and the sound of another app drives it.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

const FILM = 'vdo';
test.describe('the chain', () => {
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  /** Export, "Use in" that app. */
  const send = async (page, h, to) => { await page.locator('.sf-out').tap(); await h.still(); await page.evaluate(to => { const w = suite.f.strip.word, i = Array.from({ length: w.max + 1 }, (_, i) => w.say(i)).indexOf(to); w.set(i); }, to); await expect(page.locator('.sf-acts .main')).toHaveText(`Use in ${to}`); await page.locator('.sf-acts .main').tap(); await page.waitForFunction(to => suite.run.m.name === to && suite.run.settled, to); };
  for (const [name, width, height] of [['a phone', 412, 915], ['a tablet on its side', 1180, 820]]) test(`${name}: a font, a poster, a film, a sound, and all of it is there after a reload`, async ({ browser }) => {
    test.setTimeout(90000); const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), page = await c.newPage(), bad = []; page.setDefaultTimeout(12000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(site.origin); await page.waitForFunction(() => suite.run.settled); const h = await hand(page), main = page.locator('.sf-acts .main'), shot = n => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${width}-${n}.png` }) : null;
    // the font: heavy and wide, so it is seen
    await page.evaluate(() => suite.go('fnt')); await page.waitForFunction(() => suite.run.settled); await h.choose('weight'); await h.swipe(400); await h.drawn(); await shot('1-font'); await send(page, h, 'rstr');
    await page.waitForFunction(() => suite.run.settled && suite.run.n?.scene.pairing.startsWith('own:') && /in use/.test(document.querySelector('.toast').textContent)); await h.drawn(); await shot('2-poster');
    expect(await page.evaluate(() => suite.run.n.scene.items.filter(i => i.kind === 'text' && i.slot === 'title').some(i => i.font.family.includes(suite.run.n.scene.pairing.slice(4)))), 'the title has the font').toBe(true); const poster = await page.evaluate(() => JSON.stringify(suite.run.s.work));
    await send(page, h, FILM); await page.waitForFunction(() => mover.stats.posters > 0); expect(await page.evaluate(() => JSON.stringify(suite.run.s.work.poster.poster))).toBe(poster); await h.wait(300); await shot('3-film');
    // a sound of each app that has one
    for (const id of ['rdr', 'grv', 'esc']) {
      await h.choose('poster-source'); await page.evaluate(id => { const w = suite.f.strip.word, i = Array.from({ length: w.max + 1 }, (_, i) => w.say(i)).indexOf(id); suite.f.strip.word.set(i); }, id); await h.still(); if ((await main.innerText()) === 'Play') await main.tap();
      await page.waitForFunction(id => suite.runs.get(id)?.m.sound.playing() && mover.stats.hears && mover.stats.ears.all > .05, id); const a = await page.evaluate(() => suite.run.stage.toDataURL()); await h.wait(600); expect(await page.evaluate(() => suite.run.stage.toDataURL()), `it moves to ${id}`).not.toBe(a); await shot(`4-${id}`);
    }
    await main.tap(); await expect(main).toHaveText('Play'); await h.wait(500); await page.reload(); await page.waitForFunction(() => suite.run.settled && mover.stats.posters > 0); expect(await page.evaluate(() => [suite.run.m.name, suite.run.s.work.poster.source, JSON.stringify(suite.run.s.work.poster.poster)])).toEqual([FILM, 'esc', poster]); await h.wait(300); await shot('5-reload'); expect(bad).toEqual([]); await c.close();
  });
});
