# Next

NEXT: the owner plays the suite on a phone and a tablet and says what stays. Then backlog/09, the error of grv after a change of Audio, and backlog/07.
Where: `dist/suite.html` on the phone; the repairs in a session on suite, any model
Notes: what the suite is, how to start, the open points and the traps: `docs/STATE.md`. Read it first.

- Works: five apps in one wrapper. The memory no longer grows and the hang is gone (`backlog/08-memory.md`).
- Works: `node tests/round.mjs 10` passes: process +2 MB, listeners -2, heap +1.2 MB, sound nodes +34, limits unchanged. Once in this form.
- Does not: after another choice under Audio, grv can throw (`backlog/09-second-engine-of-grv.md`).
- Not seen: a real phone, Safari, Firefox.
- Start the sync once by hand (Actions, sync, Run workflow) and read its summary: only that proves the rights of its token.
- Next command: `npm ci`, `export VERIFY_CHROMIUM=<path of a Chromium>`, `npm run check`.
- Decided: the limits of the ten-minute run stay. Waits for a yes: the split of the check on GitHub (`backlog/08-memory.md`).
