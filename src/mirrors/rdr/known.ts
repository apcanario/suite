import { B, fresh, PROG, SCALES } from '#rdr';
import type { Known } from '../../known.ts';

const same = (...l: string[]) => Object.fromEntries(l.map(n => [n, n]));
export default {
  settings: { of: Object.keys(fresh()),
    known: { ...same('rings', 'maxDots', 'spread', 'grid', 'drift', 'probability', 'centre', 'span', 'gap', 'root', 'scale', 'len', 'space', 'pad', 'tone', 'drive', 'chorus', 'phaser', 'sweep', 'wobble', 'echo', 'noise', 'ncol', 'waves', 'wlen', 'drum', 'dHits', 'dRand', 'dSync', 'dBpm', 'dPunch', 'dLen', 'dOwn', 'dDrive', 'dTone', 'dRev', 'chordLaps', 'glide', 'hCentre', 'hSpan', 'hGap', 'bass', 'duck', 'stageLaps', 'bGlide', 'stagger', 'unison', 'rOver', 'saw'), bars: 'points', loop: 'speed', bProg: 'bloom-progression', bOrder: 'order' },
    left: { seed: 'Shuffle gives another one', chord: 'The clock of the engine sets it from the progression', barTranspose: 'The real app has no control for it' } },
  scales: { of: Object.keys(SCALES), on: 'scale', left: { chromatic: 'The real app has no control for it' } },
  progressions: { of: Object.keys(PROG), on: 'progression' }, 'progressions of Bloom': { of: B.PROGRESSIONS.map(p => p.name), on: 'bloom-progression' }, orders: { of: B.ORDERS, on: 'order' },
} satisfies Known;
