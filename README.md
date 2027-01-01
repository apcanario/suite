# kuro suite

One wrapper and one look for a set of creative apps, with the engines of the real apps inside. The apps in it are rstr, fnt, esc, rdr, grv and vdo. All names are in small letters.

The same six apps are also in hikite: https://hikite.org/. Kuro is an old name, and this page and the app still carry it.

It is a test beside the apps, not in their place. The real apps stay as they are, in their own repos, and nothing goes from here into them.

- **The first page** asks where to start: a field for each app (`docs/home.png`). An address such as `#rdr` opens that app at once.
- **Simple:** one huge strip under the thumb. Words slide above it and choose what it sets; the work changes in the same frame. Nothing opens over it.
- **Advanced:** every option of the real app, in sections, one tap away.
- On a tablet on its side the strip stands upright under one thumb, and the work stands beside it.
- Dark grey, or light. It works with no network and no account.

## What it does today

What to try first, in 5 minutes: `docs/MVP.md`.

| App | State |
|---|---|
| rstr, posters | the whole app: Simple, Advanced, export |
| esc, a place to listen to | the whole app: the pan, the ring, the scenes, the sounds |
| rdr, rings that play | the whole app with its sound: Rings, Pad, Bloom (`docs/rdr.md`) |
| fnt, your own typeface | the whole app: letter, word, page, the font file, and the way into rstr (`docs/fnt.md`) |
| grv, groovebox | the whole app with its sound: Simple, Advanced, takes as WAV (`docs/grv.md`) |
| vdo, pictures that move | the whole app: four themes, effects, sound, export; and a poster of rstr as one theme more. The sound of rdr, grv or esc drives all of them (`docs/vdo.md`) |

## Work on it

```
npm ci
npm run dev                         # the page while you work
npm run check                       # types, tests, build, the page in Chromium
npm run build                       # dist/, and dist/suite.html: all of it in one file
node tools/apps.mjs take rstr       # a newer engine: the newest commit of main, or name one
node tools/apps.mjs check           # nobody edited an engine by hand
```
How an app comes in: `docs/CONTRACT.md`. How a new version of one comes in by itself: `docs/sync.md`. The strip: `docs/start/strip/SPEC.md`. The words, all drafts: `docs/words.md`.
