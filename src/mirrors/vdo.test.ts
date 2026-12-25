import { host, OUT, THEMES } from '#vdo';
import { expect, test } from 'vitest';
import type { Steps } from '../contract.ts';
import vdo from './vdo.ts';

const S = vdo.start(), film = (more: object) => vdo.read({ ...S, work: { ...S.work, film: { ...S.work.film, ...more } } }), steps = (id: string, s: typeof S) => (vdo.controls.find(c => c.id === id) as Steps<typeof S, unknown>).steps(s, null).map(q => q.id);
test.each(Object.entries(OUT))('%s: the scenes that flash too much are in no choice, in no walk and in no stored film', (theme, out) => {
  const t = THEMES.find(t => t.id === theme)!, s = film({ theme }); expect(out.length).toBeGreaterThan(0); expect(t.scenes.length).toBeGreaterThan(5); expect(t.entries.map(e => e.scene).sort()).toEqual(t.scenes.map(q => q.id).sort());
  for (const l of [steps('scene', s), steps('pool', s), ...t.entries.map(e => e.pool)]) { expect(l.length).toBeGreaterThan(1); expect(l.filter(id => out.includes(id))).toEqual([]); }
  // what was stored with such a scene, or with its old name, opens with another one
  for (const scene of [...out, 'console', 'surge']) { const r = film({ theme, scene, pool: [...out, 'cable'] }).work.film; expect(t.scenes.some(q => q.id === r.scene), scene).toBe(true); expect(r.pool).toEqual(['cable']); } expect(film({ theme, pool: out }).work.film.pool.filter(id => out.includes(id))).toEqual([]);
  // Next, and the walk by itself, over many seeds
  const { Walk, rules, visit } = host.parts, seen = new Set<string>(); for (let seed = 0; seed < 40; seed++) { const f = film({ theme, seed, evolve: 100, speed: 100 }), one = { work: f.work.film, desk: f.desk.film }, w = new Walk(t, () => rules(one), visit(one)); for (let i = 0; i < 60; i++) { w.go(16); seen.add(t.scenes[w.scene].id); } } expect(seen.size).toBeGreaterThan(1); expect([...seen].filter(id => out.includes(id))).toEqual([]);
});
