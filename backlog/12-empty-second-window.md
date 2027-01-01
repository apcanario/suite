---
id: 12-empty-second-window
type: code
size: S
state: ready
blocked_by: []
touches: src/mirrors/vdo/play.ts, tests/page/play.mjs, docs/vdo.md
needs_pedro:
place: C-cloud
model:
done_when: vdo has the repair, the sync took it, a test here opens Output on a scene of vdo while the limit holds pictures back, and `fill` in src/mirrors/vdo/play.ts is gone
claim:
---

# The second window of Play can be empty for a moment

SU-22. Found through a page test that was red at times on GitHub ("the poster is there", in `tests/page/play.mjs`). The test was right.

- **What a person sees:** Play, quick presses of Invert, then Output. The new window is black for a moment while the desk has its picture: up to 0.1 s with the poster, up to 0.2 s with a scene of vdo, measured in Chromium. After another size of the window in such a moment the picture is far too dark. On a slow machine the window is empty until the next frame. It fills by itself as soon as pictures come again.
- **Cause:** `apps/vdo/src/play/output.ts`, line 10: `open` makes an empty canvas. It gets its first picture from `show` in `page.ts`, line 143, so with the next frame. When the limit of the flashes gives nothing of a picture, `show` is not called at all: the desk keeps its last picture, the new window has none. Line 15 empties the canvas at each new size, and a part of a picture then comes over black.
- **To see it:** let no frame come for 1200 ms from the tap on Output on, then look as the test does. Before: 20 red of 20, the canvas untouched. After: 0 red of 24.

## 1. The poster of rstr: repaired here
`fill` in `src/mirrors/vdo/play.ts` lays the picture of the desk into a window that has none of its size, at once after the touch and before each new picture. Test: "two screens: the other window is never empty". Each of its three parts was red before.

**State, 1 January 2027, half done:** vdo has the repair and the suite has that vdo (`resize` in `apps/vdo/src/play/output.ts`, `out` in `apps/vdo/src/play/page.ts`, vdo 5cf3804). Left: `fill` in `src/mirrors/vdo/play.ts` goes, and a test here opens Output on a scene of vdo.

## 2. The scenes of vdo: repaired in the repo of vdo
The same moment, three rounds of 8 tries: 16 of 24 had an empty window, the longest 102, 140 and 201 ms. With this repair, tried in a copy outside the repo, none of 8.
- `src/play/output.ts`, line 15, in `show`: `resize(c, w, h);` from `./film.ts` in the place of `if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }`. It keeps the picture that is there.
- `src/play/page.ts`, line 109, in `out`: after `this.output.open(NAME)` gave true, also `const o = this.output.size(); if (o) this.output.show(this.picture, 1, ...o);`.

When the sync has taken it, `fill` here can go: the test of the poster then holds it alone.

In SU-24 vdo 707517c did not have this repair yet.

## Not proved
That the red run on GitHub had late frames and not a held picture: its log does not say it. A second red run, 51995597530, which stopped the sync of vdo 67a0a58, looks the same; that version changes nothing in Play. In 33 comings of the poster, over 17 scenes, the limit held nothing back, so late frames are the likely one. Both leave the window empty in the same way, and both are repaired for the poster.
