// Round all apps for ten minutes, by hand: node tests/round.mjs [minutes]. In each app a hand changes something, plays, opens a panel and Full, and goes on.
// What stands in memory after a clean-up must not grow: the heap, the elements, the sound nodes, and the whole process with its workers and pictures.
// Needs dist/ (npm run build) and VERIFY_CHROMIUM or an installed Chromium.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { serve } from './real/serve.mjs';

const minutes = +(process.argv[2] ?? 10), site = await serve('dist'), b = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined, args: ['--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p), top = await b.newBrowserCDPSession(), bad = [];
p.on('pageerror', e => bad.push(e.message)); await p.goto(`${site.origin}/#rstr`); await p.waitForFunction(() => suite.run.settled); await cdp.send('Performance.enable');
const apps = process.argv[3]?.split(',') ?? await p.evaluate(() => { suite.f.setMode('advanced'); suite.gridEl.click(); const l = [...document.querySelectorAll('.apps button:not(:disabled)')].map(b => b.dataset.app); suite.shut(); suite.f.setMode('simple'); return l; });
const size = async () => { const { processInfo } = await top.send('SystemInfo.getProcessInfo'); return Math.round(Math.max(...processInfo.filter(q => q.type === 'renderer').map(q => { try { return +readFileSync(`/proc/${q.id}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)[1] / 1024; } catch { return 0; } }))); };
const look = async () => { for (let i = 0; i < 2; i++) for (const w of p.workers()) await w.evaluate(() => gc()); for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage'); const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(q => [q.name, q.value])); return { heap: +(m.JSHeapUsedSize / 1e6).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners, audio: m.AudioHandlers, process: await size() }; };
// Each look is on the same song of grv, else it measures which song stands. A synth of its library makes voices up to a ceiling when chords ask for them,
// and gives one back for each second that it sounds: here its own clean-up runs to its end. Twice, because
// the voices of the song before go only when they have rung out and the next step plays.
const same = async () => {
  if (!apps.includes('grv')) return; await p.evaluate(s => { suite.go('grv'); suite.run.put(() => s); }, song); const main = p.locator('.sf-acts .main');
  for (let i = 0; i < 2; i++) {
    if (await main.textContent() === 'Play') await main.tap(); await p.waitForTimeout(2500); await main.tap(); await p.waitForTimeout(i ? 6000 : 1500); // a voice that still rings is not taken back
    const synths = await p.evaluate(() => { const seen = new Set(), out = [], walk = (x, d) => { if (!x || typeof x !== 'object' || seen.has(x) || d > 5) return; seen.add(x); if (typeof x._collectGarbage === 'function') { out.push(x._voices.length); for (let i = 0; i < 200; i++) x._collectGarbage(); } else for (const k of Object.keys(x)) if (!/^_?context$/.test(k)) walk(x[k], d + 1); }; walk(suite.run.m.sound.groove.live.graph.instruments, 0); return out; });
    if (!synths.length) throw new Error('no synth of grv was found: this look measures nothing');
    // the browser takes sound nodes away only while the sound runs, and it sleeps as soon as grv is left
    for (let k = 0; k < 3; k++) { await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300); }
  }
};
const one = async (id, i) => {
  await p.evaluate(id => suite.go(id), id); await p.evaluate(i => { const r = suite.run, l = suite.m.strip(r.s, false).map(k => r.control(k)).filter(c => c.kind === 'range' || c.kind === 'steps'), c = l[i % l.length], n = c.kind === 'range' ? c.max : c.steps(r.s, r.n).length - 1; r.begin(); for (let k = 0; k < 6; k++) r.put(s => c.set(s, Math.round((c.min ?? 0) + (n - (c.min ?? 0)) * ((i * 7 + k * 3) % 11) / 10), r.n)); r.end(); }, i);
  await p.locator('.sf-acts .main').tap(); await p.waitForTimeout(500); await p.evaluate(() => { suite.f.setMode('advanced'); suite.f.open(suite.m.sections[1].name); }); await p.locator('.views button', { hasText: 'Full' }).tap(); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.evaluate(() => suite.f.setMode('simple')); await p.waitForTimeout(300);
};
// what is made at its first use and then kept is there before the first look: fonts, shaders, canvases, recordings, about 200 MB for six apps. One round reaches one control of a
// strip, so without this the first looks fall into the filling, and it reads as a leak. The values are those that the rounds choose. The state of before comes back.
const fill = async id => {
  const was = await p.evaluate(id => { suite.go(id); return suite.run.s; }, id); let used = 0;
  for (const k of await p.evaluate(() => suite.m.strip(suite.run.s, false))) for (let v = 10; v >= 0; v--) {
    const put = await p.evaluate(([k, v]) => { const r = suite.run, c = r.control(k); if (!c || !r.there(c) || (c.kind !== 'range' && c.kind !== 'steps')) return false; const a = c.min ?? 0, n = c.kind === 'range' ? c.max : c.steps(r.s, r.n).length - 1, was = r.s; r.put(s => c.set(s, Math.round(a + (n - a) * v / 10), r.n)); return r.s !== was; }, [k, v]);
    if (put) { used++; await p.waitForFunction(() => suite.run.settled); }
  }
  await p.evaluate(s => { suite.run.put(() => s); }, was); if (used < 20) throw new Error(`${id}: only ${used} values were used before the first look`);
};
const empty = await size(); for (const id of apps) await fill(id); console.log(`filled: ${empty} MB to ${await size()} MB`);
// what is kept on purpose is full before the first look: 60 steps of Undo in each app. Else they fill for as many rounds, and read as a leak
for (const id of apps) await p.evaluate(id => { suite.go(id); const r = suite.run; for (let i = 0; i < 70; i++) { const l = suite.m.strip(r.s, false).map(k => r.control(k)).filter(c => c.kind === 'range' || c.kind === 'steps'); for (const c of l) { const n = c.kind === 'range' ? c.max : c.steps(r.s, r.n).length - 1, a = c.min ?? 0, s = c.set(r.s, a + (i + 1) % (n - a + 1), r.n); if (s.work !== r.s.work) { r.put(() => s); break; } } } if (r.undo.length < 60) throw new Error(`${id}: Undo has ${r.undo.length} steps`); }, id);
const song = apps.includes('grv') ? await p.evaluate(() => suite.runs.get('grv').s) : null;
const out = [], t0 = Date.now(), at = () => (Date.now() - t0) / 6e4; let i = 0;
while (at() < minutes) { for (const id of apps) await one(id, i); i++; if (at() >= (out.length + 1) * minutes / 10) { await same(); await p.evaluate(() => suite.go('rstr')); await p.waitForTimeout(1500); out.push(await look()); console.log(`${at().toFixed(1)} min, ${i} rounds`, JSON.stringify(out.at(-1))); } }
// what a browser cleans by itself goes up and down: a leak lifts the lowest point. The first two tenths fill the pictures beside the strip and what the browser keeps for itself
if (out.length < 10) bad.push(`only ${out.length} looks: too short a run to say that it is steady`);
const low = (l, k) => Math.min(...l.map(q => q[k])), a = out.slice(2, 6), z = out.slice(-4), grown = Object.fromEntries(Object.keys(out[0]).map(k => [k, +(low(z, k) - low(a, k)).toFixed(1)]));
if (grown.heap > 3 || grown.nodes > 60 || grown.listeners > 60 || grown.audio > 60 || grown.process > 40) bad.push(`it grew: ${JSON.stringify(grown)}`); console.log(bad.join('\n') || `steady over ${i} rounds of ${apps.length} apps: ${JSON.stringify(grown)}`); process.exitCode = bad.length ? 1 : 0; await b.close(); site.close();
