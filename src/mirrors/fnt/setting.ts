// The setting of fnt as plain data: what a person sees of it, how it is read back, its name in a file, and Shuffle.
import { about, ALL, ends, faded, FAMILIES, FORMS, gOf, inside, inside9, known, resting, rounded, shown, since10c, START, STOPS, TESTS, wholeThen, type Deco, type Form, type Setting, type SliderKey } from '#fnt';
import type { St } from './types.ts';
import { SHEETS } from './types.ts';

/** The number that a person sees, and back. The place of the start gives the start itself, though it lies between two whole numbers. */
export const seen = (k: SliderKey, s: Setting) => Math.round(shown(k, s[k]));
export const within = (k: SliderKey, x: number) => x === Math.round(shown(k, START[k])) ? START[k] : Math.round(inside(k, x));
export const same = (a: Setting, b: Setting) => ALL.every(([k]) => a[k] === b[k]) && a.a === b.a && gOf(a) === gOf(b) && JSON.stringify(a.deco ?? null) === JSON.stringify(b.deco ?? null) && a.style === b.style && (!a.style || (a.much ?? 0) === (b.much ?? 0) && !a.whole === !b.whole);
/** The forms of a setting; no form and no mix is none at all, as the engine has it. */
export const withDeco = (s: Setting, d: Deco): Setting => { const { deco: _, ...rest } = s; return Object.keys(d.forms).length || d.two ? { ...rest, deco: d } : rest; };
export const decoOf = (s: Setting): Deco => s.deco ?? { forms: {}, two: false };

/** Up to letters 10c the slider Serifs had other ends, and Shape was a number. */
const OLD: Partial<Record<SliderKey, [number, number]>> = { serifs: [0, 180] };
/** Test 3, 5 and 6 as they were in letters 10c, by their place in TESTS. In fnt a kept test is always the test of today. */
const WERE: Record<number, Partial<Setting>> = { 2: { serifs: 28, shape: 35, thick: 40 }, 4: { serifs: 26, shape: 42, thick: 44 }, 5: { serifs: 26, thick: 52 } };
const plainOf = ({ style: _, much: __, ...s }: Setting) => s, testOf = (s: Setting) => TESTS.findIndex((t, i) => WERE[i] && same(s, { ...plainOf(t), ...WERE[i] }));
/** `today`: the numbers are those of letters with styles. Older ones go the way of fnt itself (`unpack` in its settings.ts), so they draw the letters that they draw there. `letters`: the version that the work was kept with. */
export function readSetting(raw: unknown, today = true, letters?: string): Setting { const s = readNumbers(raw, today, letters), i = today ? -1 : testOf(s); return i >= 0 ? { ...TESTS[i] } : rounded(today ? s : since10c(s)); }
/** The form of g that work was drawn with. While nobody had chosen it (null), any serif gave two storeys up to letters 10c, and Serifs from 35 on after that, once a drawn style
 *  on its way had made them smaller; where g rests in a style, the style says it. 35 is written out: it is how it was, whatever the engine does later. Now a number always stands there. */
function gThen(s: Setting, today: boolean): number {
  if (s.g !== null) return s.g; if (!today) return s.serifs > 0 ? 100 : 0;
  return resting(s, 'g') ? about(s.style!).rest.g ?? 0 : faded(s).serifs >= 35 ? 100 : 0;
}
function readNumbers(raw: unknown, today: boolean, letters?: string): Setting {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>, s: Setting = { ...START };
  for (const [k] of ALL) { const v = r[k], [a, b] = !today && OLD[k] || ends(k), step = STOPS[k] ? 100 / (STOPS[k].length - 1) : 1; if (typeof v === 'number' && Number.isFinite(v)) s[k] = Math.max(a, Math.min(b, Math.round(v / step) * step)); }
  s.a = r.a === 100 ? 100 : 0; s.g = r.g === 0 || r.g === 100 ? r.g : null;
  if (typeof r.style === 'string' && known(r.style)) s.style = r.style; if (typeof r.much === 'number' && Number.isFinite(r.much)) s.much = Math.max(0, Math.min(100, Math.round(r.much)));
  s.g = gThen(s, today); if (s.style && r.whole === true || wholeThen(s, letters)) s.whole = true; // the g that was the whole drawing of its style stays so
  const d = r.deco as Partial<Deco> | undefined; if (!d || typeof d !== 'object') return s;
  return withDeco(s, { forms: Object.fromEntries(Object.entries(d.forms ?? {}).filter(([c, f]) => Object.hasOwn(FORMS, c) && FORMS[c].includes(f))), two: d.two === true });
}

/** The name in a saved file. It is the one that the real app gives, so the bytes are the same: which setting, and a code of its numbers. */
export function family(all: Setting): string {
  const i = TESTS.findIndex(t => same(t, all)), one = i < 0 ? all : TESTS[i], { deco, style, much, whole, ...s } = one;
  const code = ([...Object.values({ ...s, g: gOf(s) }), ...[...(deco ? JSON.stringify(deco) : '') + (style ? `${style}${much}${whole ? 'g' : ''}` : '')].map(c => c.charCodeAt(0))].reduce((h, v) => Math.imul(h, 31) + v | 0, 7) >>> 0).toString(36).slice(-3).toUpperCase();
  return `Letter ${i < 0 ? 'Mine 1' : `Test ${i + 1}`} ${code}`;
}

// ---- Shuffle ----
const R = Math.random, some = (a: number, b: number) => Math.round(a + (b - a) * R()), one = <T>(l: readonly T[]): T => l[Math.floor(R() * l.length)], often = (p: number) => R() < p;
/** A typeface of one of four kinds. Each is tried until it lies where the engine promises that every letter is right. The form of g stays: only a person chooses it. */
function letters(text: string, g: number): Setting {
  const kind = one(['sans', 'sans', 'serif', 'serif', 'cut', 'show']), caps = FAMILIES.filter(f => [...f.of].some(c => text.includes(c)));
  for (let i = 0; i < 24; i++) {
    const s: Setting = { ...START, weight: often(.3) ? some(4, 20) : some(28, 92), width: some(8, 92), contrast: some(0, 30), shape: some(0, 100), ap: some(20, 90), xh: some(20, 85), asc: some(25, 75), capw: some(20, 90), cut: one([0, 50, 50, 100]), a: often(.35) ? 100 : 0, g, corners: often(.25) ? some(30, 100) : 0, point: often(.2) ? 100 : 0 };
    if (kind === 'serif') Object.assign(s, { serifs: some(25, 60), thick: some(20, 100), curve: one([0, 0, 40, 90]), contrast: some(5, 90), print: often(.2) ? some(20, 70) : 0, a: 0 });
    if (kind === 'cut') Object.assign(s, { bends: one([25, 50, 75, 100]), weight: some(30, 95) });
    if (kind === 'show' && caps.length) { const f = one(caps), form: Form = f.form; s.weight = some(30, 90); s.deco = { forms: Object.fromEntries([...f.of].map(c => [c, form])), two: false }; }
    if (inside9(s)) return rounded(s);
  }
  return { ...one(TESTS.filter(t => inside9(faded(t)))), g };
}
export function shuffle(st: St): St {
  const { work: w } = st, sheets = SHEETS.map((_, i) => i).filter(i => i !== w.sheet && i < 6);
  return { work: { ...w, s: letters(`${w.text} ${w.title}`, w.s.g ?? 0), sheet: one(sheets), marks: [] }, desk: { ...st.desk, was: {} } };
}
