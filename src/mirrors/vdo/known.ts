import { EFFECTS, FORMATS, GROUNDS, LENGTHS, SOURCES, THEMES, film } from '#vdo';
import type { Known } from '../../known.ts';
import { EARS, LENGTHS as LOOPS, ORDERS, SOURCES as VOICES, WAYS, WHO } from './poster/types.ts';

export default {
  themes: { of: THEMES.map(t => t.id), on: 'theme' }, grounds: { of: GROUNDS.map(g => g.id), on: 'ground' }, effects: { of: EFFECTS.map(e => e.id), on: 'effect' }, sounds: { of: SOURCES, on: 'source' }, formats: { of: FORMATS, on: 'format' }, lengths: { of: LENGTHS, on: 'seconds' },
  // vdo brings its own controls: each of them stands in the suite under its own id
  'controls of the app': { of: film.controls.map(c => c.id), known: Object.fromEntries(film.controls.map(c => [c.id, c.id])) },
  'ways of the poster': { of: WAYS, on: 'way' }, 'orders of the poster': { of: ORDERS, on: 'order' }, 'sounds of the poster': { of: VOICES, on: 'poster-source' }, 'lengths of the poster': { of: LOOPS, on: 'poster-seconds' }, 'who reacts': { of: WHO, on: 'who' }, ears: { of: EARS, on: 'title-ear' },
} satisfies Known;
