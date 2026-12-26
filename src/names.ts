// The names that a person reads, all in one place and in small letters: the product and the apps in it. `node tools/words.mjs name` writes the first two into index.html
// and the manifest, and `npm test` is red when another name stands there. An id (rstr, #rstr, the keys of the storage) is no name: it never changes.
/** A period after a name where it stands alone: on the first page, in the switch of apps and at the top. In a sentence and on a button a name has none. */
export const PERIOD: boolean = false;
export const NAME = 'kuro suite';
/** Under the icon on a phone, where a long name is cut. */
export const SHORT = 'kuro';
/** By the id of the app. */
export const APPS = { rstr: 'rstr', fnt: 'fnt', esc: 'esc', rdr: 'rdr', grv: 'grv', vdo: 'vdo' } as const;
/** A name that stands alone. */
export const titled = (name: string): string => PERIOD ? `${name}.` : name;
