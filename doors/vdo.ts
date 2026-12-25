// What the suite uses of vdo. The files are in apps/vdo/, as they are in its repo. vdo came with the same contract as the suite, so its own mirror runs
// here as it is; the suite only gives it two things at this door: the address of its own bundle for the worker, and other sounds (src/mirrors/vdo/lent.ts).
import { host } from '../apps/vdo/src/mirrors/vdo/host.ts';
import type { Sounds } from '../apps/vdo/src/mirrors/vdo/sound.ts';
import { Stream } from '../apps/vdo/src/engine/stream.ts';
export { default as film } from '../apps/vdo/src/mirrors/vdo.ts';
export { Sounds } from '../apps/vdo/src/mirrors/vdo/sound.ts';
export { listenTo, SIZE } from '../apps/vdo/src/mirrors/vdo/ear.ts';
export { FORMATS, LENGTHS, SOURCES, type Desk, type Seen, type Work } from '../apps/vdo/src/mirrors/vdo/types.ts';
export { serve } from '../apps/vdo/src/engine/stream.ts';
export { THEMES } from '../apps/vdo/src/themes/index.ts';
export { GROUNDS } from '../apps/vdo/src/themes/grounds.ts';
export { EFFECTS } from '../apps/vdo/src/effects/index.ts';
export { host };

/** The worker that draws the film runs the bundle of the suite: vdo looks for its own one, which is not here. */
export const drawWith = (address: string) => { Object.assign(host, { stream: new Stream(address) }); };
/** All that vdo hears passes these sounds. */
export const hearWith = (sounds: Sounds) => { Object.assign(host, { sounds }); };
/** The person went to another app of the suite. vdo goes on by itself when its page comes back; here it must not, while it is in the back. */
export const rest = () => { host.leave(); Object.assign(host, { away: false }); };
