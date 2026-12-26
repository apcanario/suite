---
id: 09-second-engine-of-grv
type: code
size: S
state: waiting
blocked_by: []
touches: src/mirrors/grv/groove.ts, doors/, tests/page/grv.mjs
needs_pedro:
place: C-cloud
model:
done_when: groovebox has the repair, the sync took it, and the test in this file stands in tests/page/grv.mjs and is green
claim:
waits_for: groovebox: src/engine/fx.ts loads the effects worklet once for each audio context
---

# After a change of Audio, grv can throw

Two errors with two causes, both seen in a browser on 26 December.

## 1. Crush and Shifter: open, for the repo of groovebox
- **What a person does:** Play, another choice under Audio, Play again, then Crush or Shifter goes on. The page throws a NotSupportedError.
- **Cause:** `src/engine/fx.ts`, lines 159 to 177 and 186 (here `apps/grv/src/engine/fx.ts`). `workletReady` and `workletLoaded` are one value for the page, while the comment on line 162 says "once per context". A second engine has a new sound context, gets the old answer "loaded", and makes a node whose processor is not in that context. The real app does not show it, because it loads its page again after a change of Audio.
- **Repair:** one answer for each context, as `src/engine/recorder.ts` and `src/engine/continuity.ts` do it. The taken copy is not edited here (`docs/sync.md`). Tried in a copy outside the repo: the test below was red before it and green after it, three of three, with the repair of point 2 in place.

```diff
--- src/engine/fx.ts
+++ src/engine/fx.ts
@@ -156,24 +156,27 @@
 registerProcessor("gb-shift", GbShift);
 `;
 
-let workletReady: Promise<void> | null = null;
-let workletLoaded = false;
+const workletReady = new WeakMap<BaseAudioContext, Promise<void>>();
+const workletLoaded = new WeakSet<BaseAudioContext>();
 
 /** Load the effects' worklet module once per context (Graph.build awaits it). */
 export function loadFxWorklet(): Promise<void> {
-  if (!workletReady) {
-    const ctx = raw() as unknown as { audioWorklet?: { addModule(url: string): Promise<void> } };
+  const key = raw();
+  let ready = workletReady.get(key);
+  if (!ready) {
+    const ctx = key as unknown as { audioWorklet?: { addModule(url: string): Promise<void> } };
     const url = URL.createObjectURL(new Blob([FX_WORKLET], { type: "text/javascript" }));
-    workletReady = (ctx.audioWorklet?.addModule(url) ?? Promise.reject(new Error("no AudioWorklet")))
+    ready = (ctx.audioWorklet?.addModule(url) ?? Promise.reject(new Error("no AudioWorklet")))
       .then(() => {
-        workletLoaded = true;
+        workletLoaded.add(key);
       })
       .catch(() => {
         // Without the worklet Crush and Shifter pass the sound through unchanged.
       })
       .finally(() => URL.revokeObjectURL(url));
+    workletReady.set(key, ready);
   }
-  return workletReady;
+  return ready;
 }
 
 /** Worklet nodes made here (Tone's context wraps the native one, so `instanceof AudioWorkletNode` does not hold). */
@@ -183,7 +186,7 @@
 export const fxWorklets = { alive: 0 };
 
 function worklet(name: string, params: Record<string, number>): AudioNode {
-  if (!workletLoaded) return raw().createGain();
+  if (!workletLoaded.has(raw())) return raw().createGain();
   const n = Tone.getContext().createAudioWorkletNode(name, { parameterData: params, outputChannelCount: [2] });
   worklets.add(n);
   fxWorklets.alive++;
```

- **When the sync has taken it:** put this test into `tests/page/grv.mjs`. It is red until then, so it is not there yet.

```js
  test('another choice under Audio: Crush and Shifter still sound, with no error', async ({ browser }) => {
    const { page, main, play, live, end } = await open(browser), fx = (i, effect) => page.evaluate(([i, effect]) => { const r = suite.run, k = `${i}-effect`; r.put(s => { const c = r.control(k); return c.set(s, c.steps(s, null).findIndex(x => x.id === effect), null); }); r.put(s => r.control(`${i}-slot-on`).set(s, true, null)); }, [i, effect]), nodes = () => live(() => suite.run.m.sound.groove.live.fxState().worklets);
    await vibe(page, 'deepHouse'); await play(); for (const audio of [2, 0]) {
      await page.evaluate(a => { const r = suite.run; for (const i of ['drums', 'synth']) r.put(s => r.control(`${i}-slot-on`).set(s, false, null)); r.put(s => r.control('audio').set(s, a, null)); }, audio); await expect(main).toHaveText('Play'); await play(); const was = await nodes();
      await fx('drums', 'crush'); await fx('synth', 'shifter'); await page.waitForTimeout(700); expect(await nodes(), 'one worklet for each effect').toBe(was + 2); expect((await live(() => hear(1500))).loud).toBeGreaterThan(.01);
    } await end();
  });
```

## 2. An effect that has just gone off: repaired here
- **What a person does:** an effect goes off (seen with Chorus, Tremolo, Fuzz, Crush), Audio changes at once, Play within two seconds. The page throws an InvalidAccessError, again and again.
- **Cause:** `again` in `src/mirrors/grv/groove.ts` let the clock of the old engine run. The end of the fade then built its nodes in the new context.
- **Repair:** `again` stops that clock. Test: "an effect goes off and Audio changes at once" in `tests/page/grv.mjs`, red before, green after.

## Beside it
Right after the change the nodes of the old engine were still held (about 1300 closed Gain nodes). How long was not looked at.
