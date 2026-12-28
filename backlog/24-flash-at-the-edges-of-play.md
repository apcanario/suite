---
id: 24-flash-at-the-edges-of-play
type: code
size: S
state: done
blocked_by: []
touches: apps/vdo, by the sync; src/mirrors/vdo/play.ts, tests/page/flash.mjs
needs_pedro:
place: C-cloud
model:
done_when: vdo has the repair of its backlog/33, the sync took it, and a test here holds both places at two flashes in a second
claim:
closed: 2026-12-28
---

# Two more places at Play with more flashes than the limit

Found in vdo with VD-33, by its `backlog/33`: 2 to 3 flashes in a second when Play opens over a wild recorded bar, and when it closes after wild fingers with no bar that repeats. The limit is 2. Repaired there, and taken with SU-32 (vdo 18cdf5a). The wiring of the suite needed no change: `Play` of vdo asks the film of the stage itself.

Measured in the suite, Brutalist, with a film that already runs, flashes in a second at most:

| Edge | vdo 37996eb | vdo 18cdf5a |
|---|---|---|
| Play opens over a wild bar | 2.5 to 3 in most openings | 2, in 42 openings on 42 fresh pages |
| Play closes after wild fingers, no bar, a finger still down | over 2 in 4 of 21 closes, up to 3 | 2, in 129 closes |
| Play closes with a wild bar | 2 (`22-flash-when-play-closes.md`) | 2, in 12 closes |

`tests/page/flash.mjs` holds all three; with 37996eb the first two were red in each of three runs or more (the closes of that test alone: 7 of 18 over the limit). All of it in Chromium with no graphics card; no phone was measured.

Still open, each in a file of its own: the first pictures after a new start of the page (`26-flash-when-the-film-starts.md`) and the counter of the poster (`27-flash-count-of-the-poster.md`).
