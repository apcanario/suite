// What the suite uses of vdo. The files are in apps/vdo/, as they are in its repo. vdo came with the same contract as the suite, so its own mirror runs
// here as it is; the suite only gives it two things at this door: the address of its own bundle for the worker, and other sounds (src/mirrors/vdo/lent.ts).
import { loaded } from './vdo-pads.ts'; // before Play
import { Play } from '../apps/vdo/src/play/page.ts';
import { Screen } from '../apps/vdo/src/play/screen.ts';
import { clock, Display } from '../apps/vdo/src/play/display.ts';
import { host } from '../apps/vdo/src/mirrors/vdo/host.ts';
export type { Last } from '../apps/vdo/src/mirrors/vdo/host.ts';
import type { Sounds } from '../apps/vdo/src/mirrors/vdo/sound.ts';
import { Stream } from '../apps/vdo/src/engine/stream.ts';
import type { Theme } from '../apps/vdo/src/engine/types.ts';
import { THEMES } from '../apps/vdo/src/themes/index.ts';
export { default as film } from '../apps/vdo/src/mirrors/vdo.ts';
export { Sounds } from '../apps/vdo/src/mirrors/vdo/sound.ts';
export { listenTo, SIZE } from '../apps/vdo/src/mirrors/vdo/ear.ts';
export { FORMATS, LENGTHS, SOURCES, type Desk, type Seen, type Work } from '../apps/vdo/src/mirrors/vdo/types.ts';
export { serve } from '../apps/vdo/src/engine/stream.ts';
export { GROUNDS } from '../apps/vdo/src/themes/grounds.ts';
export { EFFECTS } from '../apps/vdo/src/effects/index.ts';
export { nextBar } from '../apps/vdo/src/play/beat.ts';
export { Calm } from '../apps/vdo/src/engine/calm.ts';
export { among, POSTER } from './vdo-pads.ts';
export { PlayFilm } from '../apps/vdo/src/play/film.ts';
export { clock, Display, host, Play, Screen, THEMES };
loaded();

/** Scenes of the real app that are not in the suite, by theme: for one that flashes more than twice in a second, until vdo has repaired it. Now: none. They are taken
 *  out of the lists before anybody reads them, here and in the worker, so nothing can name them: no choice, no Next, no walk, no stored film. */
export const OUT: Record<string, string[]> = {};
/** A theme without these scenes: not in its list, not as a beginning, and not among those that another one goes on to. */
export const without = <T extends Pick<Theme, 'scenes' | 'entries'>>(t: T, out: string[]): T => ({ ...t, scenes: t.scenes.filter(s => !out.includes(s.id)), entries: t.entries.filter(e => !out.includes(e.scene)).map(e => ({ ...e, pool: e.pool.filter(id => !out.includes(id)) })) });
for (const t of THEMES) if (OUT[t.id]) Object.assign(t, without(t, OUT[t.id]));

/** The worker that draws the film runs the bundle of the suite: vdo looks for its own one, which is not here. */
export const drawWith = (address: string) => { Object.assign(host, { stream: new Stream(address) }); };
/** All that vdo hears passes these sounds. */
export const hearWith = (sounds: Sounds) => { Object.assign(host, { sounds }); };
/** What `begin` uses of the film and vdo keeps for itself. A new version that lacks one of them is found by the test "what the suite needs of the film". */
export const FILM = ['change', 'set'] as const;
/** The film begins again at the moment that its state has stored (`from`). By itself a running film would walk to that scene on a beat, and not to the moment. The last picture
 *  goes out over the new one, as with another theme, so quick changes do not flash. */
export const begin = (s: Parameters<typeof host.follow>[0]) => { const h = host as unknown as Record<typeof FILM[number], (s?: unknown) => void>; h.change(); h.set(s); };
/** The person went to another app of the suite. vdo goes on by itself when its page comes back; here it must not, while it is in the back. */
export const rest = () => { host.leave(); Object.assign(host, { away: false }); };
