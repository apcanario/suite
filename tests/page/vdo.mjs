// vdo. The theme Poster, which only the suite has: a poster of rstr moves with the sound of another app, and goes out as a film.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { hand, same } from './hand.mjs';

test.describe('vdo, Poster', () => {
  let site; test.beforeAll(async () => { site = await serve('dist'); }); test.afterAll(() => site?.close());
  const open = async (browser, [width, height] = [390, 844], more = {}) => {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block', acceptDownloads: true, ...more }), page = await c.newPage(), bad = []; page.setDefaultTimeout(9000); page.on('pageerror', e => bad.push(e.message)); await same(page); await page.goto(`${site.origin}/#rstr`); await page.waitForFunction(() => suite.run.settled);
    const h = await hand(page), here = () => page.waitForFunction(() => suite.run.m.id === 'vdo' && suite.run.n?.ready); await page.evaluate(() => { suite.go('vdo'); suite.run.put(s => ({ ...s, work: { ...s.work, show: 'poster', poster: { ...s.work.poster, source: 'rdr' } } })); suite.run.undo.length = 0; }); await here(); return { page, h, here, main: page.locator('.sf-acts .main'), end: async () => { expect(bad).toEqual([]); await c.close(); } };
  };
  /** The picture as a few numbers. */
  const look = page => page.evaluate(() => { const c = suite.run.stage, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4 * 211) h = Math.imul(h ^ d[i] ^ d[i + 1] << 8 ^ d[i + 2] << 16, 16777619); return h; });

  test('it opens with the poster of rstr; Play starts the film and the sound; the sound plays on only while it is heard', async ({ browser }) => {
    const { page, h, here, main, end } = await open(browser); expect(await page.evaluate(() => JSON.stringify(suite.run.s.work.poster.poster) === JSON.stringify(suite.runs.get('rstr').s.work)), 'the present poster').toBe(true);
    await expect(main).toHaveText('Play'); const still = await look(page); await main.tap(); await expect(main).toHaveText('Stop'); await page.waitForFunction(() => mover.stats.hears && mover.stats.known && mover.stats.ears.all > .1); await h.wait(700); const a = await look(page); await h.wait(900); expect(a).not.toBe(still); expect(await look(page), 'it moves').not.toBe(a);
    const loud = id => page.evaluate(id => suite.runs.get(id)?.m.sound.playing() ?? false, id); expect(await loud('rdr')).toBe(true);
    // to rdr and back: the sound does not stop, and the film goes on with it
    await page.evaluate(() => suite.go('rdr')); await h.wait(300); expect(await loud('rdr'), 'rdr in front').toBe(true); await page.evaluate(() => suite.go('vdo')); await here(); expect(await loud('rdr')).toBe(true); await expect(main).toHaveText('Stop');
    await page.evaluate(() => suite.go('fnt')); await h.wait(300); expect(await loud('rdr'), 'nobody hears it').toBe(false); await page.evaluate(() => suite.go('vdo')); await here(); await expect(main).toHaveText('Play'); await main.tap(); expect(await loud('rdr')).toBe(true);
    // another sound: the old one stops, the new one starts when the strip rests
    for (const id of ['grv', 'esc']) { await page.evaluate(id => suite.run.put(s => ({ ...s, work: { ...s.work, poster: { ...s.work.poster, source: id } } })), id); await expect.poll(() => loud(id)).toBe(true); await page.waitForFunction(() => mover.stats.hears && mover.stats.ears.all > .05); } expect(await loud('rdr')).toBe(false); expect(await loud('grv')).toBe(false);
    await main.tap(); expect(await loud('esc')).toBe(false); await expect(main).toHaveText('Play'); await end();
  });

  test('a new poster in rstr comes in, Undo brings the old one back; Kept shows posters of other films', async ({ browser }) => {
    const { page, h, here, end } = await open(browser), poster = () => page.evaluate(() => JSON.stringify(suite.run.s.work.poster.poster)), was = await poster(); await page.getByRole('button', { name: 'Keep' }).tap();
    await page.evaluate(() => suite.go('rstr')); await page.waitForFunction(() => suite.run.settled); await page.locator('.sf-acts .main').tap(); await page.waitForFunction(() => suite.run.undo.length && suite.run.settled); await page.evaluate(() => suite.go('vdo')); await expect.poll(poster).not.toBe(was); await here();
    await page.getByRole('button', { name: 'Undo' }).tap(); expect(await poster()).toBe(was); await page.getByRole('radio', { name: 'Advanced' }).tap(); await page.locator('.views button', { hasText: 'Kept' }).tap(); await page.waitForFunction(() => document.querySelector('.kept canvas')?.dataset.on); expect(await page.evaluate(() => { const c = document.querySelector('.kept canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size; })).toBeGreaterThan(1);
    // stored, and there again
    await h.wait(500); await page.reload(); await here(); expect(await poster()).toBe(was); await end();
  });

  test('Keep stores the moment of a poster that moves: it opens with the same picture, and Play goes on from there', async ({ browser }) => {
    const { page, h, here, main, end } = await open(browser), rest = await look(page), at = () => page.evaluate(() => suite.run.kept[0].poster.at ?? null); await main.tap(); await page.waitForFunction(() => mover.stats.known && mover.stats.pos > 5); await page.getByRole('button', { name: 'Keep' }).tap(); const was = await at(); expect(was?.beat).toBeGreaterThan(4); await main.tap(); await h.wait(150); expect(await look(page), 'it stands as before').toBe(rest);
    await h.choose('suite:kept'); await h.wait(250); const kept = await look(page); expect(kept, 'the moment').not.toBe(rest); expect(await page.evaluate(() => { const c = document.createElement('canvas'), s = suite.run.stage; c.width = s.width; c.height = s.height; suite.m.work.draw({ g: c.getContext('2d'), w: c.width, h: c.height, s: { ...suite.run.s, work: suite.run.kept[0] }, for: 'kept', ink: null, t: 0 }); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 211) n = Math.imul(n ^ d[i] ^ d[i + 1] << 8 ^ d[i + 2] << 16, 16777619); return n; }), 'the picture under Kept is the same').toBe(kept); await h.wait(500); expect(await look(page), 'it stands').toBe(kept);
    // kept while it stands there: the same thing
    await page.getByRole('button', { name: 'Keep' }).tap(); expect(await page.evaluate(() => suite.run.kept.length)).toBe(1); await main.tap(); expect(await page.evaluate(() => mover.stats.pos)).toBeGreaterThan(was.beat - 2.1); await h.wait(600); expect(await look(page), 'it moves').not.toBe(kept);
    // while it runs: the moment itself is the first picture, and it goes on
    await page.waitForFunction(b => mover.stats.pos > b + 3, was.beat); expect(await page.evaluate(() => { suite.run.openKept(0); return mover.stats.pos; })).toBe(was.beat); await expect(main).toHaveText('Stop'); await h.wait(600); expect(await look(page), 'it goes on').not.toBe(kept); await main.tap();
    await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.reload(); await here(); await page.evaluate(() => suite.run.openKept(0)); await here(); await h.wait(250); expect(await at()).toEqual(was); expect(await look(page), 'after a reload').toBe(kept);
    await page.getByRole('button', { name: 'Next' }).tap(); expect((await h.state()).work.poster.at, 'Next leaves it').toBeNull(); await end();
  });

  test('the export: a film with its sound that a player opens, in the size of the poster; it can be stopped', async ({ browser }) => {
    test.setTimeout(60000); const { page, main, end } = await open(browser); await page.evaluate(() => suite.run.put(s => ({ ...s, work: { ...s.work, poster: { ...s.work.poster, seconds: 4 } } }))); await main.tap(); await page.waitForFunction(() => mover.stats.hears); const out = page.locator('.sf-out');
    // minutes: a slow machine draws the first picture in seconds, and the first guess is long
    await out.tap(); await main.tap(); await expect(out).toHaveText('Cancel'); await expect(page.locator('.toast')).toHaveText(/Making \d+ %, \d+ (s|min) to go/); await out.tap(); await expect(page.locator('.toast')).toHaveText('Stopped: no file was made'); await expect(out).toHaveText('Export');
    await out.tap(); const come = page.waitForEvent('download', { timeout: 40000 }); await main.tap(); const file = await (await come).path(), data = readFileSync(file).toString('base64'), size = await page.evaluate(() => suite.run.m.work.shape(suite.run.s));
    const got = await page.evaluate(async data => { const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'video/mp4' })), v = document.createElement('video'); v.muted = true; v.src = u; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(v.error.message)); }); const s = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await (await fetch(u)).arrayBuffer()); let top = 0; for (const x of s.getChannelData(0)) top = Math.max(top, Math.abs(x)); v.currentTime = v.duration - .05; await new Promise(r => { v.onseeked = r; }); return { w: v.videoWidth, h: v.videoHeight, long: v.duration, sound: s.duration, top }; }, data);
    expect([got.w, got.h]).toEqual(size.map(n => Math.floor(n / 2) * 2)); expect(got.long).toBeGreaterThan(3.5); expect(got.long).toBeLessThan(9); expect(Math.abs(got.sound - got.long)).toBeLessThan(.25); expect(got.top).toBeGreaterThan(.02); await end();
  });

  for (const finish of ['grain', 'grunge', 'vhs', 'glitch']) test(`the finish ${finish} of a poster is in the film: at rest it is the poster, and in motion it is there too`, async ({ browser }) => {
    test.setTimeout(90000); const { page, end } = await open(browser), r = await page.evaluate(async finish => {
      const rstr = suite.runs.get('rstr'), W = 1080, H = 1440, px = p => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'); g.drawImage(p, 0, 0); return g.getImageData(0, 0, W, H).data; };
      const work = { ...rstr.s.work, format: '3:4' }, of = async f => px(await createImageBitmap(new Blob([(await rstr.give('picture', { ...work, finish: f })).bytes]))), film = async (f, at) => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), s = suite.run.s; await suite.m.work.draw({ g: c.getContext('2d'), w: W, h: H, s: { ...s, work: { ...s.work, poster: { ...s.work.poster, at, poster: { ...work, finish: f } } } }, for: 'kept', ink: null, t: 0 }); return px(c); };
      /** The mean distance of two pictures, in levels of 255. */ const far = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) n += Math.abs(a[i] - b[i]); return n / (W * H * 3); };
      const ear = { beat: .5, bass: .5, middle: .5, high: .5, all: .5, none: 0 }, at = { beat: 5.3, beats: 16, long: .5, ears: ear, slow: ear }, [poster, plain, rest, moved, bare] = [await of(finish), await of('clean'), await film(finish, null), await film(finish, at), await film('clean', at)];
      return { off: far(rest, poster), was: far(plain, poster), moves: far(moved, rest), seen: far(moved, bare) };
    }, finish); console.log(`the finish ${finish}: the film is ${r.off.toFixed(2)} of 255 from the poster, a film without it ${r.was.toFixed(2)}; in motion it changes ${r.seen.toFixed(2)}`);
    expect(r.was, 'the finish is seen on the poster').toBeGreaterThan(1.5); expect(r.off, 'the film at rest').toBeLessThan(r.was * .25); expect(r.moves, 'it moves').toBeGreaterThan(2); expect(r.seen, 'the finish in motion').toBeGreaterThan(r.was * .6); await end();
  });

  test('the finish grunge leaves a colour as strong as on the poster', async ({ browser }) => {
    const { page, end } = await open(browser), r = await page.evaluate(async () => {
      const rstr = suite.runs.get('rstr'), c = rstr.control('style'), W = 1080, H = 1440, work = { ...c.set({ ...rstr.s, work: { ...rstr.s.work, format: '3:4', seeds: { layout: 38, colour: 11, graphic: 58, type: 17 } } }, c.steps(rstr.s, rstr.n).findIndex(y => y.id === 'bauhaus'), rstr.n).work, finish: 'grunge' };
      /** How far the channels lie apart, over the whole picture. */ const strong = p => { const q = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = q.getContext('2d'); if (p) g.drawImage(p, 0, 0); return [g, () => { const d = g.getImageData(0, 0, W, H).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); return n / (W * H); }]; };
      const poster = strong(await createImageBitmap(new Blob([(await rstr.give('picture', work)).bytes])))[1](), [g, film] = strong(), s = suite.run.s; await suite.m.work.draw({ g, w: W, h: H, s: { ...s, work: { ...s.work, poster: { ...s.work.poster, at: null, poster: work } } }, for: 'kept', ink: null, t: 0 }); return { poster, film: film() };
    }); console.log(`the colour under grunge: ${r.film.toFixed(1)} in the film, ${r.poster.toFixed(1)} on the poster`); expect(r.poster).toBeGreaterThan(60); expect(Math.abs(r.film / r.poster - 1)).toBeLessThan(.04); await end();
  });

  test('the finish is in the file that goes out, and it goes from the memory when nobody looks at the film', async ({ browser }) => {
    test.setTimeout(150000); const { page, h, end } = await open(browser), data = await page.evaluate(async () => {
      suite.run.put(s => ({ ...s, work: { ...s.work, poster: { ...s.work.poster, source: 'none', seconds: 4, way: 'drift', poster: { ...s.work.poster.poster, format: '3:4', finish: 'glitch' } } }, desk: { ...s.desk, poster: { ...s.desk.poster, sound: false } } }));
      const file = (await suite.m.out.make(suite.run.s, () => {}))[0].bytes, v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(file); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(v.error.message)); }); await new Promise(ok => { v.onseeked = ok; v.currentTime = .01; });
      const W = 1080, H = 1440, px = p => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'); g.drawImage(p, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; }, rstr = suite.runs.get('rstr'), work = suite.run.s.work.poster.poster, of = async f => px(await createImageBitmap(new Blob([(await rstr.give('picture', { ...work, finish: f })).bytes])));
      const far = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) n += Math.abs(a[i] - b[i]); return n / (W * H * 3); }, first = px(v); return { on: mover.sheets.on, off: far(first, await of('glitch')), was: far(first, await of('clean')) };
    }); console.log(`the first picture of the file: ${data.off.toFixed(2)} of 255 from the poster with glitch, ${data.was.toFixed(2)} from the poster without`); expect(data.on).toBe(true); expect(data.off).toBeLessThan(data.was * .6);
    await page.evaluate(() => suite.go('fnt')); await h.wait(300); expect(await page.evaluate(() => mover.sheets)).toEqual({ made: 0, on: false }); await page.evaluate(() => suite.go('vdo')); await expect.poll(() => page.evaluate(() => mover.sheets.made), { timeout: 20000 }).toBe(1); await end();
  });

  test('many kept posters with a finish: each gets its picture, and none is made after the person has left', async ({ browser }) => {
    test.setTimeout(60000); const { page, h, end } = await open(browser), draw = () => page.evaluate(async () => { const s = suite.run.s, c = suite.runs.get('rstr'); return (await Promise.allSettled([0, 1, 2, 3, 4, 5, 6].map(i => { const q = Object.assign(document.createElement('canvas'), { width: 90, height: 120 }), g = q.getContext('2d'); return Promise.resolve(suite.m.work.draw({ g, w: 90, h: 120, s: { ...s, work: { ...s.work, poster: { ...s.work.poster, at: null, poster: { ...c.s.work, format: '3:4', finish: ['grain', 'glitch'][i % 2], seeds: { ...c.s.work.seeds, colour: i * 7 + 1 } } } } }, for: 'kept', ink: null, t: 0 })).then(() => new Set(new Uint32Array(g.getImageData(0, 0, 90, 120).data.buffer)).size); }))).map(r => r.value ?? r.reason.message); });
    const all = await draw(); expect(all).toHaveLength(7); for (const n of all) expect(n, 'colours, as a finish gives them').toBeGreaterThan(200);
    const late = draw(); await h.wait(500); await page.evaluate(() => suite.go('fnt')); expect((await late).some(v => typeof v === 'string'), 'the rest is asked for again another time').toBe(true); await h.wait(500); expect(await page.evaluate(() => mover.sheets)).toEqual({ made: 0, on: false }); await end();
  });

  test('a file keeps its finish from the first picture to the last, also when the person goes away and when the card is taken away', async ({ browser }) => {
    test.setTimeout(150000); const { page, end } = await open(browser), r = await page.evaluate(async () => {
      suite.run.put(s => ({ ...s, work: { ...s.work, poster: { ...s.work.poster, source: 'none', seconds: 4, poster: { ...s.work.poster.poster, format: '1:1', finish: 'grunge' } } }, desk: { ...s.desk, poster: { ...s.desk.poster, sound: false } } }));
      // each picture that goes into the file, as its darkest places: grunge has none that is black, and the poster has
      const Real = VideoFrame, black = [], say = Worker.prototype.postMessage; let w = null, n = 0, hired = 0; Worker.prototype.postMessage = function (m, ...a) { if (m?.do === 'draw') { n++; if (w !== this) hired++; w = this; } return say.call(this, m, ...a); };
      const small = Object.assign(document.createElement('canvas'), { width: 90, height: 90 }), g = small.getContext('2d', { willReadFrequently: true }); globalThis.VideoFrame = class { constructor(c, o) { g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, 90, 90); const d = g.getImageData(0, 0, 90, 90).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); black.push(s.size); if (black.length === 20) suite.go('fnt'); if (black.length === 40) w.dispatchEvent(new MessageEvent('message', { data: { lost: true } })); return new Real(c, o); } };
      const m = suite.m, s = suite.run.s, file = (await m.out.make(s, () => {}))[0]; await new Promise(r => setTimeout(r, 300)); return { size: file.bytes.size, pictures: black.length, least: Math.min(...black), most: Math.max(...black), hired, after: mover.sheets };
    }); console.log(`a file of ${r.pictures} pictures: ${r.least} to ${r.most} colours in each, ${r.hired} workers`); expect(r.pictures).toBeGreaterThan(100); expect(r.least, 'none without the finish').toBeGreaterThan(r.most * .5); expect(r.hired, 'a new worker went on').toBeGreaterThan(1); expect(r.after, 'then the memory goes back').toEqual({ made: 0, on: false }); await end();
  });

  for (const finish of ['grain', 'grunge', 'vhs', 'glitch']) test(`the finger never waits for the finish ${finish}, not while its sheet is made and not while the film runs`, { tag: '@alone' }, async ({ browser }) => {
    test.setTimeout(60000); const { page, end } = await open(browser), r = await page.evaluate(async finish => {
      const d = suite.run.m.work.draw, cost = [], frames = [], wait = n => new Promise(r => setTimeout(r, n)), at = (l, p) => [...l].sort((a, b) => a - b)[Math.floor(l.length * p)]; let was = 0; const go = t => { if (was) frames.push(t - was); was = t; requestAnimationFrame(go); }; requestAnimationFrame(go); suite.run.m.work.draw = q => { const t = performance.now(), r = d(q); cost.push(performance.now() - t); return r; };
      await wait(300); frames.length = 0; suite.run.put(s => ({ ...s, work: { ...s.work, poster: { ...s.work.poster, source: 'none', poster: { ...s.work.poster.poster, finish } } } })); for (let i = 0; i < 400 && !mover.sheets.made; i++) await wait(25); const make = at(frames, .95); document.querySelector('.sf-acts .main').click(); await wait(400); cost.length = frames.length = 0; const n0 = mover.pictures; await wait(2500);
      return { rate: (mover.pictures - n0) / 2.5, made: mover.sheets.made, make, n: cost.length, draw: at(cost, .5), slow: at(cost, .95), frame: at(frames, .5) };
    }, finish); console.log(`the finish ${finish}: while its sheet is made 95 % of the frames under ${r.make.toFixed(1)} ms; the drawing ${r.draw.toFixed(1)} ms, 95 % under ${r.slow.toFixed(1)}, a frame ${r.frame.toFixed(1)}; ${r.rate.toFixed(0)} new pictures in a second`);
    expect(r.rate, 'the film moves, with no graphics card too').toBeGreaterThan(8); expect(r.made).toBe(1); expect(r.make, 'a frame while the sheet is made').toBeLessThan(40); expect(r.n).toBeGreaterThan(60); expect(r.slow, 'the drawing').toBeLessThan(8); expect(r.frame).toBeLessThan(18); await end();
  });

  test('less motion: a still picture, and the film only on Play', async ({ browser }) => {
    const { page, h, main, end } = await open(browser, [390, 844], { reducedMotion: 'reduce' }), a = await look(page); await h.choose('amount'); await h.swipe(120); await h.still(); await h.wait(500); expect(await look(page)).toBe(a); await main.tap(); await page.waitForFunction(() => mover.stats.hears); await h.wait(1500); expect(await look(page)).not.toBe(a); await end();
  });

  for (const size of [[360, 640], [390, 844], [1024, 768], [1180, 820]]) test(`${size.join(' x ')}: every button is 44 px and on the screen, the film has its room, in all panels`, async ({ browser }) => {
    const { page, end } = await open(browser, size), bad = [], look = async where => { bad.push(...(await page.evaluate(() => { const c = suite.run.stage.getBoundingClientRect(), o = [...document.querySelectorAll('#app button, #app input')].filter(e => !e.closest('.strip-words') && e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.sf-body')).map(e => [e.textContent || e.type, e.getBoundingClientRect()]).filter(([, r]) => r.width < 43.5 || r.height < 43.5 || r.left < -1 || r.right > innerWidth + 1).map(([n, r]) => `${n} ${Math.round(r.width)} x ${Math.round(r.height)}`); if (c.height < 90) o.push(`the film is ${Math.round(c.height)} high`); return o; })).map(t => `${where}: ${t}`)); };
    await look('simple'); await page.locator('.sf-out').tap(); await look('export'); await page.getByRole('button', { name: 'Back' }).tap(); await page.getByRole('radio', { name: 'Advanced' }).tap();
    for (const [s, tabs] of await page.evaluate(() => suite.m.sections.map(s => [s.name, s.tabs.filter(t => t.when?.(suite.run.s) ?? true).map(t => t.name)]))) for (const t of tabs) { await page.evaluate(([s, t]) => suite.f.open(s, t), [s, t]); await page.waitForTimeout(60); await look(`${s}, ${t}`); const low = await page.evaluate(() => [...document.querySelectorAll('.sf-body button, .sf-body input')].filter(e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map(e => [e.textContent || e.type, e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 43.5 || r.right > innerWidth + 1).map(([n]) => n)); bad.push(...low.map(n => `${s}, ${t}: ${n}`)); }
    expect(bad).toEqual([]); await end();
  });

  for (const size of [[390, 844], [1180, 820]]) test(`${size[0]}: the finger comes first while the film and its sound run; keys play it too`, { tag: '@alone' }, async ({ browser }) => {
    const { page, h, main, end } = await open(browser, size); await page.locator('.stage canvas').focus(); await page.keyboard.press('Enter'); await expect(main).toHaveText('Stop'); await page.waitForFunction(() => mover.stats.hears); await h.choose('amount');
    await page.evaluate(() => { const l = globalThis.frames = []; let was = performance.now(); const go = t => { l.push(t - was); was = t; requestAnimationFrame(go); }; requestAnimationFrame(go); const d = suite.run.m.work.draw, k = globalThis.cost = []; suite.run.m.work.draw = q => { const t = performance.now(), r = d(q); k.push(performance.now() - t); return r; }; });
    for (let i = 0; i < 4; i++) { await h.swipe(i % 2 ? -160 : 160); await h.still(); } const r = await page.evaluate(() => { const at = (l, p) => [...l].sort((a, b) => a - b)[Math.floor(l.length * p)]; return { n: frames.length, frame: at(frames, .5), late: at(frames, .95), draw: at(cost, .5), slow: at(cost, .95) }; });
    console.log(`vdo, Poster, at ${size[0]}: a frame ${r.frame.toFixed(1)} ms, 95 % under ${r.late.toFixed(1)}; the drawing ${r.draw.toFixed(1)} ms, 95 % under ${r.slow.toFixed(1)}`); expect(r.slow, 'the drawing').toBeLessThan(8); expect(r.frame).toBeLessThan(18); await end();
  });
});
