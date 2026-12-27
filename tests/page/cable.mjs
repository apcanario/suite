// Two real pages, each with an address and a storage of its own, as in the Android app, and between them only texts: Play on the phone, and `index.html#output` on the TV.
// A stand-in for the app carries the texts, in order, and counts their bytes. For tests/page/tv.mjs and tools/tv.mjs.
import { expect } from '@playwright/test';
import { same } from './hand.mjs';

/** Both pages, and the cable between them. `size`: the phone; `tv`: its TV. */
export async function cable(browser, phoneAt, tvAt, { size = [412, 915], tv = [960, 540], more = {} } = {}) {
  const [a, b] = await Promise.all([browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block', ...more }), browser.newContext({ viewport: { width: tv[0], height: tv[1] }, serviceWorkers: 'block' })]), page = await a.newPage(), bad = [], q = { page, screen: null, most: 0, texts: 0, bad };
  const state = s => JSON.stringify({ state: s, w: tv[0], h: tv[1], hz: 60 }), tell = (p, name, t) => p?.evaluate(([name, t]) => window[name]?.(t), [name, t]).catch(e => { if (!/closed|navigation|destroyed/.test(e.message)) bad.push(`${name}: ${e.message}`); }), bridge = now => { let s = now; const was = t => { window.cable(t); }; window.VdoDisplay = { state: () => s, open: () => was('+open'), close: () => was('+close'), send: was }; window.is = n => { s = n; window.onVdoDisplay?.(n); }; };
  const pass = to => (_, t) => { if (t === '+open') return q.open(); if (t === '+close') return q.close(); q.texts++; q.most = Math.max(q.most, Buffer.byteLength(t)); void tell(to(), 'onVdoDisplayMessage', t); };
  q.load = async () => { const p = q.screen ??= await b.newPage(); if (!p.ready) { p.ready = true; p.on('pageerror', e => bad.push(`TV: ${e.message}`)); await p.exposeBinding('cable', pass(() => page)); await p.addInitScript(bridge, state('on')); } await p.goto(`${tvAt}/index.html#output`); if (p.again) await p.reload(); p.again = true; };
  q.open = async () => { await page.evaluate(s => is(s), state('on')); await q.load(); }; q.close = async () => { const p = q.screen; q.screen = null; await p?.close(); await page.evaluate(s => is(s), state('ready')).catch(() => {}); };
  q.pull = async () => { const p = q.screen; q.screen = null; await p?.close(); await page.evaluate(s => is(s), JSON.stringify({ state: 'none' })); };
  page.setDefaultTimeout(15000); page.on('pageerror', e => bad.push(e.message)); await page.exposeBinding('cable', pass(() => q.screen)); await page.addInitScript(bridge, state('ready')); await same(page); await page.goto(`${phoneAt}/#rstr`); await page.waitForFunction(() => suite.run.settled); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.m.id === 'vdo' && suite.run.settled);
  q.play = async () => { await page.locator('[data-name=alone]').tap(); await page.waitForFunction(() => pads.play.film?.stats.shown > 1); await page.evaluate(() => { pads.play.idle = () => false; }); };
  q.out = async () => { await page.locator('.play-sign').tap(); await page.locator('.play-out').tap(); await expect(page.locator('.play')).toHaveClass(/desk/); await expect.poll(() => q.screen && q.screen.evaluate(() => !!globalThis.tv?.screen.film && tv.screen.n > 5).catch(() => false), { timeout: 15000 }).toBe(true); };
  q.poster = async i => { await page.locator('.play-banks button', { hasText: 'Poster' }).tap(); await page.waitForFunction(() => pads.both.got); await page.locator('.pad').nth(i).tap(); await page.waitForFunction(() => pads.both.front && !pads.both.cue); };
  /** The phone takes no more steps, and the TV has taken all of them. */
  q.stand = async () => { const n = await page.evaluate(() => { cancelAnimationFrame(pads.play.frame); return pads.play.display.n; }); await page.waitForTimeout(300); expect(bad).toEqual([]); await expect.poll(() => q.screen.evaluate(() => tv.screen.n), bad.join()).toBe(n); return n; };
  q.go = () => page.evaluate(() => { pads.play.last = 0; pads.play.frame = requestAnimationFrame(pads.play.tick); });
  /** All that both films know. */
  q.know = async () => (await Promise.all([page.evaluate(() => { const s = pads.play.film.save(); return JSON.stringify([{ ...s, fingers: { ...s.fingers, w: 0, h: 0 } }, { ...pads.both.save(), plain: { ...pads.both.save().plain, gone: 0 } }]); }), q.screen.evaluate(() => { const s = tv.screen.film.save(); return JSON.stringify([{ ...s, fingers: { ...s.fingers, w: 0, h: 0 } }, { ...tv.both.save(), plain: { ...tv.both.save().plain, gone: 0 } }]); })])).map(t => JSON.parse(t));
  q.end = async () => { expect(bad).toEqual([]); await a.close(); await b.close(); }; return q;
}
