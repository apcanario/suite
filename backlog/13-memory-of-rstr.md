---
id: 13-memory-of-rstr
type: code
size: S
state: ready
blocked_by: []
touches: apps/rstr (by the sync only)
needs_pedro:
place: C-cloud
model:
done_when: rstr has the repair, the sync took it, and `node tests/round.mjs 10` is green with it
claim:
---

# rstr keeps 40 to 50 MB of tables for the rest of the visit

SU-7. Found while the ten-minute round was measured. It is no leak: it has a ceiling. On a phone it is still much memory for nothing.

- **Where:** `apps/rstr/src/engine/graphics/solid/raster.ts`, lines 25 and 75. `zs` and `ts` have four places for each point of the picture, 8 bytes for each. They grow to the largest solid thing that was drawn, up to 50 MB for a sheet of 1080 x 1440, and are never given back.
- **The proof:** a snapshot of the heap of the worker after 40 rounds: 82 MB in all, and 40 MB of it are these two, held by `zs` and `ts` themselves. After the first round they are not there.
- **Beside it, in the same engine, each with a ceiling:** 16 drawn solids (`raster.ts`, lines 24 and 47), 24 meshes (`bodies.ts`, line 20), 23 more fonts in 40 rounds.
- **The repair, for the repo of rstr:** as the last line of `raster`, after line 133: `if (n > 1 << 20) { zs = new Float32Array(0); ts = new Int32Array(0); }`. Tried in a copy outside the repo: the heap of the worker after 40 rounds is 41 MB in the place of 82. The time of a drawing and the pictures were not compared.

**State, 1 January 2027, half done:** rstr has a repair of its own (its row RS-17) and the suite has it: a body is drawn in slabs of rows, so the two tables are small and go after each drawing (`raster` in `apps/rstr/src/engine/graphics/solid/raster.ts`). Left: `node tests/round.mjs 10` with it, which nobody has run on record. When it is green this item is done.
