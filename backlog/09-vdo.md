---
id: 09-vdo
type: code
size: M
state: ready
blocked_by: []
touches: src/mirrors/vdo/, src/contract.ts, .github/workflows/sync.yml, docs/sync.md
needs_pedro: the sync of a private repo needs a token, or vdo becomes public
place: C-cloud
model:
done_when: each point is done or dropped with a reason
claim:
---

# vdo in the suite: what is open

1. **The hourly sync.** The repo of vdo is private, and the token of the workflow reads only the suite. Either vdo becomes public (then nothing has to change), or the workflow gets a token that reads it. The suite stands on the branch restructure/VDO-5 of vdo; when that is in its main, the sync can follow.
2. **Keep stores the settings, not the moment.** The real app gives the state as it is on the screen (`now` in its contract). Here it is one line in `src/contract.ts` and one in `src/shell/run.ts`; the contract wants a yes.
3. **The themes of the real app do not know the tempo** of rdr and grv. They hear each hit. To go by the bar, the engine must be able to take a tempo from outside: a change in the repo of vdo.
4. **Effects over a poster.** The effects of vdo lie over any finished picture, so they could lie over a poster too. A change in the repo of vdo first: its pipe has no way in for a picture from outside.
5. **More themes.** Pixel is in the repo of vdo and not in its list yet. It comes in by itself with a newer take; look then at the panel Theme at 360 px.
