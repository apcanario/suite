// The apps of the suite, in the order of the strip. A new mirror: its file, and its line here.
import type { Door, Mirror } from '../contract.ts';
import rstr from './rstr.ts';

export const MIRRORS: Mirror[] = [rstr];
/** Doors to apps that are not here yet. A mirror takes the place of its door. */
export const DOORS: Door[] = [
  { id: 'rdr', name: 'rdr', does: 'Rings that play', later: 'rdr comes later. Its own app plays today.' },
  { id: 'fnt', name: 'fnt', does: 'Your own typeface', later: 'fnt comes later. Its own app makes fonts today.' },
  { id: 'grv', name: 'grv', does: 'Beats and layers', later: 'grv comes later. Its own app plays today.' },
  { id: 'esc', name: 'esc', does: 'Calm sound', later: 'esc comes later. Its own app plays today.' },
  { id: 'video', name: 'video', does: 'Posters that move', later: 'The video app is not made yet. It comes later.' },
];
/** The order on the strip. */
export const ORDER = ['rdr', 'grv', 'rstr', 'esc', 'fnt', 'video'];
