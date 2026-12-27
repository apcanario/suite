---
id: 18-kept-g
type: code
size: S
state: done
blocked_by: []
touches: doors/fnt.ts, src/mirrors/fnt.ts, src/mirrors/fnt/setting.ts, src/mirrors/fnt/controls.ts
needs_pedro:
place: C-cloud
model:
done_when: a font that was kept shows the g that it showed, with the fnt of the lock and with fnt pull request 37, also after another setting and when it is kept again
claim:
closed: 2026-12-27
---

# Kept fonts keep their g

SU-34. From letters 10g on (fnt pull request 37) the g of ten styles grows to the style, where up to 10f it was the whole drawing from Intensity 50 on with Serifs at 35 or more. A font that was kept before has the mark `whole` for the old one. The suite now reads, keeps and compares it, so its sync can take that fnt. How: `docs/fnt.md`.

Not the same as before, as in fnt itself: Shape to another style and back takes the mark away, so the g grows then; Undo brings it back. And a kept font that had a growing g keeps a growing one: no slider makes it jump to the whole drawing any more.
