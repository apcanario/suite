---
id: 22-flash-when-play-closes
type: code
size: S
state: done
blocked_by: []
touches: apps/vdo, by the sync; src/mirrors/vdo/play.ts
needs_pedro:
place: C-cloud
model:
done_when: vdo has VD-33 in main, the sync took it, and the suite makes at most two flashes in a second when Play closes
claim:
closed: 2026-12-28
---

# Flashes when Play closes

Found in vdo with DT-7, repaired there with VD-33 (37996eb) and taken with DT-8. The files alone changed nothing here: the suite made `host.on = true` itself and threw away the last picture that Play gives when it closes. Measured in the suite with the wild bar of vdo, Brutalist: up to 3 flashes in a second before, 2 at most after, 12 closes of 12. `tests/page/flash.mjs` holds it. Two more places are open: `24-flash-at-the-edges-of-play.md`.
