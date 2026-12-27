---
id: 07-one-app
type: code
size: M
state: waiting
blocked_by: []
touches: src/shell/, src/mirrors/
needs_pedro: one question, point 5: the picture of Bloom
place: C-cloud
model:
done_when: each point is done or dropped with a reason
claim:
---

# What still feels like separate apps

SU-4, 27 December. The ten points come from a review by touch of five apps, in the order of how much they hurt. Each was looked at again on main at d4c6487, by touch at 390 px, points 4, 7 and 10 on their side too, and for vdo as well. "Test" means `tests/page/one-app.mjs`, by the number of the point: each was red before, but for point 2. Pictures: `docs/one-app/`. The look and all words are drafts.

| Point | State |
|---|---|
| 1. The button beside the big one; Full | the button: dropped. Full: done (SU-31) |
| 2. The change of app | was done before; now a test holds it |
| 3. Export in grv | done |
| 4. The panel of rdr | done |
| 5. Bloom; Shuffle | the words and Shuffle: done. The picture: **open** |
| 6. Kept with no pictures | dropped; the pictures got the numbers |
| 7. The words of a poster; Lock | done |
| 8. View first | done |
| 9. One word for several things | Radar: done. The others: dropped |
| 10. Four small things | done |

## 1. The button beside the big one
- Seen: Lock, Your text, Full, Shuffle, Drop, and Next in vdo. The place, the size and the style are the same in all six.
- Dropped, that it is another word in each: "keep place, use and style; what is inside varies". It is the one more thing that this app does.
- Full in Simple, as it was: esc had the word Full on that button, vdo a square key on the picture, and rstr, fnt, rdr and grv had it in Advanced only.
- Done (SU-31): the square key of vdo, 56 px large, in all six, at the right end of the row under the picture (`docs/one-app/1-key.png`). It does not stand on the picture, as was recommended, because in rdr and grv that corner is played. The row is new in rdr, grv and esc: their picture is 64 px less high. On a phone on its side the row is a column beside the picture.
- The same key in the corner, Back and Escape bring the controls back; in esc a tap anywhere on the scene does. With Auto-hide on in esc (it starts off) the scene goes alone by itself, with no touch: then only a tap and Escape bring the controls back, as before, and Back leaves the app. In Advanced all is as before: the word Full in the row of views, and in vdo the key on the picture too, 56 px large.
- **Open, for the conductor: the button of esc.** The word Full is gone from its row, so esc has one button less than the others. It could be Next, for a new pattern, as in vdo. For that the contract must name another way into `Work.full` than `second`, and it changes only with a yes. Two lines of `docs/CONTRACT.md` are to be made new with it: `work.full` (its button is not shown any more, the square key does it) and `work.wide` (every app has the key now; `wide` says that the picture stays in its place in the page, and that the key is there in Advanced too).

## 2. The change of app
Old: since the first page came, the same grid of nine points opens the same fields in Simple and in Advanced, in all six.

## 3. Export in grv
- Seen: Export offered File, Share and a white Save with no take. After Stop on the Export button the take was made, and nothing showed where it was.
- Done: with no take Export has only Record, and Save is grey; a tap on it says why. Stop on the Export button opens Export with the take in it.
- Stays: Record closes Export, so Play is in reach, and Export says Stop while it runs. SPEC.md says so, and vdo does the same while it makes a film.

## 4. The panel of rdr
- Seen on a phone too: in Pad and Bloom the panel stood on Melody, with "Nothing here for this one".
- Done in the wrapper, for every app: when the open group has nothing for the new view, the panel goes to the first control that this view has on the strip. A group that has something stays. On a tablet on its side a section shows all its groups, and the first one counts, because that is what stands in sight. A panel that the person closed stays closed.

## 5. Bloom, and Shuffle in rdr
- Done: Bloom says "Play here, Hold a line" until a finger has held one, as the pad does. A line can now be played everywhere where it is seen; far at the left it was silent.
- Done: Shuffle in Radar throws dots, rings, spread, scale and chords. On the pad and in Bloom it threw the chords already. Speed, Space and Tone stay. Dice in the real app still throws only the dots.
- **Open: the picture of Bloom is dull.** The lines fan out once and lie flat. Recommendation: a line that sounds gets thicker and brighter while it sounds, as the rings do. It is a new look, so it is not built.

## 6. Kept in Simple
Dropped: "no pictures on the strip". The picture is the work itself: it shows each kept one while the strip moves. Kept in Advanced shows them all, and each picture now has the number that the strip has for it.

## 7. The words of a poster, and Lock
- Done: rstr says "Tap the poster to change its words" the first time that it opens on a phone, and never again. It stands under the poster, in the place of the row there, and covers nothing of the poster in any format. In fnt the button Your text says it; in vdo a poster has its words from rstr.
- Done: where Lock has nothing to lock it is grey, and a tap says what it is for. In Advanced, and in Simple where the strip stands upright, it says what it locks: "Lock Colour", then "Colour locked". Where the strip lies the word stands right over it, so the button keeps its short word and its width.

## 8. View first
Done: View is the first word of the strip in fnt too. In vdo the first word is Show, which has that place there; rstr has no views.

## 9. One word for several things
- Done: the first view of rdr is Radar, the word of the real app. Rings is now only their number.
- Dropped: Jam, Song and Bloom name a view and the controls of the thing that this view shows.
- Dropped: Pad in grv is a kind of sound, the word of the real app and of who plays. grv has no view with that name, so the two never stand in one app.

## 10. The four small things
- On its side the words beside the strip fade where more of them follow.
- A phone on its side: figures at the edge of the strip were cut. They now fade before they reach it.
- Kept pictures: those of rdr have only rings, dots and the points that play, large; those of grv only the parts that play, over the whole width. The button that deletes one stands on its picture also beside a taller one.
- A poster, a film with a format and each kept picture have a fine edge.

## For Pedro
Device: phone
App: the pull request of SU-4 on GitHub, then a chat with Claude on the repo suite
Button: Send
Paste:
```
suite, backlog/07: point 5, a line of Bloom gets thicker and brighter while it sounds: yes. Build it and show me the pictures before the merge.
```
You see: a pull request with pictures of Bloom. For a no, write no in the place of yes.
Minutes: 2
