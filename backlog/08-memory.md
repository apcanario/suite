---
id: 08-memory
type: code
size: M
state: ready
blocked_by: []
touches: src/mirrors/esc/, doors/tempo.ts, doors/grv.ts, src/mirrors/grv/
needs_pedro:
place: C-cloud
model:
done_when: node tests/round.mjs 10 passes with the limits that stand in it, and the hang is explained or was looked for in 200 starts
claim:
---

# The process grew round all apps, and one hang

The hang and two leaks are found and repaired: the process no longer grows. **Open:** the ten-minute run is still red, on sound nodes and, once, by a little on the heap.

| `node tests/round.mjs 10` | Process | Listeners | Heap | Sound nodes |
|---|---|---|---|---|
| Before | +186 MB | +75 | +1.0 MB | -303 |
| Echo and hang repaired, old look | +24, then +60 MB | -66, then +93 | +0.8, then +1.0 MB | -160, then -93 |
| The same, new look | +94 MB | 0 | +1.3 MB | +883 |
| Recordings repaired too, new look | **-1 MB** | **+2** | +1.3 MB | +675 |
| The same, sound nodes cleaned awake | **+19 MB** | **0** | +3.2 MB | +780 |
| Six apps, with vdo | **+53 MB** | +4 | +0.8 MB | +55 |
| Limit | 40 | 60 | 3 | 60 |

## With vdo as the sixth app
- The ten-minute run is red on the process: 586 to 639 MB between the lowest looks. The other three are inside their limits.
- The likely reason is a slow filling: each theme and each effect of vdo builds its shaders at its first use, and the round reaches them one by one. For it: vdo alone was +6 MB in 5 minutes; with all themes and effects used once before the first look, it moved by 4 MB in 38 rounds (2.5 minutes). vdo with rstr had 689 MB at minute 3 and 692 at minute 8, and its run was red too (+56).
- Not proved for all six together. Try: let `tests/round.mjs` use each theme and effect of vdo once before the first look, as it does with the steps of Undo.
- All of it was measured with no graphics card: there the shaders stand in the memory of the machine.

## Next step
- **Sound nodes.** They go up and down between looks (1451 to 2824 in the last run, to 10216 in the one before) and end where they were between. Whether that is a leak is not proved. The new look may make part of it itself: it takes back many voices at once, and the browser frees their nodes later. Try: wait in grv until the count stands, then read it.
- **A load that hangs** in esc (the network drops without a word) is now waited for by each visit until the page is loaded again; before, each visit began a new one. It wants a limit of time.
- **Heap.** 17.6 to 22.7 MB in the last run, 18.7 to 21.0 in the one before. Take two heap snapshots, at minute 3 and 10, and compare them.
## The memory: two leaks, both in esc
- **The echo.** Each visit to esc opens a sound context and closes it. Closed it costs 0.2 to 0.9 MB, but its echo (a ConvolverNode with 3.4 seconds) 30 MB, as long as anything leads to it, and the timer of each note that rang leads to it for up to 15 seconds. Repaired by one cut before the echo (`hush` in `src/mirrors/esc/sound.ts`, the same in `piece.ts`).
- **The recordings.** Chromium keeps the bytes of every `fetch(…).arrayBuffer()`, about 3 MB for a file of 2 MB, also on an empty page and with nothing done with them; it was not given back in the time that was looked at. Each visit to esc loaded two files again. Repaired: each file is loaded once for the page and kept (`src/mirrors/esc/layers.ts`), 8 MB for all five.
- By holder, without grv, four minutes: the raw buffers went 108, 155, 214, 189 MB before the second repair, and 79, 70, 70 after it.
- What the page holds and does not leak, after some minutes: scripts of the workers 90 to 120 MB, raw buffers of rdr about 33, native heap 50 to 110, canvases 25 to 50. WebAssembly was not looked at by itself.

## The hang: the clock of grv
- The page stood, not the script. grv glided the tempo from 387.19999999999993 to 387.20000000000005 ticks a second: a song was loaded while its own tempo still glided. For so flat a glide the formula of Tone gives a tick of 0 seconds, and its loop has no end.
- Repaired at a door, `doors/tempo.ts`, because `apps/` and Tone are not edited here. Before: 8 hangs in about 100 starts of up to five rounds. After: none in 92 starts of four rounds, and none in 280 rounds of the long runs.
- Beside it, the same formula could throw the clock back by seconds at the start of an ordinary glide and play old steps again. Repaired there too. Test: `src/mirrors/grv/tempo.test.ts`.
- **For the repo of grv:** it uses the same Tone and the same calls, so it can have both faults. Not tried there.

## What the ten-minute run looks at now
The limits are the ones of before. The listeners and the process also measured the moment, so each look now stands on the same ground:
- **The same song of grv**, and the voices of its synths taken back. A synth makes voices up to a ceiling (16 or 10) and gives one back for each second that it sounds; away from grv the sound sleeps and they stay.
- **The workers are cleaned too**, not only the page, and the sound nodes while the sound still runs: asleep, the browser frees none.
- That this hides no leak: with this look and without the second repair the run failed with the process at +94 MB.
- The looks take time, so ten minutes have about 80 rounds and not 94. The run needs a quiet machine.

## The check on GitHub: 7 min 52 s, target 5
The page tests take 389 s of it. Measured here with 3 at a time: 204 s for the 113 that may run side by side (561 s of work), 86 s for the 10 that must run alone.
- **Proposal: two jobs side by side.** Job 1: types, unit tests and `playwright test --workers=2 --grep-invert @alone --shard=1/2`. Job 2: the same with `--shard=2/2`, then the 10 with `@alone`, then `pwa.mjs`. To even them out, `--shard` can be 3 to 2 parts.
- Reckoned, not tried: 83 s for the start in each job, and half of 389 s: about 4 min 40 s. It costs about 80 s more of paid minutes for each run.
- It changes `.github/workflows/gate.yml` and `scripts/release/`, which are guarded: it needs the label and a yes. The required check must then wait for both jobs.
- The hook at the end of a turn needs `VERIFY_CHROMIUM` in the cloud, else every page test fails for want of a browser.
