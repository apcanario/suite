// The TV on a cable: Play on the phone is the desk, and the page `#output` has the picture. What stands between the two pages: cable.mjs.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { cable } from './cable.mjs';

/** A picture as 96 x 54 points: how many colours it has, and the points. */
const LOOK = c => { const w = 96, h = 54, o = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return [...g.getImageData(0, 0, w, h).data].filter((_, i) => i % 4 < 3); };
const look = async q => { const f = `(${LOOK})`, a = await q.page.evaluate(`${f}(pads.play.picture)`), b = await q.screen.evaluate(`${f}(document.querySelector('canvas'))`), far = a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length, colours = new Set(b.map((v, i) => i % 3 ? 0 : v << 16 | b[i + 1] << 8 | b[i + 2])).size; return { far, colours }; };

test.describe('The TV on a cable', () => {
  let one, two; test.beforeAll(async () => { [one, two] = await Promise.all([serve('dist'), serve('dist')]); }); test.afterAll(() => { one?.close(); two?.close(); });

  test('the phone is the desk and the TV has only the picture: a scene of vdo and the poster of rstr, the same film on both, to the last number', async ({ browser }) => {
    test.setTimeout(90000); const q = await cable(browser, one.origin, two.origin), { page } = q; await q.play(); await q.out();
    // the TV: one canvas in the whole window, no key and no word
    expect(await q.screen.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(); return [document.body.children.length, document.querySelectorAll('button').length, document.body.innerText, c.width, c.height, typeof suite]; })).toEqual([1, 0, '', 960, 540, 'undefined']);
    await expect(page.locator('.pad').first()).toBeVisible(); const small = await page.locator('.play canvas').boundingBox(); expect(small.width / small.height, 'the pad has the shape of the TV').toBeCloseTo(960 / 540, 1);
    const good = async where => { await q.stand(); const [a, b] = await q.know(); expect(b, where).toEqual(a); await expect.poll(async () => (await look(q)).far, `${where}: the same picture`).toBeLessThan(14); const l = await look(q); console.log(`the TV, ${where}: the pictures are ${l.far.toFixed(1)} of 255 apart, ${l.colours} colours`); expect(l.colours, where).toBeGreaterThan(5); };
    const hands = async () => { await page.evaluate(async () => { const p = pads.play, wait = n => new Promise(r => setTimeout(r, n)); p.act('down', 1, .1, .1); for (let i = 0; i < 8; i++) { p.act('move', 1, .1 - i * .03, .1 + i * .02); await wait(20); } p.act('down', 2, .3, -.2); for (let i = 0; i < 8; i++) { p.act('move', 2, .3 - i * .02, -.2 + i * .04); await wait(20); } p.act('up', 1); p.act('up', 2); p.press('zoom', true); await wait(120); p.press('zoom', false); p.press('freeze', true); await wait(120); p.press('freeze', false); await wait(1500); }); };
    await hands(); await good('a scene of vdo'); await q.go();
    await q.poster(2); await expect.poll(() => q.screen.evaluate(() => [tv.both.front, !!tv.both.got])).toEqual(['wave', true]); await hands(); await good('the poster'); await q.go();
    // a pad that waits, and the way back to a scene
    await page.locator('.pad').nth(5).tap(); await page.waitForFunction(() => pads.both.front === 'step'); await page.waitForTimeout(700); await good('another way'); await q.go();
    await page.evaluate(() => pads.play.act('call', 'swiss', 'dots')); await page.waitForFunction(() => !pads.both.front && !pads.play.film.waiting); await page.waitForTimeout(700); await good('a scene again'); await q.go();
    expect(q.most, 'bytes of the longest text').toBeLessThan(200_000); console.log(`the cable: ${q.texts} texts, the longest ${q.most} bytes`);
    // the cable is pulled: the phone goes on alone, with the picture in the whole page
    await q.pull(); await expect(page.locator('.play')).not.toHaveClass(/desk/); const n = await page.evaluate(() => pads.play.film.stats.shown); await page.waitForFunction(n => pads.play.film.stats.shown > n + 5, n); await expect(page.locator('.play-out')).toBeHidden(); await q.end();
  });

  test('it begins with the poster; a TV page that is loaded again and a lost step begin anew; the sound of rdr gives both the same beat; the way out closes the TV', async ({ browser }) => {
    test.setTimeout(90000); const q = await cable(browser, one.origin, two.origin, { size: [1180, 820] }), { page } = q; await q.page.evaluate(() => suite.run.put(s => ({ ...s, work: { ...s.work, show: 'poster', poster: { ...s.work.poster, source: 'none' } } }))); await page.waitForFunction(() => suite.run.n?.ready);
    await q.play(); await q.out(); const there = () => expect.poll(() => q.screen.evaluate(() => [tv.both?.front, !!tv.both?.got]).catch(() => null), { timeout: 15000 }).toEqual(['stretch', true]), equal = async where => { await q.stand(); const [a, b] = await q.know(); expect(b, where).toEqual(a); await q.go(); };
    await there(); await equal('it begins with the poster'); await q.load(); await there(); await equal('loaded again');
    await q.screen.evaluate(() => { tv.screen.n -= 1; }); await expect.poll(() => q.screen.evaluate(() => tv.screen.n)).toBeGreaterThan(5); await there(); await page.waitForTimeout(400); await equal('a lost step');
    // the tempo of rdr is known only on the phone, and goes along with the steps
    await page.locator('[data-lends=rdr]').tap(); await page.waitForFunction(() => { const b = suite.runs.get('rdr').m.sound.beat(); return b && Math.abs(pads.play.film.long - b.long) < .005; }); await page.waitForTimeout(1500); await equal('with rdr'); await page.evaluate(() => pads.play.act('call', 'swiss', 'dots')); await page.waitForFunction(() => !pads.both.front); await page.waitForTimeout(1000); await equal('a scene with rdr');
    await page.locator('.play-home').tap(); await expect.poll(() => q.screen).toBe(null); await expect(page.locator('.play')).toHaveCount(0); expect(await page.evaluate(() => suite.run.s.work.show)).toBe('film'); await q.end();
  });
});
