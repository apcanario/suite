---
id: 10-vdo
type: code
size: M
state: ready
blocked_by: []
touches: src/mirrors/vdo/, src/contract.ts, src/shell/run.ts, tests/round.mjs
needs_pedro:
place: C-cloud
model:
done_when: each point is done or dropped with a reason
claim:
---

# vdo in the suite: what is open

1. **The hourly sync.** The repo of vdo is public now, so the sync can read it with no token. Not seen yet: a run on GitHub that takes vdo.
2. **Keep stores the settings, not the moment.** The real app gives the state as it is on the screen (`now` in its contract). Here it is one line in `src/contract.ts` and one in `src/shell/run.ts`; the contract wants a yes.
3. **The themes of the real app do not know the tempo** of rdr and grv. They hear each hit. To go by the bar, the engine must be able to take a tempo from outside: a change in the repo of vdo.
4. **Effects over a poster.** The effects of vdo lie over any finished picture, so they could lie over a poster too. A change in the repo of vdo first: its pipe has no way in for a picture from outside.
5. **More themes.** Pixel is in the repo of vdo and not in its list yet. It comes in by itself with a newer take; look then at the panel Theme at 360 px.
6. **The memory with vdo.** The ten-minute round (`node tests/round.mjs 10`) over six apps was red on the process: +53 MB, the limit is 40 and stays. Heap, listeners and sound nodes were inside their limits. Likely cause: each theme and each effect builds its shaders at its first use, and the round reaches them one by one. For it: vdo alone +6 MB in 5 minutes; with all themes and effects used once first, +4 MB in 38 rounds. Not proved for all six together. Try: let the round use each theme and effect once before its first look. Measured with no graphics card: there the shaders stand in the memory of the machine.
7. **Sound bars and Star flight back in, with vdo's repair.** These scenes of Phosphor (`meter`, `drift`) reach 2.5 flashes a second in vdo `862afc2` with some seeds at the ends of their settings. `OUT` in `doors/vdo.ts` leaves them out. Take the repaired vdo, empty that list, and remove the line in `docs/MVP.md`.
