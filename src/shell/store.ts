// What stays on the phone: the choices of the wrapper, and for each app its state and what was kept. A phone that refuses the storage loses
// only that: nothing here throws.
export interface Prefs { app: string | null; theme: 'dark' | 'light' | null; left: boolean }
const KEY = 'suite.v1', read = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } }, write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* no room, or refused */ } };
const wait = new Map<string, () => unknown>(); let clock = 0;
export const store = {
  prefs(p?: Prefs): Prefs { if (p) { write(KEY, p); return p; } const r = (read(KEY) ?? {}) as Partial<Prefs>; return { app: typeof r.app === 'string' ? r.app : null, theme: r.theme === 'dark' || r.theme === 'light' ? r.theme : null, left: r.left === true }; },
  read: (app: string): unknown => read(`${KEY}.${app}`) ?? undefined,
  /** Written a moment later: many changes are one writing. */
  app(app: string, what: () => unknown) { wait.set(app, what); if (!clock) clock = window.setTimeout(() => store.now(), 400); },
  now() { clearTimeout(clock); clock = 0; for (const [a, f] of wait) write(`${KEY}.${a}`, f()); wait.clear(); },
};
