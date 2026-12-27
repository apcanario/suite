# How the suite stays in step with the apps

**The rule: what an app does is changed only in the repo of that app.** The suite takes it from there by itself. The wrapper, the strip and the links between apps belong to the suite.

## From an app to the suite
1. A change goes into `main` of the app, as always.
2. The suite looks once an hour, when GitHub starts the run, and again after each take (`.github/workflows/sync.yml`). It takes the newest commit of `main` whose own checks, or those of its pull request, are green. A commit that is red, still runs or has no check waits.
3. It puts the new files into `apps/`, makes again what is made from it (`docs/words.md`, the fonts of rstr, the notes that the real esc plays), writes a line in the changelog, and runs the whole check: the same one as for a pull request. With the same settings the app and the suite must give the same picture and the same notes.
4. **Green:** that very commit goes into `main` of the suite, the site is published (`pages.yml`), and the next run starts at once. Nobody is asked.
5. **Red:** the suite keeps the old version and works on. One pull request, "The suite cannot take ... yet", says what broke.

Nothing new: the run ends in seconds and writes nothing. To start one by hand: Actions, sync, Run workflow.

## One app in each run, and a chain of runs
- **What starts the next run:** a take that reached `main`. It starts `sync.yml` again, so all apps that wait come in one after the other, in turns. The clock of GitHub leaves out many hours, so one run is enough when no app is red and nothing fails.
- **When the chain ends:** at the run that finds nothing new, at a red app, at a run that fails before its take is in `main`, when `main` moved or refused the push, and when the start of the next run fails. What still waits then comes with the next hour that GitHub starts.
- **A red app cannot make an endless chain.** A new `main` gives it one more try, but a try that is red starts nothing. An app that was red with this same commit goes after the others, so it does not end the chain before them.
- **Two runs never go at the same time** (`concurrency` in `sync.yml`): the next one waits until this one is over, and stops nothing. GitHub keeps only one that waits; that is enough, because each run looks at all apps.
- **When the start fails:** see the last part of this page.

## From the suite to an app
A wish that comes up in the suite ("the grain is too strong") is a change in the repo of the app. It comes back by the way above. The check refuses a file in `apps/` that was edited here.

## When it is red
- **The app is wrong:** repair it in its repo. The next run takes the repair, and the pull request closes by itself.
- **The mirror must change** (a control is new, another name): the branch `sync/<app>` has the new version. Repair `src/mirrors/<app>/` there, push, and merge the pull request when its check is green. While your commits are on that branch, the sync leaves this app alone. To give it up: delete the branch. When another app came in meanwhile, merge `main` into it first: in the changelog keep both lines, then `node tools/apps.mjs versions` and `node tools/words.mjs`.
- **"The packs are old"** (rstr) or **"the notes are those of another commit"** (esc): these files could not be made. On the branch: `node tools/apps.mjs make rstr`, or `esc`.
- **Do nothing:** nothing breaks. The sync tries the same version once more after six hours, then only when the app or the suite has something new.
- **"It has no longer all that the suite needs of it"**: the next line names what. `app has no x any more`: the app moved a folder, so change `take` in `apps/lock.json`. `app: a imports b, and app has no such file`: repair it in the repo of the app. `"leave" keeps it out`: change `leave` in the lock.
- **The run itself is red, with no pull request:** read its last lines. A start failed after the take: see the last part of this page. Else the machine or the network failed, and the next hour tries again.

## Which files come
`take` in `apps/lock.json` names the folders and files that the suite uses. All that they import comes along by itself, and what those files import, wherever it stands in the app (`tools/uses.mjs`): an app that begins to use one more file of `lib/` needs no change here. Not seen: a path that is put together, that does not begin with a dot, or that stands in `require` or `new URL(...)`, and what a style sheet loads. Such a file needs a name in `take`. `npm test` says when a file in `apps/` imports one that is not there.

## New controls
`src/mirrors/<app>/known.ts` reads the names out of the engine and says where each one stands: on a control, or left out with a reason. A new or a lost name makes `npm test` red. A new value in a list that the suite shows from the engine, such as a style, comes in by itself, and the test looks that it is there.

What it cannot see: a control that lives only in the page of the app and in no list of its engine. So each app should later give a file of its own, `controls.json`: every control with its id, its kind and its ends, checked by the app's own tests. Then `known.ts` reads only that file.

## The versions
Advanced, the menu of the app name, last line: the version and the commit of each app. `take` writes them into `apps/versions.json`.

## A new app
Its entry in `apps/lock.json` (`repo`, `take`; `make` and `made` where files are made from a clone), its mirror (`docs/CONTRACT.md`), and `known.ts` beside it. The workflow stays as it is.

## What keeps it safe
- The jobs that run code of an app have no token that can write. The job that writes runs none of that code: it takes the app a second time, and compares byte for byte. Only the made files come from the first job: the words, and those that `apps/lock.json` names.
- The word green comes from a job in which the tests run code of the app. So the sync trusts the apps, as the suite does when it loads them.
- `sync-seen/<app>` is the memory of the sync, one commit for a red app. Leave it alone; it goes by itself.
- A plain push to `main`, never by force. When `main` moved in between, the next run starts again.
- No key and no secret. The repos of the apps must be public; one that cannot be read is named in the run, and the others go on.
- A push by a workflow starts no other workflow. So the job that writes starts `pages.yml` and then `sync.yml` itself, after its push (`actions: write`, in that job only). When nothing was taken, or `main` refused or moved, it starts nothing.
- When one of the two starts fails, the other is made all the same, the take stays in `main`, and the run is red and says which one failed. "Re-run failed jobs" in that run makes both starts again, and takes nothing twice. When `main` moved since, it does nothing: then start by hand what is missing.
  - `pages.yml` failed: the next hour does not try it again. Re-run, or start `pages.yml` by hand; else it goes with the next take or the next merge of a person.
  - `sync.yml` failed: nothing is lost. The next hour that GitHub starts takes the apps that wait. To have them now: re-run, or start `sync.yml` by hand (Actions, sync, Run workflow).
- Should `main` get a rule (a pull request, a required check), it refuses the push. The sync then says so in the pull request of the app.
