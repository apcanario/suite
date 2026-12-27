---
id: 18-all-apps-that-wait
type: code
size: S
state: done
blocked_by: []
touches: tools/sync.mjs, tests/sync.test.mjs, docs/sync.md
needs_pedro:
place: C-cloud
model:
done_when: a take that reached main starts the next run of the sync, a run with nothing new or a red app starts none, and tests/sync.test.mjs is green
claim:
closed: 2026-12-27
---

# The sync takes all apps that wait

SU-33. The sync takes one app in a run, and GitHub started only 3 of the hourly runs in 13 hours on 27 December. So four apps with a green `main` waited.

- **Repair:** `merge` in `tools/sync.mjs` starts `sync.yml` again after `pages.yml`. `docs/sync.md`, "One app in each run", says when the chain ends and what a failed start means.
- **The order:** an app that was red with the same commit goes after the others. Each take moves `main`, and so gives a red app one more try; before the others, that try would end the chain.
- **Only a real run can prove:** that GitHub starts the next run, and that it waits for the one before. Look at the first take after the merge: a second run of sync, started by `github-actions`, must follow.
