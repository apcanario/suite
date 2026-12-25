import { ALL, FAMILIES, FORMS, NAME, START, STOPS } from '#fnt';
import type { Known } from '../../known.ts';

export default {
  sliders: { of: ALL.map(([k]) => k), known: Object.fromEntries(['weight', 'width', 'contrast', 'serifs', 'shape', 'bends', 'corners', 'print', 'spacing', 'thick', 'curve', 'ap', 'cut', 'xh', 'asc', 'desc', 'cap', 'capw', 'trap', 'point'].map(k => [k, k])) },
  'settings that are no slider': { of: Object.keys(START).filter(k => !ALL.some(([s]) => s === k)), known: { a: 'a', g: 'g' } },
  'sliders with stops': { of: Object.keys(STOPS), known: { bends: 'bends' } }, stops: { of: STOPS.bends!, on: 'bends' },
  boxes: { of: FAMILIES.map(f => f.form), on: 'boxes' }, 'letters with forms': { of: Object.keys(FORMS), on: 'which' },
  // the control Form shows those of the letter in the hand, out of FORMS
  forms: { of: [...new Set(Object.values(FORMS).flat())], known: Object.fromEntries(Object.keys(NAME).filter(f => Object.values(FORMS).some(l => (l as string[]).includes(f))).map(f => [f, 'form'])) },
} satisfies Known;
