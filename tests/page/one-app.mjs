// The points of backlog/07-one-app.md that were done, each held by a test: the same thing has the same place, word and behaviour in all apps.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

test.describe('one app, point by point', { tag: '@second' }, () => { test.describe.configure({ mode: 'parallel' });
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site.close());
  const open = async (browser, id, [width, height] = [390, 844], more = {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block', ...more }), page = await c.newPage(), bad = []; page.setDefaultTimeout(8000); page.on('pageerror', e => bad.push(e.message));
    await same(page); await page.goto(`${site.origin}/#${id}`); await page.waitForFunction(() => globalThis.suite?.run?.settled); const h = await hand(page);
    return { page, h, main: page.locator('.sf-acts .main'), toast: page.locator('.toast'), out: page.locator('.sf-out'), go: async id => { await page.evaluate(id => suite.go(id), id); await page.waitForFunction(() => suite.run.settled); }, mode: m => page.getByRole('radio', { name: m }).tap(), end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  /** A touch on a button that is grey and still answers: Playwright waits for ever until such a one is on. */
  const press = async (h, b) => { const r = await b.boundingBox(); await h.t('touchStart', r.x + r.width / 2, r.y + r.height / 2); await h.t('touchEnd'); };
  const ALL = ['rstr', 'fnt', 'esc', 'rdr', 'grv', 'vdo'];

  test('1: one key for the whole screen in Simple, large, at one place in all six, over nothing that is played; the same three ways back', async ({ browser }) => {
    const { page, h, go, mode, end } = await open(browser, 'rstr'), key = page.locator('.pass .square'), at = new Set(), steps = await page.evaluate(() => history.length), away = () => page.evaluate(() => !!document.querySelector('#app.whole, .full')), sound = () => page.evaluate(() => !!suite.m.sound?.playing());
    for (const id of ALL) {
      await go(id); await expect(page.getByRole('button', { name: 'The whole screen' }), id).toHaveCount(1); await expect(page.getByRole('button', { name: 'Full', exact: true }), `${id}: no second one`).toHaveCount(0); const k = await key.boundingBox(), s = await page.locator('.stage canvas').boundingBox(); at.add(JSON.stringify(k)); expect(Math.min(k.width, k.height), 'large').toBeGreaterThanOrEqual(56); expect(k.y, `${id}: under the picture`).toBeGreaterThanOrEqual(s.y + s.height);
      const was = await page.evaluate(() => suite.run.stage.offsetHeight), runs = await sound();
      for (const way of ['key', 'back', 'Escape']) {
        await key.tap(); await expect.poll(away, `${id}, ${way}`).toBe(true); await page.waitForFunction(() => suite.run.settled); const pic = page.locator('.full canvas, .whole .stage canvas'); /* it is laid out in the next frame */ await expect.poll(async () => (await pic.boundingBox()).width, `${id}: from edge to edge`).toBe(390); const c = await pic.boundingBox();
        // what is played ends over the key; esc shows its scene alone, and there any tap comes back
        const x = page.getByRole('button', { name: 'Show the controls' }).last(); if (['rdr', 'grv'].includes(id)) expect(c.y + c.height, `${id}: the key covers nothing`).toBeLessThanOrEqual((await x.boundingBox()).y);
        if (way === 'key') { if (id === 'esc') await page.touchscreen.tap(200, 200); else await x.tap(); } else if (way === 'back') await page.evaluate(() => history.back()); else await page.keyboard.press('Escape');
        await expect.poll(away, `${id}, ${way}`).toBe(false); await expect(key).toHaveAttribute('aria-label', 'The whole screen'); await expect(key).toBeFocused(); await expect.poll(() => page.evaluate(() => suite.run.stage.offsetHeight)).toBe(was); expect(await page.evaluate(() => [suite.run.m.id, location.hash, !!document.querySelector('.home')])).toEqual([id, `#${id}`, false]); expect(await sound(), 'what sounds goes on').toBe(runs);
      }
    }
    expect([...at], 'one place').toHaveLength(1); expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(steps + 1);
    // another app while the picture is alone: it stays there
    for (const id of ['rdr', 'vdo']) { await go(id); await key.tap(); await expect.poll(away).toBe(true); await go('fnt'); await h.wait(300); expect(await page.evaluate(() => [suite.run.m.id, location.hash, !!document.querySelector('#app.whole, .full')])).toEqual(['fnt', '#fnt', false]); }
    await mode('Advanced'); await expect(key).toBeHidden(); await end();
    // a phone on its side: beside the picture, over nothing
    const q = await open(browser, 'rstr', [844, 390]), side = new Set(); for (const id of ALL) { await q.go(id); const k = await q.page.locator('.pass .square').boundingBox(), s = await q.page.locator('.stage canvas').boundingBox(), hand = await q.page.locator('.sf-hand').boundingBox(); side.add(JSON.stringify(k)); expect(k.width).toBeGreaterThanOrEqual(56); expect(k.x, `${id}, on its side`).toBeGreaterThanOrEqual(s.x + s.width); expect(k.x + k.width).toBeLessThanOrEqual(hand.x); expect(k.y + k.height).toBeLessThanOrEqual(390); } expect([...side]).toHaveLength(1);
    // the whole picture is in the window, on its side, and after a turn too
    const inside = (id, w, h) => expect.poll(async () => { const c = await q.page.locator('.full canvas, .whole .stage canvas').boundingBox(); return c.x >= -1 && c.y >= -1 && c.x + c.width <= w + 1 && c.y + c.height <= h + 1 && (id === 'rstr' || Math.abs(c.width - w) <= 1); }, `${id}: ${w} x ${h}`).toBe(true);
    // the window is turned by the test, and Chromium changes no window that has its own fullscreen: here the browser has none to give, as on an iPhone
    await q.page.evaluate(() => { Element.prototype.requestFullscreen = undefined; });
    for (const id of ALL) { await q.page.setViewportSize({ width: 844, height: 390 }); await q.go(id); await q.page.locator('.pass .square').tap(); await inside(id, 844, 390); await q.page.setViewportSize({ width: 390, height: 844 }); await inside(id, 390, 844); await q.page.keyboard.press('Escape'); await expect(q.page.locator('.full')).toHaveCount(0); } await q.end();
  });

  test('1: the key keeps its place while Export is open and while a tip stands; two quick taps leave no empty browser; Home still goes home', async ({ browser }) => {
    const { page, h, go, out, end } = await open(browser, 'rstr'), key = page.locator('.pass .square'), k = await key.boundingBox(); await page.evaluate(() => suite.hint('Tap the poster to change its words')); await expect(key).toHaveCSS('opacity', '1'); expect(await key.evaluate(e => getComputedStyle(e.parentNode).opacity)).toBe('1'); const tip = await page.locator('.tip').boundingBox(); expect(tip.x + tip.width, 'the tip ends before the key').toBeLessThanOrEqual(k.x);
    for (const id of ['rstr', 'fnt', 'grv', 'vdo']) { await go(id); await out.tap(); expect(await key.boundingBox(), id).toEqual(k); await page.getByRole('button', { name: 'Back' }).tap(); }
    // the browser gives its fullscreen late, as a phone does
    await page.evaluate(() => { const real = Element.prototype.requestFullscreen; Element.prototype.requestFullscreen = function (o) { return new Promise(r => setTimeout(r, 250)).then(() => real.call(this, o)); }; });
    await go('esc'); const x = k.x + 28, y = k.y + 28; for (let i = 0; i < 2; i++) { await h.t('touchStart', x, y); await h.t('touchEnd'); await h.wait(80); } await h.wait(800); expect(await page.evaluate(() => [!!document.fullscreenElement, !!document.querySelector('.full')])).toEqual([false, false]);
    // from the first page into an app, the picture alone, Back, Forward: Home is the first page
    await page.evaluate(() => suite.goHome()); await expect(page.locator('.home')).toBeVisible(); await page.locator('.home [data-app=grv]').tap(); await key.tap(); await page.evaluate(() => history.back()); await expect(page.locator('.full')).toHaveCount(0); await h.wait(200); await page.evaluate(() => history.forward()); await h.wait(200); await page.evaluate(() => suite.goHome()); await expect(page.locator('.home')).toBeVisible(); await end();
  });

  test('1: the key again right after the whole screen has ended: it opens, however late the browser says that the old one is over', async ({ browser }) => {
    const { page, h, end } = await open(browser, 'vdo'), key = page.locator('.pass .square'), on = () => page.evaluate(() => suite.whole.on), steps = await page.evaluate(() => history.length);
    // `owed`: what the browser was asked for and has not answered. It ends its fullscreen with a frame that it draws, and while vdo starts none comes for up to half a second; a request that was on its way when the person went back is granted first, and ended then.
    // `slow`: it needs so many ms more for each ending. `tells`: it says so many ms late that its fullscreen has begun, so the old one can be told of when the new one is on. So each run has such browsers
    await page.evaluate(() => { globalThis.owed = 0; globalThis.slow = 0; globalThis.tells = 0; addEventListener('fullscreenchange', e => { if (!tells || !e.isTrusted || !document.fullscreenElement) return; e.stopImmediatePropagation(); setTimeout(() => document.dispatchEvent(new Event('fullscreenchange')), tells); }, true); for (const [o, k] of [[Element.prototype, 'requestFullscreen'], [Document.prototype, 'exitFullscreen']]) { const real = o[k]; o[k] = function (...a) { owed++; const p = slow && k === 'exitFullscreen' ? new Promise(r => setTimeout(r, slow)).then(() => real.apply(this, a)) : real.apply(this, a), done = () => { owed--; }; p.then(done, done); return p; }; } });
    for (const [late, slow, tells = 0] of [[0, 0], [4, 0], [40, 0], [0, 400], [0, 200, 300]]) for (const way of ['key', 'back']) {
      await page.evaluate(v => { [slow, tells] = v; }, [slow, tells]); await key.tap(); await h.wait(250); expect(await on()).toBe(true);
      await page.evaluate(async ([way, late]) => { const w = suite.whole; if (way === 'key') w.leave(); else history.back(); while (w.on) await new Promise(r => setTimeout(r)); if (late) await new Promise(r => setTimeout(r, late)); document.querySelector('.pass .square').click(); }, [way, late]); await h.wait(400); expect(await on(), `${way}, ${late} ms, ends ${slow} ms and tells ${tells} ms late: it stays open`).toBe(true);
      // and one step back ends it, with the app still there: after all that the browser still says too
      await page.evaluate(() => history.back()); await expect.poll(on, `${way}, ${late} ms: Back`).toBe(false); expect(await page.evaluate(() => owed > 0 || !document.fullscreenElement), 'the browser was asked at once').toBe(true); await expect.poll(() => page.evaluate(() => [owed, !!document.fullscreenElement]), `${way}, ${late} ms, ends ${slow} ms late: the browser has its bars again`).toEqual([0, false]); await h.wait(150); expect(await page.evaluate(() => [suite.run.m.id, location.hash, !!document.querySelector('.home'), !!document.fullscreenElement])).toEqual(['vdo', '#vdo', false, false]);
    }
    // the browser ends it by itself, by a gesture of its own: the suite goes along
    await page.evaluate(() => { slow = tells = 0; }); await key.tap(); await expect.poll(() => page.evaluate(() => [owed, !!document.fullscreenElement])).toEqual([0, true]); await page.evaluate(() => document.exitFullscreen()); await expect.poll(on, 'ended by the browser').toBe(false);
    // the key while another one's fullscreen still ends, such as that of Play: it stays open, and the browser has no bars. The same after three quick taps, when the browser grants each request late
    const stays = async of => { await h.wait(700); await expect.poll(() => page.evaluate(() => [suite.whole.on, owed, !!document.fullscreenElement]), of).toEqual([true, 0, true]); await key.tap(); await expect.poll(() => page.evaluate(() => [suite.whole.on, owed, !!document.fullscreenElement]), `${of}, and back`).toEqual([false, 0, false]); };
    for (const ms of [0, 200]) { await page.evaluate(() => document.documentElement.requestFullscreen()); /* a gesture of its own: each request spends one */ await page.evaluate(ms => { slow = ms; void document.exitFullscreen(); document.querySelector('.pass .square').click(); }, ms); await stays(`another one ends, ${ms} ms late`); }
    await page.evaluate(() => { slow = 200; const real = Element.prototype.requestFullscreen; Element.prototype.requestFullscreen = function (...a) { owed++; const p = new Promise(r => setTimeout(r, 200)).then(() => real.apply(this, a)), done = () => { owed--; }; p.then(done, done); return p; }; }); for (const ms of [100, 150, 0]) { await page.evaluate(() => document.querySelector('.pass .square').click()); await h.wait(ms); } await stays('three quick taps');
    expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(steps + 2); await end();
  });

  test('2: the change of app is the same grid of fields in Simple and in Advanced, in every app', async ({ browser }) => {
    const { page, go, mode, end } = await open(browser, 'rstr'), seen = new Set();
    for (const id of ALL) { await go(id); for (const m of ['Simple', 'Advanced']) { await mode(m); await page.locator('.sf-grid').tap(); seen.add(await page.locator('.apps button').evaluateAll(l => l.map(b => b.dataset.app).join())); await expect(page.locator('.apps [aria-current]')).toHaveAttribute('data-app', id); await page.locator('.sf-grid').tap(); await expect(page.locator('.sheet')).toHaveCount(0); } await mode('Simple'); }
    expect([...seen]).toHaveLength(1); await end();
  });

  test('3: Export with no take offers Record and says why Save waits; Stop on the Export button opens Export with the take', async ({ browser }) => {
    const { page, h, main, toast, out, mode, end } = await open(browser, 'grv'), words = () => page.evaluate(() => suite.f.strip.words.map(w => w.name));
    await out.tap(); expect(await words(), 'nothing to send yet').toEqual(['Record']); await expect(main).toHaveAttribute('aria-disabled', 'true'); await press(h, main); await expect(toast).toHaveText('No take yet. Switch Record on, then Play');
    // armed and called off: there is no take, so nothing opens
    const on = async () => { await page.locator('.strip-ruler').focus(); await page.keyboard.press('ArrowRight'); await expect(out).toHaveText('Stop'); }; await on(); await out.tap(); await expect(out).toHaveText('Export'); await page.waitForTimeout(300); await expect(main).toHaveText('Play');
    await out.tap(); await on(); await main.tap(); await page.waitForTimeout(1200); await out.tap(); await expect(main, 'the take is there, and Save under the thumb').toHaveText('Save'); await expect(main).not.toHaveAttribute('aria-disabled', 'true'); expect(await words()).toEqual(['Send to', 'Record']); await page.getByRole('button', { name: 'Back' }).tap(); await expect(main, 'the music went on').toHaveText('Stop'); await main.tap();
    // Advanced says the same
    await page.evaluate(() => { suite.run.m.sound.groove.take = null; }); await mode('Advanced'); await out.tap(); const save = page.locator('.sheet .go .main'); await expect(save).toHaveAttribute('aria-disabled', 'true'); await page.evaluate(() => suite.say('')); await press(h, save); await expect(toast).toContainText('No take yet'); await end();
  });

  for (const size of [[390, 844], [1024, 768]]) test(`4: ${size[0]}: another view of rdr opens a panel that has something for it, and one that has stays`, async ({ browser }) => {
    const { page, mode, end } = await open(browser, 'rdr', size), at = () => page.locator('.sf-sections [aria-expanded=true]').textContent(), view = n => page.locator('.views button', { hasText: n }).tap(), empty = () => page.locator('.sf-body').evaluate(b => (b.querySelector('.group') ?? b).querySelector(':scope > .none') !== null);
    await mode('Advanced'); expect(await at()).toBe('Melody'); for (const [v, s] of [['Pad', 'Harmony'], ['Bloom', 'Bloom'], ['Radar', 'Melody']]) { await view(v); expect(await at(), v).toBe(s); expect(await empty(), v).toBe(false); }
    await page.evaluate(() => suite.f.open('Sound')); for (const v of ['Pad', 'Bloom', 'Radar']) { await view(v); expect(await at(), v).toBe('Sound'); }
    // a panel that the person closed stays closed
    if (size[0] < 900) { await view('Radar'); await page.evaluate(() => suite.f.open('Melody')); await page.locator('.sf-close').tap(); for (const v of ['Pad', 'Bloom']) { await view(v); await expect(page.locator('.sf-panel'), v).toHaveCount(0); } } await end();
  });

  test('5: Bloom says that it is played until a finger has held a line; Shuffle in Radar throws what is seen and heard', async ({ browser }) => {
    const { page, h, end } = await open(browser, 'rdr'); await page.evaluate(() => { const f = CanvasRenderingContext2D.prototype.fillText; globalThis.said = new Set(); CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { said.add(t); return f.call(this, t, ...r); }; });
    const has = async () => { await page.evaluate(() => { said.clear(); suite.run.draw(); }); await page.waitForTimeout(80); return page.evaluate(() => said.has('Play here')); }, view = v => page.evaluate(v => suite.run.put(s => ({ ...s, desk: { ...s.desk, view: v } })), v);
    const P = () => page.evaluate(() => { const w = suite.run.s.work; return { seed: w.P.seed, rings: w.P.rings, spread: w.P.spread, scale: w.scale, prog: w.prog, loop: w.P.loop, tone: w.P.tone, space: w.P.space }; }), a = await P(); await page.getByRole('button', { name: 'Shuffle' }).tap(); const b = await P(); for (const k of ['seed', 'rings', 'spread', 'scale', 'prog']) expect(b[k], k).not.toBe(a[k]); for (const k of ['loop', 'tone', 'space']) expect(b[k], k).toBe(a[k]); await page.getByRole('button', { name: 'Undo' }).tap(); expect(await P()).toEqual(a);
    expect(await has(), 'the rings have no such words').toBe(false); await view('bloom'); expect(await has()).toBe(true); const c = await page.locator('.stage canvas').boundingBox();
    await h.t('touchStart', c.x + c.width * .25, c.y + (c.height - 46) * .52); await h.t('touchEnd'); expect(await has(), 'a line was held').toBe(false); await end();
  });

  test('7: rstr says once on a phone that a tap on the poster changes its words; Lock says what it locks, and why it cannot', async ({ browser }) => {
    const { page, h, toast, go, mode, end } = await open(browser, 'rstr'), tip = page.locator('.tip'), lock = page.locator('.sf-acts [data-name=lock]'); await expect(tip).toHaveText('Tap the poster to change its words'); await expect(tip).toBeHidden({ timeout: 6000 });
    expect((await h.word()).k).toBe('mood'); await expect(lock).toHaveAttribute('aria-disabled', 'true'); await press(h, lock); await expect(toast).toHaveText('Lock is for Layout, Colour, Graphic and Type'); expect((await h.state()).desk.locks).toEqual({ layout: false, colour: false, graphic: false, type: false });
    await mode('Advanced'); for (const [s, n] of [['Colour', 'Colour'], ['Graphic', 'Graphic'], ['Layout', 'Layout'], ['Type', 'Type']]) { await page.evaluate(s => suite.f.open(s), s); await expect(lock).toHaveText(`Lock ${n}`); await expect(lock).not.toHaveAttribute('aria-disabled', 'true'); } await lock.tap(); await expect(lock).toHaveText('Type locked'); await page.locator('.sf-close').tap(); await expect(lock, 'no group is open').toHaveText('Lock'); await expect(lock).toHaveAttribute('aria-disabled', 'true'); await page.evaluate(() => suite.f.open('Text')); await expect(lock).toHaveText('Lock'); await expect(lock).toHaveAttribute('aria-disabled', 'true'); await mode('Simple');
    // nobody has tapped the poster: it is said once all the same, also after a new start of the work
    await go('fnt'); await go('rstr'); await expect(tip).toBeHidden(); await page.evaluate(() => { suite.run.fresh(); dispatchEvent(new Event('pagehide')); }); await page.reload(); await page.waitForFunction(() => globalThis.suite?.run?.settled); await expect(tip).toBeHidden(); await end();
  });

  test('7: the tip is seen by who comes from an app in Advanced too, follows the phone when it turns, and goes when something else opens', async ({ browser }) => {
    const { page, go, mode, out, end } = await open(browser, 'fnt'), tip = page.locator('.tip'), free = () => page.waitForFunction(() => { const b = e => document.querySelector(e).getBoundingClientRect(), t = b('.tip'), p = b('.stage canvas'); return t.bottom <= innerHeight && t.right <= innerWidth && (t.top >= p.bottom || t.left >= p.right); });
    await mode('Advanced'); await go('rstr'); await expect(tip).toBeVisible(); await free(); await page.setViewportSize({ width: 844, height: 390 }); await free(); await page.setViewportSize({ width: 390, height: 844 }); await free(); await expect(tip).toBeVisible(); await mode('Simple');
    const again = () => page.evaluate(() => suite.hint('Tap the poster to change its words')); for (const b of [out, page.locator('.sf-grid')]) { await again(); await expect(tip).toBeVisible(); await b.tap(); await expect(tip).toBeHidden(); await b.tap(); } await end();
  });

  test('7: the tip is seen by who brings a font from fnt', async ({ browser }) => {
    const { page, end } = await open(browser, 'fnt'); await page.locator('.pass button', { hasText: 'Use in rstr' }).tap(); await expect(page.locator('.toast')).toContainText('is in use'); await expect(page.locator('.tip')).toBeVisible(); await end();
  });

  test('7: the tip covers nothing of the poster, in each format, Simple and Advanced, upright and on its side', async ({ browser }) => {
    const { page, h, mode, end } = await open(browser, 'rstr'), bad = [];
    for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1024, 768]]) { await page.setViewportSize({ width, height }); for (const m of ['Simple', 'Advanced']) { await mode(m); for (const f of await page.evaluate(() => suite.run.control('format').steps(suite.run.s, suite.run.n).map(q => q.name))) {
      await page.evaluate(f => { const r = suite.run, c = r.control('format'); r.put(s => c.set(s, c.steps(s, r.n).findIndex(q => q.name === f), r.n)); }, f); await h.drawn();
      const q = await page.evaluate(() => { suite.hint('Tap the poster to change its words'); const b = e => document.querySelector(e).getBoundingClientRect(), t = b('.tip'), p = b('.stage canvas'); return { over: t.left < p.right && t.right > p.left && t.top < p.bottom && t.bottom > p.top, off: t.left < 0 || t.top < 0 || t.right > innerWidth || t.bottom > innerHeight, shape: [t, p].map(r => [r.x, r.y, r.width, r.height].map(Math.round)) }; }); if (q.over || q.off) bad.push([width, m, f, q]);
    } } } expect(bad).toEqual([]); await end();
  });

  test('8: the view stands first on the strip, in every app that has views', async ({ browser }) => {
    const { page, go, end } = await open(browser, 'rstr'); let n = 0; for (const id of ALL) { await go(id); const [view, first] = await page.evaluate(() => [suite.m.views, suite.f.strip.words[0].k]); if (view) { n++; expect(first, id).toBe(view); } } expect(n).toBe(4); await end();
  });

  test('9: no view has the word of another control on the strip that is a number', async ({ browser }) => {
    const { page, go, end } = await open(browser, 'rdr'); await go('rdr'); expect(await page.evaluate(() => { const r = suite.run, v = r.control('view').steps(r.s, null).map(q => q.name); return [v, suite.f.strip.words.map(w => w.name).filter(n => v.includes(n))]; })).toEqual([['Radar', 'Pad', 'Bloom'], []]); await end();
  });

  test('10: a kept picture has an edge and the number of the strip, and those of rdr and grv differ; a poster has an edge', async ({ browser }) => {
    const { page, go, mode, end } = await open(browser, 'rstr'); await expect(page.locator('.stage canvas')).toHaveCSS('outline-style', 'solid');
    for (const id of ALL) {
      await go(id); await page.evaluate(() => { const r = suite.run; r.keep(); const c = suite.m.strip(r.s, false).map(k => r.control(k)).find(c => c.kind === 'range' || (c.kind === 'steps' && c.id !== suite.m.views && c.id !== 'show')); r.put(s => c.set(s, c.get(s, r.n) + 1, r.n)); r.keep(); }); await mode('Advanced'); await page.locator('.views button', { hasText: 'Kept' }).tap();
      await page.waitForFunction(() => document.querySelectorAll('.kept canvas[data-on]').length === 2); expect(await page.locator('.kept .one').evaluateAll(l => l.map(e => e.querySelector('b').textContent)), id).toEqual(['2', '1']); await expect(page.locator('.kept canvas').first()).toHaveCSS('outline-style', 'solid');
      if (['rdr', 'grv'].includes(id)) expect(await page.evaluate(() => { const [a, b] = [...document.querySelectorAll('.kept canvas')].map(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data); let n = 0, lit = 0; for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; if (a[i + 3]) lit++; } return n / (a.length / 4); }), id).toBeGreaterThan(.02);
      await mode('Simple');
    } await end();
  });

  test('10: on its side a figure at the edge of the strip is never cut, and the words fade where more follow', async ({ browser }) => {
    const { page, h, go, end } = await open(browser, 'fnt', [844, 390], { reducedMotion: 'reduce' }); await page.evaluate(() => { const f = CanvasRenderingContext2D.prototype.fillText; globalThis.drawn = []; CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...r) { if (this.canvas.closest?.('.sf-low .strip')) { const m = this.measureText(t); drawn.push([t, y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent, this.globalAlpha, this.textAlign]); } return f.call(this, t, x, y, ...r); }; }); const bad = [];
    for (const id of ALL) { await go(id); for (const k of await page.evaluate(() => suite.f.strip.words.filter(w => !w.pad && !w.block).map(w => w.k))) { await h.choose(k); bad.push(...await page.evaluate(id => { const s = suite.f.strip, w = s.word, real = w.get, out = []; for (let i = 0; i <= 12; i++) { const r = s.rng(w), v = Math.round(r.lo + (r.hi - r.lo) * i / 12); w.get = () => v; drawn = []; s.draw(); for (const [t, a, b, k, at] of drawn) if (at === 'center' && k > .02 && (a < -1 || b > s.L + 1)) out.push(`${id} ${w.name} ${v}: ${t}`); } w.get = real; return out; }, id)); } }
    expect([...new Set(bad)]).toEqual([]);
    await go('fnt'); await h.choose('weight'); const col = () => page.evaluate(() => { drawn = []; suite.f.strip.draw(); return drawn.filter(d => d[4] === 'right').map(d => [d[0], d[3]]); }), l = await col(); expect(l.at(-1)[1], 'more follows').toBeLessThan(.6); expect(l[0][1]).toBe(1); const n = await page.evaluate(() => suite.f.strip.words.at(-1).k); await h.choose(n); expect((await col()).at(-1)[1], 'the last word is whole').toBe(1); await end();
  });
});
