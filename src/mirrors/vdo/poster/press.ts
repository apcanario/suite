// The page's side of the finish: it hires the worker (sheet.ts), gives it the parts of a poster one time, and asks for pictures. With no worker that can draw with
// WebGL 2 the film goes on without the finish, as it did before there was one.
import { address } from '../../../bench/page.ts';
import type { Parts } from '../../../contract.ts';
import { paint, type G, type Shot } from './film.ts';
import { recipeOf } from './finish.ts';
import { NAME, type FromSheet, type ToSheet } from './sheet.ts';

/** Posters whose sheet stays, one of them 4 to 19 MB. */ const KEPT = 2, /** ms before the page has its turn. */ SPAN = 4;
interface One { id: number; made: boolean; ready: Promise<boolean>; ok(v: boolean): void }
class Press {
  private worker: Worker | null = null; private none = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined'; private all = new Map<Parts, One>(); private wait = new Map<number, (p: ImageBitmap | null) => void>(); private ids = 0; private line: Promise<unknown> = Promise.resolve();
  /** These parts have a finish, and this browser can lay it. */
  on(g: Parts) { return !this.none && !!recipeOf(g); }
  private say(m: ToSheet) { this.worker!.postMessage(m); }
  private hire() {
    if (this.worker) return; const w = this.worker = new Worker(address(), { type: 'module', name: NAME }), fail = () => { if (this.worker === w) { this.none = true; this.leave(); } }; w.onerror = e => { e.preventDefault(); fail(); };
    w.onmessage = (e: MessageEvent<FromSheet>) => { const m = e.data; if ('none' in m) fail(); else if ('made' in m) { for (const o of this.all.values()) if (o.id === m.made) { o.made = true; o.ok(true); } } else { this.wait.get(m.n)?.(m.picture); this.wait.delete(m.n); } };
  }
  /** Its sheet is made. False: it does not come. */
  ready(g: Parts): Promise<boolean> {
    if (!this.on(g)) return Promise.resolve(false); let o = this.all.get(g); if (o) { this.all.delete(g); this.all.set(g, o); return o.ready; }
    let ok = (_: boolean) => {}; const ready = new Promise<boolean>(f => { ok = f; }); o = { id: ++this.ids, made: false, ready, ok }; this.all.set(g, o); try { this.hire(); } catch { this.none = true; this.leave(); return ready; }
    for (const [k, old] of this.all) { if (this.all.size <= KEPT) break; this.all.delete(k); old.ok(false); this.say({ do: 'gone', of: old.id }); } void this.send(g, o); return ready;
  }
  /** Part by part: some have large pictures, and the finger does not wait for the copy. */
  private async send(g: Parts, o: One) {
    const { id: of } = o; let since = performance.now(); this.say({ do: 'poster', of, parts: { ...g, work: null, parts: [] }, recipe: recipeOf(g)! });
    try { for (const part of g.parts) { this.say({ do: 'part', of, part }); if (performance.now() - since > SPAN) { await new Promise(r => setTimeout(r)); since = performance.now(); if (this.all.get(g) !== o) return; } } this.say({ do: 'make', of }); }
    catch { /* the poster was closed on its way */ if (this.all.get(g) === o) { this.all.delete(g); this.say({ do: 'gone', of }); } o.ok(false); }
  }
  /** One picture with its finish; null: there is none. It is the caller's, who closes it. */
  async picture(g: Parts, shot: Shot): Promise<ImageBitmap | null> { if (!await this.ready(g)) return null; const o = this.all.get(g); if (!o || !this.worker) return null; return new Promise(ok => { const n = ++this.ids; this.wait.set(n, ok); this.say({ do: 'draw', of: o.id, n, shot }); }); }
  /** A picture on its own, for Kept: one after the other, or one poster would push out the next. */
  still(g: Parts, shot: Shot) { const p = this.line.then(() => this.picture(g, shot)); this.line = p; return p; }
  /** Nobody looks at it: the memory goes back. */
  leave() { this.worker?.terminate(); this.worker = null; const { all, wait } = this; this.all = new Map(); this.wait = new Map(); for (const o of all.values()) o.ok(false); for (const f of wait.values()) f(null); }
  /** For the tests. */ get stats() { return { made: [...this.all.values()].filter(o => o.made).length, on: !!this.worker }; }
}
export const press = new Press();

/** Draws one picture for a file or for Kept, with its finish if it has one. */
export async function print(g: G, of: Parts, shot: Shot, alone = false) { const { w, h } = shot, p = press.on(of) ? await (alone ? press.still(of, shot) : press.picture(of, shot)) : null; if (p) { g.drawImage(p, 0, 0, w, h); p.close(); } else paint(g, w, h, of, shot); }

export interface Got { of: Parts; shot: Shot; key: string; picture: ImageBitmap }
/** A film on the screen: each time it takes the picture that came last and asks for the next one, so it is a picture behind and the page never waits. */
export class Seat {
  private got: Got | null = null; private busy = false; private again = false; /** One more with each time that the film was left. */ private turn = 0; private come: () => void;
  /** `come`: a picture is here that nobody waits for with a frame. */ constructor(come: () => void = () => {}) { this.come = come; }
  /** `key`: what stands still has one, and its picture is asked for one time; '' is a film that runs. The answer can be an older picture: `key` tells. */
  ask(of: Parts, shot: Shot, key = ''): Got | null {
    const had = this.got?.of === of ? this.got : null; if (key && had?.key === key) return had; if (this.busy) { if (key) this.again = true; return had; }
    const turn = this.turn; this.busy = true; void press.picture(of, shot).catch(() => null).then(picture => { if (this.turn !== turn) { picture?.close(); return; } this.busy = false; const more = this.again || !!key; this.again = false; if (picture) { this.got?.picture.close(); this.got = { of, shot, key, picture }; } /* with no picture too: then it is asked for again, or drawn without the finish */ if (more) this.come(); }); return had;
  }
  leave() { this.turn++; this.busy = this.again = false; this.got?.picture.close(); this.got = null; }
}
