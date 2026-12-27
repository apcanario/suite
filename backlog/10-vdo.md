---
id: 10-vdo
type: code
size: M
state: ready
blocked_by: []
touches: src/mirrors/vdo/, src/contract.ts, src/shell/run.ts, tests/round.mjs
needs_pedro:
place: C-cloud
model:
done_when: each point is done or dropped with a reason
claim:
---

# vdo in the suite: what is open

1. **The hourly sync.** The repo of vdo is public now, so the sync can read it with no token. Not seen yet: a run on GitHub that takes vdo.
2. **Keep stores the moment:** done (SU-3), for the own scenes and for the poster (`docs/vdo.md`). The contract has two optional lines for it, `now` and `opened`: a ruling of the conductor, not of the owner. Two repairs make it simpler. **Both are in the suite since vdo 707517c**, taken on 27 December while SU-24 ran. The suite works with it as it is. What can go here now, tried in a copy for `begin`:
   - `begin` and `FILM` in `doors/vdo.ts`, with their test "what the suite needs of the film is there": `opened` in `src/mirrors/vdo.ts` then calls `host.again()`. The state is there already: the wrapper puts it before it calls `opened`. The tests "Keep stores the moment of the film" in `tests/page/film.mjs` must stay green.
   - The joining of equal pieces in `short`, `src/mirrors/vdo/moment.ts`: vdo joins them itself (`join` in its `src/engine/past.ts`). The rounding there stays. Measure the letters of a Phosphor film that is kept in its first seconds before and after: some 2,000.
3. **The themes of the real app do not know the tempo** of rdr and grv. They hear each hit. To go by the bar, the engine must be able to take a tempo from outside: a change in the repo of vdo.
4. **Effects over a poster.** The effects of vdo lie over any finished picture, so they could lie over a poster too. A change in the repo of vdo first: its pipe has no way in for a picture from outside.
5. **More themes.** Pixel is in the repo of vdo and not in its list yet. It comes in by itself with a newer take; look then at the panel Theme at 360 px.
6. **The memory with vdo:** measured again (SU-7). No leak, and nothing in the suite to repair. `node tests/round.mjs 10`, unchanged, on main of 26 December: the process grew by -1, +15, +20, +38 and +6 MB. The limit is 40 and stays. In the first four runs, two or three stood beside each other on one machine; the last was alone. **But that last run was red on the sound nodes** (point 8).
   - **Which app, now:** each app alone for 40 rounds. vdo stands at 380 to 411 MB from round 5 on; esc, rdr and fnt are flat or nearly so. grv is flat too. rstr goes from 257 to 480 MB in 30 rounds and then stands between 468 and 535, up to round 75.
   - **What it is:** what the engine of rstr makes at its first use and keeps, up to a ceiling: fonts, canvases, meshes, and two tables of 40 MB together (`backlog/13-memory-of-rstr.md`). The part of vdo is its drawing contexts, one for each theme in the page and in the worker: 24 to 33 MB until round 17, then flat.
   - **The +53:** the commit that wrote it (`359320c`) gave +26 when it was run again, so the +53 itself was not seen. In that run the contexts of vdo came one by one until round 52, 16 to 44 MB, and the canvases rose by 20. That is a filling which falls between the first looks and the last ones, and it has a ceiling too: four themes.
   - **How sure the green is:** the looks of one run differ by up to 110 MB, so the figure moves by some 20 MB from run to run, and +38 is near the limit. One red run is no proof of a leak: run it again, then each app alone (`node tests/round.mjs 10 rstr,vdo`).
   - **Tried in the test and dropped:** the hands of 60 rounds before the first look, and the same poster at each look. +13, +26 and +30 MB, so no gain.
   - Not looked at: a real phone, a machine with a graphics card.
7. **Play of vdo:** done, Play pads (`docs/vdo.md`). The TV on the cable of a phone (SU-21): the page `#output` is there, with the scenes and the poster, proved with two pages (`docs/vdo.md`). **Open, row SU-21.2:** the test APK (`SCREEN2=1 build.sh suite`; the script is not in this repo) and the test with a real cable. Also open: `src/mirrors/vdo/play.ts` uses inner parts of its Play (`NEEDS`), and a door in the repo of vdo for one bank more and for sounds more would make that safe.
8. **The sound nodes in the ten-minute round:** open, cause not known. With the unchanged test on main one run of five was red: +340, the limit is 60. The count goes up one time by some 500 and then stands (1653, then 1958, 1958, 2099, 1993, 2165, 2003); in the other four runs the lowest of the last looks was 1447 to 1574. The heap stayed inside its limit. In runs of the test with another beginning it came too (+494, +81). grv alone for 40 rounds came back to 1394 and stood. Likely, not proved: voices of a synth of grv that still ring when the look takes them back. Try: print the voices of each synth (`same` in `tests/round.mjs`) and compare a high look with a low one.
9. **The second window has the poster half as sharp** (found in SU-21, not repaired): with Output on a computer the poster is drawn at half the px when its longer side is over 700 (`draw` in `src/mirrors/vdo/play.ts`). The TV on a cable is not touched by it.
10. **The limit of the flashes on a machine that is far too busy** (found in SU-21, for the repo of vdo): four pages at once, and the TV page showed 2.5 flashes in a second for a scene of vdo, one time; alone it was 2 at most, six runs of six. Likely, not proved: the worker counts the light when it draws a picture, with 0.1 s to spare (`SPAN` in `calm.ts`), and a page that comes later than that shows two of them closer together. Look at it on a phone with a TV. The test runs alone (`@alone`), with the limit of 2 unchanged.
11. **The finish of a poster in the film** (SU-9): done, `docs/vdo.md`, "The finish". Open, each small:
   - The engine puts a text back as it was when grain or grunge took its contrast under 3:1. The film does not, so such a text can be harder to read there. To know which text it was, the film needs a word from the bench: one optional line in the contract, so a yes of the conductor first.
   - The copier layer of the photocopy style is still not in the film. It could lie over it by the same way.
   - A real phone: how long a file with a finish takes, and the warmth of the phone in Play. Here there was no graphics card, and a picture took 0.17 to 0.27 s.
12. **The page tests are near the limit of the gate** (found in SU-9): `page:beside` 494 s on main of 27 December and `page:quiet` 492 s, the limit is 600 for each. The next rows with page tests will reach it. For the one who may change `.agent`: a third part, or the split over two machines that the gate itself proposes at the end of its log.
