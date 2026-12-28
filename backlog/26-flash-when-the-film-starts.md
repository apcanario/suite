---
id: 26-flash-when-the-film-starts
type: code
size: S
state: waiting
blocked_by: []
touches: apps/vdo, by the sync; tests/page/flash.mjs
needs_pedro:
place: C-cloud
model:
done_when: vdo keeps its first pictures under the limit too, the sync took it, and a test here asks it on a fresh page
claim:
waits_for: vdo: the first pictures of its worker over a wild bar
---

# Flashes in the first pictures of the film, after a new start of the page

Found and measured with SU-32. A fresh page, vdo, Brutalist, and at once a film with a wild recorded bar: when the very first pictures of the worker come, the light of the stage can turn five times in about half a second. That is 2.5 flashes in a second; the limit is 2. It is not the edge of Play: it happens on the stage, before Play opens.

- With vdo 18cdf5a: 20 of 28 fresh pages with four browsers side by side, 1 of 8 with one alone; 2.5 each time that was written down.
- With vdo 37996eb: 23 of 28 side by side, up to 3. So it is older than SU-32.
- When the film has made 30 pictures: 0 of 42.

What was seen: the worker needs about a second for its first picture, and then several come within 0.1 s. A guess, not proved: the worker counts a turn when it has made a picture, the page shows them later and closer together. `Calm.shown` in `apps/vdo/src/engine/calm.ts` moves the times for that, and it may miss the first ones. The film is vdo's own, so the repair is for its repo.
