# Next

NEXT: put rdr on the contract (docs/CONTRACT.md, "Add an app"), join its branch with the one of fnt, then finish rstr (backlog/06)
Where: a session for each, on suite
Notes: written for a reader who knows nothing of what came before.

## What this is
A test beside six real apps, never in their place: one wrapper with one look, and inside it mirrors of the apps on their real engines. Nothing goes from here into the repos of the apps.

## Start here
```
npm ci
export VERIFY_CHROMIUM=<path of a Chromium>     # only where one is there already; else: npx playwright install chromium
npm run check                                   # types, unit tests, build, the page in a browser: about 2 minutes
npm run build                                   # dist/, and dist/suite.html: all of it in one file, to hand to a person
```
Read `docs/start/strip/SPEC.md` (sections 1 to 7 the strip and the look, 9 the mirrors, 10 every control), then `docs/CONTRACT.md`. The example of a mirror is `src/mirrors/rstr.ts`.

## What works
- The wrapper: Simple with one strip, Advanced with sections and panels, the change of app with doors, undo, Keep, export, dark and light, the tablet on its side with the strip at the right or the left. It has no word about any app.
- rstr with all its controls, in Simple and in Advanced. The same settings give the same bytes as the real app of the same commit: 24 designs and 3 files.
- rdr with all its controls, its three views and its sound: docs/rdr.md. The same settings give the same notes as the real app.
- The engines work in a worker, so the strip moves in the frame of the finger. A test measures it with forty drawings waiting.
- A font that the engine of fnt makes goes into rstr and is there after a new start. It follows when the letters change in fnt and the person comes back.
- Video, the first version: `docs/video.md`. A poster of rstr as parts, eight ways to move, the live sound of rdr, grv or esc, an MP4 with its sound.
- grv with its sound and all its controls (`docs/grv.md`): the same notes and the same values as the real app of the same commit.
- A strip that goes away under a finger lets go of it (`letGo`); a hold opens nothing while a finger is on the strip.
- `tests/toy/mirrors.ts`: an app that sounds, has views and is played with a finger. It proves the parts of the wrapper that rdr needs.
- fnt with all its controls: `docs/fnt.md`. 24 settings give the same font file as the real app, byte for byte.
- The engine of rdr is in `apps/` already, pinned.

## What does not work, or was not seen
- A fresh reviewer tried fnt by touch. Open, all in the wrapper or in rstr: Shuffle in rstr drops a font that has just come, unless Type is locked, and nothing says so; a kept piece that was changed cannot be opened again by a tap on its own number; the text of a page is written in a line that shows about ten letters; a panel that goes on below does not show it.
- Video: finishes of a poster are not in the film; a hit of the sound adds to a move and does not start one; no phone, no Safari, no AAC was seen; see "Known" and "Open" in `docs/video.md`. Next for it: a real phone with an export, then the finishes as one layer over the film.
- No real phone, no Safari, no Firefox, no real thumb. All was seen in Chromium on a desktop, with real touch events.
- The Japanese fonts of rstr (21 MB) are not in the suite: the phone draws those letters, and a line says so.
- The one-file build has fewer weights for the title of Swiss posters: the second font pack is not in it. A line says which font stands in.
- In a closed frame a page may not save a file. The one-file build then shows the picture to hold.
- Safari has the worker, but this code was never run there. Where no worker starts, the page does the work itself and the poster comes later.
- `backlog/02-nightly.md` is open.

## What two fresh reviewers found by touch
The second one saw the look of now. It found it fun without pictures on the strip in Mood, Colour, Layout and Look, because the poster changes under the finger.
Repaired: the wrong typeface after Shuffle (a worker keeps the face that stood in for a font that was not loaded yet), Type that lost its place, a deleted kept poster that Undo did not bring back, Kept that showed another poster than the one on the screen, files that Simple saved without saying how many, Bleed missing in Simple, Undo empty after a new start, Escape, what a screen reader hears, the strip that went to the left only after a new start, a phone on its side that gave the poster no room, a poster that was blurred under the finger, a strip that looked cut off at its ends, and too many points of colour.

Open, in this order:
1. The lock of Graphic keeps its seed, as the real app does; under a mood Shuffle draws another style, so another graphic comes. The word promises more than that.
2. Mood and Energy change the palette while Colour is locked: the lock is about Shuffle, as in the real app. It reads as a fault.
3. The poster is small in Advanced on a phone, most of all at 360 x 640.
4. A tab with nothing for this design is not marked before the tap. The panel then says why.
5. The doors have no way to the real apps: their addresses are not known here.
6. On a tablet in Advanced the hand column has much empty space.
7. In some Raw posters the name at Type is not the face of the largest word: the style sets it in a plain face of its own. The real rstr does the same (compared).
Not judged: a real thumb, the speed of a real phone, vibration, Share.

## Tried and dropped
- A coloured strip: coloured things on it did not stand out.
- Pictures of the posters on the strip, a needle, a large value beside the name: too much noise. The strip has figures and words, and the poster itself moves.
- Rounded corners, shadows, a light start on a light device.
- The engines as git dependencies: they stand in `apps/` with a lock and a check, so a change by hand is found, and the build needs no network but for its tools.
- `.gitleaksignore` holds two false alarms: sums of public files in the first shape of the lock.

## Traps
- In a worker never name a font before it is loaded, not even to measure: it draws with the stand-in from then on. `form` in `src/mirrors/rstr/bench.ts` shows the way, and a test draws after each of fourteen shuffles beside the real app.
- An app that sounds lives in the page and outlives its picture: `leave` must stop and close all. The frames of a picture stop by themselves when it is not on the page.
- A file of `apps/` that the page loads by its address: name it in `doors/<app>.ts` inside a function, as esc does with its recordings. At the top of a file such an address breaks the one-file build.
- Every file of `src/` is loaded in the worker too. A `document` or `window` at the top of a file kills the worker, and the page does all the work itself without a word. Two tests look at it (`bench.at`).
- One bundle: the worker runs the same file as the page. A dynamic import of an engine breaks the build; name that module in `doors/<app>.ts`.
- A change of an engine that writes to a database goes through a door (`src/mirrors/rstr/doors.ts`), else it would write into the real app on the same address. rdr's `main.js` must never run here.
- `docs/words.md` is made by a tool: after a merge of two mirrors run `node tools/words.mjs`, do not join it by hand.
- `src/contract.ts` does not change without a yes of the person who conducts the run.
- All words are drafts (`docs/words.md`), and so is the name.
