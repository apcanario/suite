---
id: 21-speed-up-the-gate-page-beside
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: gate takes under 5 minutes, with the same tests
claim:
---

# Speed up the gate: page:beside

DT-8, 28 December: with every test green the check took 20 min 02 s on GitHub and was red, because over 20 minutes it is red by rule. `page:beside` took 552 s and `page:quiet` 557 s; the desktop tests are 62 s of that on two workers. The two parts of "Phosphor never flashes more than twice in a second" (96 and 90 s) ran one after the other, while a worker had nothing to do: Playwright gives tests with a `beforeAll` to its workers in fixed blocks, and one at the top of `tests/page.spec.mjs` counted for all. They have a server of their own now (`tests/page/flash.mjs`), with the same films and the same limit. The same can be done with other long tests. The next longest: `fnt.mjs` "byte for byte" 66 s, `film.mjs` "the export: a film with the live sound of rdr" 60 s, `play.mjs` "the poster in Play, flashes, part 3" 59 s. The guard says itself that the tests are long enough for more than one machine: that is a change of `.agent/gate.toml` and of the workflow.

SU-33, 28 December: `page:quiet` took 561 s on GitHub, and it is stopped at 600 s; the check as a whole 18 min 32 s, and it is red over 20 min.
