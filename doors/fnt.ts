// What the suite uses of the engine of fnt. The files are in apps/fnt/, as they are in its repo. The engine is TypeScript of the same kind as
// the suite, so its own types are used: there is no doors/fnt.d.ts to keep in step.
import { ALL, aOf, ends, gOf, inside, NAMES, shown, START as FIRST, STOPS, values } from '../apps/fnt/src/engine/sliders.ts';
import { TEN, TESTS as SIX } from '../apps/fnt/src/engine/tests.ts';
import type { Setting } from '../apps/fnt/src/engine/types.ts';
/** The start and the tests with the form of g written down. Up to letters 10f the engine has null there, "nobody chose", and its g then follows Serifs;
 *  in the suite only a person changes it. With an engine that has a number there, these two are its own. */
const told = (s: Setting): Setting => s.g === null ? { ...s, g: gOf(s) } : s;
export const START = told(FIRST), TESTS = SIX.map(told);
export { build, fontFile, place, type Kept } from '../apps/fnt/src/font/build.ts';
export { outlines } from '../apps/fnt/src/font/join.ts'; // `fontFile` loads it when it is needed; named here, it is in the one bundle
export { ALL, aOf, ends, gOf, inside, NAMES, shown, STOPS, values };
export { FAMILIES, formed, FORMS, NAME, type Deco, type Form } from '../apps/fnt/src/engine/deco.ts';
export { plan } from '../apps/fnt/src/engine/letters.ts';
export { GLYPHS } from '../apps/fnt/src/engine/glyphs.ts';
export { inside9 } from '../apps/fnt/src/engine/old-range.ts';
export { TEN };
export { missing } from '../apps/fnt/src/ui/live-font.ts';
export { Settings, since10c } from '../apps/fnt/src/ui/settings.ts';
export { VERSION } from '../apps/fnt/src/engine/letters.ts';
export { about, choose, drawnOf, faded, intensityOf, known, load, ready, resting, rounded, weightEnds } from '../apps/fnt/src/engine/shape.ts';
export { SHAPES, STYLES, type StyleName } from '../apps/fnt/src/engine/styles.ts';
/** The drawings of the styles. The engine loads the one that it needs; named here, they are in the one bundle, and a style that comes later is too.
 *  `freeze`: what nobody uses, the build puts in files of their own. */
Object.freeze(import.meta.glob('../apps/fnt/src/engine/shapes/*.json', { eager: true }));
export type { Contour, Setting, SliderKey } from '../apps/fnt/src/engine/types.ts';
