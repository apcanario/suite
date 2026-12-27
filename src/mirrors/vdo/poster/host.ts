// The film while it runs: which poster, which sound, where in the loop. It asks the wrapper for the poster and the sound of the others.
import type { Beat, Draw, Hand, Other, Parts } from '../../../contract.ts';
import { Follower, listenTo, loopOf, OWN, SIZE } from './ear.ts';
import { paint, shoot } from './film.ts';
import { press, print, Seat } from './press.ts';
import { cast, type Cast, type Moment } from './ways.ts';
import { EARS, type Seen, type Source, type St, type Work } from './types.ts';

type H = Hand<St, Seen>;
/** Posters whose parts stay in the memory. */
const KEPT = 3, LOOK = 2600;
const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const key = (poster: unknown) => JSON.stringify(poster);

export class Host {
  on = false; private others: Other[] = []; private hand: H | null = null; private s: St | null = null;
  private parts = new Map<string, Parts>(); private asked = new Map<string, Promise<Parts>>(); private casts = new WeakMap<Parts, Cast>(); private keys = new WeakMap<object, string>();
  private pos = 0; private last = 0; /** What the last picture of a film that runs has shown. */ private shown: Moment | null = null; /** The first picture after a kept one was opened is that moment itself. */ private first: Moment | null = null; /** Where the look at a change began. */ private began = 0; private ear = new Follower(); private tap: { ctx: AudioContext; node: AnalyserNode; out: AudioNode; of: Source } | null = null; private end: (() => void) | null = null; private buf = new Float32Array(SIZE); private look = 0; private frame = 0; private turn = 0; private wrong = '';
  /** The tempo of now. */ tempo: Beat = OWN; private known = false;

  // ---- the poster ----
  private keyOf(p: object) { let k = this.keys.get(p); if (!k) this.keys.set(p, k = key(p)); return k; }
  private from() { return this.others.find(o => o.id === 'rstr'); }
  has(w: Work): Parts | null { return this.parts.get(this.keyOf(w.poster)) ?? null; }
  fetch(w: Work): Promise<Parts> {
    const k = this.keyOf(w.poster), had = this.parts.get(k); if (had) return Promise.resolve(had); let p = this.asked.get(k); if (p) return p; const o = this.from(); if (!o) return Promise.reject(new Error('No poster is here'));
    p = o.give('parts', w.poster).then(g => { this.keep(k, g); return g; }).finally(() => { this.asked.delete(k); }); this.asked.set(k, p); return p;
  }
  /** Another app has sent it. */
  given(g: Parts): Work['poster'] { const poster = g.work as Work['poster'], k = this.keyOf(poster); if (this.parts.has(k)) close(g); else this.keep(k, g); return poster; }
  private keep(k: string, g: Parts) { const had = this.parts.get(k); if (had && had !== g) close(had); this.parts.delete(k); this.parts.set(k, g); for (const [q, old] of this.parts) { if (this.parts.size <= KEPT) break; if (this.s && q === this.keyOf(this.s.work.poster)) continue; this.parts.delete(q); close(old); } }
  castOf(g: Parts, w: Work): Cast { const k = `${w.seed} ${w.order}`, had = this.casts.get(g); if (had?.key === k) return had; const c = cast(g, w); c.key = k; this.casts.set(g, c); return c; }
  /** The poster that stands in rstr now comes into the film. */
  async take(): Promise<boolean> {
    const o = this.from(), hand = this.hand; if (!o || !hand) return false; const mark = o.mark(); try { const g = await o.give('parts'), poster = g.work as Work['poster']; this.keep(this.keyOf(poster), g); hand.put(s => ({ work: this.keyOf(s.work.poster) === this.keyOf(poster) ? s.work : { ...s.work, at: null, poster }, desk: { ...s.desk, mark } })); hand.draw(); return true; }
    catch (e) { hand.say(e instanceof Error && e.message ? e.message : 'The poster did not come'); return false; }
  }

  /** For Play, where this half may never have been in front: the poster of now, by the same rule as when it comes to the front. `mark`: it is a new one of rstr. */
  async stage(s: St, others: Other[]): Promise<{ parts: Parts; poster: Work['poster']; mark: string }> {
    this.others = others; press.back(); const o = this.from(); if (!o) throw new Error('No poster is here'); const mark = o.mark();
    if (s.desk.follow && mark !== s.desk.mark) { const g = await o.give('parts'), poster = g.work as Work['poster']; this.keep(this.keyOf(poster), g); return { parts: g, poster, mark }; } return { parts: await this.fetch(s.work), poster: s.work.poster, mark: s.desk.mark };
  }

  // ---- the wrapper ----
  meet(others: Other[], hand: H) {
    this.others = others; this.hand = hand; press.back(); const o = this.from(), s = hand.s; this.s = s; if (o && s.desk.follow && o.mark() !== s.desk.mark) void this.take(); else this.fetch(s.work).then(() => hand.draw(), () => {});
    // the sound that was on goes on, and the film with it
    if (this.source(s)?.playing() && !calm()) this.begin(s);
  }
  source(s: St) { return s.work.source === 'none' ? undefined : this.others.find(o => o.id === s.work.source)?.sound; }
  /** The sounds that can be taken. */ can(id: string) { return id === 'none' || !this.others.length || !!this.others.find(o => o.id === id)?.sound; }
  playing() { return this.on; }
  play(s: St) { this.s = s; const q = this.source(s); if (q && !q.playing()) q.play(); this.begin(s); }
  private begin(s: St) { this.on = true; this.look = 0; this.start(s); this.hear(s); this.hand?.draw(); }
  /** From the moment that was kept, or from the start of the loop. */
  private start(s: St) { const m = s.work.at; this.pos = this.began = m?.beat ?? 0; this.last = 0; this.ear = new Follower(); this.first = this.shown = m; if (m) { this.ear.ears = { ...m.ears }; this.ear.slow = { ...m.slow }; } }
  /** The state as it is on the screen, for Keep. A poster that stands is kept as it stands. */
  seen(s: St): St { return this.on && this.shown ? { ...s, work: { ...s.work, at: short(this.shown) } } : s; }
  /** A kept one was opened: a film that runs begins there, and one that stands shows it. */
  opened(s: St) { if (!s.work.at) return; this.s = s; this.look = 0; if (this.on) this.start(s); }
  stop() { this.on = false; this.deaf(); if (this.s) this.source(this.s)?.stop(); this.hand?.draw(); }
  leave() { this.on = false; this.look = 0; clearTimeout(this.turn); cancelAnimationFrame(this.frame); this.frame = 0; this.deaf(); this.seat.leave(); press.leave(); /* the page is away: what stands is drawn again when it comes back */ if (document.hidden) document.addEventListener('visibilitychange', () => this.hand?.draw(), { once: true }); }
  follow(s: St) {
    const was = this.s; this.s = s; if (!was || was === s) return; if (was.work.poster !== s.work.poster) void this.fetch(s.work).then(() => this.hand?.draw(), () => {});
    if (was.work.source !== s.work.source && this.on) { this.deaf(); clearTimeout(this.turn); this.turn = window.setTimeout(() => { if (!this.on || !this.s) return; const q = this.source(this.s); if (q && !q.playing()) q.play(); this.hear(this.s); }, 320); }
    else if (was.work !== s.work && !this.on && was.work.poster === s.work.poster && !calm()) this.show();
  }
  /** A change of a film that stands still is seen for a moment, without its sound. */
  private show() { if (!this.look) this.start(this.s!); this.look = performance.now() + LOOK; const go = () => { this.frame = 0; if (this.on || !this.look) return; if (performance.now() > this.look && mod(this.pos - this.began, 4) < .2) this.look = 0; this.hand?.draw(); if (this.look) this.frame = requestAnimationFrame(go); }; if (!this.frame) this.frame = requestAnimationFrame(go); }

  // ---- the sound ----
  private hear(s: St) { this.deaf(); const q = this.source(s), of = s.work.source; if (!q) return; this.end = q.listen((ctx, out) => { const node = ctx.createAnalyser(); node.fftSize = SIZE * 2; out.connect(node); this.tap = { ctx, node, out, of }; }); }
  private deaf() { this.end?.(); this.end = null; if (this.tap) try { this.tap.out.disconnect(this.tap.node); } catch { /* the app has closed it already */ } this.tap = null; }
  private clock(dt: number, s: St): Moment {
    const q = this.source(s), t = this.tap, live = !!t && t.ctx.state === 'running' && !!q?.playing(), b = this.on && live ? q!.beat() : null; this.known = !!b; this.tempo = b ?? OWN; const { long, at } = this.tempo, beats = loopOf(s.work.seconds, this.tempo);
    this.pos += dt / long; if (b) { const want = (t!.ctx.currentTime - (t!.ctx.outputLatency || t!.ctx.baseLatency || 0) - at) / long, off = want - this.pos, near = off - Math.round(off / b.bar) * b.bar; this.pos += Math.abs(near) > .5 && this.last ? Math.sign(near) * dt * .9 : near * Math.min(1, dt * 9); }
    if (live) { t.node.getFloatTimeDomainData(this.buf); this.ear.step(dt, listenTo(this.buf, 0, t.ctx.sampleRate), b ? mod(this.pos, b.bar * 64) : null, long, s.work.hold / 100); } else this.ear.step(dt, null, mod(this.pos, beats), long, s.work.hold / 100);
    return { beat: mod(this.pos, beats), beats, long, ears: this.ear.ears, slow: this.ear.slow };
  }

  // ---- the picture ----
  private seat = new Seat(() => this.hand?.draw());
  draw({ g, w, h, s, for: why }: Draw<St>): Seen | null | Promise<null> {
    const small = why === 'kept', p = this.has(s.work), alone = (p: Parts, here?: () => void) => print(g, p, shoot(w, h, this.castOf(p, s.work), s.work, s.work.at), undefined, here);
    // many are asked at once under Kept, and the parts of a few stay: so one with a finish gets its parts when its turn comes
    if (small && (p ? press.on(p) : s.work.poster.finish !== 'clean')) return press.still(async here => alone(await this.fetch(s.work), here)).then(() => null);
    if (!p) { g.fillStyle = '#2c2c31'; g.fillRect(0, 0, w, h); const q = this.fetch(s.work).then(async p => { if (small) await alone(p); else this.hand?.draw(); return null; }); if (small) return q; q.catch(() => { this.wrong = 'The poster did not come'; }); return { seconds: s.work.seconds, ready: false, note: this.wrong }; }
    const c = this.castOf(p, s.work); if (small) { paint(g, w, h, p, shoot(w, h, c, s.work, s.work.at)); return null; }
    if (!this.on && !this.look) return this.told(s, this.put(g, w, h, c, s.work, s.work.at, true));
    const now = performance.now() / 1000, dt = this.last ? Math.min(.1, now - this.last) : 1 / 60, m = this.first ?? this.clock(dt, s); this.first = null; this.shown = m; this.put(g, w, h, c, s.work, m, false); this.last = now; return this.told(s);
  }
  /** On the screen. False: the finish of a picture that stands is on its way, and what is there comes first. */
  private put(g: Draw<St>['g'], w: number, h: number, c: Cast, work: Work, m: Moment | null, stands: boolean): boolean {
    const shot = shoot(w, h, c, work, m), key = stands ? JSON.stringify(shot) : '', got = press.on(c.of) ? this.seat.ask(c.of, shot, key) : null; if (got) g.drawImage(got.picture, 0, 0, w, h); else paint(g, w, h, c.of, shot); return !press.on(c.of) || got?.key === key;
  }
  private told(s: St, ready = true): Seen { return { seconds: Math.round(loopOf(s.work.seconds, this.tempo) * this.tempo.long * 10) / 10, ready, note: '' }; }
  /** For the tests: the finishes that are ready to lie over the film, and the pictures that came with one. */ get sheets() { return press.stats; } get pictures() { return this.seat.count; }
  /** For the tests and the export. */ get stats() { return { pos: this.pos, known: this.known, ears: { ...this.ear.ears }, posters: this.parts.size, hears: !!this.tap }; }
}
/** Pictures of the bench are given back by hand. */
const close = (g: Parts) => { for (const p of g.parts) if (p.picture && 'close' in p.picture) p.picture.close(); };
/** Three figures are finer than what is seen, and Kept can hold many. */
const short = (m: Moment): Moment => { const n = (v: number) => Math.round(v * 1e3) / 1e3, of = (e: Moment['ears']) => Object.fromEntries(EARS.map(k => [k, Math.max(0, Math.min(1, n(e[k])))])) as Moment['ears']; return { beat: Math.min(m.beats, n(m.beat)), beats: m.beats, long: m.long, ears: of(m.ears), slow: of(m.slow) }; };
const mod = (a: number, n: number) => ((a % n) + n) % n;
export const host = new Host();
