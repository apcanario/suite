# The state of kuro suite

For a reader who knows nothing of what came before. The next step stands in `docs/NEXT.md`.

## What this is
A test beside six real apps, never in their place: one wrapper with one look, and inside it mirrors of the apps on their real engines. Nothing goes from here into the repos of the apps.

## Start here
```
npm ci
export VERIFY_CHROMIUM=<path of a Chromium>     # only where one is there already; else: npx playwright install chromium
npm run check                                   # types, unit tests, build, the page in a browser: about 5 minutes
npm run build                                   # dist/, and dist/suite.html: all of it in one file, to hand to a person
```
Read `docs/start/strip/SPEC.md` (sections 1 to 7 the strip and the look, 9 the mirrors, 10 every control), then `docs/CONTRACT.md`. The example of a mirror is `src/mirrors/rstr.ts`.

## What works
- The sync (`docs/sync.md`): once an hour, when GitHub starts it, the newest green version of an app comes into main by itself, or one pull request says what broke. Then it starts `pages.yml`, so the site is published. It also starts the next run of itself, until nothing is new (SU-33). All of it was seen on GitHub, the last time on 30 December 2026 with vdo 5cf3804. On 1 January 2027 five apps wait because their newest version does not fit (`docs/NEXT.md`).
- Six apps in one wrapper: rstr, fnt, esc, rdr, grv, vdo, each on its real engine with all its controls (`docs/<app>.md`; rstr is the example in `docs/CONTRACT.md`).
- The chain, by touch: a font of fnt, a poster of rstr, a film of vdo, the live sound of rdr, grv or esc, an MP4 with its sound (`tests/page/chain.mjs`, `docs/vdo.md`).
- The wrapper has no word about any app: Simple with one strip, Advanced with sections and panels, the change of app, Undo, Keep, Full, Export, dark and light, the tablet on its side with the strip at the right or the left.
- One app, not five: an app stands where it was left; one sounds at a time; the same words for the same thing; more stands to the right. `tests/page/suite.mjs` asks this of every app that is in the list, a new one too.
- The strip moves in the frame of the finger while the engines work: on the bench (a worker) for rstr and fnt, in the page for the three that sound. Tests measure it.
- The same as the real apps at their commits: posters and font files byte for byte, the notes of rdr, esc and grv.
- A font made in fnt goes into rstr, stays there through Shuffle, and follows when the letters change in fnt.
- `dist/suite.html`: all of it in one file that asks no host. It has no recordings of esc and no second font pack of rstr.

## What does not work, or was not seen
- vdo, theme Poster: the copier layer of a photocopy poster is not in the film; a hit of the sound adds to a move and does not start one; no phone, no Safari, no AAC was seen; see "Known" and "Open" in `docs/vdo.md`. Next for it: a real phone with an export, with a finish too.
- No real phone, no Safari, no Firefox, no real thumb, and nobody has listened: the tests count notes and look for clicks and gaps. All was seen in Chromium on a desktop, with real touch events.
- The vibes of grv are not equally loud: 11 dB between Drone and Acid house over nine seconds each. It is the engine's, so it is for the repo of grv.
- The Japanese fonts of rstr (21 MB) are not in the suite: the phone draws those letters, and a line says so.
- In a closed frame a page may not save a file. The one-file build then shows the picture to hold.
- The recordings of esc are not in the offline shell: with no network the engine makes those sounds.
- The ten-minute round is inside its limit for the memory, five runs of five; one of them was red on the sound nodes, and why is not known (`backlog/10-vdo.md`, points 6 and 8).
- rstr kept two tables of up to 50 MB after a large solid thing was drawn. The repair is in; the ten-minute round with it was not run (`backlog/13-memory-of-rstr.md`).
- `backlog/02-nightly.md` is open.

## What the reviewers found by touch, and is open
A fresh reviewer used all five by touch. Repaired after it: quick taps that were lost, Close over the picture, Full in esc that went away again, a tiny copy of the picture on a phone on its side, the same reason written seven times, a sound that stopped without a word, a pad in rdr without colour. These repairs have tests; nobody reviewed them a second time.
Where it still felt like separate apps, what was done about it and the two questions that are open: `backlog/07-one-app.md`.

## Tried and dropped
- A coloured strip: coloured things on it did not stand out.
- Pictures of the posters on the strip, a needle, a large value beside the name: too much noise. The strip has figures and words, and the poster itself moves.
- Rounded corners, shadows, a light start on a light device.
- The engines as git dependencies: they stand in `apps/` with a lock and a check, so a change by hand is found, and the build needs no network but for its tools.
- `.gitleaksignore` holds two false alarms: sums of public files in the first shape of the lock.

## Traps
- Play gives its last picture when it closes, and the wiring of the suite must hand it on: `Pads` in `src/mirrors/vdo/play.ts`, then `host.resume(e.last)` in `src/mirrors/vdo.ts`, and the wrapper draws at once (`settle` in `lone`, `src/shell/shell.ts`). When vdo changes what `close` or `resume` gets, no type says that something is thrown away: read `new Play({ ... })` at the end of its `src/play/page.ts`.
- A `beforeAll` at the top of `tests/page.spec.mjs` counts for every test, and Playwright then gives them to its workers in fixed blocks, so one worker can have the two longest ones while another has nothing to do. Put it inside a group (`tests/page/flash.mjs`).
- Several pages side by side in a test each need a browser of their own (`tests/page/flash.mjs`): in one browser they wait for each other, and the first picture of vdo comes after 4 s and not after 1.
- Chromium ends its fullscreen only with a frame that it draws. While vdo starts, none comes for up to half a second. A test that asks `document.fullscreenElement` waits until the browser has answered (`owed` in `tests/page/one-app.mjs`), and never for a fixed time.
- An agent that ends its turn while page tests run in the background spoils them: the Stop hook builds into the same `dist/`. Run them in the foreground, or in a copy of the repo.
- The desk of Play (two screens) names its keys from the end (`nth-last-child`), and the suite adds three after them. After a take of vdo that changes `play.css`, look at "two screens" in `src/app.css` and at the test "Play on a desktop". Play lays itself out in its next frame: a test that changes the window waits for the classes `lies` and `tight`, not for a time.
- The desktop rules begin at 900 px, in `src/app.css`, and for what is drawn in `src/mirrors/least.ts`. Below that nothing may change: compare pictures at 390 px.
- The gate gives each part of the page tests 10 minutes (`.agent/gate.toml`), and `page:beside` needs about 9 on GitHub, `page:quiet` too. Over it the step says `timeout` though each test is green (SU-9). A new test that makes a film of 4 s costs up to a minute there: take one bar, `seconds: 2` in the work, as `tests/page/vdo.mjs` does.
- The finish of a poster is measured on the engine of rstr, with greys (`src/mirrors/vdo/poster/finish.ts`). When a new take of rstr makes "the finish ... is in the film" red, look first whether a step came in that depends on more than the brightness of its place.
- The bundle runs as three kinds of worker: the bench, the one of vdo, and the one of the finish, which has the name `finish` (`src/main.ts`).
- A button that is grey and still answers (`dim` in `src/strip/`, for Lock and Save) is `aria-disabled`: Playwright's `tap` waits for ever on it. `press` in `tests/page/one-app.mjs` shows the way.
- What an app says inside `meet` stands as a tip under its picture (`hint` in `src/shell/shell.ts`), not as a line over it.
- A new page test goes into the part that has more room: `@second` on its group puts it into `page:quiet`. The `@light` tests keep a round of their own.
- `Out.line` with no word means: no file yet. Export then has no Send to, and Save is grey (grv before its first take).
- The names that a person reads stand in `src/names.ts`. An app has an id too (`rstr`): it is in the address, the storage, the files and the tests, and it stays.
- The suite begins on the first page, where `suite.run` is not there yet. A test names its app in the address: `goto(`${site.origin}/#rstr`)`. A page that goes home keeps its frame and its run behind the first page, so what comes late has a place.
- A new kind of face in a design of rstr (`DATA_ROLES` in its `src/data/pairings.ts`) must stand in `ROLES` of `tools/fonts.py` too, else its font is not in the pack and the phone draws another one.
- `run.settled` says that the picture of this state stands on the screen. vdo plays by itself, so do not wait for a moment with no next frame.
- A half of vdo that is not in front must not change the work: a poster of rstr can arrive late (`handOf` in `src/mirrors/vdo/half.ts`).
- `meet` of vdo adds a listener to the page: it is called once only (`enter` in `src/mirrors/vdo.ts`).
- Load a file once and keep its bytes: Chromium keeps those of every `fetch(…).arrayBuffer()`, so a load for each visit is a leak.
- The echo of a sound (a ConvolverNode) holds 30 MB as long as anything leads to it, also in a closed context: cut the way to it.
- Tone's clock can stand for ever on a glide between two tempos that differ only in the last digits: `doors/tempo.ts`. Keep it with a newer Tone until its own formula is right.
- In a worker never name a font before it is loaded, not even to measure: it draws with the stand-in from then on. `form` in `src/mirrors/rstr/bench.ts` shows the way, and a test draws after each of fourteen shuffles beside the real app.
- An engine that needs a thing of the browser at its start gets it at the door: Tone, under grv, opened an audio context when the page was loaded (`doors/still.ts`).
- The ten-minute round moves by some 20 MB from run to run. rstr alone fills 200 MB in 30 rounds and then stands: a rise before that is no leak. Look at each app alone before you search (`backlog/10-vdo.md`, point 6).
- A picture from the bench is an ImageBitmap: `spend` it in `src/shell/run.ts` when nobody needs it, else the process grows by hundreds of MB.
- An app that sounds lives in the page and outlives its picture: `leave` must stop and close all. The frames of a picture stop by themselves when it is not on the page.
- `dist/suite.html` unpacks its code first, so `suite` is there a moment after `load`: a test waits for `globalThis.suite` or `globalThis.suite?.run?.settled`.
- The oldest browser is about Chrome 110: fnt calls `toSorted`. That is read from the code and tried with the call taken out, not seen in an old browser.
- A file of `apps/` that the page loads by its address: name it in `doors/<app>.ts` inside a function, as esc does with its recordings. At the top of a file such an address breaks the one-file build.
- Every file of `src/` is loaded in the worker too. A `document` or `window` at the top of a file kills the worker, and the page does all the work itself without a word. Two tests look at it (`bench.at`).
- One bundle: the worker runs the same file as the page. A dynamic import of an engine breaks the build; name that module in `doors/<app>.ts`.
- A change of an engine that writes to a database goes through a door (`src/mirrors/rstr/doors.ts`), else it would write into the real app on the same address. rdr's `main.js` must never run here.
- What a page of a real app does by itself, outside its engine, no test can name: De Stijl brought a rule for Shuffle into the page of rstr, and the mirror got it by hand. After a large change in an app, read the diff of its `src/app/` too.
- `docs/words.md` is made by a tool: after a merge of two mirrors run `node tools/words.mjs`, do not join it by hand.
- `src/contract.ts` does not change without a yes of the person who conducts the run.
- All words are drafts (`docs/words.md`), and so is the name.
