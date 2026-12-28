---
id: 24-flash-at-the-edges-of-play
type: code
size: S
state: waiting
blocked_by: []
touches: apps/vdo, by the sync; src/mirrors/vdo/play.ts, tests/page/flash.mjs
needs_pedro:
place: C-cloud
model:
done_when: vdo has the repair of its backlog/33, the sync took it, and a test here holds both places at two flashes in a second
claim:
waits_for: vdo: backlog/33-flash-at-the-edges-of-play.md
---

# Two more places at Play with more flashes than the limit

Found and measured in vdo with VD-33, by its `backlog/33`: 2 to 3 flashes in a second when Play opens over a wild recorded bar, and when it closes after wild fingers with no bar that repeats. The limit is 2. Not measured in the suite. After the take look at the wiring here too: with VD-33 the files alone were not enough (`22-flash-when-play-closes.md`).

Found by reading in the review of DT-8, not measured: the poster counts its flashes in a counter of its own (`PosterFilm.calm` in `src/mirrors/vdo/play.ts`). When it has just given way to a scene with a recorded bar and Play closes within about a second, those of the poster are not handed to `host.resume`.
