// Does the suite know every control of an engine? Each mirror says it in src/mirrors/<app>/known.ts, and tests/known.test.mjs asks it.
// `of` is read from the engine as it is now, so a take that brings a new control, or loses one, makes `npm test` red with its name.
import type { Control, Mirror } from './contract.ts';

/** One group of names of the engine. */
export interface Part {
  of: readonly (string | number)[];
  /** A list that a control shows as its steps, by their id: a new value of the engine comes in by itself, and the test looks that it did. */
  on?: string;
  /** Or name by name: the control that stands for it. `*-drive`: one for each part of the app. */
  known?: Record<string, string>;
  /** Not in the suite, each with its reason. */
  left?: Record<string, string>;
}
export type Known = Record<string, Part>;

export function strange(m: Mirror, all: Known): string[] {
  const s = m.start(), bad: string[] = [], flat = (cs: Control[]): Control[] => cs.flatMap(c => c.kind === 'group' ? [c, ...flat(c.of(s, null))] : [c]), controls = flat(m.controls), ids = controls.map(c => c.id);
  const there = (id: string) => id.startsWith('*') ? ids.some(i => i.endsWith(id.slice(1))) : ids.includes(id);
  for (const [group, p] of Object.entries(all)) {
    const of = p.of.map(String), left = p.left ?? {}, known = p.known ?? {}, say = (t: string) => bad.push(`${m.id}: ${t}`);
    if (!of.length) say(`gone from the engine: all of ${group}`);
    for (const [n, id] of Object.entries(known)) { if (!of.includes(n)) say(`gone from the engine: ${n}, in ${group}`); if (!there(id)) say(`not on any control: ${n}, in ${group}. There is no control ${id}`); if (n in left) say(`both known and left out: ${n}, in ${group}`); }
    for (const [n, why] of Object.entries(left)) { if (!of.includes(n)) say(`gone from the engine: ${n}, in ${group}`); if (why.length < 10) say(`not on any control: ${n}, in ${group}, and no reason`); }
    const c = p.on ? controls.find(c => c.id === p.on) : undefined, steps = c?.kind === 'steps' || c?.kind === 'mix' ? c.steps(s, null).map(q => q.id) : []; if (p.on && !steps.length) say(`not on any control: ${group}. ${p.on} has no steps`);
    for (const n of of) if (!(n in known) && !(n in left) && !steps.includes(n)) say(`new in the engine: ${n}, in ${group}. Give it a control, or a reason in src/mirrors/${m.id}/known.ts`);
  }
  return bad;
}
