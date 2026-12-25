# doors

One pair of files for each app: `<app>.ts` names what the suite uses of `apps/<app>/`, `<app>.d.ts` gives its types. All else imports `#<app>` (`imports` in `package.json`).
The types stand here by hand because the app has its own TypeScript rules; the code of the app is never checked, changed or copied by them.
