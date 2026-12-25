// Each control of each engine is known to the suite, or left out with a reason (src/known.ts). A take that brings a new one is red here, with its name.
import { expect, test } from 'vitest';
import { strange } from '../src/known.ts';
import { MIRRORS } from '../src/mirrors/index.ts';

const all = import.meta.glob('../src/mirrors/*/known.ts', { eager: true, import: 'default' }), of = id => all[`../src/mirrors/${id}/known.ts`];
test.each(MIRRORS.map(m => [m.id, m]))('%s: every control of the engine is known', (id, m) => { expect(of(id), `src/mirrors/${id}/known.ts`).toBeTruthy(); expect(strange(m, of(id))).toEqual([]); });
test('the test sees what is new, what is gone, and a control that is no more', () => {
  const m = MIRRORS[0], k = of(m.id), say = p => strange(m, { ...k, ...p }).join('\n');
  expect(say({ styles: { of: [...k.styles.of, 'glass'], on: 'style' } })).toMatch(/^rstr: new in the engine: glass, in styles/);
  expect(say({ choices: { ...k.choices, of: k.choices.of.slice(1) } })).toMatch(/^rstr: gone from the engine: palette/);
  expect(strange({ ...m, controls: m.controls.filter(c => c.id !== 'mood') }, k).join('\n')).toMatch(/not on any control: mood/);
  expect(say({ x: { of: ['a'], left: { a: '' } } })).toMatch(/no reason/);
});
