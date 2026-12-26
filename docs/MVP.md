# The MVP: one app that holds six

One wrapper, one look, one strip under the thumb. Inside it are mirrors of six real apps on their own engines, and what is made in one can be used in the next. The real apps go on living in their own repos.

## Try it in 5 minutes
Open https://apcanario.github.io/suite/ on a phone, held upright, sound on. (Or make `dist/suite.html` with `npm run build`.)
1. **A font.** The first page asks where to start: touch **fnt**. The nine points, bottom left, bring the other apps and Home. Swipe the big number: Weight. Slide the words above it for Width and the others.
2. **Into a poster.** Touch **Use in rstr**, under the picture. The poster has your letters. **Shuffle** gives another poster and leaves the letters.
3. **Into a film.** Touch **Use in vdo**, then **Play**. The poster moves to the beat of grv. Slide to Motion: Wave, Build, Slice. **Next** gives another way.
4. **Another sound.** Slide the words to **Sound**: rdr, grv or esc. Go to that app, change something, come back: the film hears it.
5. **The other films.** Slide to **Show**: Own scenes, then to **Theme**: Swiss, Phosphor, Brutalist, Liquid. The sound goes along.
6. **Play it.** Touch **Play pads**, under the picture: the film has the whole screen. A pad calls a scene on the bar; touch the name of the theme for other banks, also **Poster**; the figure at the right opens tempo and sound. The cross brings the suite back.
7. **Keep, and take it out.** Keep, close the page, open it again: all is there. Export, Save: an MP4 with its sound.

**Advanced**, at the top, has every option of each app.

## What it does
- Six apps: rdr (rings that play), grv (beats and layers), rstr (posters), esc (a place to listen to), fnt (your own typeface), vdo (pictures that move).
- The chain, with no file moved by hand: font, poster, film, live sound.
- Play pads: vdo as an instrument for a stage, with the poster and the live sound of the others.
- Undo, Keep and Full in every app. The work of each app is stored on the device.
- Files: posters, font files, WAV, films as MP4.
- Phone upright, tablet on its side with the strip upright beside the picture. Dark grey first, light by a button.
- No account, no server, no network after the first load.

## What it does not do yet
- **Inside a closed page** (a preview or a frame): no download, so the picture or the film is shown to hold; no microphone; no second window; no recordings of esc, which then makes these sounds itself; the second font pack of rstr is missing.
- Nobody has tried it on a real phone, in Safari or in Firefox, and nobody has listened to it: all was seen in Chromium on a desktop, with real touch events. How fast the films are on a phone is not known.
- A poster in motion has no finish (grain, glitch) and no effects.
- The films of Swiss, Phosphor, Brutalist and Liquid hear each hit, but go by their own tempo.
- Keep in vdo stores the settings, and not the very moment on the screen.
- An export needs the length of the film to record the sound, and then the time to draw it. It is slower without a graphics card.
- After ten minutes round all six apps the memory of the page has grown by 53 MB; the limit is 40 (`backlog/10-vdo.md`).
- grv can stop with an error after another choice under Audio, when a song then uses Crush or Shifter. Load the page again (`backlog/09-second-engine-of-grv.md`).
- No name, no public address, no store: left out on purpose.
