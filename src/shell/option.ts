// A control of a mirror as an option of the strip.
import type { Control, Mix, Range, Step, Steps } from '../contract.ts';
import { FONT, NUM, STEP, clamp, type Option } from '../strip/strip.js';
import { W } from '../words.ts';
import type { Run } from './run.ts';

type G = CanvasRenderingContext2D;
/** Words in a step: one line, or two when one does not fit; smaller before it is cut. */
export function words(g: G, t: string, x: number, y: number, size: number, room: number) {
  g.textAlign = 'center'; const l = t.split(' '), fit = (s: string, z: number) => { g.font = `600 ${z}px ${FONT}`; const w = g.measureText(s).width; return w > room ? z * room / w : z; };
  if (l.length < 2 || (g.font = `600 ${size}px ${FONT}`, g.measureText(t).width <= room)) { const z = fit(t, size); g.font = `600 ${z}px ${FONT}`; g.fillText(t, x, y + z * .35); return; }
  let at = 1, best = 1e9; for (let i = 1; i < l.length; i++) { const w = Math.max(l.slice(0, i).join(' ').length, l.slice(i).join(' ').length); if (w < best) { best = w; at = i; } }
  const a = l.slice(0, at).join(' '), b = l.slice(at).join(' '), z = Math.min(fit(a, size), fit(b, size)); g.font = `600 ${z}px ${FONT}`; g.fillText(a, x, y - z * .25); g.fillText(b, x, y + z * .95);
}
/** A picture of the work: a line round it, so that it stands out on any ground. */
export function framed(g: G, p: ImageBitmap | HTMLCanvasElement, x: number, y: number, h: number, room: number) {
  const k = Math.min(1, room / (h * p.width / p.height)), H = h * k, w = H * p.width / p.height; g.drawImage(p, x - w / 2, y - H / 2, w, H); g.lineWidth = 1; g.globalAlpha = .55; g.strokeRect(x - w / 2 - .5, y - H / 2 - .5, w + 1, H + 1); g.globalAlpha = 1;
}
function block(g: G, t: string, on: boolean, x: number, y: number, h: number, z: number, w: number, plane: string) {
  const q = w * z, H = h * .84 * z; if (on) { g.fillRect(x - q / 2, y - H / 2, q, H); g.fillStyle = plane; } else { g.lineWidth = 2; g.strokeRect(x - q / 2 + 1, y - H / 2 + 1, q - 2, H - 2); } words(g, t, x, y, 17 * z, q - 12);
}

export function optionOf(run: Run, c: Control): Option {
  const base = { k: c.id, get name() { return run.name(c); }, lock: c.lock }, pic = (c as Steps<any, any>).pic;
  /** The picture of a value: drawn here, made by the bench, or null while it is on its way. */
  const show = (g: G, v: number, x: number, y: number, h: number, z: number, on: boolean, ink: Option['pic'] extends ((...a: infer A) => void) | undefined ? A[7] : never, set: (v: number) => typeof run.s, room: number): boolean => {
    if (typeof pic === 'function') { pic({ g, v, x, y, h, z, on, ink, s: run.s, n: run.n }); return true; }
    if (pic !== 'work') return false; const p = run.thumb(set(v), 'strip', c.id); if (p) framed(g, p, x, y, h * z * 1.02, room * z); return !!p;
  };
  if (c.kind === 'range') {
    const r = c as Range<any, any>, ends = () => r.ends?.(run.s, run.n) ?? [r.min, r.max], [a, b] = ends(), few = r.ruler?.steps ?? b - a <= 16, unit = r.ruler?.unit ?? (few ? 78 : 8), every = r.ruler?.every ?? (few ? 1 : b - a > 100 ? 20 : 10);
    return { ...(few ? STEP : NUM), ...base, unit, every, fig: true, min: a, max: b, home: r.home, ...(!few && every !== 10 ? { tk: (n: number) => n % every === 0 ? 2 : n % (every / 2) === 0 ? 1 : 0 } : {}), range: () => { const [lo, hi] = ends(); return { lo, hi }; }, get: () => clamp(r.get(run.s, run.n), ...ends()), set: v => run.put(s => r.set(s, v, run.n)), say: v => r.say?.(v, run.s, run.n) ?? String(v),
      pic: (g, v, x, y, h, z, on, ink) => { if (!show(g, v, x, y, h, z, on, ink, q => r.set(run.s, q, run.n), unit * every - 8)) words(g, r.say?.(v, run.s, run.n) ?? String(v), x, y, (few ? 40 : 32) * z, unit * every - 8); } } as Option;
  }
  if (c.kind === 'steps') {
    const t = c as Steps<any, any>, list = (): Step[] => t.steps(run.s, run.n), unit = t.unit ?? (pic ? 84 : 104), name = (v: number) => list()[v]?.name ?? '';
    return { ...STEP, ...base, unit, min: 0, get max() { return Math.max(0, list().length - 1); }, get: () => Math.max(0, t.get(run.s, run.n)), set: v => { const q = list()[v]; if (q && !q.off) run.put(s => t.set(s, v, run.n)); }, say: name,
      ...(list().some(x => x.colours) ? { swatch: (v: number) => list()[v]?.colours ?? [] } : {}), fig: list().every(x => x.name.length < 3),
      pic: (g, v, x, y, h, z, on, ink) => { if (list()[v]?.off) g.globalAlpha = .45; if (!show(g, v, x, y, h, z, on, ink, q => t.set(run.s, q, run.n), unit - 8)) { if (pic === 'work') g.globalAlpha = .7; words(g, name(v), x, y, (name(v).length < 3 ? 34 : 18) * z, unit - 12); } } } as Option;
  }
  if (c.kind === 'mix' || c.kind === 'switch') {
    let at = 0; const m = c as Mix<any, any>, sw = c.kind === 'switch' ? c : null, names = sw?.words ?? [W.on, W.off];
    if (sw) return { ...STEP, ...base, unit: 104, min: 0, max: 1, get: () => +sw.get(run.s, run.n), set: v => run.put(s => sw.set(s, !!v, run.n)), say: v => names[v ? 0 : 1], pic: (g, v, x, y, _h, z) => words(g, names[v ? 0 : 1], x, y, 20 * z, 92) } as Option;
    const list = () => m.steps(run.s, run.n), unit = m.unit ?? 104;
    return { ...STEP, ...base, unit, min: 0, get max() { return Math.max(0, list().length - 1); }, get: () => Math.min(at, Math.max(0, list().length - 1)), set: v => { at = v; }, toggle: v => run.put(s => m.flip(s, v, run.n)), say: v => `${list()[v]?.name ?? ''} ${m.on(run.s, v, run.n) ? W.on.toLowerCase() : W.off.toLowerCase()}`,
      pic: (g, v, x, y, h, z, _on, ink) => block(g, list()[v]?.name ?? '', m.on(run.s, v, run.n), x, y, h, z, unit - 12, ink.plane) } as Option;
  }
  if (c.kind === 'surface') return { ...STEP, ...base, min: 0, max: 0, unit: 1, sub: 1, every: 1, tk: () => 0, get: () => 0, set() {}, pad: {
    down: (u, q) => { const v = run.V; c.down(v ? 1 - u : u, v ? q : 1 - q, run.hand); }, move: (u, q) => { const v = run.V; c.move(v ? 1 - u : u, v ? q : 1 - q, run.hand); }, up: () => c.up(run.hand),
    draw: (g, strip, off) => { g.save(); const w = strip.V ? strip.R : strip.L, h = strip.V ? strip.L : strip.R; g.translate(strip.V ? (strip.o.left ? 0 : strip.W - strip.R) : off, strip.V ? off : strip.O); c.draw({ g, w, h, upright: strip.V, ink: strip.col, s: run.s, n: run.n }); g.restore(); } } } as Option;
  throw new Error(`${c.id}: ${c.kind} cannot stand on the strip`);
}
