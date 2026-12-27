// Every control of fnt, by the rows of docs/start/strip/SPEC.md, section 10. The words are drafts; those of the decorative group are placeholders.
import { about, ALL, aOf, choose, drawnOf, faded, FAMILIES, FORMS, gOf, intensityOf, NAME, NAMES, resting, SHAPES, START, STOPS, TEN, TESTS, Settings, weightEnds, type Form, type Setting, type SliderKey } from '#fnt';
import type { Act, Control, Mix, Range, Steps, Text } from '../../contract.ts';
import { EVERY } from './bench.ts';
import { decoOf, same, seen, withDeco, within } from './setting.ts';
import { SHEETS, VIEWS, type Desk, type Seen, type St, type Work } from './types.ts';

type C = Control<St, Seen>;
const work = (s: St, w: Partial<Work>): St => ({ ...s, work: { ...s.work, ...w } }), desk = (s: St, d: Partial<Desk>): St => ({ ...s, desk: { ...s.desk, ...d } });
const put = (s: St, x: Partial<Setting>) => work(s, { s: { ...s.work.s, ...x } });
/** A control that rests with a style in fnt rests here too. `more`: its own reason to be closed. */
const rests = (s: Setting, k: SliderKey | 'a' | 'g') => resting(s, k) ? `Rests with ${about(s.style!).name}` : '';
const awake = (k: SliderKey, more: Pick<C, 'there' | 'why'> = {}): Pick<Range<St, Seen>, 'there' | 'why'> => ({
  there: s => !resting(s.work.s, k) && (more.there?.(s, null) ?? true), why: s => rests(s.work.s, k) || (typeof more.why === 'string' ? more.why : ''),
});
const slide = (k: SliderKey, row: string, name = row, more: Partial<Range<St, Seen>> = {}): Range<St, Seen> => ({
  id: k, name, rows: [row], kind: 'range', min: 0, max: 100, home: seen(k, START), get: s => seen(k, s.work.s), set: (s, v) => seen(k, s.work.s) === v ? s : put(s, { [k]: within(k, v) }), ...more, ...awake(k, more),
});
const serifs = { there: (s: St) => s.work.s.serifs > 0, why: 'Works when Serifs is over 0' };
/** The setting that the base letters are drawn with: on the way to a style the resting sliders go to the place that fits it. */
const base = (s: St) => faded(s.work.s);
const plain = (s: St) => base(s).serifs <= 0, NEED = 'Works when Serifs is 0';

const FIVE = STOPS.bends!, square = (id: string, name: string): Steps<St, Seen> => ({
  id, name, rows: ['Smooth to square'], kind: 'steps', steps: () => FIVE.map(n => ({ id: n, name: n })), get: s => Math.round(s.work.s.bends / 25), set: (s, i) => put(s, { bends: i * 25 }), ...awake('bends'),
});
/** The setting with the mark of a kept g (`whole`) that Shape left last. The mark is for its own style; who comes back to that same setting, in one slide or by taps, has it again. */
let left: Setting | null = null;
/** The stops of Shape, out of the engine: the base letter, then each style. */
const shape: Steps<St, Seen> = {
  id: 'shape', name: 'Shape', rows: ['Shape'], kind: 'steps', steps: () => SHAPES.map(q => ({ id: q ?? 'none', name: q ? about(q).name : 'None' })), get: s => Math.max(0, SHAPES.indexOf(s.work.s.style)),
  set: (s, i) => { if (SHAPES[i] === s.work.s.style) return s; const from = s.work.s, { whole, ...to } = from; if (whole) left = from; else if (from.style === left?.style) left = null; choose(to, SHAPES[i]); return work(s, { s: left && same({ ...to, whole: true }, left) ? { ...to, whole: true } : to }); },
};
const much: Range<St, Seen> = {
  id: 'much', name: 'Intensity', rows: ['Intensity'], kind: 'range', min: 0, max: 100, get: s => s.work.s.much ?? 0, set: (s, v) => !s.work.s.style || (s.work.s.much ?? 0) === v ? s : put(s, { much: v }), there: s => !!s.work.s.style, why: 'Needs a Shape',
};
/** With the letters of a style alone, Weight ends where the style does. */
const full = (s: St) => { const q = s.work.s, d = drawnOf(q); if (!d || intensityOf(q) < 100 || resting(q, 'weight')) return ''; const [thin, thick] = weightEnds(d); return q.weight > thick ? `Thickest with ${about(d).name}` : q.weight < thin ? `Thinnest with ${about(d).name}` : ''; };
const storeys = (k: 'a' | 'g', names: [string, string], own: (s: Setting) => string): Steps<St, Seen> => { const why = (s: Setting) => rests(s, k) || own(s); return {
  id: k, name: `Letter ${k}`, rows: [`${k}, one or two storeys`], kind: 'steps', steps: () => names.map(n => ({ id: n, name: n })), // both letters: one storey first, then two. The engine has them the other way round for a
  get: s => { const v = (k === 'a' ? aOf : gOf)(s.work.s) / 100; return k === 'a' ? 1 - v : v; }, set: (s, i) => put(s, { [k]: (k === 'a' ? 1 - i : i) * 100 }), there: s => !why(s.work.s), why: s => why(s.work.s),
}; };

// ---- the decorative letters ----
const MIX = 'mix', without = (o: Record<string, Form>, c: string) => { const { [c]: _, ...rest } = o; return rest; };
const boxes: Mix<St, Seen> = {
  id: 'boxes', name: 'Change capitals', rows: ['Ten boxes and the mix'], kind: 'mix', there: plain, why: NEED,
  steps: (_, n) => [...FAMILIES.map(f => ({ id: f.form, name: f.name, off: !!n && [...f.of].every(c => n.out.includes(`${c} ${f.form}`)) })), { id: MIX, name: 'Plain and changed in one word' }],
  on: (s, i) => { const d = decoOf(s.work.s), f = FAMILIES[i]; return f ? [...f.of].every(c => d.forms[c] === f.form) : d.two; },
  flip(s, i, n) {
    const d = decoOf(s.work.s), f = FAMILIES[i]; if (!f) return work(s, { s: withDeco(s.work.s, { ...d, two: !d.two }) });
    const on = boxes.on(s, i, n), was = { ...s.desk.was }; let forms = { ...d.forms };
    // a box takes its letters from another one, and gives them back when it goes off
    for (const c of f.of) if (on) { const w = was[c]; forms = w && w[0] === f.form && w[1] && w[1] !== f.form ? { ...forms, [c]: w[1] as Form } : without(forms, c); delete was[c]; } else if (forms[c] !== f.form) { was[c] = [f.form, forms[c] ?? null]; forms = { ...forms, [c]: f.form }; }
    return desk(work(s, { s: withDeco(s.work.s, { ...d, forms }) }), { was });
  },
  hint(s, n) {
    const d = decoOf(s.work.s), by = Object.entries(d.forms).filter(([c]) => c < 'a').map(([c, f]) => n?.out.includes(`${c} ${f}`) ? `${c} stays plain` : `${c} ${NAME[f].toLowerCase()}`);
    return [d.two ? 'Small letters give the plain ones, capitals the changed ones' : '', by.join(', ')].filter(Boolean).join('. ');
  },
};
/** The letters that have forms: capitals, small letters, 0. With the mix a small letter is a plain capital, so it has none. */
const WITH = Object.keys(FORMS).sort((a, b) => +(a >= 'a') - +(b >= 'a') || +(a < 'A') - +(b < 'A') || (a < b ? -1 : 1)), list = (s: St) => decoOf(s.work.s).two ? WITH.filter(c => c < 'a') : WITH;
const inHand = (s: St) => { const l = list(s), c = s.desk.letter; return l.includes(c) ? c : l.includes(c.toUpperCase()) ? c.toUpperCase() : 'A'; };
const which: Steps<St, Seen> = {
  id: 'which', name: 'Letter to change', rows: ['Letter by letter'], kind: 'steps', there: plain, why: NEED, steps: s => list(s).map(c => ({ id: c, name: c })), get: s => list(s).indexOf(inHand(s)), set: (s, i) => desk(s, { letter: list(s)[i], view: 'letter' }),
  hint: s => { const l = Object.keys(decoOf(s.work.s).forms); return l.length ? `Changed: ${l.join(' ')}` : ''; },
};
const form: Steps<St, Seen> = {
  id: 'form', name: s => `Form of ${inHand(s)}`, rows: ['Letter by letter'], kind: 'steps', there: plain, why: NEED,
  steps: (s, n) => { const c = inHand(s); return [{ id: 'plain', name: 'Plain' }, ...FORMS[c].map(f => ({ id: f, name: NAME[f], off: !!n?.out.includes(`${c} ${f}`) }))]; },
  get: s => { const c = inHand(s), f = decoOf(s.work.s).forms[c]; return f ? FORMS[c].indexOf(f) + 1 : 0; },
  set: (s, i) => { const c = inHand(s), d = decoOf(s.work.s); return desk(work(s, { s: withDeco(s.work.s, { ...d, forms: i ? { ...d.forms, [c]: FORMS[c][i - 1] } : without(d.forms, c) }) }), { was: Object.fromEntries(Object.entries(s.desk.was).filter(([k]) => k !== c)), letter: c, view: 'letter' }); },
  hint: (s, n) => n?.out.includes(`${inHand(s)} cut`) && inHand(s) === 'a' && !aOf(base(s)) ? 'Cut needs an a with one storey' : n?.out.some(o => o.startsWith(`${inHand(s)} `)) ? 'What is grey does not fit this weight and width' : '',
};
const act = (id: string, name: string, row: string, run: Act<St, Seen>['run'], more: Partial<Act<St, Seen>> = {}): Act<St, Seen> => ({ id, name, rows: [row], kind: 'act', acts: () => [{ id, name }], run, ...more });
const text = (id: 'text' | 'title' | 'para', name: string, rows: string[], long = false): Text<St, Seen> => ({ id, name, rows, kind: 'text', long, get: s => s.work[id], set: (s, t) => work(s, { [id]: t }) });

/** The result in one line, as the real app writes it. */
export function result({ work: w }: St): string {
  const all = new Settings(), i = TESTS.findIndex(t => same(t, w.s)); if (i >= 0) all.open(all.list[i]); else { all.own(); all.now.s = { ...w.s }; }
  w.marks.forEach(c => all.mark(c)); return all.line();
}
const BLANK = (s: St) => same(s.work.s, START) && !s.work.marks.length;

export const controls: C[] = [
  slide('weight', 'Weight', 'Weight', { hint: full }), slide('width', 'Width'), slide('contrast', 'Contrast'), slide('serifs', 'Serifs'), shape, much, square('square', 'Square'), square('bends', 'Smooth to square'), slide('corners', 'Corners'), slide('spacing', 'Spacing'),
  { id: 'view', name: 'View', rows: ['As a page'], kind: 'steps', steps: () => [{ id: 'letter', name: 'Letter' }, { id: 'word', name: 'Word' }, { id: 'page', name: 'Page' }], get: s => VIEWS.indexOf(s.desk.view), set: (s, i) => desk(s, { view: VIEWS[i] }) },
  { id: 'letter', name: 'Letter', rows: ['Letter by letter'], kind: 'steps', steps: () => EVERY.map(c => ({ id: c, name: c })), get: s => EVERY.indexOf(s.desk.letter), set: (s, i) => desk(s, { letter: EVERY[i] }) },

  slide('trap', 'Ink traps'), slide('point', 'Sharp points', 'Sharp points', { hint: () => 'Seen on A M N V W v w' }),
  slide('thick', 'Serif thickness', 'Serif thickness', serifs), slide('curve', 'Serif curve', 'Serif curve', serifs),
  slide('ap', 'Aperture', 'Aperture', { hint: () => 'How open a c e s are' }),
  slide('cut', 'End cut', 'End cut', { say: v => NAMES.cut?.[v] ?? String(v), there: s => s.work.s.bends === 0, why: 'Works when Smooth to square is Smooth' }),
  slide('xh', 'X-height', 'Small letters'), slide('asc', 'Ascenders'), slide('desc', 'Descenders'), slide('cap', 'Capital height', 'Capitals'), slide('capw', 'Capital widths', 'Capital widths', { hint: () => 'From even to old: a narrow E and S, a wide O' }),
  slide('print', 'Old print'),

  storeys('a', ['One storey', 'Two storeys'], s => s.deco?.two ? 'Rests while plain and changed letters stand in one word' : aOf({ ...s, a: 100 }) !== 100 ? `Has two storeys at ${FIVE[Math.round(s.bends / 25)]}` : ''),
  storeys('g', ['One storey', 'Two storeys'], s => s.deco?.two ? 'Rests while plain and changed letters stand in one word' : ''),
  boxes,
  ...['no-serifs', 'no-serifs-here'].map(id => act(id, 'Set serifs to 0', 'Set serifs to 0', (_, h) => h.put(s => put(s, { serifs: 0 })), { there: s => !plain(s) })),
  which, form,
  act('all-plain', 'All plain', 'All plain', (_, h) => h.put(s => desk(work(s, { s: withDeco(s.work.s, { forms: {}, two: false }) }), { was: {} })), { acts: s => [{ id: 'all-plain', name: 'All plain', off: !s.work.s.deco }] }),

  { id: 'from', name: 'Start from', rows: ['Test 1 to 6'], kind: 'steps', steps: () => ['Even', 'Circles', 'Book', 'Narrow', 'High contrast', 'Slab'].map((name, i) => ({ id: `test ${i + 1}`, name })), get: s => TESTS.findIndex(t => same(t, s.work.s)), set: (s, i) => desk(work(s, { s: { ...TESTS[i] }, marks: [] }), { was: {} }) },
  { id: 'sheet', name: 'Colour of the sheet', rows: [], kind: 'steps', steps: () => SHEETS.map(q => ({ id: q.id, name: q.name, colours: [q.ground, q.ink] })), get: s => s.work.sheet, set: (s, sheet) => work(s, { sheet }) },
  text('text', 'Your text', ['Your text']), text('title', 'Title of the page', ['As a page']), text('para', 'Text of the page', ['As a page'], true),
  { id: 'wrong', name: 'Which letters are wrong?', rows: ['Which letters are wrong?'], kind: 'mix', steps: () => TEN.map(c => ({ id: c, name: c })), on: (s, i) => s.work.marks.includes(TEN[i]), flip: (s, i) => work(s, { marks: s.work.marks.includes(TEN[i]) ? s.work.marks.filter(c => c !== TEN[i]) : [...s.work.marks, TEN[i]] }) },
  act('copy', 'Copy your result', 'Copy', (_, h) => h.copy(result(h.s))),
  act('drop', 'Delete my setting', 'Delete', (_, h) => { h.put(s => desk(work(s, { s: { ...START }, marks: [] }), { was: {} })); h.say('All sliders are at their start. Undo goes back'); }, { acts: s => [{ id: 'drop', name: 'Delete my setting', off: BLANK(s) }] }),
];
/** The sliders of the engine: a test asks that each has its control. */
export const KEYS = ALL.map(([k]) => k);
