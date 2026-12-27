# Changelog

The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- SU-4 · 2026-12-27 · 09:10 to 10:42 UTC · 92 min. The six apps are more like one (`backlog/07-one-app.md` has each point, `docs/one-app/` the pictures). Export in grv has only Record until there is a take, and opens with the take after Stop. A panel goes along when the view changes. Lock says what it locks, and why it cannot. rstr says once, under the poster, that a tap changes its words. View stands first in fnt. The first view of rdr is Radar, Bloom says that it is played, and Shuffle makes another piece. Kept pictures have their number, posters a fine edge, and nothing is cut on a strip that stands upright. The page tests are split anew: `@second` marks the ones of the suite as one app, of fnt and of this row, in a round of their own in `page:quiet`, so both parts have room.
- SU-3 · 2026-12-27 · 06:04 to 06:34 UTC · 30 min. Keep in vdo stores the moment of the film beside the settings, for the own scenes and for the poster: a kept one opens with the same picture, a second time and while the film runs too (`docs/keep-moment.png`). What was kept before opens as it did. In the contract, both optional: `now` and `opened`, a ruling of the conductor.
- STORE · 2026-12-27 · 00:23 to 00:42 UTC · 19 min. The pictures of the store page, new, in the look of the six apps: icon with 32 bits, banner with the word and the six circles, eight phone pictures and two for each tablet, each with a caption from the listing (`docs/play/sheet.png`). `npm run store` makes them all, and a test holds the limits of Google Play. The screens of the app are as before.
- SU-29 · 2026-12-26 · 23:25 to 00:08 UTC · 43 min. All six apps are the newest: rstr 4321677, rdr 23b78e2, fnt 3796b1e, esc 40cc34b, grv 66e293e, vdo bd87eec. New in fnt: Shape has its styles, from Round to Maze, and Intensity stands beside it; what rests with a style in fnt rests here too (`docs/fnt-shape.png`). Old work opens with the letters that fnt gives it. `dist/suite.html` has its code packed: 6.6 MB, with the new drawings it was 8.3. The picture test of fnt lays the two words over each other to a quarter of a pixel, not to a whole one; its limit at the edge went from 0.5 to 0.3, or it would see less than before. When a browser cannot unpack the one file, the page says so.
- ICON · 2026-12-26 · 23:24 to 23:25 UTC · 1 min. The icon of kuro suite: the word kuro and six circles, in the browser, on a phone (`icon-maskable-512.png` for a round mask) and for the store. `npm run icons` makes all files (`docs/icon.png`).
- SU-28 · 2026-12-26 · 22:58 to 23:06 UTC · 8 min. All names are in small letters: kuro suite, kuro under the icon, and inside the suite the apps are rdr, grv, esc, rstr, fnt and vdo again, with no KS (`docs/name-home.png`).
- SU-27 · 2026-12-26 · 21:58 to 22:37 UTC · 39 min. The name: Kuro Suite, "Kuro" under the icon, and the apps are KS RSTR, KS FNT, KS ESC, KS RDR, KS GRV and KS VDO (`docs/name-home.png`, `docs/name-app.png`, `docs/name-tablet.png`). The names stand in `src/names.ts`. The address, the ids and all that is stored are as before. The signs on the first page are the same drawings, 18 % smaller, with a line up to 1.5 times as thick (`docs/icons-home.png`).
- SU-7 · 2026-12-26 · 20:07 to 21:24 UTC · 77 min. Records only: the ten-minute round is inside its limit for the memory, -1 to +38 MB in five runs, and what fills is rstr up to a ceiling (`backlog/10-vdo.md`, `backlog/13-memory-of-rstr.md`). One of the five was red on the sound nodes, which is open. Waiting: none over 30 minutes.
- vdo has the whole screen at any time: a square key on the picture, in Simple and in Advanced; the same key, Back and Escape bring the rest back. In Play it is the key Full, and a square key with a sign of sliders brings the keys, in the place of the small box (`docs/play-in-suite.png`).
- Play with a second window is a desk: all keys large on this screen, the picture on the other one, with the poster of rstr and the sound of rdr, grv and esc.
- A first page: "Where do you want to start today?", and a large field for each app with its sign, its name and what it is for (`docs/home.png`, `docs/home-light.png`). No app runs before the touch. The address names the app (`#rdr`): a link opens it, a reload stays there, and Back on a phone goes to the first page, as Home in the switch of apps does.
- The page tests that measure light (`@light`) have a round of their own, and one more that measures time runs alone. `page:beside` and `page:quiet` are the two halves of `npm run page`.
- Play pads, in vdo: the page of the real app for a stage takes the whole screen, the suite goes away, and one cross brings it back (`docs/play-in-suite.png`). The poster of rstr is one bank more on the pads, its eight ways to move; rdr, grv and esc stand beside Beat, Mic and File, and give their tempo.
- The contract: `alone`, a mode of an app that has the page, with keys of its own.
- The kit for Google Play in `docs/play/`: icon (a placeholder), feature graphic, thirteen pictures, the listing as a draft without a name, the answers for the forms, and what the Android project needs. A privacy page, `privacy.html`. The app is unchanged.
- vdo, the sixth app: the mirror of the real one with its four themes, effects, scenes and export, pinned to a commit. A poster of rstr is one theme more, and the live sound of rdr, grv or esc drives every theme.
- `docs/MVP.md`: what the suite does, what it does not do yet, and how to try it in 5 minutes.
- The switch of apps stands at the bottom: a grid of nine points opens a field for each app, with a sign in its own colour, the name and what it is for (`docs/chooser.png`). Under them stand light and dark, and on a tablet the side of the strip, as signs in one line.
- One touch under the picture sends a font to rstr and a poster to vdo. In vdo the first word of the strip, Show, chooses between its own scenes and the poster of rstr.
- Each poster goes into a film, also one with a giant letter; in Stretch the letters of a title stand beside each other; a film that is shown fits its sheet.
- A test for the shared public address: what the real apps have stored there is neither read nor changed.
- "Use in vdo" in the export of rstr: the poster goes into the film. One test walks the whole chain by touch: font, poster, film, sound, reload.
- A poster that moves: a poster of rstr moves in eight ways with the live sound of rdr, grv or esc, and a loop of it goes out as an MP4 with its sound.
- The contract: an app can be listened to while another one is in front (`listen`, `beat`, `hears`, `meet`), and a poster can go to another app as its parts.
- An export says how many seconds it still takes.
- The repo from the project template, and the start: the strip as code, its specification and the source of the trial page.
- The engines of rstr, rdr and fnt in `apps/`, each pinned to a commit, with one command that takes a newer one and a check that nobody edited the copy.
- The contract of a mirror (`src/contract.ts`, `docs/CONTRACT.md`) and a test that reads the table of SPEC.md and names each control that is missing.
- The wrapper: the strip and its words, Simple and Advanced, the change of app on the strip, undo, Keep, export, dark and light, the tablet on its side.
- The bench: engines draw in a worker, so the strip moves in the frame of the finger while they work.
- rstr as the first mirror, with all its controls. Doors for the other apps.
- `dist/suite.html`: the whole suite in one file that asks no host for anything.
- The way of a font from fnt into rstr: rstr takes the file of the engine of fnt, goes to Type and draws with it.
- rdr as the second mirror: Rings, Pad and Bloom with sound, all controls of the table, and a way for another app to read its sound.
- The wrapper stops the sound when the page is left; the keys play a picture; Full is live for an app that draws in the page; a second finger can press a button.
- A toy app in the tests: the wrapper is tried for sound, views, a picture that is played, and the second picture under the thumb.
- fnt as a mirror: a letter, a word or a page, all sliders and decorative letters, Shuffle, eight colours of the sheet, and the same font file as the real app.
- A font that went from fnt into rstr follows: when the letters change in fnt, the poster has the new ones when the person comes back.
- esc as a mirror: the handpan, six moods, six sounds, the ring and six scenes on its real engine, with all its controls (`docs/esc.md`). It plays the notes of the real app of the same commit.
- The recordings of esc are files beside the build, loaded when their sound is on. The one-file build has the made sounds in their place.
- In the contract, both optional: `Work.full`, a picture alone on the screen, and the hand for `Sound.play`.
- Full shows a picture that lives, and it is played there.
- grv as a mirror, with its real engine and its sound: eight options on the strip, the groove in motion in three views that are played with a finger, every control in Advanced, takes as WAV files. No MP3: its encoder has another licence.
- In the contract: `busy` on the export, for a recording that the Export button shows and stops, and `when`, a tab that is there only in one mode.
- For every app that sounds: the Play button follows a stop by itself, a kept thing has a picture, and Full goes on moving.
- All five apps in one: each stands where it was left, one sounds at a time, and one storage has names of the suite alone. `tests/page/suite.mjs` asks it of every app, `node tests/round.mjs` goes round all of them for ten minutes.
- Jam in grv: Shuffle as a number on the strip, 1 to 99 for each vibe.
- Undo and Keep in esc.
- The sync: once an hour the suite takes the newest green version of an app, runs the whole check, and puts it into main, or says in one pull request what broke (`docs/sync.md`).
- A test that knows every control of every engine, and one that says when the font packs of rstr are old.
- The menu shows the version of each app.

### Changed
- SU-34 · 2026-12-27 · 12:47 to 13:20 UTC · 33 min. A font that was kept keeps its g, also with the next fnt (letters 10g, fnt pull request 37). There the g of ten styles grows to its style, and a mark says where it was the whole drawing before: the suite now gives that mark to old work, keeps it through a reload and through other settings, and has it in the name of the file (`docs/fnt.md`). With the fnt of now nothing looks different.
- SU-30 · 2026-12-27 · 11:01 to 11:23 UTC · 22 min. In fnt g has one storey until a person chooses two in Advanced; Serifs, the other sliders and Shuffle leave it alone, and a choice stays (`docs/one-g.png`). One exception, in the engine: Pen under Shape has its own g with two storeys from Intensity 50 on. "Auto" at Letter g is gone. Work from before, where nobody had chosen, keeps the form that it showed. Ready for the fnt with the same rule. The byte test finds the place of a word to a sixteenth of a pixel, not a quarter, because the newer fnt has kerning in Misfits and stood at 0.31 there with a limit of 0.3; the limits are the same.
- vdo is the one of b46efef, taken by the sync.
- grv is the one of 016bb56, taken by the sync.
- rdr is the one of 36acc90, taken by the sync.
- esc is the one of bbec3e8, taken by the sync.
- The shared library is the newest one (toolkit `1b80b05`). When you come back to the page with Back, each control shows its real value. A note that slides in under a finger no longer takes the tap.
- fnt is the one of 5377bab, taken by the sync.
- The gate runs the page tests in two halves, `page:beside` and `page:quiet`, and each has ten minutes for itself. The tests and their limits are the same.
- rstr is the one of 83ac960, taken by the sync.
- vdo 4a7f160: no scene of Phosphor flashes more than twice in a second in the films that were tried, Sound bars and Star flight are in the choice, and the Tunnel is a new one. A test in the suite measures the flashes.
- rstr 59f514b (new Vaporwave, warmer Grunge, with its brush script in the fonts of the suite), esc 8541144, rdr 5fdf44b, grv 3f22545, fnt c6791b6.
- "Open in rstr" is "Use in rstr".
- One word for one thing: Shuffle in rdr and grv (was Dice), Full in esc (was See), the view Pad in esc (was Play).
- Advanced on a phone gives the work more room: the groups and Close share one row, and the panel has at most 48 % of the height.
- Advanced on a tablet has no empty column: a panel is always open, and the groups of a section stand under each other.
- In every list and slider more stands to the right.
- The look, after a person played with the trial: a flat scale with large white figures or short words and one small coloured point over the chosen one, in the place of the needle, the pictures and the separate value. Every corner is square. It starts in dark grey on every device.
- On a phone the frame gives 54 px more height to the work.
- In the contract, `ahead` is in the place of `pic`: the strip has no pictures, the work beside the chosen value is made ahead.

### Fixed
- SU-22 · 2026-12-26 · 19:15 to 19:39 UTC · 24 min. Play with a second window: with the poster, the new window could be black for a moment, or too dark after another size, on a slow machine or after quick presses of Invert. It has the picture of the desk at once. The page test that found it is unchanged.
- SU-15 · 2026-12-26 · 18:49 to 18:59 UTC · 10 min. After the sync took a new version of an app, the live page stayed old. The sync now starts the publishing itself, only after a take that reached `main`.
- SU-17 · 2026-12-26 · first commit 17:52, last push 17:52 UTC · start and duration not measured. grv: an effect that went off just before a change of Audio threw errors after the next Play. The clock of the old engine now stops with it.
- The films of vdo: as long as they were asked for, "Screen" in the shape of the screen, and no switch for a sound that is not there. The limit of the flashes looks at every picture and counts in the time of the person, for the poster in Play too.
- Back on a phone ends the whole screen first, then Play pads, and then goes to the first page.
- The signs of rdr and vdo: the needle has clean ends, and the frame is narrower, with the weight of the others.
- On a tablet a section opens at its top, and the frame stays where it is: Layout in rstr opened far down, or moved the whole page up.
- No word or figure of the strip is cut at an edge of a phone, all words of one strip have one size, and a figure keeps its distance from the value.
- grv held every song that a change had made, for ever.
- The page could stand for ever when a song of grv was loaded while its own tempo still glided: the clock of the sound library went on in steps of 0 seconds (`doors/tempo.ts`).
- `tests/round.mjs` looks at the same song each time, with silent voices and clean workers: before, it measured the moment too. Its limits are the same.
- esc loaded its recordings again on each visit, and the browser kept the bytes of every load.
- The echo of esc stayed in memory after each visit, 30 MB each time, for up to 15 seconds and longer.
- Quick taps on the strip were lost: five taps are five steps now.
- In Full, Close covered a part of a picture that is played. In esc one tap ends Full; Auto-hide is a choice.
- An app that stops because another one opens says so.
- Shuffle dropped a font that had just come from fnt. A font of the person stays until the person takes another type.
- A kept one that was changed did not open again by a tap on its own number.
- The sound of grv opened an audio context when the page was loaded, before any touch and also in the other apps.
- The pictures of the bench are given back at once, and the recordings of esc when the person leaves it.
- After a flick on the strip the next tap on any button was lost.
- Light mode: the signs of the apps and the strips in the menu take the new colours at once.
- The row of views follows when a control changes the view, and the line for own words closes with its view.
- After Shuffle a poster could be drawn and saved in the wrong typeface.
- Type keeps its place on the strip through a Shuffle. Undo brings back a deleted kept poster, and is there after a new start. Kept shows the poster at the point.
- Simple says how many files it saves, and has Bleed for Print.
- The strip goes to the left side at once. A phone on its side has the strip beside the work. The poster is sharper while the finger moves.
- Project template updated to v0.27.0-799-g29442dac.
