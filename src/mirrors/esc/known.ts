import { breath, CHOICES, LAYERS, MOODS, SCALES } from '#esc';
import type { Known } from '../../known.ts';

export default {
  settings: { of: Object.keys(CHOICES), known: { start: 'starts', haptics: 'haptics', end: 'stop', colour: 'colour', scene: 'scene', motion: 'motion', autohide: 'autohide', bg: 'volume' } },
  moods: { of: Object.keys(MOODS), on: 'mood' }, sounds: { of: LAYERS, on: 'sounds' }, breaths: { of: breath.NEED_ORDER, on: 'breath' },
  colours: { of: CHOICES.colour, on: 'colour' }, scenes: { of: CHOICES.scene, on: 'scene' }, haptics: { of: CHOICES.haptics, on: 'haptics' }, ends: { of: CHOICES.end, on: 'stop' }, starts: { of: CHOICES.start, on: 'starts' }, motion: { of: CHOICES.motion, on: 'motion' },
  tunings: { of: Object.keys(SCALES), known: Object.fromEntries(Object.values(MOODS as Record<string, { scale?: string }>).flatMap(m => m.scale ? [[m.scale, 'mood']] : [])) },
} satisfies Known;
