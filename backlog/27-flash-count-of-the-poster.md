---
id: 27-flash-count-of-the-poster
type: code
size: S
state: ready
blocked_by: []
touches: src/mirrors/vdo/play.ts, tests/page/flash.mjs
needs_pedro:
place: C-cloud
model:
done_when: it is measured whether the poster can bring an edge of Play over two flashes in a second, and if so it is repaired and a test holds it
claim:
---

# The poster counts its flashes in a counter of its own

Found by reading in the review of DT-8, not measured; moved here from `24-flash-at-the-edges-of-play.md`. The poster has its own counter (`PosterFilm.calm` in `src/mirrors/vdo/play.ts`). When it has just given way to a scene with a recorded bar and Play closes within about a second, its flashes are not handed to `host.resume`.

Since vdo 18cdf5a Play also takes over the counter of the stage when it opens (`host.give`). The poster does not read that one: when Play opens with the poster over a wild bar, the flashes of the stage are not counted by it. This too is read and not measured.
