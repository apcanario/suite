// The g of a kept font. Up to letters 10f it was the whole drawing of its style from Intensity 50 on, when Serifs still stood at 35 or more after the style had made them smaller; from 10g on the engine needs the mark `whole` for that.
import { drawnOf, load, place, SHAPES, START, VERSION, wholeThen, type Setting } from '#fnt';
import { expect, test, vi } from 'vitest';
import fnt from '../fnt.ts';
import { controls } from './controls.ts';
import { family, same } from './setting.ts';
import type { St } from './types.ts';

/** The rule of letters 10g, for an engine that does not have it yet. With one that has it, its own counts. */
vi.mock('../../../apps/fnt/src/ui/settings.ts', async real => {
  const its = await real<Record<string, unknown>>(), { drawnOf, faded } = await import('../../../apps/fnt/src/engine/shape.ts'), { STYLES } = await import('../../../apps/fnt/src/engine/styles.ts');
  const then = (s: Setting, letters?: string) => { const d = drawnOf(s); return /^10[d-f]$/.test(letters ?? '') && !!d && s.much! >= 50 && s.much! < 100 && !STYLES[d].jump.includes('g') && faded(s).serifs >= 35; };
  return { ...its, wholeThen: its.wholeThen ?? then };
});
const by = (id: string) => controls.find(c => c.id === id) as any, again = (s: St) => fnt.read(JSON.parse(JSON.stringify(s)));
const open = (s: Partial<Setting>, letters: string) => fnt.read({ work: { s: { ...START, ...s }, letters } });
const GROWS = ['roman', 'circle', 'roadsign', 'screen', 'compass', 'gothic', 'melted', 'creatrio', 'cassiopeia', 'rings'], KEPT = { serifs: 100, much: 60 } as const;

test('a font kept with letters 10d to 10f gets the mark where its g was the whole drawing, and only there', () => {
  for (const style of SHAPES.slice(1) as NonNullable<Setting['style']>[]) for (const letters of ['10d', '10e', '10f']) for (const g of [null, 0, 100])
    expect(open({ ...KEPT, style, g }, letters).work.s.whole, `${style} ${letters} ${g}`).toBe(GROWS.includes(style) ? true : undefined);
  for (const [s, letters] of [[{ much: 49 }, '10f'], [{ much: 100 }, '10f'], [{ serifs: 34 }, '10f'], [{}, '10g'], [{}, '10c'], [{ style: undefined }, '10f']] as [Partial<Setting>, string][]) expect('whole' in open({ ...KEPT, style: 'roman', ...s }, letters).work.s, JSON.stringify([s, letters])).toBe(false);
  expect('whole' in fnt.read({ work: { s: { ...START, ...KEPT, style: 'roman' } } }).work.s, 'letters 10c, with no name').toBe(false);
});
test('the mark stays: after a reload, after another setting, and when it is kept again. Another Shape takes it away', () => {
  const s = open({ ...KEPT, style: 'roman' }, '10f'); expect(s.work.letters).toBe(VERSION); expect(again(s)).toEqual(s);
  const now = again({ ...s, work: { ...s.work, letters: '10g' } }); expect(now.work.s).toEqual(s.work.s);
  for (const [id, v] of [['weight', 70], ['width', 20], ['much', 80], ['corners', 30]] as const) expect(again(again(by(id).set(s, v, null))).work.s.whole, id).toBe(true);
  expect(fnt.read({ work: { s: { ...s.work.s, whole: 1 }, letters: '10g' } }).work.s, 'nonsense is no mark').not.toHaveProperty('whole');
  expect(fnt.read({ work: { s: { ...START, whole: true }, letters: '10g' } }).work.s, 'no style, no mark').toEqual(START);
  for (const style of [0, SHAPES.indexOf('circle')]) expect(by('shape').set(s, style, null).work.s, `Shape ${style}`).not.toHaveProperty('whole');
});
test('Shape to other styles and back to the first one gives the mark back, and only to the setting that had it', () => {
  const to = (s: St, style?: string) => by('shape').set(s, SHAPES.indexOf(style as Setting['style']), null) as St, s = open({ ...KEPT, style: 'roman' }, '10f');
  expect(to(to(to(to(s, 'circle'), 'gothic'), undefined), 'roman')).toEqual(s);
  expect(to(by('weight').set(to(s, 'circle'), 70, null), 'roman').work.s, 'another setting in between').not.toHaveProperty('whole');
  const { whole: _, ...grows } = s.work.s, other = { ...s, work: { ...s.work, s: grows } }; expect(to(to(other, 'circle'), 'roman'), 'one that never had it').toEqual(other);
});
test('with the mark it is another font: it is not the same, and its file has another name', () => {
  const { whole, ...s } = open({ ...KEPT, style: 'roman' }, '10f').work.s; expect(whole).toBe(true);
  expect([same(s, { ...s, whole }), same({ ...s, whole }, { ...s, whole })]).toEqual([false, true]); expect(family({ ...s, whole })).not.toBe(family(s));
});
test('the g of a kept font is the whole drawing of its style, also after another setting', async () => {
  const drawn = (s: Setting) => JSON.stringify(place(s, { chars: 'g', only: [] }).M.g.contours);
  for (const style of GROWS as NonNullable<Setting['style']>[]) {
    await load(style); const s = open({ ...KEPT, style }, '10f'); expect(drawnOf(s.work.s)).toBe(style); expect(wholeThen(s.work.s, '10f')).toBe(true);
    // in letters 10f every engine drew it so; the mark says the same to a later one
    for (const q of [s, again(by('width').set(s, 20, null))]) expect([q.work.s.whole, drawn(q.work.s)], style).toEqual([true, drawn({ ...q.work.s, whole: true })]);
  }
});
