# vdo in the suite

Pictures that move, by themselves or with the sound of rdr, grv or esc, and go out as a film. The sixth app.
It has two halves, and Show, the first word on the strip, chooses between them:
- **Own scenes** (the themes Swiss, Phosphor, Brutalist, Liquid): the real app vdo, on its own engine and with its own controls. It came with the same contract as the suite, so its own mirror runs here as it is (`apps/vdo/`, pinned in `apps/lock.json`).
- **Poster:** a poster of rstr, taken apart and set in motion. Only the suite has it, for only the suite has rstr. The poster is drawn by the engine of rstr.

## Where what stands
| File | What |
|---|---|
| `src/mirrors/vdo.ts` | the mirror: it joins the two halves; Show, Sound, what runs |
| `src/mirrors/vdo/half.ts` | turns a control of one half into one of the whole |
| `src/mirrors/vdo/moment.ts` | the moment of a film in few letters, for Keep |
| `src/mirrors/vdo/lent.ts` | the sound of another app, as a live source of vdo |
| `doors/vdo.ts` | what the suite uses of the real app |
| `src/mirrors/vdo/play.ts`, `doors/vdo-pads.ts` | Play pads: what the suite lays into the Play of vdo |
| `src/mirrors/vdo/tv.ts` | the page on a TV, `#output`: the one of vdo, with the poster; how a poster goes over the cable |
| `src/mirrors/rstr/parts.ts` | takes a poster apart, on the bench of rstr |
| `src/mirrors/vdo/poster.ts` | the half Poster: strip, sections, Next, what a tap does |
| `src/mirrors/vdo/poster/finish.ts`, `sheet.ts`, `press.ts` | the finish of a poster over the film: what the engine does to it, the worker that lays it, the page's side |
| `src/mirrors/vdo/poster/` | `types.ts` the state, `ways.ts` the eight ways to move, `film.ts` one frame, `ear.ts` what is heard, `host.ts` which poster and which sound, `out.ts` and `mp4.ts` the export |

## The sound of another app
vdo has one source that it does not make itself: the microphone. It listens to it live, and an export records it in its own time. The sound of rdr, grv or esc comes in by that way. So its ear, its limit of two flashes in a second and its export are those of the real app, and no microphone is opened. The sound goes along when the person changes what is shown.
The themes of the real app go by their own tempo, Speed, and not by the one of rdr or grv; a hit is still seen when it is heard. Poster follows the tempo.

## What is another one here than in the real app
- **Play** has the poster and the other apps beside what vdo has (the next part), and a cross at the top in the place of its button Watch.
- **Keep** stores the moment on the screen beside the settings (`docs/keep-moment.png`). A kept film opens at that moment, also when it runs and also the second time; a tap on its number under Kept brings it back. The real app walks a running film to that scene on a beat; here it begins at the moment itself, and the last picture goes out over it in 0.7 s (`begin` in `doors/vdo.ts`). A poster that was kept while it moved stands as it stood then, and Play goes on from there; Next and a new poster leave that moment. With a sound the poster finds the bar of the sound again, so it can be up to half a bar beside the kept beat.
  Not stored: what a sound did to a film of the own scenes in that moment. Things that were kept before open as they did, at the start of their scene. Undo after an opened film goes back to the settings from before, not to their moment. When the kept film has another format than the one on the screen, the last picture is stretched while it goes out, up to 0.7 s, as with another theme in vdo. An export of a poster is still the whole loop, from its start.
- The film goes on when the person comes back to the app, when it has no sound. With a sound it waits for Play, unless that sound is on.

## Play pads
![vdo, the pads, the poster on them, a tablet and a phone on its side](play-in-suite.png)

The key stands under the picture, in Advanced in the row of the views. The page is the one of vdo (`apps/vdo/src/play/`, as it came; its `docs/play.md` tells how it is played). The suite lays two things into it:
- **The poster of rstr is the fifth bank.** Its pads are the eight ways to move. A pad waits for the bar, to a scene of vdo and back too. A finger pushes the parts of the poster away, two turn it and bring it nearer; Glitch, Zoom, Invert and Freeze work on it. What was set for the poster in vdo (Amount, Pace, React) counts here too.
- **rdr, grv and esc stand under Beat, Mic and File.** One plays at a time. Its tempo and its bar are taken from it and not guessed; esc has none, there vdo listens. A tap on the tempo wins until another sound is chosen.

What Play began with comes from vdo, and what stood at the end goes back, scene or poster, sound and all: one step of undo. When the page is hidden, the other app stops and begins again only by a touch.
How it is done: vdo reads its banks from its list of themes when its file is loaded. The poster stands in that list only for this moment, and while Play is built or names its pads (`doors/vdo-pads.ts`). `PosterFilm` takes the calls that are about the poster and lets all others through. It uses some inner parts of Play; `NEEDS` lists their names, and a unit test finds one that a newer vdo no longer has.
Light: the limit of vdo works in its worker. The poster is drawn in the page and goes through the same rule (`calm.ts`), on a small picture of its own; around a change between the two, the pictures of vdo go through it too. Three tests with the hardest hands found at most 2 flashes in a second, without the limit 5 to 8; two more press Invert as quickly as a hand can, for 7 seconds, and look at the screen itself: at most 2, for a scene of vdo and for the poster. A step takes 4 ms, 95 % under 7, at 390 px in Chromium with no graphics card.
**Full** takes everything away but the picture, and a square key with a sign of sliders brings the keys back. With **Output** a second window has the picture, and this page is the desk with all keys, large; the poster is on both. A window that has just opened, or has another size, gets the picture of the desk at once (`fill`); for the scenes of vdo that repair waits in its own repo (`backlog/12-empty-second-window.md`).

## The TV on a cable
![Before and after: the phone and its TV, a scene of vdo and the poster of rstr](tv.png)

In the Android app, with a TV on the cable, Output puts the picture there and this page is the desk. The TV has a page of its own, `index.html#output`: one black canvas, no key, no word, no wrapper. It is the way of vdo (`docs/play-output.md` in its repo): the picture is never sent. The phone sends each step, and the TV draws the same film itself, sharp and in its own shape. The app gives both pages `window.VdoDisplay`.
What the suite adds (`src/mirrors/vdo/tv.ts`, `play.ts`):
- **The poster goes over one time, as its parts:** shapes as numbers, letters as small pictures. The TV page has another address, so it has no storage of the phone and no font that was made in fnt. A text of the cable holds 200 KB, so the poster goes in pieces of 90,000 letters. Until it is there the TV keeps its last picture.
- **All that the poster knows goes with the start of the film,** and that its parts are here is an act like that of a finger. So both change on the same step, whichever has the parts first.
- **The tempo of rdr and grv goes with each step.** Their sound is only on the phone.
- The limit of the flashes looks at the pictures of the TV too: with quick presses of Invert at most two flashes in a second were counted there, for a scene and for the poster (on a machine that did four pages at once 2.5, one time: `backlog/10-vdo.md`, point 10). While the TV is on, the phone draws the poster with fewer px and less often, as it does with the scenes.

Tried with two pages of two addresses and a stand-in for the app (`tests/page/tv.mjs`): after touches with two fingers, effects, pads and the beat of rdr, both films know the same to the last number, and the pictures are 1 to 2 of 255 apart. A page that is loaded again and a lost step begin anew; a pulled cable leaves the phone alone. `node tools/tv.mjs <dist of before>` makes the picture above.
**Not tried:** the native part with this page, a phone, a TV.

## The whole screen
A square key gives the picture the whole screen: in Simple it stands under the picture, as in every app, in Advanced on it (`Work.wide` in the contract, `src/shell/whole.ts`). The picture stays in its place in the page, so the film goes on. The bars of the browser go away too where it allows that. The same key, Back and Escape end it.

## Flashes
vdo holds its limit of two flashes in a second by itself, and the suite asks again: `tests/page/film.mjs` draws films of Phosphor from the bundle of the suite, with a hard beat, the controls at their ends, and with all effects. At vdo `4a7f160`: at most 1.5 in the films of four values of `SEED` (0, 1000, 5000, 9000). The same test on the vdo of before (`862afc2`) finds 2.5: in Star flight and Sound bars, which the suite had left out for that, and in Smoke, which was public. It is a sample, no proof for every film. A scene that goes over the limit can be left out by its name: `OUT` in `doors/vdo.ts`.

# The poster in motion

## The poster
- The engine draws the poster on a pen that writes down what it is told. So a circle is a circle, and each letter of the title is a part. A letter becomes a small picture, so the page needs no font.
- Its parts: planes, shapes, title, small text. A plate goes with the text on it, and a hairline with the small text that it parts.
- A shape that the design cuts (a photo-like window) moves behind its cut, and the cut stays.
- The poster that stands in rstr comes in each time the person comes to vdo or chooses Poster, and by "Use in vdo" in the export of rstr. Undo brings the one before it back. "Follow rstr" off: the film keeps its poster. The design is in the state of the film, so Kept and a new start have it.

## The finish
![The poster in rstr, the film before, and the film now at rest and in motion, for each of the four](finish.png)

Grain, grunge, VHS and glitch of a poster are in the film: on the screen, in Play, on the TV, in Kept and in the file. The finish stands still, as print does, and the parts move under it. At rest the film is the poster.
- **Nothing of the engine is written again.** Its own kernels run one time over flat greys, and over a picture that is half black and half white. What comes out says what the finish does at each place, to each tone and to each row (`finish.ts`). So a newer finish of rstr comes in by itself; a wholly new one needs a line there.
- **The rules of the engine hold.** VHS and glitch lie under the text, and the px round a letter stay as they are. Grain and grunge lie over all of it, the title is printed once more over them, and small type has no specks. The ticks and the smear of glitch are parts, made by the engine (`overlay` in `src/mirrors/rstr/parts.ts`).
- **A worker does it** (`sheet.ts`), with WebGL 2. The page gives it the parts one time and then only how they stand, and shows the picture that came last: it is one picture behind. Until the sheet is made, some 0.3 to 1.5 s here, the film runs without it. It goes from the memory when the person leaves vdo, but a file that is being made is finished first. When the phone takes the graphics card away, a new worker goes on; a file is never made with the finish on some pictures only.
- In Play the sheet covers the whole screen, so on a wide one its grain is larger than on the poster. The limit of the flashes looks at the picture without the finish, for the finish does not move.

Measured in Chromium with no graphics card, 27 December. Film at rest beside the poster of rstr, the mean of all px, in levels of 255: grain 2.9, grunge 1.0, VHS 1.9, glitch 0.5; without the finish it was 12 to 25. Fourteen posters in seven styles: at most 6.9, but for the photocopy style. The page needs 0.2 ms for a picture and its frames stay at 16.7 ms; new pictures of the film come 26 to 29 times in a second there, with fewer px when the worker is slow (down to half on each side; one that stands is sharp). A picture of 1080 x 1440 takes the worker 0.17 to 0.27 s there, so 8 s of film take about a minute to go out; with a graphics card it was not measured.

**Not in it:** the check of the engine that puts a text back when a finish took its contrast (grain and grunge; `backlog/10-vdo.md`, point 11), and the copier layer of the photocopy style. A browser with no WebGL 2 in a worker (Safari before 17) shows and saves the film without the finish.

## The ways, from calm to wild
![One row for each way, on the first poster](vdo-ways.png)

| Way | What it does |
|---|---|
| Drift | layers slide past each other along one line of the poster |
| Swell | forms grow and shrink out from the heart; what stands at an edge grows in from it |
| Wave | one wave runs through letters and shapes |
| Stretch | the grid is soft: one column and one letter get wide, the others make room |
| Build | the poster is taken down and set again on the beat |
| Step | parts change places on a grid of twelve |
| Turn | forms turn by equal steps; one letter of a line goes round; a circle goes round a point beside it |
| Slice | the poster is cut into bands along its title, each line of it once through its middle; they slide and close |

Rules for a new one: at time 0 with no sound each part stands where the poster has it; the end is the beginning; small text stays readable; no form comes over a text and no title leaves the margin (`fit`, `free`); what is cut out of the poster goes with its cut (`unit`); a far way follows the slow ear (`slow`) and not each beat. `src/mirrors/vdo/poster.test.ts` asks for the first two.

## In time with the music
- rdr says its lap, grv its tempo: the loop is whole bars and the moves begin on the beat. esc has no tempo: a beat is where the sound jumps up.
- Never more than two moves in a second, whatever Pace and tempo. Colours never change with the sound.
- While vdo listens, the other app plays on. It stops when the person goes to a third app, takes another sound, or hides the page.

## The export
- The sound is recorded while it plays, for one loop and 0.4 s more; the rest fades under the beginning, so the loop closes. Then each picture is drawn for its own moment. So an export needs the length of the loop, and then the time to draw it.
- With WebCodecs: MP4, H.264 or else VP9, AAC or else Opus, 1080 wide in the format of the poster. Without it the browser films its own canvas while the loop plays once (`MediaRecorder`). Without both, the export says that this browser cannot.
- It can be stopped with the button that started it as Export.

## Measured (Chromium on a desktop, 25 December)
- Parts put together again beside the poster of rstr, 44 designs with no finish: the 24 of Swiss, Brutalist and Bauhaus differ in at most 0.4 % of the pixels, but one Swiss one (2.4 %). The photocopy style differs by a third: its copier layer is not in the film.
- Sound in the file: a kick stands within 0.4 ms of its place from the first to the last of 7.5 s. Pictures: 225, each in its place within a microsecond. Picture and sound are equally long.
- Flashes: 8 ways, 16 posters, once at the start settings and once with Amount, Pace and React at their ends. At most 2 in a second, for a quarter of the picture or of one quarter of it.
- The loop: the step from the last picture to the first is no larger than those inside the film, or by up to a third in quiet films, where the first beat falls.
- A frame while the sound plays and a finger moves the strip: 16.7 ms at 390 and at 1180; the drawing takes under 1 ms of the page.
- Ten minutes with new posters, ways and sounds: the memory of the page 14.8 to 16.1 MB, of its processes 660 to 720 MB.
- An export of 8 s takes 10 to 16 s: the loop is recorded in its own time first.

## Known, and left
- The copier layer of the photocopy style is not in the film: it is one layer over all parts.
- Where shapes of one graphic also cut each other (two inks that overlap), they are one part.
- The sound of grv crosses into a second audio context, about 20 ms late.
- The live sound of rdr and grv is never the same twice, so two exports differ as the music does. The same sound, seed and settings give the same film.
- With MediaRecorder the loop is as exact as that browser is.
- The one-file build in a closed frame shows the film to hold, as it does with a picture.

- The film is marked as full range of colour, as this Chromium encodes a canvas. Some players show that with another contrast.
- The big moves come from the tempo; a hit adds to them and does not start one.

## What a fresh reviewer found
The first look, at stills and by touch: nothing dead; Stretch and Build good, the others covered or cut the title. Repaired since: titles that left the page or their card, bars over text, cut shapes that lost a side, Build that left an empty page, letters that turned into their neighbours, slivers in Slice, lines that ran into each other in Wave, labels that parted from their values, the order from calm to wild, two buttons named Stop, and the first sound, which was the least lively one.
Open: Length says 8 s and the film can have 7.3 (whole bars; Advanced says it); at 360 x 640 a panel in Advanced shows one or two rows; Export over an open section shows two headers; on a tablet the list of ways runs from bottom to top, as every upright strip does.

## Not seen
A real phone or tablet, Safari, Firefox, AAC (the Chromium here has no encoder for it: the file had Opus), the way with MediaRecorder on a phone, Share with a film.

## New words, all drafts
Motion, Amount, Pace, React, Who reacts, Sound, Length; the eight ways; Order, Apart, Snap, Afterglow; Moves, Hears, How much; Take the one in rstr, Follow rstr; Frames, With sound. The whole list: `docs/words.md`, under vdo.
