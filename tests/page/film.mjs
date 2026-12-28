// vdo. The themes of the real app, on its own engine: they move by themselves, hear another app, and go out as a film.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

test.describe('vdo', () => {
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  const open = async (browser, [width, height] = [412, 915], more = {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block', acceptDownloads: true, ...more }), page = await c.newPage(), bad = []; page.setDefaultTimeout(12000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(`${site.origin}/#rstr`); await page.waitForFunction(() => suite.run.settled);
    const h = await hand(page); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.n?.scene); return { page, h, main: page.locator('.sf-acts .main'), end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  const look = page => page.evaluate(() => { const c = suite.run.stage, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4 * 211) h = Math.imul(h ^ d[i] ^ d[i + 1] << 8 ^ d[i + 2] << 16, 16777619); return h; });
  const moves = async (page, why) => { const a = await look(page); await expect.poll(() => look(page), { message: why }).not.toBe(a); };
  const set = (page, id, to) => page.evaluate(([id, to]) => { const c = suite.run.control(id); suite.run.put(s => c.set(s, c.steps(s, null).findIndex(q => q.id === to), suite.run.n)); }, [id, to]);
  const loud = (page, id) => page.evaluate(id => suite.runs.get(id)?.m.sound.playing() ?? false, id);

  test('each theme moves by itself, drawn in a worker; Undo goes back through them', async ({ browser }) => {
    test.setTimeout(60000); const { page, h, main, end } = await open(browser); await expect(main).toHaveText('Stop'); const l = await page.evaluate(() => suite.run.control('theme').steps(suite.run.s, null).map(q => q.id)); const all = []; expect(l).toEqual(['swiss', 'phosphor', 'brutalist', 'liquid']);
    for (const id of l) { const n = await page.evaluate(() => film.stats.pictures), t0 = Date.now(); await set(page, 'theme', id); await page.waitForFunction(n => film.stats.pictures > n + 3, n); console.log(`vdo, ${id}: its first pictures after ${Date.now() - t0} ms`); await h.wait(900); const seen = await page.evaluate(() => { const c = suite.run.stage, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = {}; for (let i = 0; i < d.length; i += 4 * 97) { const k = [d[i] >> 5, d[i + 1] >> 5, d[i + 2] >> 5].join(); s[k] = (s[k] ?? 0) + 1; } return Object.entries(s).sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => q[0]).join(' '); }); expect(all, `${id} has a picture of its own`).not.toContain(seen); all.push(seen); expect(await h.colours(), id).toBeGreaterThan(1); await moves(page, id); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/film-${id}.png` }); }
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
    await set(page, 'show', 'poster'); await page.waitForFunction(() => mover.stats.hears); expect(await loud(page, 'esc')).toBe(true); await expect(main).toHaveText('Stop'); await set(page, 'show', 'film'); await page.waitForFunction(() => film.sounds.lent); expect(await loud(page, 'esc')).toBe(true);
    await main.tap(); expect(await loud(page, 'esc')).toBe(false); expect(await page.evaluate(() => film.sounds.lent)).toBe(false); await main.tap(); await page.waitForFunction(() => film.sounds.lent); await page.evaluate(() => suite.go('fnt')); await h.wait(300); expect(await loud(page, 'esc'), 'nobody hears it').toBe(false);
    // its own beat after the sound of another app: the audio of vdo itself is whole
    await page.evaluate(() => suite.go('vdo')); await set(page, 'source', 'beat'); await h.wait(400); if (await main.innerText() === 'Play') await main.tap(); await page.waitForFunction(() => film.stats.on === 'beat' && film.stats.ears.bass > .1); await main.tap(); await end();
  });

  test('what was made is there after a reload; a sound waits for a touch', async ({ browser }) => {
    const { page, h, main, end } = await open(browser); await set(page, 'theme', 'liquid'); await set(page, 'source', 'grv'); await h.choose('speed'); await h.swipe(80); await h.still(); await page.getByRole('button', { name: 'Keep' }).tap(); const was = await h.state(); await h.wait(600); await page.reload(); await page.waitForFunction(() => suite.run.n?.scene); expect(await h.state()).toEqual(was); expect(await page.evaluate(() => suite.run.kept.length)).toBe(1); expect(await loud(page, 'grv')).toBe(false); await end();
  });

  // Kept is chosen on the strip, and a tap on its number opens it again
  const small = page => page.evaluate(() => { const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 60; c.height = 80; g.imageSmoothingQuality = 'high'; g.drawImage(suite.run.stage, 0, 0, 60, 80); return [...g.getImageData(0, 0, 60, 80).data]; }), far = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
  /** With as many figures as Keep stores, and with equal pieces of the echo as one. */ const fine = o => { const f = JSON.parse(JSON.stringify(o), (_, v) => typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v), p = f?.past; if (p) { const all = p.row.flatMap((q, i) => Array(p.of[i]).fill(JSON.stringify(q))); p.row = all; delete p.of; } return f; };
  const again = async page => { const r = await page.locator('.strip-ruler').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  for (const id of ['swiss', 'phosphor', 'brutalist', 'liquid']) test(`Keep stores the moment of the film, ${id}: a kept one opens with the same picture, the second time too, while it runs, after Next and after a reload`, async ({ browser }) => {
    test.setTimeout(60000); const { page, h, main, end } = await open(browser), moment = () => page.evaluate(() => JSON.parse(JSON.stringify(film.moment))), from = () => page.evaluate(() => JSON.parse(JSON.stringify(suite.run.kept[0].film.from ?? null))), since = () => page.evaluate(() => film.moment.time - suite.run.kept[0].film.from.time);
    await set(page, 'theme', id); await page.evaluate(() => { film.next(); }); await h.wait(2200); await main.tap(); await h.wait(150); const was = await small(page), live = fine(await moment()); await page.getByRole('button', { name: 'Keep' }).tap(); const at = await from(); expect(fine(at), 'the moment is stored').toEqual(live);
    // the film runs on and stands somewhere else
    await main.tap(); await h.wait(1500); await main.tap(); await h.wait(150); const moved = far(await small(page), was); await h.choose('suite:kept'); await h.wait(250); expect(fine(await moment())).toEqual(live); const back = far(await small(page), was); console.log(`vdo, ${id}: the picture of a kept film differs by ${back.toFixed(2)}, the film that ran on by ${moved.toFixed(2)}; it takes ${await page.evaluate(() => JSON.stringify(suite.run.kept[0].film.from).length)} letters`); expect(back).toBeLessThan(.5); expect(moved).toBeGreaterThan(2); expect(JSON.stringify(at).length, 'Kept has room for many').toBeLessThan(4000);
    // the same one again, while the film runs: it begins there and goes on
    await main.tap(); await expect.poll(since, { timeout: 15000 }).toBeGreaterThan(1.2); const undo = await page.evaluate(() => suite.run.undo.length); await again(page); await h.still(); const t = await since(); expect(t, 'it is back').toBeLessThan(.9); expect(await page.evaluate(() => suite.run.undo.length), 'no step of undo').toBe(undo); await expect.poll(since, { message: 'it goes on' }).toBeGreaterThan(t); await expect(main).toHaveText('Stop');
    await page.getByRole('button', { name: 'Next' }).tap(); await h.wait(900); await main.tap(); await again(page); await h.still(); expect(fine(await moment()), 'after Next').toEqual(live);
    await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.reload(); await page.waitForFunction(() => suite.run.n?.scene); await main.tap(); await expect(main).toHaveText('Play'); await page.evaluate(() => suite.run.openKept(0)); await h.wait(200); expect(fine(await moment()), 'after a reload').toEqual(live); expect(far(await small(page), was), 'the picture after a reload').toBeLessThan(.5);
    // stored as the open one: a tap on its number brings the moment back, says nothing of Undo and makes no step of it
    await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.reload(); await page.waitForFunction(() => suite.run.n?.scene); await h.choose('suite:kept'); const steps = await page.evaluate(() => suite.run.undo.length); await expect.poll(since, { timeout: 15000 }).toBeGreaterThan(1.2); await again(page); await h.still(); expect(await since(), 'back again').toBeLessThan(.9); expect(await page.evaluate(() => suite.run.undo.length), 'no empty step').toBe(steps); await expect(page.locator('.toast')).not.toHaveText('Kept one opened. Undo goes back'); await end();
  });
  test('what was kept before the moment was stored opens as it did', async ({ browser }) => {
    const { page, h, main, end } = await open(browser); await set(page, 'theme', 'liquid'); await page.getByRole('button', { name: 'Keep' }).tap(); await page.evaluate(() => { dispatchEvent(new Event('pagehide')); const k = 'suite.v1.vdo', o = JSON.parse(localStorage.getItem(k)); for (const w of [...o.kept, o.s.work]) { delete w.film.from; delete w.poster.at; } localStorage.setItem(k, JSON.stringify(o)); addEventListener('pagehide', e => e.stopImmediatePropagation(), true); window.old = o; localStorage.setItem('old', JSON.stringify(o)); });
    await page.addInitScript(() => { const o = localStorage.getItem('old'); if (o) { localStorage.setItem('suite.v1.vdo', o); localStorage.removeItem('old'); } }); await page.reload(); await page.waitForFunction(() => suite.run.n?.scene);
    await set(page, 'theme', 'swiss'); await h.choose('suite:kept'); const w = (await h.state()).work.film; expect([w.theme, w.from]).toEqual(['liquid', null]); await expect(main).toHaveText('Stop'); await moves(page, 'it moves'); await end();
  });

  test('the export: a film with the live sound of rdr that a player opens', async ({ browser }) => {
    test.setTimeout(170000); const { page, h, main, end } = await open(browser); await set(page, 'source', 'rdr'); await set(page, 'format', '1:1'); // short and quick: the way is the same for each length, and a machine with no graphics card draws slowly
    await page.evaluate(() => suite.run.put(s => ({ work: { ...s.work, film: { ...s.work.film, speed: 100 } }, desk: { ...s.desk, film: { ...s.desk.film, seconds: 3, frames: 15 } } }))); await h.wait(400); if (await main.innerText() === 'Play') await main.tap(); await page.waitForFunction(() => film.sounds.lent); const t0 = Date.now();
    await page.locator('.sf-out').tap(); const come = page.waitForEvent('download', { timeout: 150000 }); await main.tap(); const file = await (await come).path(), data = readFileSync(file).toString('base64');
    const got = await page.evaluate(async data => { const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'video/mp4' })), v = document.createElement('video'); v.muted = true; v.src = u; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(v.error.message)); }); const s = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await (await fetch(u)).arrayBuffer()); let top = 0; for (const x of s.getChannelData(0)) top = Math.max(top, Math.abs(x)); return { w: v.videoWidth, h: v.videoHeight, long: v.duration, sound: s.duration, top }; }, data);
    console.log(`vdo: a film of ${got.long.toFixed(1)} s in ${((Date.now() - t0) / 1000).toFixed(0)} s`); expect([got.w, got.h]).toEqual([1080, 1080]); expect(got.long).toBeGreaterThan(2); expect(Math.abs(got.sound - got.long)).toBeLessThan(.25); expect(got.top).toBeGreaterThan(.02); await end();
  });

  // The limit of vdo, asked again in the suite: here its film is drawn from the suite's own bundle. Phosphor with a hard beat, the controls at their ends and, for each second film, all
  // effects at 100. A flash: the light of the picture, or of a quarter of it, goes up and down by a tenth and more. SEED=1000 takes other films.
  // In a round of their own (@light): with no graphics card they take every processor, and other tests beside them run out of their time. They measure no time, so they stand side by side.
  test.describe('side by side', () => { test.describe.configure({ mode: 'parallel' }); for (const part of [0, 1]) test(`Phosphor never flashes more than twice in a second, over several seeds, with all effects and without, part ${part + 1} @light`, async ({ browser }) => {
    test.setTimeout(150000); const { page, end } = await open(browser); await set(page, 'theme', 'phosphor'); const r = await page.evaluate(async ([part, more]) => {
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
  }); });

  for (const size of [[360, 640], [412, 915], [1180, 820]]) test(`${size.join(' x ')}: every button of the film is 44 px and on the screen, in all panels`, async ({ browser }) => {
    test.setTimeout(60000); const { page, h, end } = await open(browser, size), bad = [], look = async where => { bad.push(...(await page.evaluate(() => [...document.querySelectorAll('#app button, #app input')].filter(e => !e.closest('.strip-words') && e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map(e => [e.textContent || e.type, e.getBoundingClientRect(), e.tagName === 'BUTTON' ? e.scrollWidth - e.clientWidth : 0]).filter(([, r, o]) => r.width < 43.5 || r.height < 43.5 || r.left < -1 || r.right > innerWidth + 1 || o > 1).map(([n, r, o]) => `${n} ${Math.round(r.width)} x ${Math.round(r.height)}${o > 1 ? ' cut' : ''}`))).map(t => `${where}: ${t}`)); };
    await look('simple'); await page.getByRole('radio', { name: 'Advanced' }).tap(); for (const [s, tabs] of await page.evaluate(() => suite.m.sections.map(s => [s.name, s.tabs.filter(t => t.when?.(suite.run.s) ?? true).map(t => t.name)]))) for (const t of tabs) { await page.evaluate(([s, t]) => suite.f.open(s, t), [s, t]); await h.wait(60); await look(`${s}, ${t}`); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${size[0]}-adv-${s}-${t}.png` }); } expect(bad).toEqual([]); await end();
  });

  test('each length that vdo offers can be chosen, and the longest one goes on its way: how long it takes is said, and Cancel stops it', async ({ browser }) => {
    test.setTimeout(60000); const { page, h, end } = await open(browser); await page.waitForTimeout(500); const l = await page.evaluate(() => suite.run.control('seconds').steps(suite.run.s, null).map(q => q.name)); expect(l.slice(0, 4)).toEqual(['8 s', '15 s', '30 s', '60 s']);
    await page.getByRole('radio', { name: 'Advanced' }).tap(); const out = page.locator('.sf-out'), files = page.locator('.sheet .files'); await out.tap();
    for (const [i, name] of l.entries()) { await page.locator('.sheet').getByRole('radio', { name, exact: true }).tap(); expect(await page.evaluate(() => suite.run.control('seconds').get(suite.run.s))).toBe(i); await expect(files).toContainText(`-${name.endsWith('min') ? parseInt(name) * 60 : parseInt(name)}s.mp4`); }
    console.log(`vdo in the suite, lengths: ${l.join(', ')}; the longest is ${await files.innerText()}`); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/lengths.png` });
    await page.locator('.sheet .go .main').tap(); await expect(page.locator('.toast')).toHaveText(/^Making \d+ %, \d+ (s|min) to go$/, { timeout: 40000 }); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/to-go.png` }); await expect(out).toHaveText('Cancel'); await out.tap({ timeout: 40000 }); await expect(page.locator('.toast')).toHaveText('Stopped: no file was made'); await h.wait(100); await end();
  });

  /** Share in a browser whose share sheet ends with each of `ends`, one after the other: the name of an error, or '' when it was shared. */
  const sharing = async (browser, ends, by) => {
    const o = await open(browser, [390, 844]), { page } = o; if (by) { await page.evaluate(id => suite.go(id), by); await page.waitForFunction(id => suite.run.m.id === id, by); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.n?.scene); } await page.evaluate(ends => { globalThis.made = 0; globalThis.sent = []; navigator.canShare = () => true; navigator.share = async ({ files }) => { sent.push(files[0].name); const e = ends.shift(); if (e) throw new DOMException('', e); }; suite.run.make = async () => { made++; return [{ name: 'film.mp4', type: 'video/mp4', bytes: new Blob([new Uint8Array(5000)]) }]; }; }, ends);
    await page.getByRole('radio', { name: 'Advanced' }).tap(); await page.locator('.sf-out').tap(); return { ...o, toast: page.locator('.toast'), share: page.locator('.sheet .go').getByRole('button', { name: 'Share' }), count: () => page.evaluate(() => [made, sent.length]) };
  };
  test('a share sheet that was closed: the film is not lost, the next tap opens the sheet with it again', async ({ browser }) => {
    const { share, count, end } = await sharing(browser, ['AbortError', 'AbortError', '']); await share.tap(); await expect.poll(count).toEqual([1, 1]); await share.tap(); await expect.poll(count, 'it was made once').toEqual([1, 2]); await share.tap(); await expect.poll(count).toEqual([1, 3]); await share.tap(); await expect.poll(count, 'it was shared: the next one is a new one').toEqual([2, 4]); await end();
  });
  test('a film that waits for Share goes out only while all that made it is as it was; a second tap while the sheet is open says nothing', async ({ browser }) => {
    const { page, share, count, toast, end } = await sharing(browser, Array(9).fill('AbortError'), 'rdr'); const tap = async (n, why) => { await share.tap(); await expect.poll(count, why).toEqual(n); };
    await tap([1, 1], 'made'); await tap([1, 2], 'the same'); await page.evaluate(() => suite.run.put(s => ({ ...s, desk: { ...s.desk, poster: { ...s.desk.poster, frames: 60 } } }))); await tap([2, 3], 'other frames');
    await page.evaluate(() => { suite.run.put(s => ({ ...s, work: { ...s.work, film: { ...s.work.film, source: 'mic' }, lent: 'rdr' } })); }); await tap([3, 4], 'another app is heard');
    await page.evaluate(() => { const r = suite.runs.get('rdr'); r.s = { ...r.s, work: { ...r.s.work, changed: 1 } }; }); await tap([4, 5], 'that app plays something else');
    await page.evaluate(() => { navigator.share = async () => { sent.push(''); throw new DOMException('', 'InvalidStateError'); }; suite.say(''); }); await tap([4, 6], 'the sheet is open'); expect(await toast.innerText()).not.toContain('did not work'); await tap([4, 7], 'and the film stays'); await end();
  });
  test('a browser that refuses to share a large film: the film is saved, not thrown away; another error is said', async ({ browser }) => {
    const { page, share, count, toast, end } = await sharing(browser, ['NotAllowedError', 'NotAllowedError', 'DataError']); await share.tap(); await expect(toast).toHaveText('Ready. Tap Share again');
    const come = page.waitForEvent('download'); await share.tap(); expect((await come).suggestedFilename()).toBe('film.mp4'); await expect(toast).toHaveText('Saved: film.mp4'); expect(await count()).toEqual([1, 2]); await share.tap(); await expect(toast).toHaveText('That did not work'); await end();
  });
  for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1024, 768]]) test(`how long an export takes stands on one line, also at its longest, and inside its part of the page: ${width} x ${height}`, async ({ browser }) => {
    const { page, end } = await open(browser, [width, height]); for (const mode of ['Simple', 'Advanced']) {
      await page.getByRole('radio', { name: mode }).tap(); for (const left of [98, 290, 599940]) {
        const r = await page.evaluate(async left => { const now = performance.now.bind(performance); let more = 0; performance.now = () => now() + more; suite.run.make = async tell => { more = 990000; tell(990000, 990000 + left * 1000); return []; }; await suite.files(); performance.now = now; const t = document.querySelector('.toast'), q = document.createRange(); q.selectNodeContents(t); const b = t.getBoundingClientRect(), hand = document.querySelector('.sf-hand').getBoundingClientRect(), side = suite.f.strip.V; return { text: t.textContent, lines: new Set([...q.getClientRects()].map(x => Math.round(x.y))).size, left: b.x, right: b.right, end: side ? hand.x : innerWidth }; }, left);
        expect(r.text).toMatch(left < 100 ? / s to go$/ : / min to go$/); expect(r.lines, `${mode}: ${r.text}`).toBe(1); expect(r.left).toBeGreaterThanOrEqual(0); expect(r.right, `${mode}: ${r.text}`).toBeLessThanOrEqual(r.end);
      }
    } await end();
  });
  test('what takes minutes is said in minutes', async ({ browser }) => {
    const { page, end } = await open(browser), said = left => page.evaluate(async left => { const now = performance.now.bind(performance); let more = 0; performance.now = () => now() + more; suite.run.make = async tell => { more = 10000; tell(10000, 10000 + left * 1000); return []; }; await suite.files(); performance.now = now; return document.querySelector('.toast').textContent; }, left);
    expect(await said(50)).toMatch(/^Making 17 %, 5\d s to go$/); expect(await said(290)).toMatch(/^Making 3 %, 5 min to go$/); await end();
  });
});
