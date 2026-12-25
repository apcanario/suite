// The apps of the suite, in the order of the strip. A new mirror: its file, and its line here.
import type { Door, Mirror } from '../contract.ts';
import esc from './esc.ts';
import fnt from './fnt.ts';
import rdr from './rdr.ts';
import rstr from './rstr.ts';

export const MIRRORS: Mirror[] = [rstr, fnt, esc, rdr];
/** Doors to apps that are not here yet. A mirror takes the place of its door. */
export const DOORS: Door[] = [
  { id: 'grv', name: 'grv', does: 'Beats and layers', later: 'grv comes later. Its own app plays today.' },
  { id: 'video', name: 'video', does: 'Posters that move', later: 'The video app is not made yet. It comes later.' },
];
/** The order on the strip. */
export const ORDER = ['rdr', 'grv', 'rstr', 'esc', 'fnt', 'video'];
