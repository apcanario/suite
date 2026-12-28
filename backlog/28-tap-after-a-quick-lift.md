---
id: 28-tap-after-a-quick-lift
type: code
size: S
state: waiting
blocked_by: []
touches: src/shell, tests/page/grv.mjs
needs_pedro: one try on a phone, grv, View Harmony: flick over the pad with Latch on, and tap Undo at once
place: C-cloud
model:
done_when: it is known whether a real phone loses the tap after a quick lift too; if so, a button of the hand answers that tap, and a test holds it; if not, that is written here and the item is closed
claim:
---

# The tap after a quick lift from the harmony pad can be lost

Found with SU-33, on the harmony pad of grv, in Chromium with touches made by a test. The finger is lifted while it still moves, and then Undo is tapped: the page gets `touchstart` and `touchend` on Undo, and no `click`, so nothing happens. The canvas has `touch-action: none`. That the browser takes the drag for a fling, and the next tap for the end of it, is a guess; the numbers are measured:

| The finger rests before it lifts | Taps lost |
|---|---|
| up to 40 ms, seven kinds of drag | 84 of 84 |
| 80 ms | 0 of 12 |
| 150 ms | 0 of 53 |

After a quick lift (16 ms of rest) and then a pause of 1.5 s before the tap 6 of 14 were still lost. While grv plays here a step of the test takes about 50 ms, so it is seldom seen. It is most likely why "Drop, Harmony and Song are played with a finger" was red one time on GitHub: with quick steps the test gives the same error here, 9 of 9, but that run left no record of its clicks. That test rests for 150 ms now before it lifts, as `tests/page/hand.mjs` does. Not measured: a real finger on a real phone, and the other played pictures.

## For Pedro
Device: phone
App: the browser, https://apcanario.github.io/suite/#grv ; press Play, choose View Harmony, turn Latch on in Advanced
Button: Undo, at once after a finger was flicked over the picture and lifted while it moved; five times
Paste:
```
suite, backlog/28: on my phone each Undo after a flick worked: yes. Close the item.
```
You see: the mark on the picture goes away with each Undo. If it stays one time, the tap was lost: write no in the place of yes.
Minutes: 2
