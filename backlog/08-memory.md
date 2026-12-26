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

The hang and two leaks are found and repaired, and the ten-minute run passes with the limits that stood in it. It passed once in this last form; it was not repeated.

| `node tests/round.mjs 10` | Process | Listeners | Heap | Sound nodes |
|---|---|---|---|---|
| Before | +186 MB | +75 | +1.0 MB | -303 |
| Echo and hang repaired, old look | +24, then +60 MB | -66, then +93 | +0.8, then +1.0 MB | -160, then -93 |
| The same, new look | +94 MB | 0 | +1.3 MB | +883 |
| Recordings repaired too, new look | **-1 MB** | **+2** | +1.3 MB | +675 |
| The same, sound nodes cleaned awake | **+19 MB** | **0** | +3.2 MB | +780 |
| The same, voices silent before they are taken back | **+2 MB** | **-2** | **+1.2 MB** | **+34** |
| Limit | 40 | 60 | 3 | 60 |

## The sound nodes and the heap: no leak
- esc and rdr: after 97 rounds the count is exactly what it was after 28 (93).
- grv: with the same song, and all voices silent before they are taken back, the count is exactly 1347 after 13, 39 and 65 rounds. Between them it stands higher by some voices (1356, 1498, 1648). So nothing stays behind from a round.
- Why it jumped before: the look took the voices back 1.5 seconds after Stop, while pads still rang, and a voice that rings stays. It now waits 6 seconds.
- The heap follows the nodes, about 3 KB for each. What rises beside that are the lists in which Tone writes down each change of a value: 3784 entries at the start, 13457 after 88 rounds. All but 9 of the 1300 lists stop at 1000 entries; the 9 without a ceiling (the tempo is one) grow by about 1 KB a round.
- **A load that hangs** in esc (the network drops without a word) is waited for by each visit until the page is loaded again; before, each visit began a new one. It wants a limit of time.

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
- The looks take time, so ten minutes have about 70 rounds and not 94. The run needs a quiet machine.

## The check on GitHub: 7 min 52 s, target 5
The page tests take 389 s of it. Measured here with 3 at a time: 204 s for the 113 that may run side by side (561 s of work), 86 s for the 10 that must run alone.
- **Proposal: two jobs side by side.** Job 1: types, unit tests and `playwright test --workers=2 --grep-invert "@alone|@light" --shard=1/2`. Job 2: the same with `--shard=2/2`, then the 5 with `@light` and the 13 with `@alone`, then `pwa.mjs`. To even them out, `--shard` can be 3 to 2 parts.
- **Smaller, since 26 December:** the page tests need about 11 minutes on a slow machine of GitHub, and a step of the gate has 10. The scripts `page:beside` and `page:quiet` are ready. With these two in `parts` of `.agent/gate.toml` in the place of `page`, each has the ten minutes for itself, in the one job of now. Two machines need the workflow with three jobs too, which guard/install.py of the toolkit writes. Both paths are guarded: they need a yes. Three workers in place of two save nothing at GitHub, and they starve what measures time.
- Reckoned, not tried: 83 s for the start in each job, and half of 389 s: about 4 min 40 s. It costs about 80 s more of paid minutes for each run.
- It changes `.github/workflows/gate.yml` and `scripts/release/`, which are guarded: it needs the label and a yes. The required check must then wait for both jobs.
- The hook at the end of a turn needs `VERIFY_CHROMIUM` in the cloud, else every page test fails for want of a browser.
