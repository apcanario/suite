---
id: 25-app-right-after-the-whole-screen
type: code
size: S
state: ready
blocked_by: []
touches: src/shell/whole.ts, src/shell/shell.ts, tests/page/one-app.mjs
needs_pedro:
place: C-cloud
model:
done_when: an app that is opened in the moment in which the whole screen ends stays open, and a test holds it
claim:
---

# Another app in the moment in which the whole screen ends

Found in the review of DT-8, and older: `suite.whole.leave(); suite.go('rstr')` in one go ends on vdo again. The step back that `leave` asks for comes a few ms later, and the wrapper then goes to the app of the old address. By hand it needs a tap within those few ms; it was seen only from a script. A way: a `popstate` that `Whole` has asked for does not go through `route()`; the wrapper keeps its app and writes its address again.
