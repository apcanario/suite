# Notes for the case study

One dated line per thing worth telling, with a pointer to a commit or a file.

- 2026-12-27: the film of a poster kept its shapes and lost its print. The finish is now measured on the engine of the poster app (its own code over flat greys) and laid over the moving parts by a worker, so nothing was written twice and the film at rest is the poster (`docs/finish.png`, `src/mirrors/vdo/poster/finish.ts`).
- 2026-12-28: one desktop layout for six apps in one wrapper: the tests ask that the hand and each of its keys have the same place in all six, to the pixel, and that the phone has not moved (`docs/desktop.jpg`, `tests/page/desktop.mjs`).
- 2026-12-28: a repair for flashing light waited behind a red test that had nothing to do with it. The test was in a hurry, and behind that stood a true fault: the browser tells of its fullscreen with a frame, so late, and the app took the word on the old one for the new one and closed it. The test now has browsers that are slow on purpose, and finds both each time (`tests/page/one-app.mjs`, `backlog/24-flash-at-the-edges-of-play.md`).
