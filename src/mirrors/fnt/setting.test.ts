import { about, ALL, ends, faded, gOf, inside9, resting, Settings, SHAPES, START, STOPS, STYLES, TESTS, VERSION, weightEnds, type Setting, type SliderKey } from '#fnt';
import { expect, test } from 'vitest';
import fnt from '../fnt.ts';
import { largest, wrap } from './bench.ts';
import { controls, KEYS, result } from './controls.ts';
import { family, readSetting, same, seen, shuffle, withDeco, within } from './setting.ts';
import type { St } from './types.ts';

const by = (id: string) => controls.find(c => c.id === id) as any;
test('each slider of the engine has a control, and its two ends are the ends of the engine', () => {
  for (const k of KEYS) { const c = by(k); expect(c, k).toBeTruthy(); if (c.kind !== 'range') continue; const at = (v: number) => c.set(fnt.start(), v, null).work.s[k]; expect([at(0), at(100)], k).toEqual(ends(k as SliderKey)); }
  expect(by('bends').steps().map((q: { name: string }) => q.name)).toEqual(STOPS.bends);
});
test('the place of the start gives the start, and each place reads as it was set', () => {
  for (const [k] of ALL) { expect(within(k, seen(k, START)), k).toBe(START[k]); if (!STOPS[k]) for (let v = 0; v <= 100; v++) expect(seen(k, { ...START, [k]: within(k, v) }), `${k} ${v}`).toBe(v); }
});
test('what was stored is read back, and nonsense takes the start', () => {
  for (const s of TESTS) expect(readSetting(JSON.parse(JSON.stringify(s)))).toEqual(s);
  expect(readSetting({ weight: 900, width: 'x', bends: 40, a: 7, g: 3, deco: { forms: { A: 'dot', B: 'no', q: null, constructor: 'dot' }, two: 1 } })).toEqual({ ...START, weight: 137, bends: 50, deco: { forms: { A: 'dot' }, two: false } });
  expect(readSetting({ deco: { forms: null } })).toEqual(START);
});
test('a box takes its letters, gives them back, and no box is no decoration', () => {
  const box = by('boxes'), at = (n: string) => box.steps(fnt.start(), null).findIndex((q: { name: string }) => q.name === n), s0 = fnt.start(), dot = box.flip(s0, at('Dot inside'), null), arch = box.flip(dot, at('Arches'), null);
  expect(dot.work.s.deco.forms).toEqual({ A: 'dot', C: 'dot', O: 'dot', 0: 'dot' }); expect(arch.work.s.deco.forms.A).toBe('arch'); expect(box.on(arch, at('Dot inside'), null)).toBe(false);
  const back = box.flip(arch, at('Arches'), null); expect(back.work.s.deco.forms).toEqual(dot.work.s.deco.forms); expect('deco' in box.flip(back, at('Dot inside'), null).work.s).toBe(false);
});
test('Shuffle: 300 typefaces, each where the engine promises that every letter is right, and few alike', () => {
  let s = fnt.start() as St; const all = new Set<string>(); for (let i = 0; i < 300; i++) { const next = shuffle(s); expect(inside9(faded(next.work.s))).toBe(true); expect(next.work.sheet).not.toBe(s.work.sheet); expect(fnt.read(JSON.parse(JSON.stringify(next)))).toEqual(next); all.add(JSON.stringify(next.work.s)); s = next; } expect(all.size).toBeGreaterThan(290);
});
test('the name in a file, and the result in words', () => {
  expect(family(TESTS[2])).toMatch(/^Letter Test 3 [0-9A-Z]{3}$/); expect(family(START)).toMatch(/^Letter Mine 1 [0-9A-Z]{3}$/); expect(family(withDeco(START, { forms: { A: 'dot' }, two: false }))).not.toBe(family(START)); expect(same(START, { ...START, g: 0 })).toBe(true);
  const s = fnt.start(); s.work.marks = ['a', 'R']; expect(result(s)).toMatch(/Mine 1 \(weight 35, .*\): wrong a R\./);
});
test('lines: nothing is lost, and one long word is one line', () => {
  const wide = (t: string) => t.length * 500; expect(wrap('one two three', 3500, wide)).toEqual(['one two', 'three']); expect(wrap('a\n\nb', 900, wide)).toEqual(['a', '', 'b']);
  const l = largest('The quick brown fox jumps over the lazy dog', 1000, 1400, 1200, wide); expect(l.lines.join(' ')).toBe('The quick brown fox jumps over the lazy dog'); expect(l.lines.length).toBeGreaterThan(3); expect(largest('Handmade', 1000, 1400, 1200, wide).lines).toEqual(['Handmade']);
});

const of = (s: Partial<Setting>): St => ({ ...fnt.start(), work: { ...fnt.start().work, s: { ...START, ...s } } });
test('work from before Shape had styles opens as in fnt itself: the same setting out of the same numbers', () => {
  for (const s of [{ shape: 0 }, { shape: 18, corners: 3, width: 9 }, { shape: 49 }, { shape: 50 }, { shape: 80 }, { shape: 35, serifs: 28, thick: 40, g: 100 }, { serifs: 1 }, { serifs: 12, thick: 0 }, { shape: 10, serifs: 180, thick: 150, weight: 90 }, { serifs: 60, g: 0 }]) {
    const old = { ...START, ...s }, its = new Settings(); its.unpack({ letters: '10c', mines: 1, at: 6, store: [...its.list.map(x => ({ ...x, marks: [] })), { name: 'Mine 1', s: old, marks: [], seen: true, test: false }] });
    const { work } = fnt.read({ work: { s: old, marks: ['a'] } }); expect(work.s, JSON.stringify(s)).toEqual({ ...its.now.s, g: gOf(its.now.s) }); expect([work.letters, work.marks]).toEqual([VERSION, []]);
    expect(fnt.read({ work: JSON.parse(JSON.stringify(work)) }).work, 'and only once').toEqual(work); }
});
test('a test that was open before is the test of today, as in fnt', () => {
  const O = { shape: 50, g: 100 }; // the six of letters 10c
  [{ weight: 34, contrast: 18, shape: 58 }, { weight: 30, contrast: 10, shape: 0, a: 100 }, { ...O, weight: 38, width: 47, spacing: 46, contrast: 58, serifs: 28, shape: 35, thick: 40, curve: 90, corners: 8, ap: 55, xh: 42 }, { weight: 40, width: 36, contrast: 9, shape: 88 }, { ...O, weight: 50, width: 48, contrast: 88, serifs: 26, shape: 42, thick: 44, curve: 12, ap: 40 }, { ...O, weight: 43, spacing: 46, contrast: 30, serifs: 26, shape: 80, thick: 52, curve: 0 }]
    .forEach((s, i) => expect(fnt.read({ work: { s: { ...START, ...s } } }).work.s, `Test ${i + 1}`).toEqual(TESTS[i]));
});
test('Shape has the styles of the engine, in their order, and Intensity is there with a style only', () => {
  const shape = by('shape'), much = by('much'), s0 = fnt.start(); expect(shape.steps(s0).map((q: { name: string }) => q.name)).toEqual(['None', ...SHAPES.slice(1).map(q => about(q!).name)]); for (const s of Object.keys(STYLES)) expect(SHAPES).toContain(s);
  expect([much.there(s0), much.set(s0, 40)]).toEqual([false, s0]);
  SHAPES.forEach((style, i) => { const s = shape.set(s0, i); expect(shape.get(s)).toBe(i); if (!style) return; expect(much.there(s)).toBe(true); expect(much.get(s), style).toBe(about(style).first); expect(fnt.read(JSON.parse(JSON.stringify(s)))).toEqual(s); expect('style' in shape.set(s, 0).work.s).toBe(false); });
  expect(readSetting({ style: 'no such', much: 300 })).toEqual({ ...START, much: 100 }); expect(same(START, { ...START, much: 40 })).toBe(true); expect(same({ ...START, style: 'pen', much: 40 }, { ...START, style: 'pen', much: 41 })).toBe(false);
});
test('what rests with a style in fnt rests here, says why, and nothing else does', () => {
  const ids = ALL.map(([k]) => k).filter(k => k !== 'shape'); expect(by('square').there(of({ style: 'pen', much: 100 }))).toBe(false);
  for (const style of SHAPES.slice(1)) for (const much of [0, 49, 50, 99, 100]) { const s = of({ style, much, serifs: 40 }); // Serif thickness and curve need serifs
    for (const k of [...ids, 'a', 'g'] as const) { const off = resting(s.work.s, k), c = by(k); expect(c.there?.(s, null) ?? true, `${style} ${much} ${k}`).toBe(!off); if (off) expect(c.why(s)).toBe(`Rests with ${about(style!).name}`); } }
  const [thin, thick] = weightEnds('pen'), hint = (weight: number, much = 100) => by('weight').hint(of({ style: 'pen', much, weight })); expect([hint(thick + 1), hint(thin - 1), hint(35), hint(thick + 1, 99)]).toEqual(['Thickest with Pen', 'Thinnest with Pen', '', '']);
  expect(by('thick').why(fnt.start())).toBe('Works when Serifs is over 0'); expect(by('boxes').there(of({ serifs: 40, style: 'pen', much: 100 }))).toBe(true); expect(by('boxes').there(of({ serifs: 40, style: 'pen', much: 99 }))).toBe(false);
});

const G = (s: Partial<Setting>, letters?: string) => fnt.read({ work: { s: { ...START, g: null, ...s }, ...(letters ? { letters } : {}) } }).work.s.g;
test('a kept g that nobody chose keeps the form that was drawn, and it is written down', () => {
  for (const letters of ['10e', '10f']) for (const [s, g] of [
    [{ serifs: 0 }, 0], [{ serifs: 34 }, 0], [{ serifs: 35 }, 100], [{ serifs: 100 }, 100], [{ serifs: 100, g: 0 }, 0], [{ serifs: 0, g: 100 }, 100],
    [{ serifs: 40, style: 'round', much: 100 }, 100], // Round moves no serifs
    [{ serifs: 40, style: 'creatrio', much: 0 }, 100], [{ serifs: 40, style: 'creatrio', much: 12 }, 100], [{ serifs: 40, style: 'creatrio', much: 13 }, 0], [{ serifs: 69, style: 'creatrio', much: 49 }, 100], [{ serifs: 68, style: 'creatrio', much: 49 }, 0], // on the way to a drawn style the serifs get smaller first
    [{ serifs: 100, style: 'creatrio', much: 50 }, 0], [{ serifs: 0, style: 'pen', much: 50 }, 100], [{ serifs: 0, style: 'pen', much: 49 }, 0], // from 50 on the form is the one of the style
  ] as [Partial<Setting>, number][]) expect(G(s, letters), `${letters} ${JSON.stringify(s)}`).toBe(g);
  for (const [serifs, g] of [[0, 0], [1, 100], [20, 100], [180, 100]]) expect(G({ serifs }), `letters 10c, Serifs ${serifs}`).toBe(g);
});
test('g has one storey until a person chooses two, and a choice stays: no control of Simple and no Shuffle changes the choice', () => {
  const s0 = fnt.start(), g = by('g'), chosen = (s: St) => s.work.s.g; expect(chosen(s0)).toBe(0); expect([g.held, g.free, g.hint]).toEqual([undefined, undefined, undefined]); expect(g.steps(s0).map((q: { name: string }) => q.name)).toEqual(['One storey', 'Two storeys']);
  for (const i of [0, 1]) { const from = g.set(s0, i, null) as St, form = i * 100; let s = from;
    for (const id of fnt.strip(s0, false).concat('much', 'letter')) { const c = by(id), n = c.kind === 'range' ? [0, 33, 35, 100] : c.steps(s0, null).map((_: unknown, k: number) => k); for (const v of n) { const next = c.set(from, v, null) as St; expect([chosen(next), gOf(next.work.s)], `${id} ${v}`).toEqual([form, form]); s = c.set(s, v, null); expect(chosen(s)).toBe(form); } }
    for (let k = 0; k < 60; k++) { s = shuffle(s); expect([chosen(s), gOf(s.work.s)], 'Shuffle').toEqual([form, form]); }
    const back = fnt.read(JSON.parse(JSON.stringify(by('serifs').set(from, 100, null)))); expect(chosen(back), 'after a reload').toBe(form); }
  // the one exception is in the engine: from Intensity 50 on Pen has its own g, with two storeys; the choice stays under it
  for (const [much, form] of [[49, 0], [50, 100]]) { const s = of({ style: 'pen', much, g: 0 }).work.s; expect([s.g, gOf(faded(s))], `Pen ${much}`).toEqual([0, form]); }
  // each of the six tests, then Serifs; and the start again
  TESTS.forEach((t, i) => { const s = by('from').set(s0, i, null) as St, form = t.g; expect(form).not.toBeNull(); expect(gOf((by('serifs').set(s, 100, null) as St).work.s), `Test ${i + 1}`).toBe(form); });
  let s = by('serifs').set(g.set(s0, 1, null), 60, null) as St; by('drop').run('drop', { get s() { return s; }, put: (f: (s: St) => St) => { s = f(s); }, say() {} }); expect(chosen(s)).toBe(0);
});
