---
id: 08-memory
type: code
size: M
state: done
blocked_by: []
touches: src/mirrors/esc/, doors/tempo.ts, doors/grv.ts, src/mirrors/grv/
needs_pedro:
place: C-cloud
model:
done_when: node tests/round.mjs 10 passes with the limits that stand in it, and the hang is explained or was looked for in 200 starts
claim:
---

# The process grew round all apps, and one hang

Both are explained and repaired. The limits in `tests/round.mjs` are the ones that stood there.

| `node tests/round.mjs 10` | Before | After | After, 20 minutes | Limit |
|---|---|---|---|---|
| Process | +186 MB | +24 MB | +40 MB | 40 |
| Listeners | +75 | -66 | +21 | 60 |
| Heap | +1.0 MB | +0.8 MB | +2.5 MB | 3 |
| Sound nodes | -303 | -160 | -594 | 60 |

## The memory: the echo of esc
- Each visit to esc opens a sound context and closes it. A closed context costs 0.2 to 0.9 MB, but its echo (a ConvolverNode with 3.4 seconds) 30 MB, as long as anything leads to it. The timer of each note that rang leads to it for up to 15 seconds, the page listeners held the first context for ever, and the host held the last bus.
- Repaired by one cut before the echo (`hush` in `src/mirrors/esc/sound.ts`), the same in the sound file for another app (`piece.ts`). The test is in `tests/page/esc.mjs`.
- What else the page holds, after about a minute with all five: raw buffers 180 to 210 MB (rdr about 33, grv about 70 over the 28 of the start), native heap 100 to 130, scripts with the workers 85, canvases 40 to 80 (they go up and down), pictures from the bench 5 to 17, WebAssembly not looked at by itself. Decoded recordings of esc: 51 MB while it plays, free after it.
- Still true: the process goes from 700 MB after 2 minutes to 850 to 1025, and stays between those from minute 8 to 20. Without a hand on it, 12 seconds of rest gave back 80 MB of 560 after a short run. The rest of that rise was not traced to one holder.

## The hang: the clock of grv
- The page stood, not the script. grv glided the tempo from 387.19999999999993 to 387.20000000000005 ticks a second: a song was loaded while its own tempo still glided. For so flat a glide the formula of Tone gives a tick of 0 seconds, and its loop has no end.
- Repaired at a door, `doors/tempo.ts`, because `apps/` and Tone are not edited here. Before: 8 hangs in about 100 starts of up to five rounds. After: none in 92 starts of four rounds, and none in 280 rounds of the long runs.
- Beside it, the same formula could throw the clock back by seconds at the start of an ordinary glide and play old steps again. Repaired there too. Test: `src/mirrors/grv/tempo.test.ts`.
- **For the repo of grv:** it uses the same Tone and the same calls, so it can have both faults. Not tried there.

## The limits measure with noise
- Listeners: 80 % sit on the control signals of grv, two on each, and their number depends on the song that stands. For one same song, over 14 rounds, it went 667 to 801, and for another 954 to 735. One look in the 10-minute run had 1742 and the next 753. So a run can fail this limit by chance, as one run after the first repair did (+73). Better: load one fixed song before each look.
- Process: the 20-minute run stood exactly on 40.
- The run needs a quiet machine: a check that runs beside it changes the numbers.

## The check on GitHub: 7 min 52 s, target 5
The page tests take 389 s of it. Measured here with 3 at a time: 204 s for the 113 that may run side by side (561 s of work), 86 s for the 10 that must run alone.
- **Proposal: two jobs side by side.** Job 1: types, unit tests and `playwright test --workers=2 --grep-invert @alone --shard=1/2`. Job 2: the same with `--shard=2/2`, then the 10 with `@alone`, then `pwa.mjs`. To even them out, `--shard` can be 3 to 2 parts.
- Reckoned, not tried: 83 s for the start in each job, and half of 389 s: about 4 min 40 s. It costs about 80 s more of paid minutes for each run.
- It changes `.github/workflows/gate.yml` and `scripts/release/`, which are guarded: it needs the label and a yes. The required check must then wait for both jobs.
- The hook at the end of a turn needs `VERIFY_CHROMIUM` in the cloud, else every page test fails for want of a browser.
