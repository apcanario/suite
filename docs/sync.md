# How the suite stays in step with the apps

**The rule: what an app does is changed only in the repo of that app.** The suite takes it from there by itself. The wrapper, the strip and the links between apps belong to the suite.

## From an app to the suite
1. A change goes into `main` of the app, as always.
2. Once an hour the suite looks (`.github/workflows/sync.yml`). It takes the newest commit whose own checks are green. A commit that is red, still runs or has no check waits.
3. It puts the new files into `apps/`, makes again what is made from it (`docs/words.md`, the fonts of rstr, the notes that the real esc plays), writes a line in the changelog, and runs the whole check: the same one as for a pull request. With the same settings the app and the suite must give the same picture and the same notes.
4. **Green:** that very commit goes into `main` of the suite. Nobody is asked.
5. **Red:** the suite keeps the old version and works on. One pull request, "The suite cannot take ... yet", says what broke.

One app in each run, in turns. A red app does not hold up another. Nothing new: the run ends in seconds and writes nothing. To start one by hand: Actions, sync, Run workflow.

## From the suite to an app
A wish that comes up in the suite ("the grain is too strong") is a change in the repo of the app. It comes back by the way above. The check refuses a file in `apps/` that was edited here.

## When it is red
- **The app is wrong:** repair it in its repo. The next hour takes the repair, and the pull request closes by itself.
- **The mirror must change** (a control is new, another name): the branch `sync/<app>` has the new version. Repair `src/mirrors/<app>/` there, push, and merge the pull request when its check is green. While your commits are on that branch, the sync leaves this app alone.
- **"The packs are old"** (rstr) or **"the notes are those of another commit"** (esc): these files could not be made. On the branch: `node tools/apps.mjs make rstr`, or `esc`.
- **Do nothing:** nothing breaks. The sync tries the same version once more after six hours, then only when the app or the suite has something new.
- **The run itself is red, with no pull request:** the machine failed, or the app lost a folder that `apps/lock.json` names under `take`. The run says which.

## New controls
`src/mirrors/<app>/known.ts` reads the names out of the engine and says where each one stands: on a control, or left out with a reason. A new or a lost name makes `npm test` red. A new value in a list that the suite shows from the engine, such as a style, comes in by itself, and the test looks that it is there.

What it cannot see: a control that lives only in the page of the app and in no list of its engine. So each app should later give a file of its own, `controls.json`: every control with its id, its kind and its ends, checked by the app's own tests. Then `known.ts` reads only that file.

## The versions
Advanced, the menu of the app name, last line: the version and the commit of each app. `take` writes them into `apps/versions.json`.

## A new app
Its entry in `apps/lock.json` (`repo`, `take`; `make` and `made` where files are made from a clone), its mirror (`docs/CONTRACT.md`), and `known.ts` beside it. The workflow stays as it is.

## What keeps it safe
- The job that runs code of an app has no token that can write. The job that writes runs none of that code: it takes the app a second time, and compares byte for byte. Only the made files come from the first job, and only those that `apps/lock.json` names.
- A plain push to `main`, never by force. When `main` moved in between, the next run starts again.
- No key and no secret. The repos of the apps must be public; one that cannot be read is named in the run, and the others go on.
- A push by a workflow starts no other workflow. So `pages.yml` does not publish after a sync: start it by hand, or it goes with the next merge of a person.
- Should `main` get a rule that asks for a pull request, the sync can no longer push, and its run says so.
