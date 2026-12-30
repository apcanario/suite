// One app, more than one theme. A theme is a folder with the sheets of the page and front/theme.js; tools/build.mjs --theme lays it over the app. What a theme can say stands here, and
// each thing has the answer of esc, so an empty theme is esc. A theme gives values and draws; it never makes a sound, saves nothing itself and keeps no clock of the breath.
//   key, from       the name of its settings in the storage; from: where the first ones are read, when it has none of its own yet
//   slots           { name: html } for the empty places in index.html (data-slot): bar-start, bar-end, play, opening. A place that gets nothing is not on the page
//   sounds          'sheet': the sounds, the background and the pace stand in the settings. 'side': in the place `sounds` of the page
//   rows            the settings as rows, each with what is chosen; one is open at a time (engine/rows.js)
//   cards           a card of Breathe that runs has its name in the title, and only the time under the word
//   play            the names of the play button: [at rest, while it plays]
//   effects         false: no fade, no ring and no sweep of light. The theme moves things itself
//   palettes        { id: { name, c, b } }, more colours at the end of the list
//   scenes          { id: name }, more scenes at the end of the list; visual.drawings has one for each
//   swatch(id, PALETTES, MOODS)   the html of the picture of a colour; null: the one of esc
//   visual          the drawings and what the canvas takes (lib/instruments/scenes.js): drawings, under, fade, scale
//   shown(S)        does the canvas show? 'still': one picture, and a new one after each change. stay(): after a press on See the controls are still there
//   say(el, html, first)   new words for the title, the scale, the low note and the words of the sliders
//   hit(el, hand)   a note lights its field; hand: by a finger
//   start(app)      one time, before the first picture. app: { S, C, MOODS, PALETTES, slow, buzz, moved, see, render, draw, sounds }; moved(): this tap moved something, so a second one at the same place is not for what is there now; sounds(): the recordings of all sounds come
//   drawn(S, C)     after each change of the state
import own from '../front/theme.js';
import { CHOICES } from './store.js';
import { PALETTES } from './theme.js';

/** @type {Record<string, any>} */
export const LOOK = { key: undefined, from: undefined, slots: {}, sounds: 'sheet', rows: false, cards: false, play: ['Play', 'Pause'], effects: true, palettes: {}, scenes: {}, swatch: () => null, visual: {},
  shown: S => S.see && S.hush, stay: () => false, say: null, hit: null, start() {}, drawn() {}, ...own };

Object.assign(PALETTES, LOOK.palettes);
CHOICES.colour.push(...Object.keys(LOOK.palettes));
CHOICES.scene.push(...Object.keys(LOOK.scenes));
for (const [name, html] of Object.entries(LOOK.slots)) { const el = /** @type {HTMLElement} */ (document.querySelector(`[data-slot="${name}"]`)); el.innerHTML = html; el.hidden = false; }
