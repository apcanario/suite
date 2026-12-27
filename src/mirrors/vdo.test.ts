import { among, Display, FILM, host, OUT, Play, PlayFilm, POSTER, Screen, THEMES, without } from '#vdo';
import { expect, test } from 'vitest';
import type { Steps } from '../contract.ts';
import vdo from './vdo.ts';
import { NEEDS, themes } from './vdo/play.ts';
import { short } from './vdo/moment.ts';
import { Pieces, pieces, SCREEN } from './vdo/tv.ts';
import { host as mover } from './vdo/poster/host.ts';
import { WAY } from './vdo/poster/controls.ts';
import { WAYS } from './vdo/poster/types.ts';

const S = vdo.start(), film = (more: object) => vdo.read({ ...S, work: { ...S.work, film: { ...S.work.film, ...more } } }), steps = (id: string, s: typeof S) => (vdo.controls.find(c => c.id === id) as Steps<typeof S, unknown>).steps(s, null).map(q => q.id);
test('every scene of Phosphor is in the suite, Sound bars and Star flight again too', () => { expect(OUT).toEqual({}); for (const id of ['meter', 'drift', 'haze', 'passage']) expect(steps('scene', film({ theme: 'phosphor' }))).toContain(id); expect(steps('scene', film({ theme: 'phosphor' })).length).toBe(13); });
test('Next and the walk by itself come to scenes that are in the choice, over many seeds, in each theme', () => {
  const { Walk, rules, visit } = host.parts; for (const t of THEMES) { const seen = new Set<string>(), l = steps('scene', film({ theme: t.id })); for (let seed = 0; seed < 20; seed++) { const f = film({ theme: t.id, seed, evolve: 100, speed: 100 }), one = { work: f.work.film, desk: f.desk.film }, w = new Walk(t, () => rules(one), visit(one)); for (let i = 0; i < 60; i++) { w.go(16); seen.add(t.scenes[w.scene].id); } } expect(seen.size, t.id).toBeGreaterThan(1); expect([...seen].filter(id => !l.includes(id)), t.id).toEqual([]); }
});
test('a scene can be taken out of a theme by its name: then nothing leads to it, and what was stored with it opens with another one', () => {
  const t = THEMES.find(t => t.id === 'phosphor')!, was = { scenes: t.scenes, entries: t.entries }, out = ['drift', 'meter'], { Walk, rules, visit } = host.parts, seen = new Set<string>(); Object.assign(t, without(t, out));
  try {
    const s = film({ theme: t.id }); expect(t.entries.map(e => e.scene).sort()).toEqual(t.scenes.map(q => q.id).sort()); for (const l of [steps('scene', s), steps('pool', s), ...t.entries.map(e => e.pool)]) { expect(l.length).toBeGreaterThan(1); expect(l.filter(id => out.includes(id))).toEqual([]); }
    for (const scene of [...out, 'console', 'surge']) { const r = film({ theme: t.id, scene, pool: [...out, 'cable'] }).work.film; expect(t.scenes.some(q => q.id === r.scene), scene).toBe(true); expect(r.pool).toEqual(['cable']); } expect(film({ theme: t.id, pool: out }).work.film.pool.filter(id => out.includes(id))).toEqual([]);
    for (let seed = 0; seed < 40; seed++) { const f = film({ theme: t.id, seed, evolve: 100, speed: 100 }), one = { work: f.work.film, desk: f.desk.film }, w = new Walk(t, () => rules(one), visit(one)); for (let i = 0; i < 60; i++) { w.go(16); seen.add(t.scenes[w.scene].id); } } expect(seen.size).toBeGreaterThan(1); expect([...seen].filter(id => out.includes(id))).toEqual([]);
  } finally { Object.assign(t, was); }
});
test('what the suite needs of Play is there, and the poster is on its pads and nowhere else', () => {
  const l = POSTER.scenes; expect(l.map(q => q.id)).toEqual([...WAYS]); expect(l.map(q => q.name)).toEqual(WAYS.map(w => WAY[w])); expect(themes()).not.toContain(POSTER.id); expect(among(themes)).toContain(POSTER.id); expect(themes()).toHaveLength(THEMES.length); expect(themes()).not.toContain(POSTER.id);
  for (const name of NEEDS.display) expect(typeof (Display.prototype as unknown as Record<string, unknown>)[name], name).toBe('function');
  for (const name of NEEDS.play) expect(typeof (Play.prototype as unknown as Record<string, unknown>)[name], name).toBe('function'); const f = Object.getPrototypeOf(new PlayFilm(host, { work: S.work.film, desk: S.desk.film })) as Record<string, unknown>; for (const name of NEEDS.film) expect(typeof f[name], name).toBe('function');
});
test('what the suite needs of the page on the TV is there', () => { for (const name of SCREEN) expect(typeof (Screen.prototype as unknown as Record<string, unknown>)[name], name).toBe('function'); });
test('the poster goes over the cable in texts under 200 KB, whole, and a lost piece gives nothing', () => {
  const text = JSON.stringify({ words: ['Größe "eins" \\ 2', '日本語'], d: Array.from({ length: 70000 }, (_, i) => i / 8) }), quotes = JSON.stringify('"\\'.repeat(120000)), put = (l: string[]) => { const p = new Pieces(); return l.map(t => p.add(JSON.parse(t))).filter(Boolean); };
  for (const t of [text, quotes]) { const l = pieces('a', t); expect(l.length).toBeGreaterThan(3); for (const q of l) expect(new TextEncoder().encode(q).length).toBeLessThan(200_000); const all = put(l); expect(all).toHaveLength(1); expect(JSON.parse(all[0]!)).toEqual(JSON.parse(t)); expect(put(l.filter((_, i) => i !== 1))).toEqual([]); /* begun again in the middle */ expect(put([...l.slice(0, 2), ...l])).toHaveLength(1); }
});
test('what the suite needs of the film is there', () => { for (const name of FILM) expect(typeof (host as unknown as Record<string, unknown>)[name], name).toBe('function'); });
test('Keep: a film gives its moment, it is read back as it was, and the settings beside it stay', () => {
  for (const t of THEMES) { const s = film({ theme: t.id, speed: 80 }); host.follow({ work: s.work.film, desk: s.desk.film }); const k = vdo.now!(s); expect(k.work.film.from?.row.length, t.id).toBeGreaterThan(0); expect({ ...k.work, film: { ...k.work.film, from: null, scene: '' } }).toEqual({ ...s.work, film: { ...s.work.film, scene: '' } }); expect(vdo.read(JSON.parse(JSON.stringify(k)))).toEqual(k); }
});
test('Keep: equal pieces of the echo are stored once, and each mark keeps its place', () => {
  const loop = (v: number) => ({ kind: 'loop' as const, visit: { scene: 0, inks: [0, 1, 2] as [number, number, number], v: [v, 0, 0, 0] as [number, number, number, number], shift: 0 }, beats: 8 }), from = { row: [loop(.123456789)], at: 1, step: 0, round: 0, past: { row: [loop(.5), loop(.5), loop(.25), loop(.5)], of: [1, 2, 1, 1], u: [.1, .2, .3, .4, .5], part: 0 } };
  expect(short(from)).toEqual({ ...from, row: [loop(.12346)], past: { ...from.past, row: [loop(.5), loop(.25), loop(.5)], of: [3, 1, 1] } }); expect(short(null)).toBeNull();
});
test('Keep: a poster that stands has no moment; what is stored of one is used only when all of it is there', () => {
  const poster = (at: unknown) => ({ ...S, work: { ...S.work, show: 'poster' as const, poster: { ...S.work.poster, at } } }), of = (at: unknown) => vdo.read(JSON.parse(JSON.stringify(poster(at)))).work.poster.at, ears = { beat: .5, bass: 0, middle: 1, high: .2, all: .5, none: 0 }, at = { beat: 5.25, beats: 16, long: .5, ears, slow: ears };
  expect(mover.on).toBe(false); const s = vdo.read(poster(null)); expect(vdo.now!(s)).toEqual(s); expect(of(at)).toEqual(at);
  for (const bad of [undefined, null, 3, {}, { ...at, beat: 17 }, { ...at, beat: null }, { ...at, long: 0 }, { ...at, beats: 'x' }, { ...at, ears: { ...ears, bass: 2 } }, { ...at, slow: undefined }]) expect(of(bad), JSON.stringify(bad)).toBeNull();
});
