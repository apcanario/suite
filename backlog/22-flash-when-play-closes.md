---
id: 22-flash-when-play-closes
type: code
size: S
state: waiting
blocked_by: []
touches: apps/vdo, by the sync; src/mirrors/vdo/play.ts
needs_pedro:
place: C-cloud
model:
done_when: vdo has VD-33 in main, the sync took it, and the suite makes at most two flashes in a second when Play closes
claim:
waits_for: vdo: row VD-33, at most two flashes in a second when Play closes
---

# Flashes when Play closes

Found in vdo with DT-7 (`backlog/31` there), older than it, and in the suite too since it has the recorded bar of vdo (53b1112). With a wild recorded bar 2.5 to 4 flashes in a second were measured there when Play closes; the limit is 2. It was not measured here. The repair is row VD-33 in the repo of vdo. It was not in `main` of vdo when DT-8 ended, at 53b1112. Then: `node tools/apps.mjs take vdo`, or the sync takes it by itself.
