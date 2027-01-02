// One app, more than one theme (docs/themes.md). A theme is a folder with the sheets of the page and front/theme.js; tools/build.mjs --theme lays it over a copy of the app.
// All that a theme can say stands here, with the answer of rdr for each, so an empty theme is rdr. A theme gives values and places: it makes no sound, plays no note and saves nothing.
//   key       needed: the name in front of what is saved. Two homes on one site never touch what the other saved. null: that of rdr
//   name      the name on the page; --name of the build sets it, and wins
//   slots     { 'bar-start': html, 'bar-end': html }: the two empty places of the bar. A place that gets nothing is not on the page
//   words     other words, by their name in WORDS of rows.js, by the name of a slider (DEF in main.js), or by the word that rdr has in a list ("minorPent")
//   value(slider, value, text)   what stands behind a slider; text: what rdr says there
//   face(key, word)   the html in a key, such as a sign beside its word; null: the word
//   colours   { voices: six, ink, line, field, sun, quiet }: the colours of the picture, as CSS says them, also var() and light-dark()
//   bar       { dark, light }: the colour of the bar of the browser
//   privacy   the address of the page about privacy
//   start(root), drawn(root)   one time when the page stands; after each change of what stands in the places
import own from './front/theme.js';
const rows = null;   // the named places (rows.js). The build of a theme puts them here, so the page of rdr does not load them
const said = /** @type {any} */ (own);
/** @type {Record<string, any>} */
export const LOOK = { key: null, name: 'rdr', slots: {}, words: {}, value: (slider, value, text) => text, face: () => null, colours: {}, bar: null, privacy: 'privacy.html', start() {}, drawn() {}, ...(typeof said === 'function' ? said() : said), rows };
if (rows && (!LOOK.key || LOOK.key === 'rdr')) throw new Error('the theme has no key of its own: its progressions would mix with those of rdr');
/** The name of a thing in the storage of the device. Each name goes through here. */
export const stored = (name, key = LOOK.key) => `${key ?? 'rdr'}.${name}`;
