// The public address is shared: the real apps stand beside the suite at one origin (/rstr/, /esc/ ...), and one origin has one storage. The suite must
// not read, change or delete what is theirs, and it must work in its folder, also with no network.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { expect, test } from '@playwright/test';
import { same } from './hand.mjs';

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
/** dist/ under /suite/, and an empty page for all else, as the real apps would stand there. */
const host = async () => { const s = createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!p.startsWith('/suite/')) { r.writeHead(p === '/rstr/' ? 200 : 404, { 'content-type': 'text/html' }).end('<title>another app</title>'); return; } const f = normalize(p.slice(7) || 'index.html'); try { const b = await readFile(join('dist', f)); r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } }); await new Promise(ok => s.listen(0, '127.0.0.1', ok)); return { origin: `http://127.0.0.1:${s.address().port}`, close: () => { s.closeAllConnections(); s.close(); } }; };
const THEIRS = { local: { esc: '{"v":1}', 'rdr.mine': '[1]', 'rstr.app.v1': '{"kept":[]}', 'rstr.tab.v1': 'x', 'fnt.v1': '{}', 'vdo.v1': '{"app":"vdo"}', 'vdo.v1.vdo': '{}', groovebox: '{}' }, bases: ['rstr-fonts', 'rstr-photos', 'rstr-tabs', 'groovebox'], caches: ['shell /rstr/ 0123456789ab', 'shell /vdo/ 0123456789ab', 'shell /suite-old/ 1', 'shell-0123456789ab', 'rstr-fonts-v1'] };
const all = page => page.evaluate(async T => ({
  local: Object.fromEntries(Object.keys(T.local).map(k => [k, Object.getOwnPropertyDescriptor(localStorage, k)?.value])),
  bases: await Promise.all(T.bases.map(n => new Promise((ok, no) => { const q = indexedDB.open(n); q.onerror = () => no(q.error); q.onsuccess = () => { const d = q.result, g = d.objectStoreNames.contains('a') ? d.transaction('a').objectStore('a').get('k') : null; const end = v => { const r = [n, d.version, [...d.objectStoreNames], v]; d.close(); ok(r); }; g ? g.onsuccess = () => end(g.result) : end(null); }; }))),
  caches: await Promise.all(T.caches.map(async n => [n, await caches.has(n) ? await (await (await caches.open(n)).match('/x'))?.text() : 'gone'])),
}), THEIRS);

test('the shared address: the suite runs in its folder, with no network too, and leaves alone what the real apps have stored there', async ({ browser }) => {
  test.setTimeout(90000); const site = await host(), c = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }), other = await c.newPage(), bad = []; await other.goto(`${site.origin}/rstr/`);
  await other.evaluate(async T => { for (const [k, v] of Object.entries(T.local)) localStorage.setItem(k, v); for (const n of T.bases) await new Promise((ok, no) => { const q = indexedDB.open(n, 7); q.onupgradeneeded = () => q.result.createObjectStore('a').put(`of ${n}`, 'k'); q.onerror = no; q.onsuccess = () => { q.result.close(); ok(); }; }); for (const n of T.caches) await (await caches.open(n)).put('/x', new Response(`of ${n}`)); }, THEIRS); const was = await all(other);
  // every name that the page of the suite asks for
  const page = await c.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => bad.push(e.message)); page.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); }); page.on('request', r => { const u = new URL(r.url()); if (u.protocol.startsWith('http') && (u.origin !== site.origin || !u.pathname.startsWith('/suite/'))) bad.push(`asks ${r.url()}`); }); await same(page);
  await page.addInitScript(() => { const l = globalThis.asked = []; const spy = (o, k, what) => { const f = o[k]; o[k] = function (...a) { l.push(`${what} ${a[0] ?? ''}`); return f.apply(this, a); }; }; for (const k of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) spy(Storage.prototype, k, `storage ${k}`); spy(IDBFactory.prototype, 'open', 'base'); spy(IDBFactory.prototype, 'deleteDatabase', 'base'); spy(CacheStorage.prototype, 'delete', 'cache'); spy(CacheStorage.prototype, 'open', 'cache'); });
  await page.goto(`${site.origin}/suite/#rstr`); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => suite.run.settled);
  const go = async () => { for (const id of ['rdr', 'grv', 'esc', 'fnt', 'vdo', 'rstr']) { await page.evaluate(id => suite.go(id), id); await page.waitForFunction(() => suite.run.settled); await page.evaluate(() => { const r = suite.run, k = r.control(r.m.first); r.put(s => k.set(s, k.get(s, r.n) ? 0 : 1, r.n)); r.keep(); }); await page.locator('.sf-acts .main').tap(); await page.waitForTimeout(400); } await page.evaluate(() => dispatchEvent(new Event('pagehide'))); };
  await go(); const names = async () => (await page.evaluate(() => asked)).filter(n => !/^(storage \w+|base) suite\./.test(n)); expect(await names()).toEqual([]); expect(await page.evaluate(() => asked.length)).toBeGreaterThan(6); expect(await all(other)).toEqual(was); expect(bad).toEqual([]);
  // the shell of the suite has its folder in its name, and is one
  expect((await page.evaluate(() => caches.keys())).filter(n => n.startsWith('shell /suite/ '))).toHaveLength(1);
  await c.setOffline(true); site.close(); await page.reload(); await page.waitForFunction(() => suite.run.settled); expect(await page.evaluate(() => suite.run.kept.length)).toBe(1); await page.evaluate(() => suite.go('vdo')); await page.waitForFunction(() => suite.run.settled); expect(await all(other)).toEqual(was); await c.close();
});
