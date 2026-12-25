---
id: 09-second-engine-of-grv
type: code
size: S
state: ready
blocked_by: []
touches: src/mirrors/grv/groove.ts, doors/, tests/page/grv.mjs
needs_pedro:
place: C-cloud
model:
done_when: a page test changes Audio in grv, plays, and turns on Crush and Shifter without an error
claim:
---

# After a change of Audio, grv can throw

Found while the memory was measured, not repaired.

- **What a person does:** Play in grv, another choice under Audio in the menu, Play again, then a song or an effect that needs a worklet (seen with Crush and with Shifter). The page throws a NotSupportedError.
- **Why:** the engine loads its worklets once for the page (`workletReady` in `apps/grv/src/engine/fx.ts`). The real app loads its page again after a change of Audio. The suite makes a second engine in the same page (`again` in `src/mirrors/grv/groove.ts`), with a new sound context, and the worklets are not in that one.
- **Seen:** two of two in a script that did just this and then turned the strip; none in 12 short tries that did not reach such an effect.
- **Beside it:** right after the change the nodes of the old engine were still held (about 1300 closed Gain nodes). How long was not looked at.
- **Ways:** give the worklets to each new context at a door, or let Audio take effect with the next load of the page, as the real app does. `apps/` is not edited here.
