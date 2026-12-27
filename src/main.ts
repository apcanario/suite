// The page, and the bench: one bundle. In a worker there is no document, and the same file does the drawing (src/bench/).
import { work } from './bench/worker.ts';
import { serve, THEMES } from '#vdo';
import { Shell } from './shell/shell.ts';
import { NAME, serveSheets } from './mirrors/vdo/poster/sheet.ts';
import { Tv } from './mirrors/vdo/tv.ts';

if (typeof document === 'undefined') { if (self.name === NAME) serveSheets(); /* the finish of a poster that moves */ else { work(); serve(THEMES); /* vdo has a worker of its own beside the bench */ } }
else if (location.hash === '#output') Object.assign(globalThis, { tv: new Tv() }); // the page on a TV that hangs on the cable of the phone: only the picture
else {
  const shell = new Shell(document.getElementById('app')!);
  Object.assign(globalThis, { suite: shell }); // for the tests and the reviewer: no other code reads it
  if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol !== 'file:' && !document.getElementById('suite-code')) navigator.serviceWorker.register('./sw.js').catch(() => {});
  console.log('release: page ready'); // the emulator smoke waits for this line: keep it where the first screen is drawn
}
