import { among, host, OUT, Play, PlayFilm, POSTER, THEMES, without } from '#vdo';
import { expect, test } from 'vitest';
import type { Steps } from '../contract.ts';
import vdo from './vdo.ts';
import { NEEDS, themes } from './vdo/play.ts';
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
  for (const name of NEEDS.play) expect(typeof (Play.prototype as unknown as Record<string, unknown>)[name], name).toBe('function'); const f = Object.getPrototypeOf(new PlayFilm(host, { work: S.work.film, desk: S.desk.film })) as Record<string, unknown>; for (const name of NEEDS.film) expect(typeof f[name], name).toBe('function');
});
