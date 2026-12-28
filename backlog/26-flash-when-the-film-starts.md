---
id: 26-flash-when-the-film-starts
type: code
size: S
state: done
blocked_by: []
touches: apps/vdo, by the sync; tests/page/flash.mjs
needs_pedro:
place: C-cloud
model:
done_when: vdo keeps its first pictures under the limit too, the sync took it, and a test here asks it on a fresh page
claim:
closed: 2026-12-28
---

# Flashes in the first pictures of the film, after a new start of the page

Found and measured with SU-32. A fresh page, vdo, Brutalist, and at once a film with a wild recorded bar: when the very first pictures of the worker come, the light of the stage can turn five times in about half a second. That is 2.5 flashes in a second; the limit is 2. It is not the edge of Play: it happens on the stage, before Play opens.

- With vdo 18cdf5a: 20 of 28 fresh pages with four browsers side by side, 1 of 8 with one alone; 2.5 each time that was written down.
- With vdo 37996eb: 23 of 28 side by side, up to 3. So it is older than SU-32.
- When the film has made 30 pictures: 0 of 42.

## Done with SU-33: vdo 53ca1ea
The repair is that of vdo (its row VD-35). Nothing in the wiring of the suite had to change. Measured in the built suite in the way of `docs/flashes.md` of vdo: a new browser for each page, four side by side on four cores with no graphics chip, every picture of the stage from the first one on, and the bar 60 to 1660 ms after the start of the film. One difference: there two meters looked, here only the one of the tests (60 x 60 points). "Over" is more than two flashes in a second.

| The page is opened on vdo, unless the row says something else | vdo 18cdf5a: over | the most | vdo 53ca1ea: over | the most |
|---|---|---|---|---|
| Brutalist, 390 px, a wild bar comes into the film | 16 of 28 | 3 | 0 of 60 | 2 |
| Brutalist, 1440 px, the same | 7 of 28 | 2.5 | 0 of 60 | 2 |
| Brutalist, 390 px, a film with a wild bar begins at once | 7 of 28 | 2.5 | 0 of 60 | 2 |
| Brutalist, 1440 px, the same | not measured | | 0 of 60 | 2 |
| Swiss, 390 px, a wild bar comes into the film | not measured | | 0 of 20 | 2 |
| Brutalist, 390 px, the same, the page is opened on rstr and then goes to vdo | not measured | | 0 of 20 | 2 |

All together: 30 of 84 pages before, 0 of 280 now. The test "a page that was just opened" in `tests/page/flash.mjs` holds it with 12 pages in about 16 s: with 18cdf5a it was red in 3 of 3 runs, with 53ca1ea green in 4 of 4. Not measured: a phone, Safari, Firefox, the page on the TV.

## What was seen before (SU-32)
What was seen: the worker needs about a second for its first picture, and then several come within 0.1 s. A guess, not proved: the worker counts a turn when it has made a picture, the page shows them later and closer together. `Calm.shown` in `apps/vdo/src/engine/calm.ts` moves the times for that, and it may miss the first ones. The film is vdo's own, so the repair is for its repo. vdo tested the guess, and it is not the cause: the limit did not know what the film without the bar had shown just before.
