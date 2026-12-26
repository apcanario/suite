// The apps of the suite, in the order of the strip. A new mirror: its file, and its line here.
import type { Door, Mirror } from '../contract.ts';
import esc from './esc.ts';
import fnt from './fnt.ts';
import grv from './grv.ts';
import rdr from './rdr.ts';
import rstr from './rstr.ts';
import vdo from './vdo.ts';

export const MIRRORS: Mirror[] = [rstr, fnt, esc, rdr, grv, vdo];
/** Doors to apps that are not here yet. A mirror takes the place of its door. */
export const DOORS: Door[] = [];
/** The order in the switch of apps: the music together, then what is seen. */
export const ORDER = ['rdr', 'grv', 'esc', 'rstr', 'fnt', 'vdo'];
