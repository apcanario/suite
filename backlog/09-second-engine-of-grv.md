---
id: 09-second-engine-of-grv
type: code
size: S
state: done
blocked_by: []
touches: src/mirrors/grv/groove.ts, doors/, tests/page/grv.mjs
needs_pedro:
place: C-cloud
model:
done_when: groovebox has the repair, the sync took it, and the test in this file stands in tests/page/grv.mjs and is green
claim:
closed: 2026-12-27
---

# After a change of Audio, grv can throw

Two errors with two causes, both seen in a browser on 26 December.

## 1. Crush and Shifter: repaired in groovebox, taken here
- **What a person did:** Play, another choice under Audio, Play again, then Crush or Shifter goes on. The page threw a NotSupportedError.
- **Cause:** `src/engine/fx.ts` had one answer for the page to "is the worklet loaded", not one for each sound context. A second engine got the old answer "loaded", and made a node whose processor is not in its context.
- **Repair:** one answer for each context, in the repo of groovebox. The sync brought it with grv 016bb56.
- **Test (SU-26):** "another choice under Audio: Crush and Shifter still sound, with no error" in `tests/page/grv.mjs`. Green three of three; with the old `fx.ts` put back in a copy outside the repo, red three of three with the same NotSupportedError.

## 2. An effect that has just gone off: repaired here
- **What a person does:** an effect goes off (seen with Chorus, Tremolo, Fuzz, Crush), Audio changes at once, Play within two seconds. The page throws an InvalidAccessError, again and again.
- **Cause:** `again` in `src/mirrors/grv/groove.ts` let the clock of the old engine run. The end of the fade then built its nodes in the new context.
- **Repair:** `again` stops that clock. Test: "an effect goes off and Audio changes at once" in `tests/page/grv.mjs`, red before, green after.

## Beside it
Right after the change the nodes of the old engine were still held (about 1300 closed Gain nodes). How long was not looked at.
