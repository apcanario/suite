// The whole screen for a picture that lives in the page: it stays in its place there and gets all of the window, so what plays goes on. Where the browser
// allows it, its own bars go away too. The ways back: the same key, Back on a phone, Escape.
export class Whole {
  on = false; private left = () => {}; /** One step of the history is ours: Back takes it, and leaves no page. */ private step = false;
  // What the browser says of an ending comes later, and by then the person can have opened it again. So a new step waits until the step back that we asked for is over (`asked`), and the end of its fullscreen counts only when the browser has granted the one of this opening (`full`). The event that one has begun does not say which: it can come late, with a frame that waited, and be of the one before
  private asked = false; private full = false; private out: Promise<void> | null = null;
  constructor() {
    // Back: our step is gone already
    addEventListener('popstate', () => { if (this.asked) { this.asked = false; if (this.on) this.take(); } else if (this.on) { this.step = false; this.leave(); } });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && this.full) { this.full = false; this.leave(); } });
  }
  /** Out of a tap: only then the browser takes its bars away. `left`: it has ended, by whatever way. */
  enter(left: () => void) {
    if (this.on) return; this.on = true; this.left = left; if (!this.asked) this.take();
    this.full = false; /* one that somebody else began, such as Play, is over first: its end is not ours */ if (!this.out && document.fullscreenElement) this.end(); if (this.out) void this.out.then(() => this.big()); else this.big();
  }
  private take() { try { history.pushState({ ...history.state, whole: true, /* the way to the first page is one step back from the step before */ home: false }, ''); this.step = true; } catch { /* a closed frame has no history */ } }
  private big() {
    if (!this.on) return;
    try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => { if (this.on) this.full = !this.out; else this.end(); /* it ended before the browser was ready */ }, () => { /* then the page alone */ }); } catch { /* the same */ }
  }
  /** `stay`: another page follows at once, and our step of the history is its own. */
  leave(stay = false) { if (!this.on) return; this.on = false; if (this.step) { this.step = false; if (!stay) { this.asked = true; history.back(); } } if (document.fullscreenElement) this.end(); this.left(); }
  /** The browser ends its fullscreen. A new one waits for it (`out`). */ private end() { const o = this.out = document.exitFullscreen().catch(() => {}).then(() => { if (this.out === o) this.out = null; }); }
}
