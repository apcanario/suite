// Play of vdo in the suite. It is the page of the real app as it stands in its repo (apps/vdo/src/play/): the pads, the held effects, the tempo, the second
// window. The suite lays two things into it. The poster of rstr is one bank more, its eight ways to move are the pads. rdr, grv and esc stand beside Beat, Mic and
// File. Nothing of vdo is changed for it: `PosterFilm` takes the calls of the film that are about the poster, and lets all others through.
import { among, Calm, host, nextBar, Play, POSTER, THEMES, type PlayFilm, type Last } from '#vdo';
import type { Other, Parts } from '../../contract.ts';
import type { Lent } from './lent.ts';
import { Follower, loopOf } from './poster/ear.ts';
import { paint, type Shot } from './poster/film.ts';
import { host as mover } from './poster/host.ts';
import { press, Seat, type Got } from './poster/press.ts';
import { dice, poses, type Cast, type Moment } from './poster/ways.ts';
import { pack } from './tv.ts';
import type { St as PosterSt, Way, Work as PosterWork } from './poster/types.ts';

type FilmSt = PlayFilm['s']; type Heard = Parameters<PlayFilm['tick']>[1]; type Loaded = Awaited<ReturnType<typeof mover.stage>>; type Pad = { theme: string; scene: string };
/** `with`: the cue of vdo that comes in the same moment, when the poster gives way to another scene. */
type Cue = Pad & { at: number; with: Pad | null };
/** What Play and its film keep for themselves, and this file needs. A new version that lacks one of them is found by the test "what the suite needs of Play". */
interface Inner { names(): void; paint(): void; listen(s: 'beat' | 'mic' | 'file'): Promise<void>; source(of: FilmSt['work']['source']): Promise<void>; say(t: string): void; act(...a: Act): void; sources: Map<string, HTMLButtonElement>; more: HTMLElement; picture: HTMLCanvasElement }
interface InnerFilm { cue: (Pad & { at: number; told: boolean }) | null; after: Pad | null; long: number; place: [number, number]; since: number; hit: number; made: unknown; at(beat: number): void; go(dt: number, b: Heard): void }
export const NEEDS = { play: ['names', 'paint', 'listen', 'source', 'say', 'act', 'begin'], film: ['at', 'go', 'call', 'warm', 'tick', 'draw', 'frame', 'act', 'save'], display: ['step', 'start'] };

const BAR = 4, /** Seconds in which another picture comes over the last one, as in vdo. */ OVER = .35, /** Seconds for which the light of the last pictures counts. */ SPAN = 1.3;
/** The points at which the light is looked at, on the long side. As many as in vdo, and single ones: a mean of black and white lines is not the light that they give. */ const POINTS = 192, /** The small picture has so many px for each of them. */ FINE = 2;
type Pen = CanvasRenderingContext2D;
/** The picture for `Calm`. To read a large canvas back takes longer than all of the drawing, on a phone too. So the poster is drawn a second time, small, on a canvas that the page keeps in its own memory. */
class Light {
  private made: Pen | null = null; private taken: Pen | null = null; private out = new Uint8ClampedArray(0); /** Points across and up. */ w = 0; h = 0;
  private pen(p: Pen | null, w: number, h: number): Pen { const g = p ?? document.createElement('canvas').getContext('2d', { alpha: false, willReadFrequently: true })!, c = g.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return g; }
  private fit(w: number, h: number) { const k = Math.min(1, POINTS / Math.max(w, h)); this.w = Math.max(2, Math.round(w * k)); this.h = Math.max(2, Math.round(h * k)); }
  /** `draw` makes the picture on a small canvas. */
  of(w: number, h: number, draw: (g: Pen, w: number, h: number) => void): Uint8ClampedArray {
    this.fit(w, h); const W = this.w * FINE, H = this.h * FINE, g = this.made = this.pen(this.made, W, H); draw(g, W, H); const from = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer), n = this.w * this.h; if (this.out.length !== n * 4) this.out = new Uint8ClampedArray(n * 4); const to = new Uint32Array(this.out.buffer);
    for (let y = 0, i = 0; y < this.h; y++) for (let x = 0, o = (y * FINE + 1) * W + 1; x < this.w; x++, o += FINE) to[i++] = from[o]; return this.out;
  }
  /** The points of a picture that is there. */
  from(p: CanvasImageSource, w: number, h: number): Uint8ClampedArray { this.fit(w, h); const g = this.taken = this.pen(this.taken, this.w, this.h); g.imageSmoothingEnabled = false; g.drawImage(p, 0, 0, this.w, this.h); return g.getImageData(0, 0, this.w, this.h).data; }
}
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** What is done to a film from outside: the acts of vdo, and two of the suite. `lent`: where the bar of the app that lends its sound is in this step, in beats, how long its beat is and how many a bar has.
 *  `poster`: its parts are here (2, and under which name), or they did not come (0). They go with the steps to the TV, so its film is the same one. */
export type Act = ['lent', now: number, long: number, bar: number] | ['poster', has: 0 | 2, of?: string] | Parameters<PlayFilm['act']>[0];
type Bar = { now: number; long: number; bar: number }; const fine = (v: number) => Math.round(v * 1e5) / 1e5;
/** What a film with the poster stands on: on the phone the suite, on the TV what came over the cable (tv.ts). */
export interface Ground {
  s: PosterSt; /** The parts of the poster; on the TV they come by themselves. */ load: (() => Promise<Loaded>) | null; /** The parts that stand under this name. */ find(of: string): Pick<Loaded, 'parts'> | null; act(...a: Act): void;
  /** The canvas on which it is drawn at once, or null while a picture has to go another way. */ screen(w: number, h: number): Pen | null; /** The second window gets what is on the desk, where it has nothing yet. */ fill(): void;
}
/** All that the poster knows, as plain data. The design itself stays here: it can be large, and the TV draws from the parts. */
export type Saved = ReturnType<PosterFilm['save']>;
let names = 0; const nameOf = new WeakMap<Parts, string>(), called = (p: Parts) => { let n = nameOf.get(p); if (!n) nameOf.set(p, n = `${Date.now().toString(36)}-${++names}`); return n; };

/** What the poster needs of the one that opens Play. */
export interface Stage { lent: Lent; voice(id: string): Other['sound'] | undefined; others(): Other[]; poster(): PosterSt }

/** The film of vdo and the poster as one: a pad of one of them waits for the bar and takes the place of the other. */
export class PosterFilm {
  /** The way that is on, or null: a scene of vdo is. */ front: Way | null = null; cue: Cue | null = null; got: Pick<Loaded, 'parts'> & Partial<Loaded> | null = null; /** The parts of the poster: nobody asked for them, they are on their way, they are here. */ has: 0 | 1 | 2 = 0; /** Their name. */ of = '';
  private f: PlayFilm; private in: InnerFilm; private s: PosterSt; private ground: Ground; private screen: Ground['screen']; private lent: Bar | null = null; private ear = new Follower(); private pos = 0; private owe = 0; private since = -9; private calm = new Calm(); private seen = -9; private c = document.createElement('canvas'); private light = new Light();
  /** `front`: it begins with the poster. `was`: it goes on from there. */
  constructor(f: PlayFilm, ground: Ground, front: boolean, was_?: Saved) {
    this.f = f; this.in = f as unknown as InnerFilm; this.ground = ground; this.screen = ground.screen; this.s = ground.s; if (was_) this.take(was_); else if (front) { this.front = this.s.work.way; this.load(); } const q = this.in, was = { act: f.act.bind(f), call: f.call.bind(f), warm: f.warm.bind(f), tick: f.tick.bind(f), draw: f.draw.bind(f), at: q.at.bind(f), hear: f.ear.hear.bind(f.ear) }, proto = Object.getPrototypeOf(f) as object, own = (k: 'on' | 'waiting') => Object.getOwnPropertyDescriptor(proto, k)!.get!.bind(f) as () => Pad & { at: number; told: boolean };
    Object.defineProperties(f, { on: { get: () => this.front ? { theme: POSTER.id, scene: this.front } : own('on')() }, waiting: { get: () => this.cue ? { ...this.cue, at: this.cue.with ? (this.cue.with as { at?: number }).at ?? this.cue.at : this.cue.at, told: false } : own('waiting')() } });
    f.act = a_ => { const a = a_ as Act; if (a[0] === 'lent') this.lent = { now: a[1], long: a[2], bar: a[3] }; else if (a[0] === 'poster') { this.has = a[1]; this.of = a[2] ?? ''; } else was.act(a_); };
    f.call = (theme, scene) => this.call({ theme, scene }, p => was.call(p.theme, p.scene), own('on'), own('waiting')); f.warm = t => { if (t === POSTER.id) this.load(); else was.warm(t); };
    // the bar stands at another place: what waits waits for its own
    q.at = beat => { was.at(beat); if (this.cue && !this.cue.with) this.cue.at = nextBar(beat, 0); };
    f.ear.hear = (t, low) => this.tempo(t) ?? was.hear(t, low);
    f.tick = (dt, b, w, h) => { this.watch(); if (!this.front) was.tick(dt, b, w, h); else { const m = Math.min(w, h); q.place = [w, h]; f.fingers.w = w / m / 2; f.fingers.h = h / m / 2; q.go(dt, b); } const had = this.front; this.turn(); if (this.front) { host.pipe.live = null; /* to ask for the hand moves it on: with each step, as in vdo, and not with each picture, for the TV draws others */ f.fingers.touch(f.t, f.beat, q.long); this.move(dt, b); this.gone += dt; } /* the picture that vdo made last is old by now */ else if (had) q.made = f.frame(); this.lent = null; };
    f.draw = less => { if (this.front) { ground.fill(); this.draw(...q.place.map(v => Math.max(2, Math.round(v * (less ?? 1)))) as [number, number]); } else was.draw(less); };
  }
  /** Seconds since the last picture of the poster. */ private gone = 0;
  /** The clock by which flashes are counted: the one of the person, but in a test that takes its own steps. */ private get clock() { return this.f.seen ? performance.now() / 1000 : this.f.t; }
  /** The poster comes, or the last one is there already. That it is here is an act, so on the TV it is here with the same step. */
  private load() {
    if (this.has) return; this.has = 1; this.fetch();
  }
  private fetch() { this.ground.load?.().then(g => { this.got = g; this.ground.act('poster', 2, called(g.parts)); }, e => { this.ground.act('poster', 0); throw e; }).catch(() => { /* `load` has said it */ }); }
  save() {
    const { front, pos, owe, since, gone, has, of, ear, cue, in: f } = this; return { plain: { front, pos, owe, since, gone, has, of }, ear: { ...ear }, cue: cue && { ...cue, with: !cue.with ? null : cue.with === f.cue ? 'cue' as const : cue.with === f.after ? 'after' as const : { theme: cue.with.theme, scene: cue.with.scene } }, s: { ...this.s, work: { ...this.s.work, poster: null, at: null } } };
  }
  private take(q: Saved) { Object.assign(this, q.plain); Object.assign(this.ear, q.ear); const c = q.cue; this.cue = c && { ...c, with: c.with === 'cue' ? this.in.cue : c.with === 'after' ? this.in.after : c.with }; }
  /** The same film goes on in a new one of vdo: the light that was seen last counts there too, and so does a poster that is on its way. */
  after(o: PosterFilm) { this.got = o.got; this.calm = o.calm; this.seen = o.seen; this.seat = o.seat; if (this.has === 1) this.fetch(); return this; }

  /** Play is closed. */ leave() { this.seat.leave(); }

  // ---- the pads ----
  private call(p: Pad, film: (p: Pad) => void, on: () => Pad, waits: () => (Pad & { at: number }) | null) {
    const f = this.in, same = (q: Pad | null) => !!q && q.theme === p.theme && q.scene === p.scene, drop = () => { if (f.cue && !f.cue.told) f.cue = null; f.after = null; }, now: Pad | null = this.front ? { theme: POSTER.id, scene: this.front } : null;
    // the one that waits, once more, or the one that is on: nothing waits any more
    if (this.cue && same(this.cue)) { this.cue = null; drop(); return; } if (now && same(now)) { if (this.cue) { this.cue = null; drop(); } else { f.hit = this.f.fingers.struck = this.f.t; } return; }
    if (p.theme === POSTER.id) { drop(); this.load(); this.cue = { ...p, at: nextBar(this.f.beat), with: null }; return; }
    if (!now) { const had = !!this.cue; this.cue = null; if (!had || !same(on())) film(p); return; }
    // the poster gives way: to the scene that stands behind it, or to another one that comes in then
    this.cue = null; if (same(on())) { drop(); this.cue = { ...p, at: nextBar(this.f.beat), with: null }; } else { if (!same(waits())) film(p); const w = waits(); this.cue = { ...p, at: w?.at ?? nextBar(this.f.beat), with: w }; }
  }
  private turn() {
    const c = this.cue, f = this.f; if (!c || f.held.has('freeze')) return; if (c.with ? c.with === this.in.cue || c.with === this.in.after : f.beat < c.at) return;
    if (c.theme === POSTER.id) { if (this.has < 2) { if (!this.has) { this.cue = null; return; } c.at = nextBar(f.beat); return; } this.front = c.scene as Way; this.pos = this.owe = 0; this.ear = new Follower(); } else { this.front = null; this.in.since = f.t; }
    this.cue = null; this.since = f.t;
  }

  // ---- time and sound ----
  /** The tempo that came with this step. */
  private tempo(t: number): { long: number; at: number } | null {
    const l = this.lent; if (!l) return null;
    if (l.bar % BAR === 0) { const d = Math.round(mod(l.now - this.f.beat + BAR / 2, BAR) - BAR / 2); if (d) this.in.at(this.f.beat + d); } return { long: l.long, at: t - mod(l.now, 1) * l.long };
  }
  private move(dt: number, b: Heard) {
    const f = this.f, long = this.in.long, still = f.held.has('freeze'); if (still) { this.owe += dt / long; return; }
    // after a freeze it runs until it is on the beat again: whole beats are not missed
    this.owe = mod(this.owe, 1); const more = Math.min(this.owe, dt / long * 1.5); this.owe -= more; this.pos += dt / long + more; const known = !['mic', 'file'].includes(f.s.work.source) || !!this.lent; this.ear.step(dt, b, known ? this.pos : null, long, this.s.work.hold / 100);
  }
  private moment(): Moment {
    const long = this.in.long, beats = loopOf(this.s.work.seconds, { long, at: 0, bar: BAR }), age = this.f.t - this.f.fingers.struck, k = age > 1.5 ? 0 : Math.exp(-age * 5), e = this.ear.ears, up = (v: number) => v + (1 - v) * .8 * k; // a finger that comes down is a blow, as a drum is
    return { beat: mod(this.pos, beats), beats, long, ears: k ? { ...e, beat: up(e.beat), bass: up(e.bass) } : e, slow: this.ear.slow };
  }

  // ---- the picture ----
  /** First the light, on the small picture: it says how much may come. All of it, as most of the time, is drawn straight on the screen: a copy of a large canvas costs more than the drawing. */
  private draw(w: number, h: number) {
    if (!this.got && this.of) this.got = this.ground.find(this.of); /* the TV has not got them yet: its last picture stays */ if (!this.got && !this.ground.load) return;
    const c = this.c, f = this.f, l = this.light, cast = this.got && mover.castOf(this.got.parts, this.s.work), shot = cast && this.shot(w, h, cast), /* the picture with its finish is made beside the page: the light is counted on the one that is shown */ got = shot && press.on(cast.of) ? this.seat.ask(cast.of, shot) : null, make = (g: Pen, w: number, h: number, finish = true) => { if (cast) { this.face = { shot: got?.shot ?? shot!, got: finish ? got : null }; this.poster(g, w, h, cast); } else { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); } };
    const now = this.seen = this.clock, most = f.t - this.since < OVER ? Math.min(1, this.gone / (OVER * .3)) : 1; this.gone = 0; f.stats.shown++; const much = this.calm.let(l.of(w, h, /* the finish stands still: it gives no flash */ (g, w, h) => make(g, w, h, false)), l.w, l.h, now, most); if (much < 1) f.stats.held++; if (!much) return;
    const g = much === 1 ? this.screen(w, h) : null; if (g) { g.globalAlpha = 1; make(g, w, h); return; } // a part of it, for some pictures only: half as sharp is enough, and a quarter of the copy
    const k = Math.max(w, h) > 700 ? .5 : 1, u = Math.round(w * k), v = Math.round(h * k); if (c.width !== u || c.height !== v) { c.width = u; c.height = v; } make(c.getContext('2d', { alpha: false })!, u, v); f.show(c, much);
  }
  /** The poster whole, on its own ground that fills the rest. The hand turns it and brings it nearer, and pushes its parts; the held effects are the ones of vdo, as this picture can have them. */
  private poster(g: Pen, w: number, h: number, c: Cast) {
    const { shot, got } = this.face!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (got) g.drawImage(got.picture, 0, 0, w, h); else paint(g, w, h, c.of, shot); const f = this.f;
    if (f.held.has('glitch')) this.glitch(g, w, h); if (f.held.has('invert')) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
  }
  private seat = new Seat(); /** What `poster` draws: this moment, and its picture with the finish. */ private face: { shot: Shot; got: Got | null } | null = null;
  /** Where the poster and its parts are now, on a picture of w x h. */
  private shot(w: number, h: number, c: Cast): Shot {
    const f = this.f, m = Math.min(w, h), K = Math.min(w / c.of.w, h / c.of.h), X = (w - c.of.w * K) / 2, Y = (h - c.of.h * K) / 2, two = f.fingers.turned(f.beat), on = f.fingers.alive(f.t, f.beat, this.in.long), t = f.fingers.touch(f.t, f.beat, this.in.long), beat = f.beat - Math.floor(f.beat), hit = Math.exp(-(f.t - this.in.hit) * 7);
    const other = two.zoom !== 1 || two.turn !== 0, z = two.zoom * (f.held.has('zoom') ? 1.45 + .75 * Math.exp(-beat * 4) : 1) * (1 + .22 * hit), eye = other ? two : on ? t : { x: 0, y: 0 }, cx = w / 2 + eye.x * m, cy = h / 2 - eye.y * m, turn = -two.turn, cos = Math.cos(turn), sin = Math.sin(turn);
    /** A place on the screen, in the px of the poster. */ const back = (x: number, y: number): [number, number] => { const u = w / 2 + x * m - cx, v = h / 2 - y * m - cy; return [(cx + (u * cos + v * sin) / z - X) / K, (cy + (v * cos - u * sin) / z - Y) / K]; };
    const R = .3 * Math.min(c.of.w, c.of.h), at = back(t.x, t.y), ways = t.way.map(q => { const a = back(q.x, q.y), b = back(q.x + q.dx, q.y + q.dy); return { a, d: [b[0] - a[0], b[1] - a[1]] }; });
    const push = !on ? undefined : (p: { kind: string; mid: [number, number] }): [number, number] | null => { if (p.kind === 'ground') return null; let x = p.mid[0] - at[0], y = p.mid[1] - at[1]; const far = Math.hypot(x, y) + 1e-6, k = t.k * R * .55 * Math.exp(-((far / R) ** 2)) / far; x *= k; y *= k; for (const q of ways) { const n = Math.exp(-(((p.mid[0] - q.a[0]) ** 2 + (p.mid[1] - q.a[1]) ** 2) / (R * R))); x += q.d[0] * n; y += q.d[1] * n; } return Math.abs(x) + Math.abs(y) < .3 ? null : [x, y]; };
    // the poster in the middle, then turned and brought nearer about the place of the hand
    const Z = K * z, ox = X - cx, oy = Y - cy; return { w, h, k: Z, l: poses(c, { ...this.s.work, way: this.front! }, this.moment()), by: push ? c.of.parts.map(push) : null, m: [Z * cos, Z * sin, -Z * sin, Z * cos, cx + z * (ox * cos - oy * sin), cy + z * (ox * sin + oy * cos)] };
  }
  private copies = new WeakMap<Pen, HTMLCanvasElement>();
  /** Rows of the picture that jump to the side, others eight times in a second. */
  private glitch(g: Pen, w: number, h: number) {
    const n = Math.floor(this.f.t * 8), s = this.s.work.seed; let c = this.copies.get(g); if (!c) this.copies.set(g, c = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext('2d', { alpha: false, willReadFrequently: Math.max(w, h) <= POINTS * FINE })!.drawImage(g.canvas, 0, 0);
    for (let i = 0; i < 9; i++) { const y = Math.floor(dice(s, n, i, 1) * h), b = Math.min(h - y, Math.ceil((.02 + .1 * dice(s, n, i, 2)) * h)), x = Math.round((dice(s, n, i, 3) - .5) * .5 * w); g.drawImage(c, 0, y, w, b, x, y, w, b); g.drawImage(c, 0, y, w, b, x > 0 ? x - w : x + w, y, w, b); }
  }
  /** The worker holds back what flashes among the pictures of vdo, and `draw` among those of the poster. Where one takes the place of the other the light of both counts: then the pictures of vdo are looked at here too. */
  private watch() {
    const f = this.f; if (f.show === this.over) return; const show = f.show; this.shown = show; f.show = this.over;
  }
  private shown: PlayFilm['show'] = () => {}; /** The way to the screen, with no watch over it. */ get plain() { return this.f.show === this.over ? this.shown : this.f.show; }
  private over: PlayFilm['show'] = (p, much) => { if (p === this.c) { this.shown(p, much); return; } const now = this.clock; if (!this.has && now - this.seen > SPAN) { this.shown(p, much); return; } const l = this.light, k = this.calm.let(l.from(p, ...this.in.place), l.w, l.h, now, much); if (k) this.shown(p, k); };
  /** What goes back: the way that is on, and a poster of rstr that came in. */ get end(): { way: Way; poster: PosterWork['poster']; mark: string } | null { return this.front ? { way: this.front, poster: this.got?.poster ?? this.s.work.poster, mark: this.got?.mark ?? this.s.desk.mark } : null; }
}

/** What Play begins with, and what it gives back. */
export interface Begin { film: FilmSt; poster: boolean; lent: string | null }
export interface End { work: FilmSt['work']; lent: string | null; poster: PosterFilm['end']; /** What a person saw last in Play: the film of the page goes on from there. */ last?: Last }
export class Pads {
  readonly play: Play; both: PosterFilm | null = null; private stage: Stage; private in: Inner; private lent: string | null = null; private keys = new Map<string, HTMLButtonElement>(); private mic: HTMLButtonElement; private from: Begin | null = null; private done: ((e: End) => void) | null = null;
  constructor(stage: Stage, lenders: readonly { id: string; name: string }[], home: SVGElement, word: string) {
    this.stage = stage;
    const p = this.play = among(() => new Play({
      box: document.body, state: () => this.from!.film,
      open: () => { this.poster = stage.poster(); this.both = this.lay(this.from!.poster); },
      close: (work, last) => { const poster = this.both!.end, done = this.done!; this.both!.leave(); this.both = null; this.done = null; document.removeEventListener('visibilitychange', this.away); done({ work, lent: this.lent, poster, last }); },
    })), q = this.in = p as unknown as Inner, d = p.display, { begin } = d, step = d.step.bind(d), was = { names: q.names.bind(p), paint: q.paint.bind(p), listen: q.listen.bind(p) };
    q.names = () => among(was.names); this.mic = q.sources.get('mic')!; q.sources.delete('mic'); q.paint = () => { was.paint(); this.paint(); }; q.listen = async s => { if (s === 'mic') this.quiet(); await was.listen(s); if (host.sounds.on !== 'mic') this.quiet(); q.paint(); };
    // a TV on the cable (tv.ts): the film begins anew on both sides, and with it the poster; what the suite does goes with the steps
    d.begin = () => { const o = this.both; if (o) p.film!.show = o.plain; const s = begin(); if (!s || !o) return s; const poster = JSON.parse(JSON.stringify(o.save())) as Saved; this.both = this.lay(false, poster).after(o); void this.send(); return Object.assign(s, { poster }); };
    d.step = (dt, b, a) => { const l = this.hears(), q = l && ['lent', fine(l.now), fine(l.long), l.bar] as Act as typeof a[number]; if (q) p.film!.act(q); step(dt, b, q ? [...a, q] : a); };
    for (const { id, name } of lenders) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.dataset.lends = id; const i = document.createElement('i'); i.className = 'pin'; b.append(i); b.addEventListener('click', () => void this.lend(id)); this.keys.set(id, b); q.more.append(b); }
    // one plain sign brings the suite back; it comes and goes with the keys
    const b = document.createElement('button'); b.type = 'button'; b.className = 'play-home'; b.setAttribute('aria-label', word); b.append(home); b.addEventListener('click', () => p.close()); p.root.append(b);
  }
  open(from: Begin, done: (e: End) => void) { if (this.play.film) return; this.from = from; this.done = done; this.name(from.lent); document.addEventListener('visibilitychange', this.away); this.play.open(); }
  close() { this.play.close(); }
  private poster!: PosterSt;
  /** The poster is laid into the film that Play has now. */
  private lay(front: boolean, was?: Saved): PosterFilm {
    const f = this.play.film!; return new PosterFilm(f, {
      s: this.poster, find: () => null, screen: (w, h) => this.screen(w, h), fill: () => this.fill(), act: (...a) => { if (this.play.film !== f) return; this.in.act(...a); void this.send(); },
      load: () => mover.stage(this.poster, this.stage.others()).catch(e => { if (this.play.film === f) this.in.say(e instanceof Error ? e.message : 'The poster did not come'); throw e; }),
    }, front, was);
  }
  /** The parts of the poster go to the TV, each time that its film begins and when they are here: it may have been loaded again. */
  private async send() { const d = this.play.display, g = this.both?.got; if (!d.live && !d.on || !g) return; for (const text of await pack(called(g.parts), g.parts)) { if (!d.on || this.both?.got !== g) return; window.VdoDisplay?.send(text); } }
  /** The app that lends its sound knows its tempo and its bar: nothing has to be guessed. */
  private hears(): Bar | null { const l = this.stage.lent, q = l.lender?.(), b = host.sounds.on === 'mic' && l.ctx && q?.playing() ? q.beat() : null; return b && { now: (l.ctx!.currentTime - (l.ctx!.outputLatency || l.ctx!.baseLatency || 0) - b.at) / b.long, long: b.long, bar: b.bar }; }
  private screen(w: number, h: number): Pen | null { if (this.play.output.on) return null; const c = this.in.picture; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d', { alpha: false }); }
  /** A window that has just opened, or has another size, has an empty canvas until the next picture: late on a slow machine, and longer while the limit of the flashes holds pictures back. So it gets the one of the desk at once, and a part of a new one comes over that and not over black. For the poster only: the scenes are vdo's own (backlog/12-empty-second-window.md). */
  private fill() { const o = this.play.output, s = this.both?.front && o.on ? o.size() : null, c = (o as unknown as { c: HTMLCanvasElement | null }).c; if (s && c && (c.width !== s[0] || c.height !== s[1])) o.show(this.in.picture, 1, ...s); }
  private name(id: string | null) { this.lent = id; this.stage.lent.lender = id ? () => this.stage.voice(id) : null; }
  /** The other app is silent, and Mic is a microphone again. */
  private quiet() { const id = this.lent; if (!id) return; if (host.sounds.on === 'mic') host.sounds.stop(); this.stage.voice(id)?.stop(); this.name(null); }
  private async lend(id: string) { const f = this.play.film; if (!f) return; const off = this.lent === id && host.sounds.on === 'mic'; this.quiet(); if (off) await this.in.source('none'); else { this.name(id); await this.in.source('mic'); } this.in.paint(); }
  /** The page is away: another app does not play on there, and it begins again only by a touch. */
  private away = () => { const f = this.play.film; if (!document.hidden || !f || !this.lent) return; this.quiet(); f.s = { ...f.s, work: { ...f.s.work, source: 'none' } }; };
  /** Play calls it with each step, and at once after a touch on Output. */
  private paint() { this.fill(); const on = host.sounds.on === 'mic', set = (b: HTMLButtonElement, v: boolean) => { const t = String(v); if (b.getAttribute('aria-pressed') !== t) b.setAttribute('aria-pressed', t); }; set(this.mic, on && !this.lent); for (const [id, b] of this.keys) set(b, on && this.lent === id); }
}
/** For the test: the poster never stands among the themes that vdo chooses from. */
export const themes = () => THEMES.map(t => t.id);
