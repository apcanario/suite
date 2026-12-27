import { expect, test } from 'vitest';
import * as R from '#rstr';
import type { Parts } from '../../contract.ts';
import { field, greysOf, kindsOf, recipeOf, shifts, smear, tone, type Finish } from './poster/finish.ts';

const W = 1080, H = 1440, line = { x: 80, y: 200, w: 820, h: 200 }, ALL: Finish[] = ['grain', 'grunge', 'vhs', 'glitch'];
const of = (finish: Finish | 'clean', more: object = {}): Parts => ({ kind: 'parts', from: 'rstr', name: '', work: { ...R.defaultSpec(), finish, ...more }, w: W, h: H, ground: '#f4f0e8', words: [], parts: [{ id: 0, kind: 'title', item: 3, n: 0, box: line, mid: [490, 300], turn: 0, line }] }), recipe = (f: Finish) => recipeOf(of(f))!;
/** The engine itself, on some rows of a picture. */
const engine = (f: Finish, y0: number, rows: number, at: (x: number, y: number) => number[]) => { const r = recipe(f), d = new Uint8ClampedArray(W * rows * 4).fill(255); for (let y = 0; y < rows; y++) for (let x = 0; x < W; x++) d.set(at(x, y + y0), (y * W + x) * 4); if (f === 'vhs') R.vhsKernel(d, W, H, r.seed, r.k, y0, {}, r.off); else R.glitchKernel(d, W, H, r.seed, r.k, null, y0); return d; };

test('a poster with no finish, or one at strength 0, has no sheet; the others have what the engine needs, as plain data', () => {
  expect(recipeOf(of('clean'))).toBeNull(); expect(recipeOf(of('grain', { params: { 'finish.grain.strength': 0 } }))).toBeNull(); expect(recipeOf({ ...of('grain'), work: null }), 'no design').toBeNull();
  for (const f of ALL) { const r = recipe(f); expect(JSON.parse(JSON.stringify(r))).toEqual(r); expect(kindsOf(r)).toBe(f === 'grunge' ? 3 : 1); expect(greysOf(r).length).toBeLessThanOrEqual(5); } expect(recipe('grunge').grunge!.keep.l, 'the edge stops before the text').toBeLessThan(80); expect(recipe('vhs').off).toHaveLength(1);
});
test('the sheet has every step of the engine: a grey comes out as bright as the engine makes it, whatever rows are asked', () => {
  for (const f of ALL) { const r = recipe(f), whole = field(r, 128, 0, 600, 32), part = field(r, 128, 0, 616, 16); expect(part, f).toEqual(whole.slice(16 * W)); expect(new Set(whole).size, `${f} is seen`).toBeGreaterThan(1); }
  // small type is spared: no speck and no pinhole on it
  const r = recipe('grunge'), far = (d: Uint8Array) => { let n = 0; for (const v of d) if (Math.abs(v - 230) > 60) n++; return n; }; expect(far(field(r, 240, 0, 600, 64))).toBeGreaterThan(far(field(r, 240, 2, 600, 64)) * 3);
});
test('the tone: grunge lifts black and leaves four fifths of a colour, VHS lifts black, grain and glitch change none', () => {
  const at = (f: Finish, x: number) => [...tone(recipe(f)).slice(x * 4, x * 4 + 4)]; for (const f of ['grain', 'glitch'] as const) expect(at(f, 90)).toEqual([90, 90, 90, 1]);
  /* also on a paper with a colour of its own */ const blue = tone(recipeOf({ ...of('grunge'), ground: '#1d4ba0' })!); expect(blue[200 * 4 + 3]).toBeCloseTo(.8, 1); expect(blue[200 * 4]).not.toBe(blue[200 * 4 + 2]);
  expect(at('grunge', 0)[0]).toBeGreaterThan(15); expect(at('grunge', 128)[3]).toBeCloseTo(.8, 1); expect(at('vhs', 0)[0]).toBeGreaterThan(10); expect(at('vhs', 128)[3]).toBeGreaterThan(1);
});
test('the rows of glitch and VHS go as far to the side as in the engine, each colour by itself', () => {
  const edge = (d: Uint8ClampedArray, y: number, c: number) => { let n = 0; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + c] < 100) n++; return n; };
  const r = recipe('glitch'), all = shifts(r, 0, H); let moved = 0; for (let y0 = 0; y0 < H; y0 += 96) { const d = engine('glitch', y0, 1, x => x < 300 ? [0, 0, 0] : [255, 255, 255]); for (let c = 0; c < 3; c++) { expect(300 - edge(d, 0, c), `row ${y0}`).toBe(all[y0 * 4 + c]); if (all[y0 * 4 + c]) moved++; } } expect(moved).toBeGreaterThan(0);
  const v = shifts(recipe('vhs'), H - 56, 56); expect(v[55 * 4], 'the last row goes furthest').toBeGreaterThan(60); expect(v[0]).toBeLessThan(5); expect(shifts(recipe('grain'), 0, 8).every(x => !x)).toBe(true);
});
test('VHS: the smear of the colour and the second picture are read off the engine', () => {
  const s = smear(recipe('vhs')); for (let c = 0; c < 3; c++) expect(s.to[c] - s.from[c], `channel ${c}`).toBeGreaterThan(12); expect(s.from[0], 'red and blue lie apart').toBeLessThan(s.from[2]); expect(s.much).toBeCloseTo(1, 1); expect(s.ghost).toBeGreaterThanOrEqual(10); expect(s.ghost).toBeLessThanOrEqual(14); expect(s.faint).toBeCloseTo(.12, 1); expect(smear(recipe('grain')).much).toBe(0);
});
