// The names that a person reads, all in one place: the product and the apps in it. `node tools/words.mjs name` writes the first two into index.html and the manifest,
// and `npm test` is red when another name stands there. An id (rstr, #rstr, the keys of the storage) is no name: it never changes.
export const NAME = 'Kuro Suite';
/** Under the icon on a phone, where a long name is cut. */
export const SHORT = 'Kuro';
/** By the id of the app. In capitals, so a screen reader says the letters. */
export const APPS = { rstr: 'KS RSTR', fnt: 'KS FNT', esc: 'KS ESC', rdr: 'KS RDR', grv: 'KS GRV', vdo: 'KS VDO' } as const;
