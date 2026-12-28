// The TV on a cable: Play on the phone is the desk, and the page `#output` has the picture. What stands between the two pages: cable.mjs.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { cable } from './cable.mjs';

/** A picture as 96 x 54 points: how many colours it has, and the points. */
const LOOK = c => { const w = 96, h = 54, o = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return [...g.getImageData(0, 0, w, h).data].filter((_, i) => i % 4 < 3); };
/** The mean colours of 8 x 6 fields of it. The two canvases differ in size, and the last picture of one can be a step older: beside an edge single points then differ, by 8 in the mean where a scene has many edges. The fields differ by 1.5 at most, those of two scenes by 40. */
const fields = l => { const o = new Array(144).fill(0); for (let i = 0; i < l.length; i++) { const p = i / 3 | 0; o[((p / 96 / 9 | 0) * 8 + (p % 96 / 12 | 0)) * 3 + i % 3] += l[i] / 108; } return o; };
const look = async q => { const f = `(${LOOK})`, a = await q.page.evaluate(`${f}(pads.play.picture)`), b = await q.screen.evaluate(`${f}(document.querySelector('canvas'))`), f1 = fields(a), f2 = fields(b), far = f1.reduce((n, v, i) => n + Math.abs(v - f2[i]), 0) / f1.length, colours = new Set(b.map((v, i) => i % 3 ? 0 : v << 16 | b[i + 1] << 8 | b[i + 2])).size; return { far, colours }; };

test.describe('The TV on a cable', () => {
  let one, two; test.beforeAll(async () => { [one, two] = await Promise.all([serve('dist'), serve('dist')]); }); test.afterAll(() => { one?.close(); two?.close(); });

  test('the phone is the desk and the TV has only the picture: a scene of vdo and the poster of rstr, the same film on both, to the last number', async ({ browser }) => {
    test.setTimeout(90000); const q = await cable(browser, one.origin, two.origin), { page } = q; await q.play(); await q.out();
    // the TV: one canvas in the whole window, no key and no word
    expect(await q.screen.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(); return [document.body.children.length, document.querySelectorAll('button').length, document.body.innerText, c.width, c.height, typeof suite]; })).toEqual([1, 0, '', 960, 540, 'undefined']);
    await expect(page.locator('.pad').first()).toBeVisible(); const small = await page.locator('.play canvas').boundingBox(); expect(small.width / small.height, 'the pad has the shape of the TV').toBeCloseTo(960 / 540, 1);
    const good = async where => { await q.stand(); const [a, b] = await q.know(); expect(b, where).toEqual(a); await expect.poll(async () => (await look(q)).far, `${where}: the same picture`).toBeLessThan(3); const l = await look(q); console.log(`the TV, ${where}: the pictures are ${l.far.toFixed(1)} of 255 apart, ${l.colours} colours`); expect(l.colours, where).toBeGreaterThan(5); };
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
    /* the old film is a good one until the next step comes: only another film says that it has begun anew */ await q.screen.evaluate(() => { globalThis.had = tv.screen.film; tv.screen.n -= 1; }); await expect.poll(() => q.screen.evaluate(() => !!tv.screen.film && tv.screen.film !== had && tv.screen.n > 5), { timeout: 15000 }).toBe(true); await there(); await page.waitForTimeout(400); await equal('a lost step');
    // the tempo of rdr is known only on the phone, and goes along with the steps
    await page.locator('[data-lends=rdr]').tap(); await page.waitForFunction(() => { const b = suite.runs.get('rdr').m.sound.beat(); return b && Math.abs(pads.play.film.long - b.long) < .005; }); await page.waitForTimeout(1500); await equal('with rdr'); await page.evaluate(() => pads.play.act('call', 'swiss', 'dots')); await page.waitForFunction(() => !pads.both.front); await page.waitForTimeout(1000); await equal('a scene with rdr');
    await page.locator('.play-home').tap(); await expect.poll(() => q.screen).toBe(null); await expect(page.locator('.play')).toHaveCount(0); expect(await page.evaluate(() => suite.run.s.work.show)).toBe('film'); await q.end();
  });

  test('the finish of a poster is on the TV too, over all of the picture', async ({ browser }) => {
    test.setTimeout(90000); const q = await cable(browser, one.origin, two.origin), { page } = q; await page.evaluate(() => suite.go('rstr')); await page.evaluate(() => suite.run.put(s => ({ ...s, work: { ...s.work, finish: 'grunge' } }))); await page.waitForFunction(() => suite.run.settled); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.m.id === 'vdo' && suite.run.settled);
    await q.play(); await q.out(); await q.poster(2); const got = () => Promise.all([page.evaluate(() => !!pads.both.seat.got), q.screen.evaluate(() => !!tv.both.seat.got)]); await expect.poll(got, { timeout: 30000 }).toEqual([true, true]); await page.waitForTimeout(700); await q.stand();
    await expect.poll(async () => (await look(q)).far, 'the same picture').toBeLessThan(3);
    /** How far the picture of the TV is from the one with no finish. */ const seen = () => q.screen.evaluate(() => { const b = tv.both, c = document.querySelector('canvas'), w = c.width, h = c.height, px = () => { const d = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = d.getContext('2d'); return [g, () => g.getImageData(0, 0, w, h).data]; }, [g, a] = px(), [k, z] = px(); b.face = { shot: b.seat.got.shot, got: b.seat.got }; b.poster(g, w, h, null); b.face = { ...b.face, got: null }; b.poster(k, w, h, { of: b.got.parts }); const x = a(), y = z(); let n = 0; for (let i = 0; i < x.length; i++) if (i % 4 < 3) n += Math.abs(x[i] - y[i]); return n / (w * h * 3); });
    const far = await seen(); console.log(`the TV, a poster with grunge: ${far.toFixed(1)} of 255 from the same poster without`); expect(far).toBeGreaterThan(4); await q.end();
  });

  for (const poster of [false, true]) test(`quick presses of Invert: at most two flashes in a second on the TV, ${poster ? 'the poster' : 'a scene of vdo'} @alone`, async ({ browser }) => {
    test.setTimeout(60000); const q = await cable(browser, one.origin, two.origin), { page } = q; await q.play(); await q.out(); if (poster) { await q.poster(2); await expect.poll(() => q.screen.evaluate(() => !!tv.both.got)).toBe(true); } else { await page.evaluate(() => pads.play.act('call', 'swiss', 'dots')); await page.waitForFunction(() => !pads.play.film.waiting); }
    const pressing = page.evaluate(() => new Promise(ok => { const t0 = performance.now(); let n = 0, down = false; const press = () => { if (performance.now() - t0 > 7000 && !down) { ok(n); return; } down = !down; if (down) n++; pads.play.press('invert', down); setTimeout(press, 60 + n % 4 * 10); }; press(); }));
    // what a person sees on the TV, in each frame, by the clock of the wall: the whole picture and its four quarters
    const r = await q.screen.evaluate(() => new Promise(ok => { const w = 96, h = 54, g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }), lin = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), areas = [0, 1, 2, 3, 4].map(() => ({ last: null, dir: 0, turns: [] })), t0 = performance.now(), held = tv.screen.film.stats.held; let top = 0, n = 0;
      const go = () => { const t = (performance.now() - t0) / 1000; g.drawImage(document.querySelector('canvas'), 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, sum = [0, 0, 0, 0, 0], m = [0, 0, 0, 0, 0]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, v = .2126 * lin[d[o]] + .7152 * lin[d[o + 1]] + .0722 * lin[d[o + 2]], k = 1 + +(x >= w / 2) + 2 * +(y >= h / 2); sum[0] += v; m[0]++; sum[k] += v; m[k]++; }
        areas.forEach((a, k) => { const v = sum[k] / m[k]; a.last ??= v; const s = v - a.last; if (Math.abs(s) >= .1) { const dir = Math.sign(s); if (dir !== a.dir) { a.dir = dir; a.turns.push(t); } a.last = v; } else if (Math.sign(s) === a.dir) a.last = v; while (a.turns.length && a.turns[0] < t - 1) a.turns.shift(); top = Math.max(top, a.turns.length / 2); }); n++; t < 7 ? requestAnimationFrame(go) : ok({ top, n, held: tv.screen.film.stats.held - held }); }; requestAnimationFrame(go); })), presses = await pressing;
    console.log(`Invert on the TV, ${poster ? 'the poster' : 'a scene of vdo'}: ${presses} presses in 7 s, at most ${r.top} flashes in a second, ${r.held} pictures held back, ${r.n} looks`); expect(presses).toBeGreaterThan(25); expect(r.held).toBeGreaterThan(0); expect(r.top).toBeGreaterThan(0); expect(r.top).toBeLessThanOrEqual(2); await q.end();
  });
});
