// vdo. The themes of the real app, on its own engine: they move by themselves, hear another app, and go out as a film.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

test.describe('vdo', () => {
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  const open = async (browser, [width, height] = [412, 915], more = {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block', acceptDownloads: true, ...more }), page = await c.newPage(), bad = []; page.setDefaultTimeout(12000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(site.origin); await page.waitForFunction(() => suite.run.settled);
    const h = await hand(page); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.n?.scene); return { page, h, main: page.locator('.sf-acts .main'), end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  const look = page => page.evaluate(() => { const c = suite.run.stage, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4 * 211) h = Math.imul(h ^ d[i] ^ d[i + 1] << 8 ^ d[i + 2] << 16, 16777619); return h; });
  const moves = async (page, why) => { const a = await look(page); await expect.poll(() => look(page), { message: why }).not.toBe(a); };
  const set = (page, id, to) => page.evaluate(([id, to]) => { const c = suite.run.control(id); suite.run.put(s => c.set(s, c.steps(s, null).findIndex(q => q.id === to), suite.run.n)); }, [id, to]);
  const loud = (page, id) => page.evaluate(id => suite.runs.get(id)?.m.sound.playing() ?? false, id);

  test('each theme moves by itself, drawn in a worker; Undo goes back through them', async ({ browser }) => {
    test.setTimeout(60000); const { page, h, main, end } = await open(browser); await expect(main).toHaveText('Stop'); const l = await page.evaluate(() => suite.run.control('theme').steps(suite.run.s, null).map(q => q.id)); const all = []; expect(l).toEqual(['poster', 'swiss', 'phosphor', 'brutalist', 'liquid']);
    for (const id of l.slice(1)) { const n = await page.evaluate(() => film.stats.pictures), t0 = Date.now(); await set(page, 'theme', id); await page.waitForFunction(n => film.stats.pictures > n + 3, n); console.log(`vdo, ${id}: its first pictures after ${Date.now() - t0} ms`); await h.wait(900); const seen = await page.evaluate(() => { const c = suite.run.stage, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = {}; for (let i = 0; i < d.length; i += 4 * 97) { const k = [d[i] >> 5, d[i + 1] >> 5, d[i + 2] >> 5].join(); s[k] = (s[k] ?? 0) + 1; } return Object.entries(s).sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => q[0]).join(' '); }); expect(all, `${id} has a picture of its own`).not.toContain(seen); all.push(seen); expect(await h.colours(), id).toBeGreaterThan(1); await moves(page, id); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/film-${id}.png` }); }
    await page.getByRole('button', { name: 'Undo' }).tap(); expect((await h.state()).work.film.theme).toBe('brutalist'); const call = (await h.state()).work.film.call; await page.getByRole('button', { name: 'Next' }).tap(); expect((await h.state()).work.film.call).toBe(call + 1);
    await main.tap(); await expect(main).toHaveText('Play'); await h.wait(300); const still = await look(page); await h.wait(400); expect(await look(page)).toBe(still); await end();
  });

  test('the sound of another app drives it: the sound plays on only while it is heard, and goes with the person from theme to theme', async ({ browser }) => {
    test.setTimeout(60000); const { page, h, main, end } = await open(browser); await main.tap();
    for (const id of ['rdr', 'grv', 'esc']) { await set(page, 'source', id); if (await main.innerText() === 'Play') await main.tap(); await page.waitForFunction(id => suite.runs.get(id)?.m.sound.playing() && film.sounds.lent && film.stats.ears.bass + film.stats.ears.middle > .1, id); await moves(page, id); }
    expect([await loud(page, 'rdr'), await loud(page, 'grv')], 'one at a time').toEqual([false, false]); await expect(page.locator('.note')).toBeHidden();
    // to that app and back
    await page.evaluate(() => suite.go('esc')); await h.wait(300); expect(await loud(page, 'esc'), 'in front').toBe(true); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => film.sounds.lent); await expect(main).toHaveText('Stop');
    // to the poster and back: the same sound, without a gap
    await set(page, 'theme', 'poster'); await page.waitForFunction(() => mover.stats.hears); expect(await loud(page, 'esc')).toBe(true); await expect(main).toHaveText('Stop'); await set(page, 'theme', 'liquid'); await page.waitForFunction(() => film.sounds.lent); expect(await loud(page, 'esc')).toBe(true);
    await main.tap(); expect(await loud(page, 'esc')).toBe(false); expect(await page.evaluate(() => film.sounds.lent)).toBe(false); await main.tap(); await page.waitForFunction(() => film.sounds.lent); await page.evaluate(() => suite.go('fnt')); await h.wait(300); expect(await loud(page, 'esc'), 'nobody hears it').toBe(false);
    // its own beat after the sound of another app: the audio of vdo itself is whole
    await page.evaluate(() => suite.go('vdo')); await set(page, 'source', 'beat'); await h.wait(400); if (await main.innerText() === 'Play') await main.tap(); await page.waitForFunction(() => film.stats.on === 'beat' && film.stats.ears.bass > .1); await main.tap(); await end();
  });

  test('what was made is there after a reload; a sound waits for a touch', async ({ browser }) => {
    const { page, h, main, end } = await open(browser); await set(page, 'theme', 'liquid'); await set(page, 'source', 'grv'); await h.choose('speed'); await h.swipe(80); await h.still(); await page.getByRole('button', { name: 'Keep' }).tap(); const was = await h.state(); await h.wait(600); await page.reload(); await page.waitForFunction(() => suite.run.n?.scene); expect(await h.state()).toEqual(was); expect(await page.evaluate(() => suite.run.kept.length)).toBe(1); expect(await loud(page, 'grv')).toBe(false); await end();
  });

  test('the export: a film with the live sound of rdr that a player opens', async ({ browser }) => {
    test.setTimeout(170000); const { page, h, main, end } = await open(browser); await set(page, 'source', 'rdr'); await set(page, 'format', '1:1'); // short and quick: the way is the same for each length, and a machine with no graphics card draws slowly
    await page.evaluate(() => suite.run.put(s => ({ work: { ...s.work, film: { ...s.work.film, speed: 100 } }, desk: { ...s.desk, film: { ...s.desk.film, seconds: 3, frames: 15 } } }))); await h.wait(400); if (await main.innerText() === 'Play') await main.tap(); await page.waitForFunction(() => film.sounds.lent); const t0 = Date.now();
    await page.locator('.sf-out').tap(); const come = page.waitForEvent('download', { timeout: 150000 }); await main.tap(); const file = await (await come).path(), data = readFileSync(file).toString('base64');
    const got = await page.evaluate(async data => { const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'video/mp4' })), v = document.createElement('video'); v.muted = true; v.src = u; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(v.error.message)); }); const s = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await (await fetch(u)).arrayBuffer()); let top = 0; for (const x of s.getChannelData(0)) top = Math.max(top, Math.abs(x)); return { w: v.videoWidth, h: v.videoHeight, long: v.duration, sound: s.duration, top }; }, data);
    console.log(`vdo: a film of ${got.long.toFixed(1)} s in ${((Date.now() - t0) / 1000).toFixed(0)} s`); expect([got.w, got.h]).toEqual([1080, 1080]); expect(got.long).toBeGreaterThan(2); expect(Math.abs(got.sound - got.long)).toBeLessThan(.25); expect(got.top).toBeGreaterThan(.02); await end();
  });

  for (const size of [[360, 640], [412, 915], [1180, 820]]) test(`${size.join(' x ')}: every button of the film is 44 px and on the screen, in all panels`, async ({ browser }) => {
    test.setTimeout(60000); const { page, h, end } = await open(browser, size), bad = [], look = async where => { bad.push(...(await page.evaluate(() => [...document.querySelectorAll('#app button, #app input')].filter(e => !e.closest('.strip-words') && e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map(e => [e.textContent || e.type, e.getBoundingClientRect(), e.tagName === 'BUTTON' ? e.scrollWidth - e.clientWidth : 0]).filter(([, r, o]) => r.width < 43.5 || r.height < 43.5 || r.left < -1 || r.right > innerWidth + 1 || o > 1).map(([n, r, o]) => `${n} ${Math.round(r.width)} x ${Math.round(r.height)}${o > 1 ? ' cut' : ''}`))).map(t => `${where}: ${t}`)); };
    await look('simple'); await page.getByRole('radio', { name: 'Advanced' }).tap(); for (const [s, tabs] of await page.evaluate(() => suite.m.sections.map(s => [s.name, s.tabs.filter(t => t.when?.(suite.run.s) ?? true).map(t => t.name)]))) for (const t of tabs) { await page.evaluate(([s, t]) => suite.f.open(s, t), [s, t]); await h.wait(60); await look(`${s}, ${t}`); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${size[0]}-adv-${s}-${t}.png` }); } expect(bad).toEqual([]); await end();
  });
});
