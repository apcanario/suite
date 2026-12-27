// The finish of a poster (grain, grunge, VHS, glitch) as something that can lie over parts that move. Nothing of the engine is written again here: its own
// kernels run one time over flat greys and over a picture that is half black and half white, and what comes out says what the finish does at each place, to each
// tone and to each row. `sheet.ts` lays that over every picture of the film. It stands still, as print does; the parts move under it.
import * as R from '#rstr';
import type { Parts } from '../../../contract.ts';

export type Finish = 'grain' | 'grunge' | 'vhs' | 'glitch';
interface Area { x: number; y: number; w: number; h: number }
/** All that a finish needs to know of its poster, as plain data: it goes to the TV too. */
export interface Recipe { finish: Finish; seed: number; k: number; w: number; h: number; /** The poster's free edges, its steps and its paper, for grunge. */ grunge: ReturnType<typeof R.grungeArgs> | null; /** Where no dash of VHS may lie: round the texts. */ off: Area[] }

const told = new WeakMap<Parts, Recipe | null>();
/** The finish of the poster that these parts were made of; null: it has none. */
export function recipeOf(g: Parts): Recipe | null {
  const had = told.get(g); if (had !== undefined) return had; const s = g.work as R.Spec | null, f = s?.finish; let r: Recipe | null = null;
  if (s && f && f !== 'clean' && R.strength(s) > 0) {
    const lines = [...new Map(g.parts.filter(p => p.line).map(p => [p.item, p.line!])).values()], quad = ({ x, y, w, h }: Area) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], u = R.HOLD * g.w / 1080;
    // the copier of the photocopy style is not in the film, so its grunge is a first copy and not the second one of the engine
    r = { finish: f, seed: R.finishSeed(s), k: R.strength(s), w: g.w, h: g.h, grunge: f === 'grunge' ? R.grungeArgs({ w: g.w, h: g.h, ground: g.ground, items: lines.map(l => ({ kind: 'text', name: '', box: null, params: {}, quad: quad(l) })) }, { sx: 1, sy: 1 }, R.drawsNew(s, 'paper')) : null, off: f === 'vhs' ? lines.map(l => ({ x: l.x - u, y: l.y - u, w: l.w + 2 * u, h: l.h + 2 * u })) : [] };
  }
  told.set(g, r); return r;
}
/** For parts that came over the cable, without the design. */
export const tell = (g: Parts, r: Recipe | null) => { told.set(g, r); };
/** VHS and glitch lie under the text, grain and grunge over all of it. */
export const under = (r: Recipe) => r.finish === 'vhs' || r.finish === 'glitch';

// ---- what the kernels say ----
const lum = (r: number, g: number, b: number) => .299 * r + .587 * g + .114 * b, ALL = 3, BIG = 1;
/** Only these steps of a kernel. */
const only = (all: readonly string[], ...on: string[]): R.Terms => Object.fromEntries(all.map(t => [t, on.includes(t) ? 1 : 0]));
/** The greys that are asked. Between two of them the answer is a straight line; near black and white the grain turns round, so there they stand closer. */
const GREYS: Record<Finish, number[]> = { grain: [0, 26, 128, 229, 255], grunge: [0, 128, 255], vhs: [0, 38, 217, 255], glitch: [0, 255] };
export const greysOf = (r: Recipe) => GREYS[r.finish];
/** Grunge spares the text: 0 the page, 1 large type (no uneven toner), 2 small type (no specks either). */
export const kindsOf = (r: Recipe) => r.finish === 'grunge' ? 3 : 1;
function kernel(r: Recipe, d: Uint8ClampedArray, W: number, H: number, y0: number, kind = 0, terms?: R.Terms) {
  const { seed, k } = r;
  if (r.finish === 'grain') R.grainKernel(d, W, H, seed, k, y0, terms ?? {});
  else if (r.finish === 'grunge') { const q = r.grunge!; R.grungeKernel(d, W, H, seed, k, q.keep, y0, terms ?? q.terms, q.paper, kind ? new Uint8Array(d.length / 4).fill(kind === 2 ? ALL : BIG) : null); }
  else if (r.finish === 'vhs') R.vhsKernel(d, W, H, seed, k, y0, terms ?? {}, r.off);
  else R.glitchKernel(d, W, H, seed, k, null, y0);
}
/** What becomes of one grey in these rows: a brightness for each px. */
export function field(r: Recipe, grey: number, kind: number, y0: number, rows: number): Uint8Array {
  const d = new Uint8ClampedArray(r.w * rows * 4).fill(grey), o = new Uint8Array(r.w * rows); for (let i = 3; i < d.length; i += 4) d[i] = 255;
  kernel(r, d, r.w, r.h, y0, kind); for (let i = 0, j = 0; j < o.length; i += 4, j++) o[j] = Math.round(lum(d[i], d[i + 1], d[i + 2])); return o;
}
/** The tone alone, with nothing that has a place: for each brightness its new grey (three numbers) and how much of the colour stays. */
export function tone(r: Recipe): Float32Array {
  const W = 256, o = new Float32Array(W * 4), D = 30, E = -D * .299 / .587, d = new Uint8ClampedArray(W * 2 * 4).fill(255), terms = r.finish === 'grunge' ? only(R.GRUNGE_TERMS, 'tone') : r.finish === 'vhs' ? only(R.VHS_TERMS, 'tone') : null;
  // the second row has the same brightness, and a colour
  for (let x = 0; x < W; x++) { const v = Math.max(20, Math.min(224, x)); d.set([x, x, x], x * 4); d.set([v + D, v + E, v], (W + x) * 4); } const was = d.slice(); if (terms) kernel(r, d, W, W, W / 2, 0, terms);
  const kept = (x: number) => { const i = (W + x) * 4; /* the paper has a colour too, and a grey shows it */ return (d[i] - d[i + 1] - (d[x * 4] - d[x * 4 + 1])) / (was[i] - was[i + 1]); };
  // at the two ends a colour has no room beside its grey: there the measure of the last one that has counts
  for (let x = 0; x < W; x++) o.set([d[x * 4], d[x * 4 + 1], d[x * 4 + 2], kept(Math.max(20, Math.min(224, x)))], x * 4); return o;
}
/** For each row and each of the three colours: how many px beside its place it is read. The kernel gets a picture that is black on the left and white on the right, and the edge says it. */
export function shifts(r: Recipe, y0: number, rows: number): Int16Array {
  const W = r.w, half = W >> 1, far = Math.min(half - 1, Math.ceil(W * .16)), d = new Uint8ClampedArray(W * rows * 4), o = new Int16Array(rows * 4); if (!under(r)) return o;
  for (let y = 0; y < rows; y++) { d.fill(0, y * W * 4, (y * W + half) * 4); d.fill(255, (y * W + half) * 4, (y + 1) * W * 4); } kernel(r, d, W, r.h, y0, 0, r.finish === 'vhs' ? only(R.VHS_TERMS, 'tracking', 'head') : undefined);
  // noise lies over some rows: the edge is where the fewest px stand on the wrong side of it
  for (let y = 0; y < rows; y++) for (let c = 0; c < 3; c++) { let n = 0, least = 0, at = half - far; for (let x = half - far; x < half + far; x++) { n += d[(y * W + x) * 4 + c] < 100 ? -1 : 1; if (n < least) { least = n; at = x + 1; } } o[y * 4 + c] = half - at; } return o;
}
/** VHS: how far the colour of each channel is smeared (from, to, in px beside the place), how much of it, and the second picture beside the first. */
export interface Smear { from: [number, number, number]; to: [number, number, number]; much: number; ghost: number; faint: number }
export function smear(r: Recipe): Smear {
  const none: Smear = { from: [0, 0, 0], to: [0, 0, 0], much: 0, ghost: 0, faint: 0 }; if (r.finish !== 'vhs') return none; const W = r.w, half = W >> 1, row = (a: number[], b: number[], on: string) => { const d = new Uint8ClampedArray(W * 4).fill(255); for (let x = 0; x < W; x++) d.set(x < half ? a : b, x * 4); kernel(r, d, W, r.h, 0, 0, only(R.VHS_TERMS, on)); return d; };
  // two colours of one brightness: where the change begins and ends in each channel is the width of the blur
  const A = [198, 108, 47], B = [58, 148, 209], d = row(A, B, 'colour'); let much = 0;
  for (let c = 0; c < 3; c++) { let a = half, b = half; while (a > 0 && Math.abs(d[(a - 1) * 4 + c] - A[c]) > 1) a--; while (b < W && Math.abs(d[b * 4 + c] - B[c]) > 1) b++; none.to[c] = half - a; none.from[c] = half - b; if (c) continue;
    // what is not smeared still jumps in the middle
    const n = Math.max(1, b - a), all = B[0] - A[0], jump = d[half * 4] - d[(half - 1) * 4]; much = b - a < 2 ? 0 : Math.max(0, Math.min(1, (all - jump) / (all - all / n))); }
  const g = row([0, 0, 0], [255, 255, 255], 'ghost'); let n = 0; while (half + n < W && g[(half + n) * 4] < 254) n++; return { ...none, much, ghost: n, faint: n ? 1 - g[half * 4] / 255 : 0 };
}
/** How strongly the title is printed once more over grain and grunge, and how far round it. */
export const stamp = (r: Recipe): [number, number] => under(r) ? [0, 0] : [(R.RESTAMP[r.finish] ?? 0) * Math.min(1, r.k), R.STAMP_EDGE * r.w / 1080];
/** VHS and glitch leave so many px round a letter as they are; grunge spares as many. */
export const hold = (r: Recipe) => R.HOLD * r.w / 1080;
