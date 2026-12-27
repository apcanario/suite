---
id: 20-files-of-an-app
type: code
size: S
state: done
blocked_by: []
touches: tools/apps.mjs, tools/uses.mjs, tools/sync.mjs, apps/lock.json, src/shell/shell.ts, src/words.ts
needs_pedro:
place: C-cloud
model:
done_when: an app that begins to use one more file is taken with that file, a missing file is named with its app, and the suite works with vdo b46efef and with 000f3dc
claim:
closed: 2026-12-27
---

# The files of an app come by what it imports

SU-24. On 26 December vdo began to use `lib/strokes.js`. The lock did not name it, so the take was red.

- **Repair:** `take` of `tools/apps.mjs` follows the imports (`docs/sync.md`, "Which files come"). A file that is missing is named with the app and the file that wants it, in the note of the sync too.
- **vdo 000f3dc did not need it:** `disk.ts` and `tape.ts` stand in `src/mirrors/vdo`, a folder that `take` names already. That take was green in a copy before this change as well.
- **`lib/core.js` of vdo** goes with the next take of vdo: nothing that the suite takes imports it.
- **With films of 5 minutes** the wrapper says minutes, a closed share sheet keeps the file for the next tap, and a file that the browser refuses to share is saved. This is what the wrapper of vdo does. One thing more here: the file waits only while the work, the export and the app that is heard are as they were, or an old film would go out.
- **What can go since vdo 707517c is in the suite:** `backlog/10-vdo.md`, point 2.
