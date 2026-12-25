// What Advanced can set in a style comes from `advancedOf` of the engine: a new control there stands in the groups "more" by itself.
import { defaultSpec, DIALECTS_OF, ENERGY_LIST, FACETS, FORMAT_LIST, KIND_LABEL, LEVELS, RECIPES, SIZE_LIST, STYLE_ORDER, STYLES, TREATMENT_LABEL } from '#rstr';
import type { Known } from '../../known.ts';

const s = defaultSpec();
export default {
  'the design': { of: Object.keys(s), known: { style: 'style', format: 'format', mode: 'mode', finish: 'finish', marks: 'marks', seeds: 'seed', photo: 'photo', text: 'layer' }, left: { v: 'The number of the way it is stored', pick: 'It holds the choices, the next group', params: 'The values of Advanced: `advancedOf` gives their controls' } },
  choices: { of: Object.keys(s.pick), known: { palette: 'palette', colours: 'colour-ground', pairing: 'pairing', motif: 'motif', layout: 'layout', dialect: 'dialect', elements: 'elements', mood: 'mood', energy: 'energy' } },
  styles: { of: STYLE_ORDER, on: 'style' }, 'styles that are drawn': { of: Object.keys(STYLES), on: 'style' }, 'styles with dialects': { of: Object.keys(DIALECTS_OF), on: 'style' },
  formats: { of: FORMAT_LIST, on: 'format' }, moods: { of: RECIPES.map(r => r.id), on: 'mood' }, energies: { of: ENERGY_LIST.map(e => e.id), on: 'energy' }, ranks: { of: LEVELS, on: 'rank' },
  sizes: { of: SIZE_LIST, on: 'out-size' }, files: { of: Object.keys(KIND_LABEL), on: 'out-kind' }, treatments: { of: Object.keys(TREATMENT_LABEL), on: 'treatment', left: { tile: 'Only Tiles offers it, and there the control has it' } },
  'parts of Shuffle': { of: FACETS, known: { layout: 'new-layout', colour: 'new-palettes', graphic: 'new-graphic', type: 'new-type' } },
} satisfies Known;
