// The desktop: 1024, 1440 and 1920 px, by mouse and by keys, with no touch. The picture is large and the hand beside it, at one place in all six apps; every page is whole, no text is
// under 14 px, and what a finger holds or drags the mouse and the keys do too.
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

test.describe('the desktop', { tag: '@second' }, () => { test.describe.configure({ mode: 'parallel' });
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  const ALL = ['rstr', 'fnt', 'esc', 'rdr', 'grv', 'vdo'], SIZES = [[1024, 768], [1440, 900], [1920, 1080]];
  const open = async (browser, id, [width, height]) => {
    const c = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark', serviceWorkers: 'block', reducedMotion: 'reduce' }), page = await c.newPage(), bad = []; page.setDefaultTimeout(9000); page.on('pageerror', e => bad.push(e.stack)); await same(page);
    // each word that is drawn on a canvas of the page, by the size at which it is seen. What a picture of the work says is the work: rstr and fnt draw theirs in a worker
    await page.addInitScript(() => { globalThis.small = new Set(); const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { const c = this.canvas, k = c.isConnected && c.closest('.stage, .strip, .sf-body') && c.height && c.getBoundingClientRect().height / c.height, z = k && parseFloat(this.font.match(/([\d.]+)px/)[1]) * Math.hypot(this.getTransform().c, this.getTransform().d) * k; if (z && z < 13.9 && String(t).trim()) small.add(`"${t}" is drawn with ${z.toFixed(1)} px`); return f.call(this, t, ...a); }; });
    await page.goto(`${site.origin}/#${id}`); await page.waitForFunction(() => globalThis.suite?.run?.settled); const h = await hand(page);
    /** What is wrong on the page as it stands. */
    const look = async where => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); bad.push(...(await page.evaluate(() => {
      const l = [...small]; small.clear(); for (const e of document.querySelectorAll('body *')) {
        const s = getComputedStyle(e); if (e.closest('.strip-words, .sr') || s.visibility === 'hidden' || !e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const r = e.getBoundingClientRect(), t = `"${e.textContent.trim().slice(0, 24)}"`; if (parseFloat(s.fontSize) < 14) l.push(`${t} has ${s.fontSize}`); if (r.left < -.5 || r.right > innerWidth + .5) l.push(`${t} is outside`);
        const b = e.closest('button'); if (e.scrollWidth - e.clientWidth > 1 && s.display !== 'inline') l.push(`${t} is cut`); else if (b && (r.left < b.getBoundingClientRect().left - .5 || r.right > b.getBoundingClientRect().right + .5)) l.push(`${t} is wider than its key`);
      }
      if (suite.root.scrollTop || suite.root.scrollLeft) l.push(`the frame has moved by ${suite.root.scrollTop} px`); return l;
    })).map(x => `${where}: ${x}`)); };
    return { page, h, look, bad, go: async id => { await page.evaluate(id => suite.go(id), id); await page.waitForFunction(() => suite.run.settled); }, mode: m => page.getByRole('radio', { name: m, exact: true }).click(), box: q => page.locator(q).first().boundingBox(), end: async () => { expect([...new Set(bad)]).toEqual([]); await c.close(); } };
  };
  /** All that the fingers do on the picture, as the app hears it. */
  const spy = page => page.evaluate(() => { globalThis.did = []; const t = suite.m.work.touch; for (const k of ['down', 'move', 'up']) { const f = t[k]; t[k] = function (...a) { did.push(k); return f.apply(this, a); }; } }), did = page => page.evaluate(() => [...new Set(did.splice(0))].join(' '));

  for (const size of SIZES) test(`${size[0]}: the picture is large, the hand and each key stand at one place in all six, no text is under 14 px`, async ({ browser }) => {
    test.setTimeout(90000); const { page, look, go, mode, box, end } = await open(browser, 'rstr', size), places = { simple: new Set(), advanced: new Set() };
    const stand = async m => places[m].add(JSON.stringify(await page.evaluate(m => ['.sf-hand', '.sf-switch', '.sf-name', '.sf-grid', '.sf-acts .main', '.sf-acts [data-name=Undo]', '.sf-acts [data-name=keep]', ...(m === 'simple' ? ['.pass .square', '.strip'] : ['.views', '.sf-sections', '.sf-panel'])].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [q, Math.round(r.x), Math.round(r.y), Math.round(r.width), q === '.sf-sections' ? 0 : Math.round(r.height)]; }), m)));
    for (const id of ALL) {
      await go(id); await stand('simple'); const s = await box('.stage'), p = await box('.stage canvas'), hand = await box('.sf-hand'); expect(s.width / size[0], `${id}: the picture has the room`).toBeGreaterThan(.66); expect(p.height / s.height, `${id}: from top to bottom, or from side to side`).toBeGreaterThan(p.width / s.width > .9 ? .3 : .9); expect(hand.x, 'beside it').toBe(s.x + s.width); expect(hand.width).toBeLessThanOrEqual(480);
      // each thing that the strip sets, drawn as it stands
      await page.evaluate(() => { const s = suite.f.strip, was = s.cur; s.words.forEach((_, i) => { s.pos = s.cur = i; s.draw(); }); s.pos = s.cur = was; s.draw(); }); await look(`${id}, Simple`);
      // the picture a second time, over the words and on none of them
      for (const k of await page.evaluate(() => suite.f.strip.words.map(w => w.k).filter(k => suite.m.work.small?.includes(k)))) { await page.evaluate(k => suite.f.strip.choose(k), k); await page.waitForFunction(() => !suite.f.strip.busy); const a = await box('.small'), w = await box('.sf-low .strip-words button'); expect(a.height, `${id}, ${k}`).toBeGreaterThan(80); expect(a.y + a.height, `${id}, ${k}: over the first word`).toBeLessThanOrEqual(w.y + 1); }
      if (await page.locator('.sf-out').isVisible()) { await page.locator('.sf-out').click(); await look(`${id}, Export`); await page.locator('.sf-out').click(); } await page.locator('.sf-acts [data-name=keep]').click();
      await mode('Advanced'); await stand('advanced'); for (const n of await page.evaluate(() => suite.m.sections.map(s => s.name))) { const b = page.locator(`.sf-sections [data-name="${n}"]`); if (await b.getAttribute('aria-expanded') !== 'true') await b.click(); await page.evaluate(() => { document.querySelectorAll('.rest').forEach(d => { d.open = true; }); }); await look(`${id}, ${n}`); }
      // the other views; a word that comes lies on none of their names
      for (const b of await page.locator('.views button:not([data-name=alone])').all()) if (await b.textContent() !== 'Full') { await b.click(); await look(`${id}, ${await b.textContent()}`); } const said = async () => { await page.evaluate(() => suite.say('Kept')); const t = await box('.toast'), v = await box('.views'); expect(t.y).toBeGreaterThanOrEqual(v.y + v.height); return t; }, foot = await said(), drop = await box('.drop'); expect(foot.y, 'Kept: on no key').toBeGreaterThan(drop.y + drop.height); await page.locator('.views button').first().click(); await said();
      if (id === 'vdo') { const c = await box('.stage canvas'), q = await box('.stage ~ .square'), right = c.x + c.width - q.x - q.width; expect(right, 'the key lies on the picture').toBeGreaterThan(8); expect(Math.abs(right - (c.y + c.height - q.y - q.height)), 'as far from both its edges').toBeLessThan(1.5); }
      await page.locator('.sf-grid').click(); await look(`${id}, the switch of apps`); await page.keyboard.press('Escape'); if (await page.locator('.sf-out').isVisible()) { await page.locator('.sf-out').click(); await look(`${id}, Export in Advanced`); await page.keyboard.press('Escape'); } await mode('Simple');
    }
    expect([...places.simple], 'one place in Simple').toHaveLength(1); expect([...places.advanced], 'one place in Advanced').toHaveLength(1); await end();
  });

  test('the mouse: it drags the strip and its words, a slider and what is played; the right button does nothing', async ({ browser }) => {
    test.setTimeout(60000); const { page, h, go, mode, box, end } = await open(browser, 'rstr', SIZES[1]), mid = async q => { const b = await box(q); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const drag = async (q, dx, dy, button = 'left') => { const [x, y] = await mid(q); await page.mouse.move(x, y); await page.mouse.down({ button }); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.waitForTimeout(120); await page.mouse.up({ button }); await h.still(); }, state = async () => JSON.stringify((await h.state()).work);
    await h.choose('format'); await h.drawn(); const v = (await h.word()).v, was = await state(), u = await page.evaluate(() => suite.f.strip.word.unit); await drag('.strip-ruler', 0, v ? -u : u, 'right'); expect(await state(), 'right button, the strip').toBe(was); await drag('.strip-words', 0, -96, 'right'); expect((await h.word()).k, 'right button, the words').toBe('format');
    await drag('.strip-ruler', 0, v ? -u : u); expect(Math.abs((await h.word()).v - v)).toBe(1); await drag('.strip-words', 0, -56); expect((await h.word()).k).not.toBe('format');
    await go('fnt'); await mode('Advanced'); const w = page.locator('[data-control=weight] input'), n = +await w.inputValue(), b = await w.boundingBox(); await page.mouse.move(b.x + b.width * .3, b.y + 22); await page.mouse.down(); await page.mouse.move(b.x + b.width * .8, b.y + 22, { steps: 6 }); await page.mouse.up(); expect(Math.abs(+await w.inputValue() - n)).toBeGreaterThan(10); await mode('Simple');
    // what is held, before the first Play too: the pan of esc, the pad of rdr, the lanes of grv
    for (const [id, view] of [['esc', 'play'], ['rdr', 'pad'], ['grv', 'harmony']]) {
      await go(id); await page.evaluate(v => { const c = suite.run.control(suite.m.views), i = c.steps(suite.run.s, suite.run.n).findIndex(q => q.id === v); suite.run.put(s => c.set(s, i, suite.run.n)); }, view); await page.waitForFunction(() => suite.run.settled && suite.m.work.touch.on(suite.run.s)); await spy(page);
      await drag('.stage canvas', 60, 40, 'right'); expect(await did(page), `${id}: right button`).toBe(''); await drag('.stage canvas', 60, 40); expect(await did(page), `${id}: held and drawn along`).toBe('down move up');
      await page.locator('.stage canvas').focus(); await page.keyboard.down('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.up('Enter'); expect(await did(page), `${id}: the same by keys`).toBe('down move up');
    }
    // Latch keeps the note, also before the first Play
    await page.evaluate(() => suite.run.put(s => ({ ...s, desk: { ...s.desk, latch: true } }))); await drag('.stage canvas', 0, 20); expect(await page.evaluate(() => suite.run.s.work.song.sections.filter(q => q.harmony).length)).toBe(1); await end();
  });

  test('the keys: each button is reached with Tab, a playing surface is played, and Escape in Advanced keeps the focus', async ({ browser }) => {
    test.setTimeout(90000); const { page, h, go, mode, end } = await open(browser, 'rstr', SIZES[1]);
    for (const id of ALL) { await go(id); for (const m of ['Simple', 'Advanced']) {
      await mode(m); await page.evaluate(() => { document.activeElement?.blur(); document.querySelectorAll('[data-was]').forEach(e => e.removeAttribute('data-was')); addEventListener('focusin', globalThis.mark ??= e => { e.target.dataset.was = '1'; }); }); await page.locator('.sf-switch [aria-checked=true]').focus(); for (let i = 0; i < 90; i++) await page.keyboard.press('Tab');
      expect(await page.evaluate(() => [...document.querySelectorAll('#app button, #app input, #app .strip-ruler, #app canvas.surface, #app summary')].filter(e => !e.disabled && e.tabIndex >= 0 && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[inert]') && !e.dataset.was).map(e => e.getAttribute('aria-label') || e.textContent || e.className)), `${id}, ${m}: not reached`).toEqual([]);
    } await mode('Simple'); }
    // a surface on the strip: the notes of grv. The mark is drawn, Enter holds a note, the arrows lead it, and it ends when the key goes up or the focus goes away; the mouse takes the mark away
    await go('grv'); await h.choose('notes'); await page.evaluate(() => { globalThis.did = []; const p = suite.f.strip.word.pad; for (const k of ['down', 'move', 'up']) { const f = p[k]; p[k] = (...a) => { did.push(k); return f.apply(p, a); }; } }); const rule = page.locator('.sf-low .strip-ruler'); await rule.focus(); await page.keyboard.press('ArrowUp'); expect(await did(page), 'the mark alone sounds nothing').toBe('');
    await page.keyboard.down('Enter'); await page.keyboard.press('ArrowUp'); await page.keyboard.up('Enter'); expect(await did(page)).toBe('down move up'); await page.keyboard.down(' '); await page.locator('.sf-acts .main').focus(); expect(await did(page), 'the focus goes away').toBe('down up'); expect(await page.evaluate(() => suite.f.strip.busy)).toBe(false); await page.keyboard.up(' '); await rule.focus(); await page.keyboard.press('ArrowUp'); expect(await page.evaluate(() => !!suite.f.strip.key)).toBe(true); await rule.click(); expect(await page.evaluate(() => !!suite.f.strip.key)).toBe(false);
    // a surface in a panel
    await mode('Advanced'); const at = await page.evaluate(() => { for (const s of suite.m.sections) for (const t of s.tabs) for (const id of t.controls) { const c = suite.run.control(id); if (c?.kind === 'surface' && c.move && suite.run.there(c)) { globalThis.did = []; for (const k of ['down', 'move', 'up']) { const f = c[k]; c[k] = (...a) => { did.push(k); return f.apply(c, a); }; } suite.f.open(s.name, t.name); return id; } } }); const cv = page.locator(`[data-control="${at}"] canvas.surface`); await cv.scrollIntoViewIfNeeded(); await cv.focus(); await page.keyboard.down('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.up('Enter'); expect(await did(page), at).toBe('down move up'); expect(await page.evaluate(() => document.activeElement.className), 'it keeps the focus').toBe('surface');
    const sec = page.locator('.sf-sections button').nth(1); await sec.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Escape'); expect(await page.evaluate(() => document.activeElement.closest('.sf-sections') !== null)).toBe(true); await expect(page.locator('.sf-panel')).toHaveCount(1); await end();
  });

  test('Play on a desktop: no text under 14 px, each key whole and free, with one screen and with two', async ({ browser }) => {
    test.setTimeout(60000); const { page, look, bad, end } = await open(browser, 'vdo', SIZES[1]); await page.locator('[data-name=alone]').click(); await page.waitForFunction(() => pads.play.film?.stats.shown > 1); await page.evaluate(() => { pads.play.idle = () => false; }); await look('Play'); await page.locator('.play-theme').click(); await look('the themes'); await page.locator('.play-theme').click(); await page.locator('.play-sign').click(); await look('the tempo');
    for (const size of [...SIZES, [740, 360]]) { await page.setViewportSize({ width: size[0], height: size[1] }); if (size === SIZES[0]) await Promise.all([page.context().waitForEvent('page'), page.locator('.play-out').click()]); await expect(page.locator('.play')).toHaveClass(/desk/); /* the layout follows the window with the next frame, and that can be late */ await page.waitForFunction(() => { const c = document.querySelector('.play').classList; return c.contains('lies') && c.contains('tight') === innerWidth < 752; }); if (size[0] >= 900) await look(`the desk, ${size[0]}`);
      bad.push(...await page.evaluate(() => [...document.querySelectorAll('.play button')].filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden').flatMap(b => { const q = b.getBoundingClientRect(), at = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return Math.min(q.width, q.height) < 44 || q.right > innerWidth + .5 || q.bottom > innerHeight + .5 || b.scrollWidth > b.clientWidth + 1 || !b.contains(at) ? [`${innerWidth}: ${b.textContent} ${Math.round(q.width)}x${Math.round(q.height)} at ${Math.round(q.x)}, ${Math.round(q.y)}`] : []; }))); } await end();
  });

  for (const size of [[390, 844], [899, 800]]) test(`${size[0]}: below 900 px the sizes and places are the old ones`, async ({ browser }) => {
    const { page, mode, go, end } = await open(browser, 'esc', size), read = l => page.evaluate(l => l.map(([q, k]) => getComputedStyle(document.querySelector(q))[k]), l); expect(await page.evaluate(() => [suite.root.dataset.side, suite.f.strip.V])).toEqual(['no', false]); await expect(page.locator('.sf-out')).toHaveCSS('display', 'none');
    await mode('Advanced'); expect(await read([['.hint', 'fontSize'], ['.sf-sections button', 'fontSize'], ['.sf-body', 'position'], ['.sf-body', 'padding']])).toEqual(['13px', '13px', 'static', '4px 14px 10px']); await page.locator('.sf-grid').click(); expect(await read([['.apps small', 'fontSize'], ['.sheet .files', 'fontSize']])).toEqual(['13px', '11.5px']); await page.keyboard.press('Escape'); await go('vdo'); expect(await read([['.square', 'margin']])).toEqual(['-72px 18px 16px 0px']); await end();
  });
});
