// The ways to move. Each is a pure function of the time in the loop: the same seed, settings and sound give the same place for every part, and
// the end of the loop is its beginning. At time 0 with no sound every part stands where the poster has it: a film begins and ends with the poster.
import type { Part, Parts } from '../../contract.ts';
import type { Ear, Role, Way, Work } from './types.ts';

/** Where the film is. `beat`: 0 to `beats`. `long`: seconds of a beat. `ears`: the sound of now, each 0 to 1. */
export interface Moment { beat: number; beats: number; long: number; ears: Record<Ear, number>; slow: Record<Ear, number> }
/** How a part stands: moved, scaled along its own line, turned, about a fixed point. */
export interface Pose { x: number; y: number; sx: number; sy: number; r: number; ax: number; ay: number; /** Cut into bands along a line: from, to, moved by. */ bands?: { turn: number; l: [number, number, number][] }; /** Seen only inside its own frame, which stays: half its width and height, along `turn`. */ frame?: [number, number] }
export interface Actor { p: Part; /** What is seen of it at rest. */ b: Part['box']; /** One of several with one middle. */ ring: boolean; role: Role | null; /** 0 to 1: its turn among its kind. */ rank: number; /** Along its line or its group. */ u: number; line: number; /** The plate under it: where that goes, it goes. */ on?: Actor; card?: Actor; room?: Part['box']; of: number; round: boolean; thin: boolean; /** The side of the page that it touches. */ edge: [number, number] | null; r: (k: number) => number }
export interface Cast { of: Parts; l: Actor[]; key: string; /** The direction of the title. */ turn: number; heart: [number, number] }

const TAU = Math.PI * 2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), wave = (x: number) => Math.sin(TAU * x);
/** A number from 0 to 1 that belongs to these numbers. */
export function dice(...n: number[]): number { let h = 0x9e3779b9; for (const x of n) { h = Math.imul(h ^ (x | 0), 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; } return (h >>> 0) / 4294967296; }

/** Who is on the stage: what each part is, and when its turn comes. */
export function cast(of: Parts, w: Work): Cast {
  const { w: W, h: H } = of, title = of.parts.find(p => p.kind === 'title'), turn = title?.turn ?? 0, big = of.parts.filter(p => p.kind === 'shape').sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h)[0];
  const heart: [number, number] = big ? [clamp(big.mid[0], 0, W), clamp(big.mid[1], 0, H)] : [W * .5, H * .62], role = (p: Part): Role | null => p.kind === 'ground' ? null : p.kind === 'plate' ? 'small' : p.kind;
  const l = of.parts.map((p): Actor => {
    const v = p.window, x = v ? Math.max(p.box.x, v.x) : p.box.x, y = v ? Math.max(p.box.y, v.y) : p.box.y, b = v ? { x, y, w: Math.max(1, Math.min(p.box.x + p.box.w, v.x + v.w) - x), h: Math.max(1, Math.min(p.box.y + p.box.h, v.y + v.h) - y) } : p.box, m: [number, number] = [clamp(p.mid[0] / W), clamp(p.mid[1] / H)], [c, s] = [Math.cos(turn), Math.sin(turn)], along = clamp(((p.mid[0] - W / 2) * c + (p.mid[1] - H / 2) * s) / Math.hypot(W, H) + .5), across = clamp((-(p.mid[0] - W / 2) * s + (p.mid[1] - H / 2) * c) / Math.hypot(W, H) + .5);
    const rank = w.order === 'across' ? along * .8 + across * .2 : w.order === 'down' ? across * .8 + along * .2 : w.order === 'out' ? Math.hypot(m[0] - heart[0] / W, m[1] - heart[1] / H) : dice(w.seed, p.id, 5), long = Math.max(b.w, b.h), d = p.shapes?.[0]?.d;
    const curves = d ? d.length > 14 && Math.abs(p.box.w - p.box.h) < 2 && p.shapes!.every(q => [...q.d].filter((_, i) => i % 7 === 3).length > 0 && q.d[3] === 2) : false;
    return { p, b, ring: false, role: role(p), rank, u: 0, line: p.item, of: 1, round: curves, thin: Math.min(b.w, b.h) < W * .016 && long > W * .3, edge: b.x <= 3 && b.w < W * .97 ? [0, p.mid[1]] : b.x + b.w >= W - 3 && b.w < W * .97 ? [W, p.mid[1]] : b.y <= 3 ? [p.mid[0], 0] : b.y + b.h >= H - 3 ? [p.mid[0], H] : null, r: k => dice(w.seed, p.id, k) };
  });
  // the turns are spread evenly among the parts of one kind
  for (const k of ['title', 'small', 'shape', 'plane'] as const) { const q = l.filter(a => a.role === k).sort((a, b) => a.rank - b.rank || a.p.id - b.p.id); q.forEach((a, i) => { a.rank = q.length > 1 ? i / (q.length - 1) : 0; }); }
  for (const a of l) { const q = l.filter(b => b.p.item === a.p.item); a.of = q.length; a.u = q.length > 1 ? q.indexOf(a) / (q.length - 1) : .5; a.ring = a.role === 'shape' && q.filter(b => b !== a && Math.hypot(b.p.mid[0] - a.p.mid[0], b.p.mid[1] - a.p.mid[1]) < Math.max(a.p.box.w, a.p.box.h) * .06).length > 0; }
  // a plate and the small text that lies on it go together
  const plates = l.filter(a => a.p.kind === 'plate'), into = (a: Part['box'], b: Part['box']) => a.x >= b.x - 8 && a.y >= b.y - 8 && a.x + a.w <= b.x + b.w + 8 && a.y + a.h <= b.y + b.h + 8;
  plates.forEach((a, i) => { const under = plates.slice(0, i).find(q => !q.on && into(a.p.box, q.p.box)); if (under) { a.on = under; a.line = under.line; } });
  // a hairline belongs to the small text that it parts
  const fine = (a: Actor) => a.thin || Math.min(a.b.w, a.b.h) < W * .012 && Math.max(a.b.w, a.b.h) > W * .04, wide = (q: Actor[]) => Math.max(...q.map(a => a.b.x + a.b.w)) - Math.min(...q.map(a => a.b.x)) > W * .6 && Math.max(...q.map(a => a.b.y + a.b.h)) - Math.min(...q.map(a => a.b.y)) > H * .6;
  for (const a of l) if (fine(a) && a.role === 'shape' && !a.p.window) { const q = l.filter(b => b.p.item === a.p.item); if (q.length <= 3 || (q.every(b => b.role === 'small' || fine(b)) && wide(q))) a.role = 'small'; }
  // a shape on a card stays on it, and a line of the title keeps inside the card that it stands on
  for (const a of l) { const b = a.role === 'title' ? a.p.line! : a.b, card = a.role === 'shape' || a.role === 'title' ? plates.filter(q => !q.on && into(b, q.p.box)).at(-1) : undefined; if (card && a.role === 'shape') a.card = card; else if (card) a.room = card.p.box; }
  for (const a of plates) if (!a.on) { const b = a.p.box; for (const q of l) if (q !== a && q.role === 'small' && q.p.kind === 'small' && q.p.mid[0] > b.x && q.p.mid[0] < b.x + b.w && q.p.mid[1] > b.y && q.p.mid[1] < b.y + b.h) { q.line = a.line; q.on = a; } }
  return { of, l, key: '', turn, heart };
}

/** How many moves a loop has. None is shorter than half a second: so nothing can flash, whatever the tempo. */
const PER = [16, 12, 8, 6, 4, 3, 2, 1];
const LEAST: Partial<Record<Way, number>> = { drift: 1, wave: 1, stretch: 1, slice: 1.6, step: .8, turn: .7 };
export const moves = (w: Work, t: Moment, way: Way = w.way) => Math.max(1, Math.min(Math.round(t.beats / PER[w.pace - 1]), Math.floor(t.beats * t.long / (LEAST[way] ?? .5))));
/** A move from 0 to 1: quick to begin, so it lands with the beat, and with a rest after it. */
const go = (f: number, snap: number) => { const long = 1 - .62 * snap, t = Math.pow(clamp(f / long), 1 - .3 * snap), p = 1.6 + 2.6 * snap, a = Math.pow(t, p); return a / (a + Math.pow(1 - t, p)); };

interface At { w: Work; a: Actor; c: Cast; /** 0 to 1. */ amt: number; /** The sound of this part, 0 to 1. */ e: number; /** The same without its beats. What moves far follows this one: fine stripes that went to and fro with each beat would flicker. */ s: number; /** Moves in the loop, and where in them. */ m: number; ph: number; snap: number; W: number; H: number }
/** The number of the move and how far it is, for this part: its turn comes a little later than that of the one before. */
const at = (q: At): [number, number] => { const room = .62 * q.snap, k = Math.floor(q.ph), f = q.ph - k; return [((k % q.m) + q.m) % q.m, go(f - room * q.a.rank * q.w.spread / 100, q.snap)]; };
/** From one place of a row to the next one. */
const track = (q: At, s: (k: number) => number) => { const [k, f] = at(q), a = s(k), b = s((k + 1) % q.m); return a + (b - a) * f; };
const slow = (m: number, by: number) => Math.max(1, Math.round(m / by)), still = (a: Actor): Pose => ({ x: 0, y: 0, sx: 1, sy: 1, r: 0, ax: a.p.mid[0], ay: a.p.mid[1] });

/** A ruler that is wider at one place and narrower elsewhere; its ends stay. */
function bent(t: number, focus: number, much: number): number { const s = .17, F = (x: number) => x + much * s * Math.tanh((x - focus) / s), a = F(0), b = F(1); return (F(t) - a) / (b - a); }

type Move = (q: At) => Pose;
const MOVES: Record<Way, Move> = {
  /** Layers of paper that slide past each other along one line of the poster. */
  drift(q) {
    const o = still(q.a), { a, W } = q, turn = q.c.turn + [0, Math.PI / 2, Math.PI / 4][Math.floor(dice(q.w.seed, 1) * 3)], n = slow(q.m, 4), t = q.ph / q.m * n, deep = a.role === 'plane' ? -.55 : a.role === 'title' ? .55 : a.role === 'small' ? .16 : .45 + .75 * a.u * (a.p.item % 2 ? 1 : -1);
    const far = W * .16 * q.amt * deep * (1 + .9 * q.s), x = far * wave(t), y = far * .3 * (1 - Math.cos(TAU * t)) * .5 + W * .012 * q.e * q.amt * deep; o.x = x * Math.cos(turn) - y * Math.sin(turn); o.y = x * Math.sin(turn) + y * Math.cos(turn);
    if (a.role === 'title') { const one = W * .012 * q.amt * (wave(t - a.u * .5) + wave(a.u * .5)); o.x += one * Math.cos(turn); o.y += one * Math.sin(turn); } return o;
  },
  /** The forms breathe out from the heart of the poster; what stands at an edge grows in from it. */
  swell(q) {
    const o = still(q.a), { a, W, H, c } = q; if (a.role === 'small') return o; const dx = a.p.mid[0] - c.heart[0], dy = a.p.mid[1] - c.heart[1], d = Math.hypot(dx, dy) / Math.hypot(W, H), n = slow(q.m, 2), g = (x: number) => .5 - .5 * Math.cos(TAU * x), t = q.ph / q.m * n;
    const late = d * .7 + a.u * .35, up = clamp(g(t - late) - g(-late) + .35 * wave(t), -.6, 1), s = q.amt * (.42 * up + .4 * q.e); if (a.role === 'plane' || a.thin) { const b = a.b, e = a.edge; if (e) { o.ax = e[0]; o.ay = e[1]; } if (b.w > b.h === !(e && (e[0] === 0 || e[0] === W))) o.sx = 1 + s * .5; else o.sy = 1 + s * .5; if (a.thin && !e) { b.w > b.h ? o.sx = 1 - Math.abs(s) * .6 : o.sy = 1 - Math.abs(s) * .6; } return o; }
    const k = a.role === 'title' ? .55 : 1; o.sx = o.sy = Math.max(.25, 1 + s * k); o.x = dx * s * .16; o.y = dy * s * .16; return o;
  },
  /** One wave runs through the poster: letter after letter, shape after shape. */
  wave(q) {
    const o = still(q.a), { a, W } = q, n = slow(q.m, 2), t = q.ph / q.m * n, late = a.role === 'title' ? a.u * .9 + a.line * .07 : a.role === 'small' ? .3 : a.of > 2 ? a.u * 1.25 : a.rank * .8, y = wave(t - late) + wave(late), turn = a.role === 'title' || a.role === 'small' ? a.p.turn : 0;
    const b = a.p.box, flat = a.p.window ? b.w > b.h * 1.4 : a.thin ? b.w > b.h : true, high = a.role === 'title' ? (a.p.own?.[1] ?? b.h) * .3 : a.role === 'small' ? W * .012 : a.role === 'plane' ? W * .03 : Math.min(W * .075, Math.max(W * .02, Math.min(b.w, b.h) * .6)), d = high * q.amt * y * (.62 + .85 * q.s) + (a.role === 'title' ? -high * .3 * q.e * q.amt : 0);
    const r = turn + (a.role === 'small' ? 0 : flat ? Math.PI / 2 : 0); o.x = d * Math.cos(r); o.y = d * Math.sin(r); if (a.role === 'title') o.r = q.amt * .1 * (Math.cos(TAU * (t - late)) - Math.cos(TAU * late)) * .5; return o;
  },
  /** The grid itself is soft: one column gets wide and the others make room. Nothing leaves its place in the order. */
  stretch(q) {
    const o = still(q.a), { a, W, H, c } = q, loud = track({ ...q, a: { ...a, rank: 0 } }, k => k === 0 && q.m > 1 ? 0 : 1) * (q.m > 1 ? 1 : .5 - .5 * Math.cos(TAU * q.ph)), much = q.amt * loud * (1.6 + 2.6 * q.s + (a.role === 'title' ? .9 : .2) * q.e);
    const focus = (salt: number, n: number) => track({ ...q, a: { ...a, rank: 0 } }, k => (.5 + Math.floor(dice(q.w.seed, salt, k) * n)) / n), warp = (lo: number, hi: number, f: number, from: number, size: number, m = much): [number, number] => { const u = clamp((lo - from) / size, -1, 2), v = clamp((hi - from) / size, -1, 2), g = (t: number) => t < 0 || t > 1 ? t : bent(t, f, m), p = g(u), r = g(v); return [(r - p) / Math.max(1e-6, v - u), ((p + r) / 2 - (u + v) / 2) * size]; };
    const fx = focus(11, 4), fy = focus(12, 5);
    if (a.role === 'title' && a.p.line && a.p.own) {
      // along the line: the letters share the width that the line has
      const l = c.l.filter(b => b.p.item === a.p.item && b.role === 'title').map(b => ({ m: b.p.mid[0] * Math.cos(a.p.turn) + b.p.mid[1] * Math.sin(a.p.turn), w: b.p.own![0] })), lo = Math.min(...l.map(b => b.m - b.w / 2)), hi = Math.max(...l.map(b => b.m + b.w / 2)), me = a.p.mid[0] * Math.cos(a.p.turn) + a.p.mid[1] * Math.sin(a.p.turn), h = a.p.own[0] / 2;
      const [s, d] = warp(me - h, me + h, focus(20 + a.line, Math.max(2, l.length)), lo, Math.max(1, hi - lo), much * .85); o.sx = s; o.x = d * Math.cos(a.p.turn); o.y = d * Math.sin(a.p.turn); return o;
    }
    const b = a.b, X = b.x + b.w, Y = b.y + b.h; if (a.role === 'small' || a.thin) return o; const [sx, dx] = a.p.window ? warp(b.x, X, fx, a.p.window.x, a.p.window.w) : warp(b.x, X, fx, 0, W), [sy, dy] = a.p.window ? warp(b.y, Y, fy, a.p.window.y, a.p.window.h) : warp(b.y, Y, fy, 0, H); o.ax = (b.x + X) / 2; o.ay = (b.y + Y) / 2; o.sx = Math.max(.12, sx); o.sy = Math.max(.12, sy); o.x = dx; o.y = dy; return o;
  },
  /** Forms turn by equal steps, and a letter goes round once when its turn comes. */
  turn(q) {
    const o = still(q.a), { a, W } = q, [k, f] = at(q), side = a.p.item % 2 ? 1 : -1; if (a.role === 'small') return o; if (dice(q.w.seed, a.line, 6) > .4 + q.amt) return o;
    if (a.role === 'title') { const n = Math.max(1, Math.min(q.m, a.of)); if (Math.round(a.u * (a.of - 1)) % n === k % n && a.r(3) < .35 + q.amt) o.r = TAU * f * (a.line % 2 ? -1 : 1); return o; }
    if (a.thin || a.role === 'plane') { const e = a.edge, b = a.b, s = q.amt * (.3 * track(q, i => i % 2) + .16 * q.e); if (e) { o.ax = e[0]; o.ay = e[1]; } b.w > b.h ? o.sx = 1 - s : o.sy = 1 - s; return o; }
    if (a.of < 3 && Math.max(a.b.w, a.b.h) > W * .6) { o.r = side * q.amt * (.2 * track(q, i => [0, 1, 0, -1][i % 4]) + .05 * q.e); return o; }
    const step = TAU * Math.max(1, Math.round(q.m / 4)) / q.m; o.r = side * (step * (k + f) + .16 * q.e * q.amt);
    // a circle that turns about itself does not move: it goes round a point beside it
    if (a.round) { const dx = q.c.heart[0] - a.p.mid[0], dy = q.c.heart[1] - a.p.mid[1], d = Math.hypot(dx, dy), far = Math.min(W * .13, Math.max(W * .05, d)) * q.amt, t = d > 4 ? Math.atan2(dy, dx) : a.p.item; o.ax += Math.cos(t) * far; o.ay += Math.sin(t) * far; } return o;
  },
  /** The poster is taken down and set again, piece by piece on the beat: letters rise from their line, bars draw themselves. */
  build(q) {
    const o = still(q.a), { a } = q, n = slow(q.m, 8), t = ((q.ph / q.m * n) % 1 + 1) % 1, steps = Math.max(8, q.m / n * 2), on = (x: number) => Math.round(x * steps) / steps, wide = .4 * q.w.spread / 100 + .06, dur = .16 - .06 * q.snap, leave = on(.12 + wide * a.rank * .7), come = on(.52 + wide * a.rank * .8);
    if (a.p.kind === 'plate' || a.p.kind === 'ground' || (a.role === 'plane' && q.amt < .7) || (a.role !== 'title' && dice(q.w.seed, a.line, 4) > .2 + q.amt)) return pulse(o, q); const gone = go((t - leave) / dur, 0) * (1 - go((t - come) / dur, .3)), here = 1 - gone; if (gone <= 0) return pulse(o, q);
    if (a.role === 'title' || a.role === 'small') { const h = (a.p.own?.[1] ?? a.p.box.h) * 1.06, up = t < .5 ? -1 : 1, r = a.p.turn + Math.PI / 2, d = h * gone * up; o.x = d * Math.cos(r); o.y = d * Math.sin(r); o.frame = [(a.p.own?.[0] ?? a.p.box.w) / 2 + 2, h / 2]; return o; }
    const b = a.b; if (a.p.kind === 'plane' || a.thin || Math.max(b.w, b.h) > 2.5 * Math.min(b.w, b.h)) { const flat = b.w > b.h, end = t < .5; o.ax = flat ? (a.edge?.[0] === (end ? 0 : q.W) || (!a.edge && end) ? b.x + b.w : b.x) : b.x; o.ay = flat ? b.y : end ? b.y + b.h : b.y; flat ? o.sx = here : o.sy = here; return o; }
    o.sx = o.sy = here; return o;
  },
  /** Parts change places on the grid, one field at a time and always along it. */
  step(q) {
    const o = still(q.a), { a, W, H, c } = q, type = a.role === 'title' || a.role === 'small', who = type ? a.line * 31 + 7 : a.p.item * 17 + (a.ring ? 0 : a.p.box.w > W * .2 && a.of < 30 ? a.p.n : Math.floor(a.u * 3.99)), field = W / 12, much = a.role === 'small' ? .5 : a.role === 'plane' ? 1 : 1 + Math.floor(dice(q.w.seed, who, 8) * 1.7);
    if (a.role === 'small' && a.p.kind === 'shape') return o;
    const s = track(q, k => { if (!k) return 0; const d = dice(q.w.seed, who, k); return d < .3 ? 0 : d < .65 ? 1 : -1; }), t = type ? a.p.turn : Math.PI / 2 * Math.floor(dice(q.w.seed, who, 9) * 2) + (a.p.turn || 0), b = a.p.line ?? a.b; let d = s * field * much * (.35 + 1.05 * q.amt) * (q.amt ? 1 : 0);
    // a line of the text stays on the page
    if (type) { const R = a.room ?? { x: 0, y: 0, w: W, h: H }, L = R.x, T = R.y, X = L + R.w, Y = T + R.h, x = Math.cos(t), y = Math.sin(t), lo = Math.max(Math.abs(x) > .3 ? (W * .03 - (x > 0 ? b.x - L : X - b.x - b.w)) / Math.abs(x) : -1e9, Math.abs(y) > .3 ? (H * .03 - (y > 0 ? b.y - T : Y - b.y - b.h)) / Math.abs(y) : -1e9), hi = Math.min(Math.abs(x) > .3 ? ((x > 0 ? X - b.x - b.w : b.x - L) - W * .03) / Math.abs(x) : 1e9, Math.abs(y) > .3 ? ((y > 0 ? Y - b.y - b.h : b.y - T) - H * .03) / Math.abs(y) : 1e9); if (hi - lo < field * .8 && a.role === 'title') { const up = track(q, k => k && dice(q.w.seed, a.p.id, k) < .4 ? (dice(q.w.seed, a.p.id, k, 1) < .5 ? -1 : 1) : 0) * (a.p.own?.[1] ?? 0) * .34 * q.amt; o.x = -up * y; o.y = up * x; return o; } d = Math.max(Math.min(0, lo), Math.min(Math.max(0, hi), d)); }
    o.x = d * Math.cos(t); o.y = d * Math.sin(t); void c; return pulse(o, q);
  },
  /** The poster is cut into bands along its title. They slide, and close again. */
  slice(q) {
    const o = still(q.a), { a, W, H, c } = q, n = 5 + Math.floor(dice(q.w.seed, 40) * 6), size = Math.hypot(W, H), l: [number, number, number][] = []; if (a.role === 'small') return o;
    // bands of unequal height, the same for all parts
    const cuts = [0]; for (let i = 0; i < n; i++) cuts.push(cuts[i] + .5 + dice(q.w.seed, 41, i)); const all = cuts[n], high = Math.abs(Math.sin(c.turn)) > .7 ? W : Math.abs(Math.sin(c.turn)) > .3 ? size : H;
    for (let i = 0; i < n; i++) { const one = { ...q, snap: q.snap * .6, a: { ...a, rank: q.w.order === 'mixed' ? dice(q.w.seed, 44, i) : q.w.order === 'out' ? Math.abs(i / (n - 1) - .5) * 2 : i / (n - 1) } }, d = track(one, k => k % 4 ? (dice(q.w.seed, 42, k, i) < .5 ? -1 : 1) * (.25 + .75 * dice(q.w.seed, 43, k, i)) : 0); l.push([(cuts[i] / all - .5) * high, (cuts[i + 1] / all - .5) * high, d * W * .4 * q.amt * (.5 + .8 * q.s)]); }
    l[0][0] = -size; l[n - 1][1] = size; if (l.some(b => Math.abs(b[2]) > .4)) o.bands = { turn: c.turn, l }; return o;
  },
};
/** The sound is seen in a form that has no other way to show it now. */
function pulse(o: Pose, q: At): Pose { if (q.a.role === 'shape' && !q.a.thin) o.sx = o.sy = 1 + .22 * q.e * q.amt; else if (q.a.role === 'title') { const h = (q.a.p.own?.[1] ?? 0) * .1 * q.e * q.amt, r = q.a.p.turn - Math.PI / 2; if (!o.frame) { o.x += h * Math.cos(r); o.y += h * Math.sin(r); } } return o; }

/** In these ways a shape goes with the card that it stands on. */
const CARRIED: Way[] = ['drift', 'wave', 'stretch', 'step'], ON_CARD = {} as Pose;
/** Every part, in its place at this moment. */
export function poses(c: Cast, w: Work, t: Moment): (Pose | null)[] {
  const l = c.l.map((a): Pose | null => {
    if (!a.role || a.on) return null; const own = w.parts[a.role], way = own.way ?? w.way; if (way === 'still') return null; if (a.card && CARRIED.includes(way)) return ON_CARD; const amt = w.amount / 100 * own.amount / 100; if (!amt) return null;
    const m = moves(w, t, way), ph = t.beat / t.beats * m, pull = w.who === 'every' || w.who === a.role ? w.pull / 100 : 0; return MOVES[way]({ w, a, c, amt, e: own.ear === 'none' ? 0 : t.ears[own.ear] * pull, s: own.ear === 'none' ? 0 : t.slow[own.ear] * pull, m, ph, snap: w.snap / 100, W: c.of.w, H: c.of.h });
  });
  c.l.forEach((a, i) => { if (a.on) l[i] = l[c.l.indexOf(a.on)]; }); c.l.forEach((a, i) => { if (l[i] === ON_CARD) l[i] = l[c.l.indexOf(a.card!)]; }); return l;
}
