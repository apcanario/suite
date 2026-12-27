// The page on the TV, `index.html#output`: the one of vdo (apps/vdo/src/play/screen.ts), with the poster of rstr laid into its film. The picture is never sent: this
// page takes each step that the phone takes and draws the film itself. A TV has no rstr and none of its fonts, so the poster comes over the cable one time, as its
// parts: shapes as numbers, letters as small pictures. docs/vdo.md, "The TV on a cable".
import { clock, drawWith, Screen, type PlayFilm } from '#vdo';
import { address } from '../../bench/page.ts';
import type { Parts, Shape, Trim } from '../../contract.ts';
import { PosterFilm, type Saved } from './play.ts';
import { recipeOf, tell, type Recipe } from './poster/finish.ts';
import type { St as PosterSt } from './poster/types.ts';

/** One text of the cable may have 200 KB. The poster goes in pieces of so many letters, all of them ASCII; a quote or a slash in them counts twice. */
const PIECE = 90_000;
/** Piece `i` of `n` of the poster with this name. */
interface Piece { k: 'poster'; of: string; i: number; n: number; t: string }
const picture = async (p: ImageBitmap | HTMLCanvasElement): Promise<string> => {
  const c = document.createElement('canvas'); c.width = p.width; c.height = p.height; c.getContext('2d')!.drawImage(p, 0, 0); const b = await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/png')); if (!b) throw new Error('no picture');
  const l = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < l.length; i += 8192) s += String.fromCharCode(...l.subarray(i, i + 8192)); return btoa(s);
};
/** A thousandth of a px of the poster is not seen. */
const short = <T extends Trim | Shape>(q: T): T => ({ ...q, d: q.d.map(v => Math.round(v * 1e3) / 1e3), ...('clip' in q ? { clip: q.clip.map(short) } : {}) });
const packed = new WeakMap<Parts, Promise<string[]>>();
/** The texts for a poster. They are made one time. */
export function pack(of: string, g: Parts): Promise<string[]> {
  let p = packed.get(g); if (p) return p; packed.set(g, p = (async () => {
    const parts = await Promise.all(g.parts.map(async q => ({ ...q, ...(q.shapes ? { shapes: q.shapes.map(short) } : {}), ...(q.hold ? { hold: q.hold.map(short) } : {}), ...(q.picture ? { picture: await picture(q.picture) } : {}) })));
    return pieces(of, JSON.stringify({ ...g, /* what it was made of stays on the phone, but for its finish */ work: null, finish: recipeOf(g), parts }));
  })()); p.catch(() => packed.delete(g)); return p;
}
export function pieces(of: string, text: string): string[] { const t = text.replace(/[\u0080-\uffff]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`), n = Math.ceil(t.length / PIECE); return Array.from({ length: n }, (_, i) => JSON.stringify({ k: 'poster', of, i, n, t: t.slice(i * PIECE, (i + 1) * PIECE) } satisfies Piece)); }
/** Puts the pieces together. They come in order; a first one begins anew. */
export class Pieces { private of = ''; private l: string[] = []; add(p: Piece): string | null { if (!p.i || p.of !== this.of) { this.of = p.of; this.l = []; } if (p.i !== this.l.length) { this.l = []; return null; } this.l.push(p.t); if (this.l.length < p.n) return null; const t = this.l.join(''); this.l = []; return t; } }
async function unpack(t: string): Promise<Parts> {
  const { finish, ...g } = JSON.parse(t) as Omit<Parts, 'parts'> & { finish: Recipe | null; parts: (Omit<Parts['parts'][number], 'picture'> & { picture?: string })[] };
  const all: Parts = { ...g, parts: await Promise.all(g.parts.map(async ({ picture: p, ...q }) => p === undefined ? q : { ...q, picture: await createImageBitmap(new Blob([Uint8Array.from(atob(p), c => c.charCodeAt(0))], { type: 'image/png' })) })) }; tell(all, finish); return all;
}

type Message = Piece | { k: 'start'; s: { poster?: Saved } } | { k: 'go' } | { k: 'bye' };
/** What the screen of vdo keeps for itself, and this file needs. A unit test holds the names in SCREEN; the fields are made with a page, so tests/page/tv.mjs finds one that is gone. */
interface Inner { film: PlayFilm | null; canvas: HTMLCanvasElement; shownAt: number[]; late: number[]; asked: number[]; take(m: unknown): void; say(m: { k: string; sharp?: number }): void }
export const SCREEN = ['take', 'say', 'size', 'draw', 'show', 'pace'];
export class Tv {
  readonly screen: Screen; both: PosterFilm | null = null; private in: Inner; private pieces = new Pieces(); private poster: { of: string; parts: Parts } | null = null; /** The name of the poster that came last: an older one may be ready after it. */ private last = ''; /** So often a poster is asked for again that could not be read. */ private more = 2;
  constructor() {
    drawWith(address()); this.screen = new Screen(); const q = this.in = this.screen as unknown as Inner, was = { take: q.take.bind(q), say: q.say.bind(q) };
    q.take = m_ => { const m = m_ as Message; if (m.k === 'poster') { this.come(m); return; } was.take(m); if (m.k === 'start') { const s = m.s.poster; this.both = s ? this.lay(q.film!, s) : null; } else if (!q.film) this.both = null; };
    // the poster is always sharp: the number is about the pictures of the worker, and the last of them may be long ago
    q.say = m => was.say(m.k === 'pace' && this.both?.front ? { ...m, sharp: 1 } : m);
  }
  private lay(f: PlayFilm, s: Saved) { return new PosterFilm(f, { s: s.s as unknown as PosterSt, load: null, find: of => this.poster?.of === of ? this.poster : null, act() {}, fill() {}, screen: (w, h) => this.pen(w, h) }, false, s); }
  /** The canvas of the TV itself, and the picture counts as shown. */
  private pen(w: number, h: number) { const q = this.in, c = q.canvas, now = clock(), of = q.asked.shift(); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } q.asked.length = 0; q.shownAt.push(now); if (of) q.late.push(now - of); return c.getContext('2d', { alpha: false }); }
  private come(m: Piece) {
    if (this.poster?.of === m.of) return; this.last = m.of; const t = this.pieces.add(m); if (!t) return;
    void unpack(t).then(parts => { const close = (g: Parts) => g.parts.forEach(p => { if (p.picture instanceof ImageBitmap) p.picture.close(); }); if (this.last !== m.of || this.poster?.of === m.of) { close(parts); return; } if (this.poster) close(this.poster.parts); this.poster = { of: m.of, parts }; this.more = 2; }).catch(() => { if (this.last === m.of && this.more-- > 0) this.in.say({ k: 'ready' }); });
  }
}
