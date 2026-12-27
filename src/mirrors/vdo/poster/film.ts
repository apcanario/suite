// One frame of the film: the parts of the poster in their places. No clock and no chance in here.
import type { Fill, Part, Parts, Shape, Trim } from '../../../contract.ts';
import { poses, type Cast, type Moment, type Pose } from './ways.ts';
import type { Work } from './types.ts';

export type G = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** The parts that are wanted: all with the ground, all but the text with the ground, or the text, the title or the small text alone. */
export type What = 'all' | 'under' | 'text' | 'title' | 'small';
/** One picture of the film as plain data, so a worker can draw it too: its size, how each part stands, how far a hand has pushed each, where the poster lies on the picture, and px for one of the poster. */
export interface Shot { w: number; h: number; l: (Pose | null)[]; by: ([number, number] | null)[] | null; m: [number, number, number, number, number, number]; k: number }
const LEN = [3, 3, 7, 1], paths = new WeakMap<Shape | Trim, Path2D>(), inks = new WeakMap<object, CanvasGradient>();
function path(s: Shape | Trim): Path2D { let p = paths.get(s); if (p) return p; const d = s.d; p = new Path2D(); for (let i = 0; i < d.length; i += LEN[d[i]]) d[i] === 0 ? p.moveTo(d[i + 1], d[i + 2]) : d[i] === 1 ? p.lineTo(d[i + 1], d[i + 2]) : d[i] === 2 ? p.bezierCurveTo(d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6]) : p.closePath(); paths.set(s, p); return p; }
function ink(g: G, f: Fill): string | CanvasGradient { if (typeof f === 'string') return f; let r = inks.get(f); if (r) return r; const k = f.k; r = k.length === 6 ? g.createRadialGradient(k[0], k[1], k[2], k[3], k[4], k[5]) : g.createLinearGradient(k[0], k[1], k[2], k[3]); for (const [t, c] of f.stops) r.addColorStop(t, c); inks.set(f, r); return r; }
const box = (g: G, x: number, y: number, w: number, h: number) => { g.beginPath(); g.rect(x, y, w, h); g.clip(); };

function body(g: G, p: Part) {
  if (p.picture) { g.drawImage(p.picture, p.box.x, p.box.y, p.box.w, p.box.h); return; }
  for (const s of p.shapes!) {
    const cut = s.clip.length > 0; if (cut) { g.save(); for (const c of s.clip) g.clip(path(c), c.odd ? 'evenodd' : 'nonzero'); } g.globalAlpha = s.a;
    if (s.fill !== undefined) { g.fillStyle = ink(g, s.fill); g.fill(path(s), s.odd ? 'evenodd' : 'nonzero'); } else { g.strokeStyle = ink(g, s.line!); g.lineWidth = s.w!; g.lineCap = s.cap!; g.lineJoin = s.join!; g.miterLimit = s.miter!; g.setLineDash(s.dash ?? []); g.stroke(path(s)); } if (cut) g.restore();
  }
  g.globalAlpha = 1;
}
function place(g: G, p: Part, o: Pose) {
  g.translate(o.ax + o.x, o.ay + o.y); if (o.r) g.rotate(o.r); if (o.sx !== 1 || o.sy !== 1) { if (p.turn) g.rotate(p.turn); g.scale(o.sx, o.sy); if (p.turn) g.rotate(-p.turn); } g.translate(-o.ax, -o.ay);
}
/** The film at a moment, w px wide. `t` null: the poster as it is. */
export const shoot = (w: number, h: number, c: Cast, work: Work, t: Moment | null): Shot => ({ w, h, l: t ? poses(c, work, t) : [], by: null, m: [w / c.of.w, 0, 0, h / c.of.h, 0, 0], k: w / c.of.w });
/** Draws it on a canvas of w x h, without its finish. */
export function paint(g: G, w: number, h: number, of: Parts, s: Shot, what: What = 'all') { const x = w / s.w, y = h / s.h, m = s.m; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (what === 'all' || what === 'under') { g.fillStyle = of.ground; g.fillRect(0, 0, w, h); } g.setTransform(m[0] * x, m[1] * y, m[2] * x, m[3] * y, m[4] * x, m[5] * y); parts(g, s.k * x, of, s, what); g.restore(); }
const text = (p: Part) => p.kind === 'title' || p.kind === 'small', wanted = (p: Part, what: What) => what === 'all' || (what === 'under' ? !text(p) : what === 'text' ? text(p) : p.kind === what);
function parts(g: G, k: number, of: Parts, { l, by: all }: Shot, what: What) {
  g.save(); g.imageSmoothingQuality = 'high'; let held: Trim[] | null = null;
  const same = (a: Trim[], b: Trim[]) => a === b || (a.length === b.length && a.every((x, i) => x.d.length === b[i].d.length && x.d.every((y, j) => y === b[i].d[j])));
  of.parts.forEach((p, i) => {
    if (!wanted(p, what)) return; const o = l[i], want = o?.whole || o?.bands ? null : p.hold ?? null;
    // parts with the same window are drawn behind it together: a cut costs more than a shape
    if (held && !(want && same(want, held))) { g.restore(); held = null; } if (want && !held) { g.save(); for (const q of want) g.clip(path(q), q.odd ? 'evenodd' : 'nonzero'); held = want; }
    const by = all?.[i] ?? null; if (!o) { if (by) { g.save(); g.translate(...by); } body(g, p); if (by) g.restore(); return; } if (Math.abs(o.sx) < .004 || Math.abs(o.sy) < .004) return; g.save(); if (by) g.translate(...by);
    if (o.frame) { g.translate(p.mid[0], p.mid[1]); g.rotate(p.turn); box(g, -o.frame[0], -o.frame[1], 2 * o.frame[0], 2 * o.frame[1]); g.rotate(-p.turn); g.translate(-p.mid[0], -p.mid[1]); }
    if (o.whole) { place(g, p, o); for (const q of p.hold!) g.clip(path(q), q.odd ? 'evenodd' : 'nonzero'); body(g, p); } else if (o.bands) bands(g, p, o.bands, of, k); else { place(g, p, o); body(g, p); } g.restore();
  });
  if (held) g.restore(); g.restore();
}
function bands(g: G, p: Part, b: NonNullable<Pose['bands']>, of: Parts, k: number) {
  const X = of.w / 2, Y = of.h / 2, c = Math.cos(b.turn), s = Math.sin(b.turn), far = Math.hypot(of.w, of.h), y = [[p.box.x, p.box.y], [p.box.x + p.box.w, p.box.y], [p.box.x, p.box.y + p.box.h], [p.box.x + p.box.w, p.box.y + p.box.h]].map(([u, v]) => -(u - X) * s + (v - Y) * c), lo = Math.min(...y), hi = Math.max(...y), snap = (v: number) => Math.round((v + Y) * k) / k - Y;
  for (const [from, to, d] of b.l) { if (to <= lo || from >= hi) continue; g.save(); g.translate(X, Y); g.rotate(b.turn); box(g, -far * 1.5, snap(from), far * 3, snap(to) - snap(from)); g.translate(d, 0); g.rotate(-b.turn); g.translate(-X, -Y); for (const q of p.hold ?? []) g.clip(path(q), q.odd ? 'evenodd' : 'nonzero'); body(g, p); g.restore(); }
}
