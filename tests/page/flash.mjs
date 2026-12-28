// The flashes of vdo in the suite. Each of these tests has a server of its own and no step before all: Playwright gives tests with such a step to its workers in fixed blocks, and then the
// two longest ones of the round stand one behind the other while a worker has nothing to do.
import { expect, test as plain } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

/** A server for each test, closed after it, also when it is red. A fixture is no step before all. */
const test = plain.extend({ site: async ({}, use) => { const s = await serve('dist'); await use(s); s.close(); } });

test.describe('vdo', () => {
  const open = async (browser, site, [width, height] = [412, 915], more = {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block', acceptDownloads: true, ...more }), page = await c.newPage(), bad = []; page.setDefaultTimeout(12000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(`${site.origin}/#rstr`); await page.waitForFunction(() => suite.run.settled);
    const h = await hand(page); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.n?.scene); return { page, h, main: page.locator('.sf-acts .main'), end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  const set = (page, id, to) => page.evaluate(([id, to]) => { const c = suite.run.control(id); suite.run.put(s => c.set(s, c.steps(s, null).findIndex(q => q.id === to), suite.run.n)); }, [id, to]);

  // The limit of vdo, asked again in the suite: here its film is drawn from the suite's own bundle. Phosphor with a hard beat, the controls at their ends and, for each second film, all
  // effects at 100. A flash: the light of the picture, or of a quarter of it, goes up and down by a tenth and more. SEED=1000 takes other films.
  // In a round of their own (@light): with no graphics card they take every processor, and other tests beside them run out of their time. They measure no time, so they stand side by side.
  for (const part of [0, 1]) test(`Phosphor never flashes more than twice in a second, over several seeds, with all effects and without, part ${part + 1} @light`, async ({ browser, site }) => {
    test.setTimeout(150000); const { page, end } = await open(browser, site); await set(page, 'theme', 'phosphor'); const r = await page.evaluate(async ([part, more]) => {
      film.stop(); const { Walk, Follower, rules, themeOf, visit } = film.parts, w = 36, h = 52, fps = 30, S = 6, W0 = w * fps, lin = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), whole = suite.run.s, base = { work: whole.work.film, desk: whole.desk.film }, t = themeOf(base.work), ends = [[50, 50], [100, 100], [0, 100], [100, 50], [50, 100], [0, 0]], all = []; let worst = 0;
      const films = [...['drift', 'meter'].flatMap(id => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [id, k])), ...t.scenes.map(q => q.id).filter(id => id !== 'drift' && id !== 'meter').map((id, i) => [id, i])].filter((_, i) => i % 2 === part);
      for (const [n, [id, k]] of films.entries()) {
        const scene = t.scenes.findIndex(q => q.id === id), [density, size] = ends[k % 6], loud = n % 2, over = Object.fromEntries(Object.keys(base.work.over).map(e => [e, loud ? 100 : 0])), s = { desk: { ...base.desk, held: false }, work: { ...base.work, pool: t.scenes.map(q => q.id), evolve: 100, speed: k % 5 === 4 ? 80 : 100, react: 100, bass: 100, middle: 100, high: 100, kick: 100, wander: true, inks: 2, seed: 1000 + k * 37 + scene + more, density, size, over, palette: t.palettes[(k * 7 + scene * 3 + more) % t.palettes.length].id, ground: 'own' } };
        const W = new Walk(t, () => rules(s), { ...visit(s), scene }), f = new Follower(), list = []; suite.run.put(q => ({ ...q, work: { ...q.work, film: s.work } })); film.stop(); let now = { bass: 0, high: 0 }, top = 0, at = ''; const long = 60 / [160, 130, 100][k % 3], roll = film.roll(w, h, W, { density: density / 100, size: size / 100, trail: k % 2, over: Object.fromEntries(Object.entries(over).map(([e, v]) => [e, v / 100])) }, () => now);
        for (let i = 0; i < S * fps; i++) { f.step(1 / fps, i / fps / long % 1 < .3 ? [-8, -18, -14, -6] : [-70, -70, -70, -70], s.work.hold / 100); now = film.ears(f.heard, s); list.push(roll.next(1 / fps)); }
        const d = film.sheet(w, h, fps, list), areas = [0, 1, 2, 3, 4].map(() => ({ last: null, dir: 0, turns: [] })); let light = 0;
        for (let i = 0; i < S * fps; i++) { const X = i % fps * w, Y = Math.floor(i / fps) * h, sum = [0, 0, 0, 0, 0], c = [0, 0, 0, 0, 0]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((Y + y) * W0 + X + x) * 4, l = .2126 * lin[d[o]] + .7152 * lin[d[o + 1]] + .0722 * lin[d[o + 2]], q = 1 + +(x >= w / 2) + 2 * +(y >= h / 2); sum[0] += l; c[0]++; sum[q] += l; c[q]++; } light = Math.max(light, sum[0] / c[0]);
          areas.forEach((a, j) => { const v = sum[j] / c[j]; a.last ??= v; const step = v - a.last; if (Math.abs(step) >= .1) { const dir = Math.sign(step); if (dir !== a.dir) { a.dir = dir; a.turns.push(i / fps); } a.last = v; } else if (Math.sign(step) === a.dir) a.last = v; while (a.turns.length && a.turns[0] < i / fps - 1) a.turns.shift(); if (a.turns.length / 2 > top) { top = a.turns.length / 2; at = ` at ${(i / fps).toFixed(1)} s`; } }); }
        if (light < .002) all.push(`${id} ${k} is black`); worst = Math.max(worst, top); all.push(`${id} ${k}${loud ? ' fx' : ''}: ${top}${at}`); await new Promise(r => setTimeout(r)); }
      return { worst, all }; }, [part, +(process.env.SEED ?? 0)]);
    console.log(`vdo, Phosphor, part ${part + 1}: at most ${r.worst} flashes in a second; ${r.all.join(', ')}`); expect(r.all.filter(t => /black/.test(t))).toEqual([]); expect(r.worst).toBeLessThanOrEqual(2); await end();
  });

  /** The film of the stage and what looks at its light, for each edge of Play. */
  const edges = page => page.evaluate(() => {
      // taps as fast as they go, at far places, and two fingers that go in and out
      const WILD = { at: .5, moves: [...Array.from({ length: 24 }, (_, i) => [[i / 8, i % 2 ? .9 : -.9, i % 4 < 2 ? .9 : -.9, 0, 3], [i / 8 + .06]]).flat(), ...Array.from({ length: 9 }, (_, i) => [3 + i / 9, .1, .1, i / 9, i ? 0 : 3, 0, 0, i % 2 ? .8 : -.8, i % 2 ? 2.5 : .5])] };
      const lin = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), sleep = n => new Promise(r => setTimeout(r, n)), frame = async () => { await sleep(0); await new Promise(r => requestAnimationFrame(r)); };
      const small = (c, w = 60) => { const o = document.createElement('canvas'); o.width = o.height = w; const g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w, w); return g.getImageData(0, 0, w, w).data; }, off = (a, b) => { let v = 0; for (let i = 0; i < a.length; i++) v += Math.abs(a[i] - b[i]); return v / a.length * 4 / 3; };
      const meter = () => { const areas = [0, 1, 2, 3, 4].map(() => ({ last: null, dir: 0, turns: [] })); let top = 0; return (c, t) => { const d = small(c), sum = [0, 0, 0, 0, 0], m = [0, 0, 0, 0, 0]; for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) { const o = (y * 60 + x) * 4, v = .2126 * lin[d[o]] + .7152 * lin[d[o + 1]] + .0722 * lin[d[o + 2]], q = 1 + +(x >= 30) + 2 * +(y >= 30); sum[0] += v; m[0]++; sum[q] += v; m[q]++; }
        areas.forEach((a, k) => { const v = sum[k] / m[k]; a.last ??= v; const s = v - a.last; if (Math.abs(s) >= .1) { const dir = Math.sign(s); if (dir !== a.dir) { a.dir = dir; a.turns.push(t); } a.last = v; } else if (Math.sign(s) === a.dir) a.last = v; while (a.turns.length && a.turns[0] < t - 1) a.turns.shift(); top = Math.max(top, a.turns.length / 2); }); return top; }; };
      const start = bar => {
        if (globalThis.pads?.play.film) throw new Error('Play is open already'); film.stop(); suite.run.put(s => { const { bar: _, ...work } = s.work.film; return { ...s, work: { ...s.work, film: { ...work, evolve: 0, speed: 100, format: '1:1', call: work.call + 1, from: { row: [{ kind: 'loop', visit: { scene: 0, inks: [0, 1, 2], v: [.1, .62, .3, .8] }, beats: 8 }], at: 2, step: 0, round: 0, t: 20, time: 5 }, palette: 'black', density: 80, size: 90, ...(bar ? { bar: WILD } : {}) } } }; });
        film.on = true; suite.run.draw();
      };
      globalThis.closing = async wait => {
        start(true); await sleep(700); document.querySelector('[data-name=alone]').click(); const before = small(suite.run.stage); pads.play.idle = () => false; while (pads.play.film.stats.shown < 2) await sleep(20); await sleep(1200 + wait);
        const m = meter(), from = performance.now(), now = () => (performance.now() - from) / 1000; let top = 0; while (now() < 1.2) { await frame(); top = m(pads.play.picture, now()); }
        const last = small(pads.play.picture); pads.close(); const at = now(); /* at once: a picture of the worker that comes before the stage takes them is counted by the limit and not seen */ const takes = !!film.stream.live, first = small(suite.run.stage); top = m(suite.run.stage, now()); while (now() < at + 1.6) { await frame(); top = m(suite.run.stage, now()); }
        return { takes, top, last: off(first, last), before: off(before, last), bar: !!suite.run.s.work.film.bar }; };
      globalThis.opening = async wait => {
        const had = film.stream?.count ?? 0; start(true); /* the edge of a film that runs: the first pictures have a test of their own, below */ while ((film.stream?.count ?? 0) < had + 30) await sleep(20); await sleep(wait); const m = meter(), from = performance.now(), now = () => (performance.now() - from) / 1000; let top = 0; while (now() < 1.2) { await frame(); top = m(suite.run.stage, now()); }
        document.querySelector('[data-name=alone]').click(); pads.play.idle = () => false; const at = now(); top = m(pads.play.picture, at); while (now() < at + 1.15) { await frame(); top = m(pads.play.picture, now()); } const { shown } = pads.play.film.stats; pads.close(); return { top, shown }; };
      /** A page that was just opened, and what a person sees from its first picture on. `how`: `once`, a film with a wild bar begins; `into`, one with no bar begins, and after `wait` ms another state with the bar comes into it while it runs, as Undo does it; `only`, the same, and nothing but the bar comes. */
      globalThis.fresh = async (how, wait, at) => {
        const had = film.stats.pictures, m = meter(), from = performance.now(), now = () => (performance.now() - from) / 1000, bar = () => suite.run.put(s => ({ ...s, work: { ...s.work, film: { ...s.work.film, bar: { ...WILD, at } } } })); let top = 0, first = 0, done = false;
        const steps = (async () => { if (how === 'once') start(true); else { start(false); await sleep(wait); if (how === 'into') { const { stop } = film; film.stop = () => {}; start(true); film.stop = stop; } } bar(); done = true; })();
        while (!done || !first || now() < first + 3) { if (now() > 40) break; await frame(); top = m(suite.run.stage, now()); if (!first && film.stats.pictures > had) first = now(); }
        await steps; return { top, had, first, pictures: film.stats.pictures - had, bar: !!film.repeat({ work: suite.run.s.work.film, desk: suite.run.s.desk.film }) }; };
      // the fingers are real ones, so this has two parts: Play is open and looked at, then it closes
      globalThis.played = async () => { start(false); await sleep(700); document.querySelector('[data-name=alone]').click(); pads.play.idle = () => false; while (pads.play.film.stats.shown < 2) await sleep(20); const m = meter(), from = performance.now(); globalThis.look = { m, now: () => (performance.now() - from) / 1000, on: true }; void (async () => { while (look.on) { await frame(); if (look.on) m(pads.play.picture, look.now()); } })(); const r = pads.play.picture.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
      globalThis.shut = async () => { const { m, now } = look, { held } = pads.play.film.stats; look.on = false; m(pads.play.picture, now()); pads.close(); const at = now(); let top = m(suite.run.stage, at); while (now() < at + 1.15) { await frame(); top = m(suite.run.stage, now()); } return { top, held, bar: !!suite.run.s.work.film.bar }; };
    });

  // Play closes with a wild bar that repeats, as a person sees it: 1.2 s of the picture of Play, then the stage of vdo. The way of vdo (tests/page/kept.mjs there, VD-33), on the wiring of the suite
  test('when Play closes with a wild bar: at most two flashes in a second, and the stage goes on from the last picture of Play @alone', async ({ browser, site }) => {
    test.setTimeout(90000); const { page, end } = await open(browser, site, [390, 844]); await set(page, 'theme', 'brutalist');
    await edges(page);
    const l = []; for (let i = 0; i < 3; i++) l.push(await page.evaluate(i => closing(i * 130), i)); console.log(`Play closes with a wild bar: at most ${l.map(q => q.top).join(', ')} flashes in a second; the first picture is ${l.map(q => q.last.toFixed(1)).join(', ')} of 255 from the last of Play, and that of before ${l.map(q => q.before.toFixed(1)).join(', ')}`);
    for (const q of l) { expect(q.bar, 'the bar goes on').toBe(true); expect(q.takes, 'the stage takes the pictures of the worker from the first moment').toBe(true); expect(q.top).toBeLessThanOrEqual(2); expect(q.last, 'the stage goes on from the last picture of Play').toBeLessThan(3); } expect(Math.max(...l.map(q => q.before)), 'the one from before Play is another one, else this asks nothing').toBeGreaterThan(8); await end();
  });

  // The other two edges (backlog/24-flash-at-the-edges-of-play.md). With the vdo of before, 37996eb, both go over it, up to three in a second: the first in most openings, the second in 7 of 18 closes
  test('when Play opens over a wild bar: at most two flashes in a second @alone', async ({ browser, site }) => {
    test.setTimeout(90000); const { page, end } = await open(browser, site, [390, 844]); await set(page, 'theme', 'brutalist'); await edges(page); const l = []; for (let i = 0; i < 3; i++) l.push(await page.evaluate(i => opening(i), i * 130));
    console.log(`Play opens over a wild bar: at most ${l.map(q => q.top).join(', ')} flashes in a second`); for (const q of l) { expect(q.shown, 'Play has its own pictures').toBeGreaterThan(10); expect(q.top).toBeLessThanOrEqual(2); } await end();
  });

  // The first pictures of a page that was just opened (backlog/26-flash-when-the-film-starts.md), measured as in docs/flashes.md of vdo: a new browser for each page, four side by side. One alone shows it seldom, and four pages in one browser wait for each other.
  // With the vdo of before, 18cdf5a, about half of the pages are over, up to three in a second
  test('a page that was just opened, and a wild bar in its film: at most two flashes in a second from the first picture on @alone', async ({ playwright, launchOptions, site }) => {
    test.setTimeout(120000); const one = async i => {
      const own = await playwright.chromium.launch(launchOptions); try { const c = await own.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), page = await c.newPage(), bad = []; page.setDefaultTimeout(30000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(`${site.origin}/#vdo`); await page.waitForFunction(() => globalThis.film && suite.run.n?.scene); await set(page, 'theme', 'brutalist'); await edges(page);
      const r = await page.evaluate(a => fresh(...a), [['only', 'into', 'once'][i % 3], 60 + i * 140, i * .6 % 4]); expect(bad).toEqual([]); return r; } finally { await own.close(); } }, l = [];
    // on a slow machine the worker can have a picture before the bar is there: that page is not a new one any more, and another one is opened
    const cold = async i => { let r = await one(i); for (let k = 0; k < 2 && r.had; k++) r = await one(i); return r; };
    for (let i = 0; i < 12; i += 4) l.push(...await Promise.all([0, 1, 2, 3].map(k => cold(i + k))));
    console.log(`a page just opened: at most ${l.map(q => q.top).join(', ')} flashes in a second; the first picture after ${l.map(q => q.first.toFixed(1)).join(', ')} s`);
    expect(Math.max(...l.map(q => q.top)), 'the bar is wild, else this asks nothing').toBeGreaterThanOrEqual(1);
    for (const q of l) { expect(q.had, 'the worker has made no picture before, else the page is not a new one').toBe(0); expect(q.pictures, 'the film runs').toBeGreaterThan(5); expect(q.bar, 'the film repeats the bar').toBe(true); expect(q.top).toBeLessThanOrEqual(2); }
  });

  test('when Play closes after wild fingers, with no bar and one finger still down: at most two flashes in a second @alone', async ({ browser, site }) => {
    test.setTimeout(90000); const { page, h, end } = await open(browser, site, [390, 844]); await set(page, 'theme', 'brutalist'); await edges(page); const l = [];
    // six times: whether the last second before and the first one after add up is a matter of the moment
    for (let i = 0; i < 6; i++) {
      const [x, y, W, H] = await page.evaluate(() => played()), n = 17 + i % 2; for (let k = 0; k < n; k++) { await h.t('touchStart', x + W * (k % 2 ? .95 : .05), y + H * (k % 4 < 2 ? .7 : .2)); await h.wait(55); if (k < n - 1) { await h.t('touchEnd'); await h.wait(55); } }
      l.push(await page.evaluate(() => shut())); /* it goes away before it lifts: else it is a tap on the wrapper, and can open Play again */ await h.t('touchMove', x + W / 2, y + H / 2); await h.t('touchEnd');
    }
    console.log(`Play closes after wild fingers: at most ${l.map(q => q.top).join(', ')} flashes in a second; ${l.map(q => q.held).join(', ')} pictures were held back`);
    for (const q of l) { expect(q.bar, 'no bar repeats').toBe(false); expect(q.held, 'the fingers are wild, else this asks nothing').toBeGreaterThan(0); expect(q.top).toBeLessThanOrEqual(2); } await end();
  });
});
