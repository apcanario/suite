---
id: 23-harmony-before-play
type: code
size: S
state: ready
blocked_by: []
touches: the repo of grv: src/engine/index.ts; then src/mirrors/grv/groove.ts
needs_pedro:
place: C-cloud
model:
done_when: groovebox has the repair, the sync took it, and `rest` in src/mirrors/grv/groove.ts is gone
claim:
---

# grv: a finger leaves the harmony pad before the first Play

Found with DT-8. `Engine.harmony(null)` asks `Tone.getTransport().bpm.value`, and before the first Play Tone has no clock in the suite, so it throws after the finger is taken away. The suite catches that in `rest` (`src/mirrors/grv/groove.ts`), and `tests/page/desktop.mjs` holds it. The repair for the engine: ask for the tempo only when there is a graph. Whether the real app has the fault was not looked at.
