// vdo in the suite: the film of the real app on its own engine, and the poster of rstr, in motion. Show chooses between them.
// Both can hear rdr, grv or esc. docs/vdo.md tells the rest.
import { APPS } from '../names.ts';
import { begin, drawWith, film, hearWith, host, rest, type Desk as FilmDesk, type Seen as FilmSeen, type Work as FilmWork } from '#vdo';
import { address } from '../bench/page.ts';
import { mirror, type Control, type Hand, type Other, type Parts, type Section, type State, type Steps } from '../contract.ts';
import { handOf, whole, type Half } from './vdo/half.ts';
import { short } from './vdo/moment.ts';
import { Lent } from './vdo/lent.ts';
import { Pads } from './vdo/play.ts';
import { cross } from '../shell/icons.ts';
import { W } from '../words.ts';
import poster from './vdo/poster.ts';
import type { Desk as PosterDesk, Seen as PosterSeen, Work as PosterWork } from './vdo/poster/types.ts';

/** The apps whose sound can be lent, as poster/types.ts has them. */
export const LENDERS = ['rdr', 'grv', 'esc'] as const; type Lender = typeof LENDERS[number];
interface Work { show: 'film' | 'poster'; film: FilmWork; poster: PosterWork; /** The app that the film hears; then its own source is the live one. */ lent: Lender | null }
interface Desk { film: FilmDesk; poster: PosterDesk }
type St = State<Work, Desk>; type N = FilmSeen | PosterSeen; type F = State<FilmWork, FilmDesk>; type P = State<PosterWork, PosterDesk>;

const TWICE: Record<string, string> = { source: 'poster-source', seconds: 'poster-seconds', hold: 'poster-hold' };
/** The same part each time while its state is the same: the engines ask whether it changed. */
const same = <T extends State>(make: (s: St) => T) => { let last: T | null = null; return (s: St): T => { const n = make(s); return last && last.work === n.work && last.desk === n.desk ? last : last = n; }; };
const FILM: Half<St, F> = { of: same(s => ({ work: s.work.film, desk: s.desk.film })), put: (s, p) => ({ work: p.work === s.work.film ? s.work : { ...s.work, film: p.work }, desk: p.desk === s.desk.film ? s.desk : { ...s.desk, film: p.desk } }), on: s => s.work.show === 'film', id: id => id };
const POSTER: Half<St, P> = { of: same(s => ({ work: s.work.poster, desk: s.desk.poster })), put: (s, p) => ({ work: p.work === s.work.poster ? s.work : { ...s.work, poster: p.work }, desk: p.desk === s.desk.poster ? s.desk : { ...s.desk, poster: p.desk } }), on: s => s.work.show === 'poster', id: id => TWICE[id] ?? id };

// ---- the sound of another app ----
const lender = (s: St): Lender | null => s.work.show === 'film' ? s.work.lent : s.work.poster.source === 'none' ? null : s.work.poster.source;
const lend = (s: St, id: Lender | null): St => s.work.show === 'poster' ? { ...s, work: { ...s.work, poster: { ...s.work.poster, source: id ?? 'none' } } } : { ...s, work: { ...s.work, lent: id, film: { ...s.work.film, source: id ? 'mic' : 'none' } } };
/** Another half comes to the front, and takes the sound of now with it. */
const turn = (s: St, show: Work['show']): St => { if (s.work.show === show) return s; const id = lender(s), t = { ...s, work: { ...s.work, show } }; return id || (show === 'film' && t.work.lent) ? lend(t, id) : t; };

// ---- the controls that both halves share ----
const of = (id: string) => film.controls.find(c => c.id === id) as Steps<F, FilmSeen>, sounds = of('source');
const show: Steps<St, N> = {
  id: 'show', name: 'Show', rows: ['Show'], kind: 'steps', steps: () => [{ id: 'film', name: 'Own scenes' }, { id: 'poster', name: `Poster of ${APPS.rstr}`, short: 'Poster' }], get: s => +(s.work.show === 'poster'),
  set: (s, i) => turn(s, i ? 'poster' : 'film'), hint: s => s.work.show === 'poster' ? `The poster that stands in ${APPS.rstr} now, in motion` : `Pictures that ${APPS.vdo} makes itself`,
};
const names = (s: St) => [...sounds.steps(FILM.of(s), null), ...LENDERS.map(id => ({ id, name: APPS[id] }))];
const source: Steps<St, N> = {
  id: 'source', name: 'Sound', rows: ['Sound'], kind: 'steps', there: FILM.on, steps: names, get: s => s.work.lent ? names(s).findIndex(q => q.id === s.work.lent) : sounds.get(FILM.of(s), null),
  set: (s, i) => { const id = names(s)[i].id; return LENDERS.includes(id as Lender) ? lend(s, id as Lender) : { ...s, work: { ...s.work, lent: null, film: sounds.set(FILM.of(s), i, null).work } }; }, hint: s => s.work.lent ? `The live sound of ${APPS[s.work.lent]}` : sounds.hint?.(FILM.of(s), null) ?? '',
};
/** These tabs stay, and say why they are empty. */
const WHY: Record<string, string> = { palette: `The colours of a poster are made in ${APPS.rstr}`, effect: 'A poster has no effects yet' };
const why = (f: string) => (s: St, n: N | null) => FILM.on(s) ? of(f).why && typeof of(f).why === 'string' ? of(f).why as string : '' : WHY[f];
/** What a control says when it is not there: only in its own half, else it would stand among the ones of the other. */
const quiet = (c: Control<any, any>, h: Half<St, any>) => c.why ? { why: (s: St, n: N | null) => h.on(s) ? typeof c.why === 'function' ? c.why(h.of(s), n) : c.why! : '' } : {};
const controls: Control<St, any>[] = [
  show, source,
  ...film.controls.filter(c => c.id !== 'source').map(c => whole<St, F>(c, FILM, c.id in WHY ? { why: why(c.id) } : quiet(c, FILM))),
  ...poster.controls.map(c => whole<St, P>(c, POSTER, { ...quiet(c, POSTER), rows: c.rows.map(r => `Poster: ${r}`) })),
];

// ---- what runs ----
let others: Other[] = [], hand: Hand<St, N> | null = null, now: St | null = null, met = false, clock = 0;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, voice = (id: string | null) => others.find(o => o.id === id)?.sound, lent = new Lent(); hearWith(lent);
const hears = (s: St) => { lent.lender = s.work.lent ? () => voice(s.work.lent) : null; };
/** A half comes to the front, or the app with it. */
function enter(s: St) {
  if (!hand) return; hears(s);
  if (s.work.show === 'poster') { poster.meet!(others, handOf(hand, POSTER)); return; }
  if (!met) { met = true; drawWith(address()); film.meet!([], handOf(hand, FILM)); return; }
  // it goes on where it was; a sound begins only at a touch, but one that is on is heard
  if (!calm() && (FILM.of(s).work.source === 'none' || voice(s.work.lent)?.playing())) film.sound!.play(FILM.of(s)); hand.draw();
}
function follow(s: St) {
  const was = now; now = s; hears(s); clearTimeout(clock);
  if (was && was.work.show !== s.work.show) { const on = half(was).sound!.playing(); if (was.work.show === 'film') rest(); else poster.sound!.leave(); if (s.work.show === 'film') film.sound!.follow(FILM.of(s)); else poster.sound!.follow(POSTER.of(s)); enter(s); if (on && !half(s).sound!.playing() && lender(s) === lender(was)) play(s); return; }
  if (s.work.show === 'poster') { poster.sound!.follow(POSTER.of(s)); return; }
  film.sound!.follow(FILM.of(s));
  // vdo sees one live source; that it is another app now only the suite knows
  if (was && was.work.lent !== s.work.lent && was.work.film.source === s.work.film.source && host.playing()) clock = window.setTimeout(() => { if (host.playing()) void lent.start('mic', 0); }, 320);
}
const brief = (s: F): F => ({ ...s, work: { ...s.work, from: short(s.work.from) } });
const half = (s: St): { sound?: { playing(): boolean } } => s.work.show === 'film' ? film : poster;
function play(s: St) { hears(s); if (s.work.show === 'film') film.sound!.play(FILM.of(s)); else poster.sound!.play(POSTER.of(s)); }

// ---- Play, the pads ----
let pads: Pads | null = null;
/** Play takes over the film as it stands, or the poster, with the sound of now; what it gives back is one step of undo. */
function perform(h: Hand<St, N>, back: () => void) {
  if (!met) { met = true; drawWith(address()); film.meet!([], handOf(h, FILM)); } const s = h.s, id = lender(s), f = FILM.of(s), p = s.work.show === 'poster'; if (p) poster.sound!.leave();
  pads ??= new Pads({ lent, voice, others: () => others, poster: () => POSTER.of(hand!.s) }, LENDERS.map(id => ({ id, name: APPS[id] })), cross(), W.home); Object.assign(globalThis, { pads }); // for the tests
  pads.open({ film: p ? { ...f, work: { ...f.work, source: id ? 'mic' : 'none' } } : f, poster: p, lent: id }, e => {
    const id = e.lent as Lender | null, q = e.poster; if (q) host.sounds.stop();
    h.put(s => ({ work: { ...s.work, show: q ? 'poster' : 'film', film: e.work, lent: id, poster: q ? { ...s.work.poster, poster: q.poster, at: null, way: q.way, source: id ?? 'none' } : s.work.poster }, desk: q ? { ...s.desk, poster: { ...s.desk.poster, mark: q.mark } } : s.desk }));
    // the picture goes on, and the sound with it
    if (!q) host.resume(e.last); else if (!calm()) poster.sound!.play(POSTER.of(h.s)); back();
  });
}

export default mirror<Work, Desk, N>({
  id: 'vdo', name: APPS.vdo, does: 'Pictures that move', engine: 'vdo',
  start: () => { const f = film.start(), p = poster.start(); return { work: { show: 'film', film: f.work, poster: p.work, lent: null }, desk: { film: f.desk, poster: p.desk } }; },
  read: raw => {
    const thing = (v: unknown) => (v && typeof v === 'object' ? v : {}) as Record<string, unknown>, r = thing(raw), w = thing(r.work), d = thing(r.desk), f = film.read({ work: w.film, desk: d.film }), p = poster.read({ work: w.poster, desk: d.poster }), lent = LENDERS.find(id => id === w.lent) ?? null;
    return { work: { show: w.show === 'poster' ? 'poster' : 'film', film: lent && f.work.source !== 'mic' ? { ...f.work, source: 'mic' } : f.work, poster: p.work, lent }, desk: { film: f.desk, poster: p.desk } };
  },
  controls,
  strip: (s, upright) => s.work.show === 'film' ? ['show', ...film.strip(FILM.of(s), upright)] : ['show', ...poster.strip(POSTER.of(s), upright).map(POSTER.id)], first: 'show',
  sections: [
    { name: 'Film', tabs: [{ name: 'Show', controls: ['show'] }, ...own(0), ...tabs('Motion'), ...tabs('Loop')] },
    { name: 'Form', tabs: [...own(1), ...tabs('Parts')] },
    // of these the poster has nothing yet: one line says so
    { name: 'Colour', tabs: own(2, 1) }, { name: 'Effects', tabs: own(3, 1) },
    { name: 'Sound', tabs: [...own(4), ...tabs('Sound')] },
  ],
  menu: [], keep: { name: 'Kept' }, undo: true,
  // each half knows its own moment; what was kept with none opens as before there were moments
  now: s => s.work.show === 'film' ? FILM.put(s, brief(film.now!(FILM.of(s)))) : POSTER.put(s, poster.now!(POSTER.of(s))), opened: s => { if (s.work.show === 'poster') poster.opened!(POSTER.of(s)); else if (s.work.film.from) begin(FILM.of(s)); },
  // the same word in both: another scene, or another way to move
  second: { name: 'Next', run: (s, hand) => { const q = s.work.show === 'film' ? (film.second as { run(s: F, h: unknown): F | string }).run(FILM.of(s), handOf(hand, FILM)) : (poster.second as { run(s: P, h: unknown): P | string }).run(POSTER.of(s), handOf(hand, POSTER)); return typeof q === 'string' ? q : s.work.show === 'film' ? FILM.put(s, q as F) : POSTER.put(s, q as P); } },
  meet: (l, h) => { others = l; hand = h; now = h.s; enter(h.s); }, hears: lender,
  sound: {
    playing: () => !!now && half(now).sound!.playing(), play: s => { now = s; play(s); }, follow, leave: () => { clearTimeout(clock); if (document.hidden) film.sound!.leave(); else rest(); poster.sound!.leave(); },
    stop: () => { if (now?.work.show === 'film') { film.sound!.stop(); voice(now.work.lent)?.stop(); } else poster.sound!.stop(); },
  },
  work: {
    at: 'page', name: 'Film', wide: true, shape: s => s.work.show === 'film' ? film.work.shape(FILM.of(s)) : poster.work.shape(POSTER.of(s)),
    draw: d => d.s.work.show === 'film' ? film.work.draw({ ...d, s: FILM.of(d.s) }) : poster.work.draw({ ...d, s: POSTER.of(d.s) }),
    words: s => s.work.show === 'film' ? film.work.words(FILM.of(s)) : poster.work.words(POSTER.of(s)),
    tap: (x, y, hand) => hand.s.work.show === 'film' ? film.work.tap!(x, y, handOf(hand, FILM)) : poster.work.tap!(x, y, handOf(hand, POSTER)),
  },
  alone: { name: 'Play pads', open: perform, close: () => pads?.close() },
  // "Use in" on rstr: the poster comes in and stands in front
  takes: { parts: { job: async (s, g: Parts, kit) => { const t = turn(s, 'poster'), a = await poster.takes!.parts!.job(POSTER.of(t), g, kit); return { ...a, s: a.s && POSTER.put(t, a.s as P) }; }, go: 'way' } },
  out: {
    controls: [...film.out!.controls, ...poster.out!.controls], simple: [...film.out!.simple, ...poster.out!.simple],
    make: (s, tell) => s.work.show === 'film' ? film.out!.make(FILM.of(s), tell) : poster.out!.make(POSTER.of(s), tell), line: s => s.work.show === 'film' ? film.out!.line(FILM.of(s)) : poster.out!.line(POSTER.of(s)),
    busy: { on: s => film.out!.busy!.on(FILM.of(s)) || poster.out!.busy!.on(POSTER.of(s)), stop: s => { film.out!.busy!.stop(FILM.of(s)); poster.out!.busy!.stop(POSTER.of(s)); }, name: 'Stop the export' },
  },
});
/** The tabs of a section of the real app; the first `both` of them are there for the poster too. */
function own(i: number, both = 0) { return film.sections[i].tabs.map((t, k): Section<St>['tabs'][number] => ({ name: t.name, controls: t.controls, ...(k < both ? {} : { when: FILM.on }) })); }
/** The tabs of a section of the poster. */
function tabs(section: string) { return poster.sections.find(q => q.name === section)!.tabs.map(t => ({ ...t, name: t.name === 'Poster' ? `From ${APPS.rstr}` : t.name, controls: t.controls.map(POSTER.id), when: POSTER.on })); }
