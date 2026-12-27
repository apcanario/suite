// The page's side of the finish: it hires the worker (sheet.ts), gives it the parts of a poster one time, and asks for pictures. With no worker that can draw with
// WebGL 2 the film goes on without the finish, as it did before there was one.
import { address } from '../../../bench/page.ts';
import type { Parts } from '../../../contract.ts';
import { paint, type G, type Shot } from './film.ts';
import { recipeOf } from './finish.ts';
import { NAME, type FromSheet, type ToSheet } from './sheet.ts';

/** Posters whose sheet stays, one of them 4 to 19 MB. */ const KEPT = 2, /** ms before the page has its turn. */ SPAN = 4, /** So often the card may be taken away before the film goes on without the finish; a picture that comes gives them back. */ LIVES = 3;
interface One { id: number; made: boolean; ready: Promise<boolean>; ok(v: boolean): void }
/** The film was left while this picture was made: it is asked for again when somebody looks. */
export class Left extends Error {}
class Press {
  private worker: Worker | null = null; private none = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined'; private all = new Map<Parts, One>(); private wait = new Map<number, (p: ImageBitmap | null) => void>(); private ids = 0; private line: Promise<unknown> = Promise.resolve();
  private lives = LIVES; /** Parts that no worker takes. */ private bad = new WeakSet<Parts>(); /** Files that are being made: the worker stays until they are done. */ private files = 0; private late = false; private turn = 0;
  /** These parts have a finish, and this browser can lay it. */
  on(g: Parts) { return !this.none && !this.bad.has(g) && !!recipeOf(g); }
  /** A file is made: the screen has to be modest. */ get filing() { return this.files > 0; }
  private say(m: ToSheet) { this.worker!.postMessage(m); }
  private hire() {
    if (this.worker) return; const w = this.worker = new Worker(address(), { type: 'module', name: NAME }), fail = (lost: boolean) => { if (this.worker !== w) return; if (!lost || --this.lives <= 0) this.none = true; this.end(); }; w.onerror = e => { e.preventDefault(); fail(false); };
    w.onmessage = (e: MessageEvent<FromSheet>) => { const m = e.data; if ('none' in m) fail(false); else if ('lost' in m) fail(true); else if ('made' in m) { for (const o of this.all.values()) if (o.id === m.made) { o.made = true; o.ok(true); } } else { if (m.picture) this.lives = LIVES; this.wait.get(m.n)?.(m.picture); this.wait.delete(m.n); } };
  }
  /** Its sheet is made. False: it does not come, or not this time (`on` tells). */
  ready(g: Parts): Promise<boolean> {
    if (!this.on(g)) return Promise.resolve(false); let o = this.all.get(g); if (o) { this.all.delete(g); this.all.set(g, o); return o.ready; }
    let ok = (_: boolean) => {}; const ready = new Promise<boolean>(f => { ok = f; }); o = { id: ++this.ids, made: false, ready, ok }; this.all.set(g, o); try { this.hire(); } catch { this.none = true; this.end(); return ready; }
    for (const [k, old] of this.all) { if (this.all.size <= KEPT) break; this.all.delete(k); old.ok(false); this.say({ do: 'gone', of: old.id }); } void this.send(g, o); return ready;
  }
  /** Part by part: some have large pictures, and the finger does not wait for the copy. */
  private async send(g: Parts, o: One) {
    const { id: of } = o; let since = performance.now();
    try { this.say({ do: 'poster', of, parts: { ...g, work: null, parts: [] }, recipe: recipeOf(g)! }); for (const part of g.parts) { this.say({ do: 'part', of, part }); if (performance.now() - since > SPAN) { await new Promise(r => setTimeout(r)); since = performance.now(); if (this.all.get(g) !== o) return; } } this.say({ do: 'make', of }); }
    catch { /* a picture of it was closed, or cannot be copied */ this.bad.add(g); if (this.all.get(g) === o) { this.all.delete(g); this.say({ do: 'gone', of }); } o.ok(false); }
  }
  /** One picture with its finish; null: there is none, or not this time. It is the caller's, who closes it. */
  async picture(g: Parts, shot: Shot): Promise<ImageBitmap | null> { if (!await this.ready(g)) return null; const o = this.all.get(g); if (!o || !this.worker) return null; return new Promise(ok => { const n = ++this.ids; this.wait.set(n, ok); this.say({ do: 'draw', of: o.id, n, shot }); }); }
  /** Pictures on their own, for Kept: one after the other, or one poster would push out the next. Who leaves takes all of them back. */
  still(make: (here: () => void) => Promise<void>): Promise<void> { const { turn } = this, here = () => { if (this.turn !== turn) throw new Left(); }, p = this.line.then(async () => { here(); await make(here); here(); }); this.line = p.catch(() => {}); return p; }
  /** While a file is made the worker stays, also when the person goes away. */
  async file<T>(make: () => Promise<T>): Promise<T> { this.files++; try { return await make(); } finally { if (!--this.files && this.late) this.leave(); } }
  /** Somebody looks at it again: the worker stays when the file is done. */ back() { this.late = false; }
  /** Nobody looks at it: the memory goes back. */
  leave() { this.turn++; if (this.files) { this.late = true; return; } this.late = false; this.end(); }
  private end() { this.worker?.terminate(); this.worker = null; const { all, wait } = this; this.all = new Map(); this.wait = new Map(); for (const o of all.values()) o.ok(false); for (const f of wait.values()) f(null); }
  /** For the tests. */ get stats() { return { made: [...this.all.values()].filter(o => o.made).length, on: !!this.worker }; }
}
export const press = new Press();

/** Draws one picture for a file or for Kept, with its finish if it has one. `finish`: it has to have it, for the pictures before it did. `here` throws when nobody wants it any more. */
export async function print(g: G, of: Parts, shot: Shot, finish = press.on(of), here = () => {}) {
  const { w, h } = shot; if (!finish) { paint(g, w, h, of, shot); return; }
  for (let i = 0; i <= LIVES && press.on(of); i++) { here(); const p = await press.picture(of, shot); if (p) { g.drawImage(p, 0, 0, w, h); p.close(); return; } } throw new Error('The finish did not come');
}

export interface Got { of: Parts; shot: Shot; key: string; picture: ImageBitmap }
/** ms for a picture, beside the page: over SLOW it is made with fewer px, down to half of them on each side; under QUICK with more. */ const SLOW = 45, QUICK = 12, REST = 250;
const less = (s: Shot, k: number): Shot => { if (k === 1) return s; const w = Math.max(2, Math.round(s.w * k)), h = Math.max(2, Math.round(s.h * k)), x = w / s.w, y = h / s.h, m = s.m; return { ...s, w, h, k: s.k * x, m: [m[0] * x, m[1] * y, m[2] * x, m[3] * y, m[4] * x, m[5] * y] }; };
/** A film on the screen: each time it takes the picture that came last and asks for the next one, so it is a picture behind and the page never waits. */
export class Seat {
  private got: Got | null = null; private busy = false; private again = false; /** One more with each time that the film was left. */ private turn = 0; private sharp = 1; private last = 0; private come: () => void; /** Pictures that came. */ count = 0;
  /** `come`: a picture is here that nobody waits for with a frame. */ constructor(come: () => void = () => {}) { this.come = come; }
  /** `key`: what stands still has one, and its picture is asked for one time; '' is a film that runs. The answer can be an older picture: `key` tells. */
  ask(of: Parts, shot: Shot, key = ''): Got | null {
    const had = this.got?.of === of ? this.got : null, now = performance.now(); if (key && had?.key === key) return had; if (this.busy) { if (key) this.again = true; return had; }
    // the file goes before the film on the screen
    if (!key && press.filing && now - this.last < REST) return had; const { turn } = this, full = key || !had; this.busy = true; this.last = now; const s = key ? shot : less(shot, this.sharp);
    void press.picture(of, s).catch(() => null).then(picture => {
      if (this.turn !== turn) { picture?.close(); return; } this.busy = false; const more = this.again || !!key, ms = performance.now() - now; this.again = false; if (picture) { this.got?.picture.close(); this.got = { of, shot: s, key, picture }; this.count++; }
      // the first one waited for its sheet, and one that stands is always sharp: they say nothing about the time
      if (!full && picture && !press.filing) this.sharp = ms > SLOW ? Math.max(.5, this.sharp * .8) : ms < QUICK ? Math.min(1, this.sharp * 1.25) : this.sharp;
      /* with no picture too: then it is asked for again, or drawn without the finish */ if (more) this.come();
    }); return had;
  }
  leave() { this.turn++; this.busy = this.again = false; this.got?.picture.close(); this.got = null; }
}
