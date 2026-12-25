# Changelog

The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- The repo from the project template, and the start: the strip as code, its specification and the source of the trial page.
- The engines of rstr, rdr and fnt in `apps/`, each pinned to a commit, with one command that takes a newer one and a check that nobody edited the copy.
- The contract of a mirror (`src/contract.ts`, `docs/CONTRACT.md`) and a test that reads the table of SPEC.md and names each control that is missing.
- The wrapper: the strip and its words, Simple and Advanced, the change of app on the strip, undo, Keep, export, dark and light, the tablet on its side.
- The bench: engines draw in a worker, so the strip moves in the frame of the finger while they work.
- rstr as the first mirror, with all its controls. Doors for the other apps.
- `dist/suite.html`: the whole suite in one file that asks no host for anything.
- The way of a font from fnt into rstr: rstr takes the file of the engine of fnt, goes to Type and draws with it.
- A toy app in the tests: the wrapper is tried for sound, views, a picture that is played, and the second picture under the thumb.
- esc as a mirror: the handpan, six moods, six sounds, the ring and six scenes on its real engine, with all its controls (`docs/esc.md`). It plays the notes of the real app of the same commit.
- The recordings of esc are files beside the build, loaded when their sound is on. The one-file build has the made sounds in their place.
- In the contract, both optional: `Work.full`, a picture alone on the screen, and the hand for `Sound.play`.
- Full shows a picture that lives, and it is played there.

### Changed
- The look, after a person played with the trial: a flat scale with large white figures or short words and one small coloured point over the chosen one, in the place of the needle, the pictures and the separate value. Every corner is square. It starts in dark grey on every device.
- On a phone the frame gives 54 px more height to the work.
- In the contract, `ahead` is in the place of `pic`: the strip has no pictures, the work beside the chosen value is made ahead.
