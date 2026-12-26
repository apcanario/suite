// Play of vdo reads its banks out of the list of themes one time, when its file is loaded. The suite has one theme more for it: the poster of rstr,
// whose eight ways to move are the eight pads. So this file is named in doors/vdo.ts before Play, and the list is itself again after it. Nobody else ever
// sees the poster among the themes: no choice, no Next, no worker.
import { THEMES } from '../apps/vdo/src/themes/index.ts';
import type { Theme } from '../apps/vdo/src/engine/types.ts';

const pad = (id: string) => ({ id, name: id[0].toUpperCase() + id.slice(1) });
/** The ways of src/mirrors/vdo/poster/types.ts under the names that the controls have; a test holds them together. */
export const POSTER = { id: 'poster', name: 'Poster', scenes: ['drift', 'swell', 'wave', 'stretch', 'build', 'step', 'turn', 'slice'].map(pad) };
const add = () => { THEMES.push(POSTER as unknown as Theme); }, end = () => { const i = THEMES.indexOf(POSTER as unknown as Theme); if (i >= 0) THEMES.splice(i, 1); };
/** With the poster among the themes, for as long as `f` runs. */
export const among = <T>(f: () => T): T => { add(); try { return f(); } finally { end(); } };
/** Play is loaded. */
export const loaded = end;
add();
