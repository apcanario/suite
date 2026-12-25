---
id: 08-memory
type: code
size: M
state: ready
blocked_by: []
touches: tests/round.mjs, src/shell/run.ts, src/bench/, src/mirrors/grv/
needs_pedro:
place: C-cloud
model:
done_when: node tests/round.mjs 10 passes with the limits that stand in it, and the hang is explained or was looked for in 200 starts
claim:
---

# The process grows round all apps, and one hang

`node tests/round.mjs 10` fails: the lowest points of the last four looks against those of looks 3 to 6.

| | Grown | Limit |
|---|---|---|
| Process | 186 MB (828 to 1014) | 40 |
| Listeners | 75 | 60 |
| Heap | 1.0 MB | 3 |
| Sound nodes | -303 | 60 |
| Elements | 0 | 60 |

The process: 707 MB after 1 minute, 1005 after 5, then between 1011 and 1116 until minute 10. If it goes on after that is not known.

- Repaired: in grv each song held the one before it (`calls` in `src/mirrors/grv/groove.ts`), 8 KB for each change, without end. The script now fills Undo before it measures.
- Looked at, five minutes with one app and fnt, before that repair: rstr, esc and rdr passed (process +12, +5, +27 MB); grv failed (process +53 MB). With grv alone, 45 short visits, sound nodes and listeners did not rise. So the growth shows with all five together; four such runs side by side grew more, also in sound nodes (400 to 1300).
- Not looked at: the memory of the workers, of the decoded recordings, and of the browser's own drawing. None of it is in the heap that the script reads.
- **One hang.** One run of the script wrote nothing for 18 minutes while the page used the processor. It did not come again in 82 fillings, 106 rounds and more than 50 starts. Whether the page or the script stood is not known.
