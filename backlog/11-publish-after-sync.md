---
id: 11-publish-after-sync
type: code
size: S
state: done
blocked_by: []
touches: .github/workflows/sync.yml, tools/sync.mjs, tests/sync.test.mjs, docs/sync.md
needs_pedro:
place: C-cloud
model:
done_when: a take that reached main starts pages.yml, nothing taken starts nothing, and tests/sync.test.mjs is green
claim:
---

# The site publishes by itself after a sync

A push by a workflow starts no other workflow, so the live page stayed old after a take.

- **Repair:** `merge` in `tools/sync.mjs` starts `pages.yml` on `main` after its push. The job `merge` got one right more, `actions: write`. The jobs that run code of an app got none.
- **It starts nothing** when nothing was taken, when a take is red, and when `main` moved or refused the push.
- **When the start fails,** the run is red and says to start `pages.yml` by hand. "Re-run failed jobs" does it too. The next hour does not try it again.
- **SU-33** starts the next run of the sync in the same way: `backlog/18-all-apps-that-wait.md`.
- **Only a real run can prove:** that GitHub accepts the start with this right, and that the new page is then live. Look at the first sync that takes an app after the merge.
