# Video in the suite: the first version

A poster of rstr moves, and the sound of rdr, grv or esc drives it. A loop of it goes out as a film. "Video" is only a working word: the app has no name.
It has no engine of its own: the poster is drawn by the engine of rstr, the sound comes from the app that plays. No file in `apps/` is changed.

## Where what stands
| File | What |
|---|---|
| `src/mirrors/rstr/parts.ts` | takes a poster apart, on the bench of rstr |
| `src/mirrors/video.ts` | the mirror: strip, sections, Shuffle, what a tap does |
| `src/mirrors/video/types.ts` | the state, the first film, how a stored one is read |
| `src/mirrors/video/ways.ts` | the eight ways to move: pure functions of the time in the loop |
| `src/mirrors/video/film.ts` | one frame |
| `src/mirrors/video/ear.ts` | what is heard: four bands, a beat, and the length in whole bars |
| `src/mirrors/video/host.ts` | which poster, which sound, where in the loop |
| `src/mirrors/video/out.ts`, `mp4.ts` | the export, and the writer of the file |

## The poster
- The engine draws the poster on a pen that writes down what it is told. So a circle is a circle, and each letter of the title is a part. A letter becomes a small picture, so the page needs no font.
- Its parts: planes, shapes, title, small text. A plate goes with the text on it, and a hairline with the small text that it parts.
- A shape that the design cuts (a photo-like window) moves behind its cut, and the cut stays.
- The poster that stands in rstr comes in each time the person opens Video. Undo brings the one before it back. "Follow rstr" off: the film keeps its poster. The design is in the state of the film, so Kept and a new start have it.

## The ways, from calm to wild
| Way | What it does |
|---|---|
| Drift | layers slide past each other along one line of the poster |
| Swell | forms grow and shrink out from the heart; what stands at an edge grows in from it |
| Wave | one wave runs through letters and shapes |
| Stretch | the grid is soft: one column and one letter get wide, the others make room |
| Turn | forms turn by equal steps; a letter goes round once; a circle goes round a point beside it |
| Build | the poster is taken down and set again on the beat |
| Step | parts change places on a grid of twelve |
| Slice | the poster is cut into bands along its title; they slide and close |

Rules for a new one: at time 0 with no sound each part stands where the poster has it; the end is the beginning; small text stays readable; a far way follows the slow ear (`slow`) and not each beat. `src/mirrors/video.test.ts` asks for the first two.

## In time with the music
- rdr says its lap, grv its tempo: the loop is whole bars and the moves begin on the beat. esc has no tempo: a beat is where the sound jumps up.
- Never more than two moves in a second, whatever Pace and tempo. Colours never change with the sound.
- While Video listens, the other app plays on. It stops when the person goes to a third app, takes another sound, or hides the page.

## The export
- The sound is recorded while it plays, for one loop and 0.4 s more; the rest fades under the beginning, so the loop closes. Then each picture is drawn for its own moment. So an export needs the length of the loop, and then the time to draw it.
- With WebCodecs: MP4, H.264 or else VP9, AAC or else Opus, 1080 wide in the format of the poster. Without it the browser films its own canvas while the loop plays once (`MediaRecorder`). Without both, the export says that this browser cannot.
- It can be stopped with the button that started it as Export.

## Measured (Chromium on a desktop, 25 December)
MEASURED

## Known, and left
- The finish of a poster (grain, grunge, VHS, glitch) and the copier layer of the photocopy style are not in the film: they are one layer over all parts.
- Where shapes of one graphic also cut each other (two inks that overlap), they are one part.
- The sound of grv crosses into a second audio context, about 20 ms late.
- The live sound of rdr and grv is never the same twice, so two exports differ as the music does. The same sound, seed and settings give the same film.
- With MediaRecorder the loop is as exact as that browser is.
- The one-file build in a closed frame shows the film to hold, as it does with a picture.

## Not seen
A real phone or tablet, Safari, Firefox, AAC (the Chromium here has no encoder for it: the file had Opus), the way with MediaRecorder on a phone, Share with a film.

## New words, all drafts
Motion, Amount, Pace, React, Who reacts, Sound, Length; the eight ways; Order, Apart, Snap, Afterglow; Moves, Hears, How much; Take the one in rstr, Follow rstr; Frames, With sound. The whole list: `docs/words.md`, under video.
