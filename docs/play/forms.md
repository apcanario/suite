# Kuro Suite: the answers for the forms of Google Play

Play Console: **Monitor and improve > Policy and programs > App content**. The words of a form can differ from these; the facts stay the same.

| Form | Answer |
|---|---|
| Privacy policy | `https://apcanario.github.io/suite/privacy.html` |
| Ads | **No**, the app has no ads |
| App access | **All functionality is available** without special access (no login) |
| Target audience and content | **18 and over** only (proposal, as for rlx) |
| Data safety: does the app collect or share any of the required user data types? | **No** |
| Data safety, if it asks more | Nothing is sent, so nothing is encrypted on its way; nothing is kept by me, so there is nothing to delete |
| Advertising ID | **No** |
| Government app | **No** |
| Financial features | **None** of these |
| Health | **None** of these |
| News app, if asked | **No** |
| Microphone | `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS`. The Android project has to ask for them; the app asks the person only after a tap on Mic |
| Type, price | App, **Free**, no purchases in the app |
| Category | **Art & Design** (the other choice: Music & Audio) |
| Tags | those that Play offers and that fit (art, design, music creation) |
| Contact e-mail (public) | `pedro.canario.92@gmail.com`, the address on the other privacy pages |

**Target age.** Each age group under 18 brings more rules, and a group under 13 brings the Families policy. The age group is not the content rating: the rating stays "for everyone". Leave **Restrict Minor Access** without a tick. The other choice is 13 and over.

## Content rating (IARC)
**Content rating > Start**: your e-mail address, category **All other app types**.

| Question | Answer |
|---|---|
| Violence, fear | No |
| Sexuality, nudity | No |
| Bad language | No |
| Drugs, alcohol, tobacco | No |
| Gambling, or a game like it | No |
| Users can talk, or see content of others in the app | No. A file goes out only when the person saves or shares it |
| Shares the place of the user | No |
| Sells digital goods | No |
| Is a web browser or a search engine | No |

Tools for letters, posters, sound and abstract films. The words on a poster are typed by the person and stay on the phone. Expected: the lowest rating in each region (PEGI 3, ESRB Everyone).

## The proof, from the code (26 December 2026)

| Claim | How it was checked |
|---|---|
| No request to another host | `src/mirrors/rstr/doors.ts` stands before the font loader of rstr and refuses each other host ("The suite asks no other host"). In `src/`, `lib/`, `engines/` and `index.html` each other `fetch` is for a file of the app |
| No request in use | `shots.mjs` says so when the page asks another host for anything. Thirteen pictures, all six tools, the way from font to film: nothing |
| What is stored | `localStorage` with keys that begin with `suite.v1` (`src/shell/store.ts`), and databases that begin with `suite.` for photos and fonts. No cookie |
| The microphone | The sound part of vdo: the stream goes into the analyser of the page and nowhere else. It is recorded only for a film that the person exports with Mic |

Look at this again each time a library or a permission is added. It was read from the code and seen in a browser; the Android app was not looked at.
