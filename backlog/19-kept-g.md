---
id: 19-kept-g
type: code
size: S
state: done
blocked_by: []
touches: doors/fnt.ts, src/mirrors/fnt.ts, src/mirrors/fnt/setting.ts, src/mirrors/fnt/controls.ts
needs_pedro:
place: C-cloud
model:
done_when: fnt pull request 37 changes no g of a font that was kept, and with the fnt of the lock nothing changes, also after another setting and when it is kept again
claim:
closed: 2026-12-27
---

# Kept fonts keep their g

SU-34. From letters 10g on (fnt pull request 37) the g of ten styles grows to the style, where up to 10f it was the whole drawing from Intensity 50 on, when Serifs still stood at 35 or more after the style had made them smaller (70 on the slider at Intensity 50). A font that was kept before has the mark `whole` for the old one. The suite now reads, keeps and compares it, so its sync can take that fnt. How: `docs/fnt.md`.

Not the same as before, as in fnt itself: a kept font that had a growing g keeps a growing one: no slider makes it jump to the whole drawing any more.

Another change, and not from this row: letters 10f (FN-29b in fnt) came into the suite with the sync of 27 December, 13:06 UTC. They draw the g with two storeys anew, so a kept font with that g looks different below Intensity 50, in Round and with no style. The mark does not cover that.
