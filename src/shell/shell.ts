// The wrapper: one frame round every app. The strip and the words in Simple, sections and panels in Advanced, the change of app, undo, Keep,
// export, the look. It knows only the contract; no word about an app stands here.
import { canShare, save as saveFile } from '../../engines/file-out.js';
import type { Control, Gift, Hand, Ink, Mirror, Other, Section, State, Text } from '../contract.ts';
import VERSIONS from '../../apps/versions.json';
import { FACES } from '../mirrors/faces.ts';
import { DOORS, MIRRORS, ORDER } from '../mirrors/index.ts';
import { COLOURS, FONT, STEP, frame, type Frame, type FrameAct, type Mode, type Option } from '../strip/strip.js';
import { NAME, W } from '../words.ts';
import { grid, house, keys, MARKS, sign, square } from './icons.ts';
import { optionOf, room } from './option.ts';
import { el, panel, type Panel } from './panel.ts';
import { Run, spend, type Stored } from './run.ts';
import { store, type Prefs } from './store.ts';
import { Whole } from './whole.ts';

type Extra = null | 'export';
interface Tile { id: string; name: string; does: string; later?: string; mirror?: Mirror }
const TILES: Tile[] = [...ORDER, ...MIRRORS.map(m => m.id).filter(id => !ORDER.includes(id))].flatMap((id): Tile[] => { const m = MIRRORS.find(x => x.id === id), d = DOORS.find(x => x.id === id); return m ? [{ id, name: m.name, does: m.does, mirror: m }] : d ? [d] : []; });
const KEPT = 'suite:kept', SEND = 'suite:send';

const sum = (x: unknown) => { const t = JSON.stringify(x); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + t.length.toString(36); };

export class Shell {
  root: HTMLElement; prefs: Prefs; runs = new Map<string, Run>(); run!: Run; /** Not there while a new frame is made: the frame asks for its words before it is given back. */ f!: Frame;
  private extra: Extra = null; private to = 0; private word = new Map<string, string>(); private view: 'work' | 'kept' = 'work';
  private body = el('div', 'body'); private views = el('div', 'views'); private place = el('div', 'stage'); private over = el('div', 'over'); private note = el('p', 'note'); private pass = el('div', 'pass'); private toast = el('div', 'toast'); private tip = el('div', 'tip'); private small = el('div', 'small'); private smallCv = el('canvas');
  private panel: Panel | null = null; private at: { section: string; tab?: string } | null = null; private sheet: HTMLElement | null = null; private line: HTMLElement | null = null; private clock = 0; private busy = false; private sheetPanel: Panel | null = null; private alone = false; private late: { of: string; files: File[] } | null = null; private tick = 0;

  constructor(root: HTMLElement) {
    this.root = root; this.prefs = store.prefs(); this.toast.setAttribute('role', 'status'); this.tip.setAttribute('role', 'status'); this.note.setAttribute('role', 'status');
    this.body.append(this.views, this.place, this.over, this.note, this.pass); this.wide.type = 'button'; this.wide.addEventListener('click', () => this.widen()); this.wider(); this.small.append(this.smallCv); this.over.hidden = true; this.note.hidden = true;
    this.theme(); this.route(); addEventListener('popstate', () => this.route()); addEventListener('hashchange', () => this.route());
    new ResizeObserver(() => { if (this.away) return; if (!this.run.fits) this.run.draw(); this.beside(); this.lay(); }).observe(this.place);
    addEventListener('keydown', e => { if (this.away) return; if (this.whole.on) { if (e.key === 'Escape') { e.preventDefault(); this.whole.leave(); } return; } if (e.key === 'Escape') { if (this.sheet?.classList.contains('bare')) this.back(true); else if (this.sheet || this.line) this.shut(true); else if (this.extra) this.setExtra(null); else if (!this.simple && this.panel) { this.panel.destroy(); this.panel = null; this.f.close(); } } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !(e.target as HTMLElement).matches?.('input:not([type=range]),textarea')) { e.preventDefault(); this.undo(); } });
    // a browser sends no click for a second finger: while one hand plays the picture, the other can still press a button
    const down = new Map<number, Element>(); root.addEventListener('pointerdown', e => { const b = (e.target as Element).closest('button'); if (b && !e.isPrimary && e.pointerType === 'touch') down.set(e.pointerId, b); }, true);
    root.addEventListener('pointerup', e => { const b = down.get(e.pointerId) as HTMLButtonElement | undefined; down.delete(e.pointerId); if (b && !b.closest('.strip') && b.contains(document.elementFromPoint(e.clientX, e.clientY))) b.click(); }, true); root.addEventListener('pointercancel', e => { down.delete(e.pointerId); }, true);
    addEventListener('pagehide', () => store.now()); document.addEventListener('visibilitychange', () => { if (document.hidden) { store.now(); if (this.run && this.m.sound) { this.m.sound.leave(); const l = this.lent; this.lend(null); this.lent = l; this.repaintActs(); } } });
  }
  get m(): Mirror { return this.run.m; }
  /** The frame of the app is not on the screen: another page lies over it, or no app was opened yet. */
  private get away() { return this.gone || !!this.home; }
  get simple() { return this.f?.mode !== 'advanced'; }

  // ---- the first page ----
  /** It asks where to start. Nothing of an app runs behind it: the first one is made by the touch that opens it. */
  private home: HTMLElement | null = null;
  /** The address says what stands there: `#rdr` an app, nothing the first page. So a link opens an app, a reload stays, and Back on a phone goes home. */
  private route() { if (this.gone && !(history.state as { alone?: boolean } | null)?.alone) { this.step = false; this.m.alone!.close(); } let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* it cannot be read: the first page */ } if (!MIRRORS.some(m => m.id === id)) this.front(); else if (this.home || this.run?.m.id !== id) this.go(id); }
  /** `on`: one step more for Back. A closed frame may refuse: then the page works without an address. */
  private address(id: string, on: boolean): boolean { const to = `${location.pathname}${location.search}${id && `#${id}`}`; try { if (on) history.pushState({ home: true }, '', to); else history.replaceState(history.state, '', to); return true; } catch { return false; } }
  /** From the switch of apps. When the person came from the first page, it is one step back, so Back does not collect steps. */
  private goHome() { const step = (history.state as { home?: boolean } | null)?.home; if (step && location.hash) history.back(); else { this.address('', false); this.front(); } }
  private front() {
    if (this.home) return; if (this.gone) { this.step = false; this.m.alone!.close(); } this.whole.leave(); if (this.run) { this.shut(); this.lend(null); this.m.sound?.leave(); this.run.rest(); store.now(); } const h = this.home = el('div', 'home'), top = el('div', 'home-top'), apps = el('div', 'home-apps');
    top.append(el('b', '', NAME), this.modes()); for (const t of TILES) { const q = el('button'); q.append(sign(t.id, 72), el('b', '', t.name), el('small', '', t.later ? W.later : FACES[t.id]?.for ?? t.does)); q.dataset.app = t.id; q.disabled = !!t.later; q.addEventListener('click', () => this.go(t.id)); apps.append(q); }
    h.append(top, el('h1', '', W.start), apps); for (const c of this.root.children) (c as HTMLElement).inert = true; this.root.classList.add('strip-frame'); this.root.append(h); this.toast.classList.remove('on');
    // each sign is cut to its drawing: so all have one height and one top, and begin where their name does
    for (const g of h.querySelectorAll<SVGSVGElement>('.home-apps .sign')) { const q = g.getBBox(); g.setAttribute('viewBox', `${q.x} ${q.y} ${q.width} ${q.height}`); g.style.aspectRatio = `${q.width} / ${q.height}`; }
    if (this.run) apps.querySelector<HTMLElement>(`[data-app="${this.run.m.id}"]`)?.focus({ preventScroll: true });
  }

  // ---- one app ----
  private runOf(m: Mirror): Run {
    let r = this.runs.get(m.id); if (r) return r;
    r = new Run(m, { changed: why => { if (this.run === r) this.changed(why); }, say: w => this.say(w), files: (a, many) => this.pick(a, many), go: id => this.goControl(id), ink: () => this.ink(), save: () => store.app(m.id, () => r!.stored()), small: why => why === 'kept' ? 240 : Math.max(480, Math.min(1000, r!.fit()?.H ?? 480)) }, store.read(m.id) as Partial<Stored> | undefined);
    this.runs.set(m.id, r); this.fingers(r, r.stage); return r;
  }
  /** The app whose sound the one in front uses: it plays on in the back until nobody hears it. */
  private lent: string | null = null;
  private lend(id: string | null) { const was = this.lent; this.lent = id; if (was && was !== id) this.runs.get(was)?.m.sound?.leave(); }
  /** What the wrapper lends of the other apps to the one in front. */
  private others(to: Mirror): Other[] {
    return MIRRORS.filter(m => m !== to).map((m): Other => { const q = m.sound, listen = q?.listen; return {
      id: m.id, name: m.name, used: this.runs.has(m.id) || store.read(m.id) !== undefined, mark: () => sum(this.runOf(m).s.work), give: (kind, work) => m.gives?.[kind] ? this.runOf(m).give(kind, work) as never : Promise.reject(new Error(`${m.name} gives no ${kind}`)),
      ...(q && listen ? { sound: { playing: () => q.playing(), play: () => q.play(this.runOf(m).s), stop: () => q.stop(), listen, beat: () => q.beat?.() ?? null } } : {}) }; });
  }
  /** Where the person was in each app: Simple or Advanced, the panel, and how far it was moved. */
  private was = new Map<string, { mode: Mode; at: { section: string; tab?: string } | null; y: number }>();
  go(id: string, word?: string) {
    const m = MIRRORS.find(x => x.id === id); if (!m) return; if (this.gone) { this.step = false; this.m.alone!.close(); } const old = this.run as Run | undefined, mode = this.f?.mode ?? 'simple';
    if (old && this.f) this.was.set(old.m.id, { mode, at: mode === 'advanced' && this.panel ? this.at : null, y: this.root.querySelector('.sf-body')?.scrollTop ?? 0 });
    let quiet = ''; if (old && old.m !== m) { const hears = m.hears?.(this.runOf(m).s) ?? null, goes = hears === old.m.id || this.lent === m.id; if (old.m.sound?.playing() && !goes) quiet = old.m.name; if (hears === old.m.id) this.lent = hears; else old.m.sound?.leave(); if (this.lent === m.id) this.lent = null; this.lend(hears); old.rest(); }
    this.whole.leave(true); this.address(id, !!this.home && !location.hash); this.home = null; this.toast.inert = false;
    this.shut(); this.awaits = false; this.extra = null; this.view = 'work'; this.panel?.destroy(); this.panel = null; this.at = null; this.f?.destroy(); this.f = undefined as unknown as Frame; this.run = this.runOf(m); this.alone = !!m.work.full?.(this.run.s);
    this.place.replaceChildren(this.run.stage); this.over.hidden = true; this.views.hidden = true; const first = word ?? this.word.get(id) ?? m.first;
    const tabs = (s: Section) => s.tabs.filter(t => t.when?.(this.run.s) ?? true).map(t => ({ name: t.name, fill: (box: HTMLElement) => { this.at = { section: s.name, tab: t.name }; this.fill([{ box, list: t.controls }]); } }));
    const all = (s: Section, box: HTMLElement) => { this.at = { section: s.name }; this.fill(s.tabs.filter(t => t.when?.(this.run.s) ?? true).map(t => { const one = this.run.control(t.controls[0]), h = el('h3', one && this.run.name(one) === t.name ? 'sr' : '', t.name), q = el('div', 'group'); h.dataset.tab = t.name; box.append(h, q); return { box: q, list: t.controls }; })); };
    this.f = frame(this.root, {
      name: m.name, work: this.body, first, lead: this.lead(), foot: this.foot(), top: [this.out()],
      options: () => this.options(), acts: () => this.acts(),
      before: w => { this.byHand = true; this.run.left = w.k === KEPT; if (!w.k.startsWith('suite:') || w.k === KEPT) this.run.begin(); this.run.bench.hold = true; },
      after: w => { this.run.bench.hold = false; if (!w.k.startsWith('suite:') || w.k === KEPT) this.run.end(); this.run.bench.go(); this.refill(w); if (this.byHand && w.k === KEPT && !this.run.shows) this.again(); this.byHand = false; },
      chosen: w => { if (!this.extra) { this.word.set(this.m.id, w.k); this.prepare(w.k); if (w.k === KEPT && !this.run.shows) this.again(); } this.beside(); },
      sections: m.sections.map(s => ({ name: s.name, get tabs() { return tabs(s); }, all: (box: HTMLElement) => all(s, box) })),
      placeOf: w => this.placeOf(w.k), optionOf: (section, tab, now) => this.optionOf(section, tab, now), onMode: mode => this.onMode(mode), closed: () => { this.panel?.destroy(); this.panel = null; this.at = null; this.repaintActs(); },
    }, { mode: 'simple', left: this.prefs.left, words: { simple: W.simple, advanced: W.advanced, close: W.close, mode: W.mode, sections: W.sections, tabs: W.tabs } });
    this.root.append(this.toast, this.tip); this.f.strip.locked = new Set(m.locked?.(this.run.s) ?? []); this.f.strip.paint(); this.f.refresh(); this.seenView = undefined; this.viewNow(); this.run.draw(); this.prepare(first); this.beside(); this.passes(); m.sound?.follow(this.run.s); this.lend(m.hears?.(this.run.s) ?? null); this.opens = true; this.wants = ''; try { m.meet?.(this.others(m), this.run.hand); } finally { this.opens = false; } void this.renew(this.run); if (quiet) this.say(W.stopped(quiet));
    // an app that was open stands as it was left; a new one opens as the one before it
    const w = this.was.get(id); if ((w?.mode ?? mode) === 'advanced') { this.f.setMode('advanced'); if (w && !w.at) this.f.close(); else if (w?.at) { this.f.open(w.at.section, w.at.tab); const b = this.root.querySelector('.sf-body'); if (b) b.scrollTop = w.y; } }
    if (this.wants) this.hint(this.wants); // now the frame stands as it stays
  }
  /** Which app this is: a label, no button. */
  private lead() { const m = this.run.m, b = el('div', 'sf-name'); b.append(sign(m.id, 22), el('span', '', m.name)); return b; }
  /** The switch of apps, where the thumb is. */
  private foot() { const b = el('button', 'sf-grid'); b.append(grid()); b.dataset.name = 'apps'; b.setAttribute('aria-label', W.apps); b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', () => this.sheet?.dataset.is === 'menu' ? this.shut(true) : this.menu()); return this.gridEl = b; }
  /** What this app makes goes into the next one by one touch, seen under the picture. */
  private passes() {
    const l = this.targets().filter(t => t.app), a = this.m.alone, on = this.simple && !this.extra; this.pass.hidden = !this.simple; const k = on ? this.m.id + l.map(t => t.app) : ''; this.pass.dataset.alone = String(!!a);
    if (this.pass.dataset.of !== k) { this.pass.dataset.of = k; const bs = (on ? l : []).map(t => { const b = el('button'); b.append(el('span', '', t.act), sign(t.app!, 22)); b.addEventListener('click', () => void t.go()); return b; }); if (on && a) bs.unshift(this.aloneKey()); this.pass.replaceChildren(...bs); }
    // the key of the whole screen: in Simple the last one in this row, so it has one place in every app and covers nothing that is played
    if (this.simple) { if (this.wide.parentNode !== this.pass || this.wide.nextSibling) this.pass.append(this.wide); } else if (this.m.work.wide) this.place.after(this.wide); else this.wide.remove(); this.wider();
    for (const b of this.pass.querySelectorAll<HTMLButtonElement>('button:not(.square)')) b.disabled = this.busy;
  }
  /** The picture alone on the screen, by the square key: the picture in its place gets the window (`Work.wide`), any other one goes into Full. */
  private whole = new Whole(); private wide = el('button', 'square');
  /** The app shows its own way back for now: its picture stood alone, and it goes away again by itself. */
  private get ends() { return !!this.run && this.ownFull?.name === W.close; }
  private wider() { const on = this.whole.on, name = on ? W.controls : this.ends ? W.stay : W.whole; if (this.wide.getAttribute('aria-label') !== name) { this.wide.replaceChildren(name === W.whole ? square.whole() : square.controls()); this.wide.setAttribute('aria-label', name); } this.root.classList.toggle('whole', on && !!this.m.work.wide); }
  private widen() {
    if (this.whole.on) return this.whole.leave(); this.shut(); if (this.ends) return this.full(this.wide);
    this.whole.enter(() => { if (this.sheet?.dataset.is === 'full') { if (this.sheet.classList.contains('bare')) this.back(true); else this.shut(true); } this.wider(); if (!this.away) this.wide.focus({ preventScroll: true }); });
    if (!this.m.work.wide) this.full(this.wide); this.wider();
  }
  /** A mode of the app has the page, and the wrapper is not there. */ private gone = false; /** Back on a phone ends it: one step of the history is its own. */ private step = false;
  private aloneKey() { const b = el('button'); b.dataset.name = 'alone'; b.append(keys(), el('span', '', this.m.alone!.name)); b.addEventListener('click', () => this.lone(b.parentElement!)); return b; }
  /** `from`: the row in which its key stands; the key can be a new one when the person comes back. */
  private lone(from: HTMLElement) {
    if (this.gone || this.busy) return; const q = this.m.alone!; this.shut(); this.gone = true; this.root.hidden = true;
    const back = () => { if (!this.gone) return; this.gone = false; if (this.step) { this.step = false; history.back(); } this.root.hidden = false; this.f.refresh(); this.passes(); this.run.draw(); this.beside(); from.querySelector<HTMLElement>('[data-name=alone]')?.focus({ preventScroll: true }); };
    try { history.pushState({ ...history.state, alone: true }, ''); this.step = true; } catch { /* a closed frame has no history */ }
    try { q.open(this.run.hand, back); } catch (e) { back(); this.say(e instanceof Error && e.message ? e.message : W.wrong); }
  }
  private out() { const b = el('button', 'sf-out', W.export); b.dataset.name = 'out'; b.hidden = !this.run.m.out; b.addEventListener('click', () => this.run.m.out?.busy?.on(this.run.s) ? (this.awaits = !this.busy, this.run.m.out.busy.stop(this.run.s), this.run.draw()) : this.simple ? this.setExtra(this.extra === 'export' ? null : 'export') : this.sheet?.dataset.is === 'export' ? this.shut(true) : this.exports()); return this.outEl = b; }
  /** While something is recorded the Export button shows it and stops it. What started it closes, so Play is in reach. */
  private busyOut() { const q = this.m.out?.busy, on = !!q?.on(this.run.s), b = this.outEl; if (!on && this.awaits && !this.empty) { this.awaits = false; if (!this.extra && !this.sheet && !this.line) queueMicrotask(() => { if (this.simple) this.setExtra('export'); else this.exports(); }); } if (!b || b.classList.contains('busy') === on) return; if (on) this.awaits = false; b.classList.toggle('busy', on); b.textContent = on ? this.busy ? W.cancel : W.stop : W.export; if (on) b.setAttribute('aria-label', q!.name); else b.removeAttribute('aria-label'); if (on && !this.f.strip.busy) { if (this.extra === 'export') this.setExtra(null); else if (this.sheet?.dataset.is === 'export') this.shut(true); } }
  /** The person has ended a recording on the Export button: what it made opens there, when it is ready. */ private awaits = false;
  /** The app has made no file yet, such as a take: Save waits, and says why. */ private get empty() { const o = this.m.out; return !!o && !o.line(this.run.s); }
  private gridEl!: HTMLElement; private outEl!: HTMLElement;

  // ---- what changed ----
  private changed(why: 'work' | 'desk' | 'heard' | 'picture' | 'kept') {
    const s = this.f?.strip; if (!s) return;
    if (why === 'kept') { this.words(); if (this.view === 'kept') this.keptView(); }
    if (why === 'desk' || why === 'work') this.viewNow();
    if (why === 'desk') s.locked = new Set(this.m.locked?.(this.run.s) ?? []);
    if (why === 'desk' && !s.busy && s.word) this.refill(s.word);
    // what a screen reader hears follows a change that no finger on the strip made
    if (why !== 'picture' && !s.busy) s.aria();
    if (why === 'work' || why === 'desk' || why === 'heard') { this.panel?.sync(); this.sheetPanel?.sync(); if (!s.busy) this.repaintActs(); if (this.view === 'kept' && why === 'work') this.toWork(); }
    if (why === 'work' || why === 'desk') { this.byItself(); this.wider(); this.lend(this.m.hears?.(this.run.s) ?? null); }
    if (why === 'heard') { const t = (this.run.n as { note?: string } | null)?.note ?? ''; this.note.textContent = t; this.note.hidden = !t; if (this.simple && !s.busy && s.word) this.refill(s.word); }
    if (why === 'work' || why === 'desk') this.retab();
    if (why === 'picture') { if (this.m.sound && !s.busy) this.repaintActs(); if (!s.busy) this.busyOut(); this.panel?.sync(); if (this.view === 'kept') this.keptPictures(); this.tiny(); }
    s.kick();
  }
  private tabsKey = '';
  /** The tabs of the open section are other ones: another mode of the app. */
  private retab() { const q = !this.simple && this.panel && this.at && this.m.sections.find(s => s.name === this.at!.section), k = q ? q.name + q.tabs.map(t => t.when?.(this.run.s) ?? true) : ''; if (k !== this.tabsKey && q && this.tabsKey.startsWith(q.name)) { this.tabsKey = k; const y = this.root.querySelector('.sf-body')?.scrollTop ?? 0; this.f.refresh(); const b = this.root.querySelector('.sf-body'); if (b) b.scrollTop = y; } this.tabsKey = k; }
  private actsKey = '';
  /** The acts are drawn again only when a word or a state of them is another one. */
  private repaintActs() { const k = JSON.stringify(this.acts().map(a => [a.name, a.on, a.off, a.dim])); if (k !== this.actsKey) { this.actsKey = k; if (this.simple) this.f.refresh(); else this.actsIn(); } }
  /** In Advanced a refresh of the frame would make the panel new under a finger: only the buttons change. */
  private actsIn() { const l = this.acts(), b = [...this.root.querySelectorAll<HTMLButtonElement>('.sf-acts button:not(.sf-grid)')]; l.forEach((a, i) => { const e = b[i]; if (!e) return; e.textContent = a.name; e.disabled = !!a.off; if (a.dim) e.setAttribute('aria-disabled', 'true'); else e.removeAttribute('aria-disabled'); if (a.on !== undefined) e.setAttribute('aria-pressed', String(!!a.on)); }); }

  // ---- the words of the strip ----
  private options(): Option[] {
    if (this.extra === 'export') return this.exportOptions();
    const r = this.run, l = r.m.strip(r.s, this.f?.strip.V ?? false).map(id => r.control(id)).filter((c): c is Control => !!c && r.there(c)).map(c => optionOf(r, c, this.f?.strip.V)); return r.m.keep && r.kept.length ? [...l, this.keptOption()] : l;
  }
  private words(k?: string) { if (this.simple) { this.f.options(k ?? this.f.strip.word?.k); this.beside(); } }
  /** A control has come or gone with the value that has just come to rest: the row of words follows. */
  private refill(w: Option) {
    if (!this.simple) return; const next = this.options().map(x => x.k), want = this.extra ? w.k : this.word.get(this.m.id) ?? w.k;
    if (this.f.strip.words.map(x => x.k).join() !== next.join()) this.words(next.includes(want) ? want : w.k); if (!this.extra) this.prepare(w.k);
  }
  /** The list of a control is worked out while no finger moves. */
  private prepare(id: string) { const c = this.run.control(id); if (c?.kind === 'steps' && c.prepare && !c.prepare.ready(this.run.s)) { const r = this.run, p = c.prepare; clearTimeout(this.tick); this.tick = window.setTimeout(() => { if (this.run === r && !this.f.strip.busy && !p.ready(r.s)) void r.job(p.job); }, 350); } }
  private keptOption(): Option { const r = this.run; return { ...STEP, k: KEPT, name: r.m.keep!.name, fig: true, min: 0, get max() { return Math.max(0, r.kept.length - 1); }, get: () => r.keptAt, set: v => r.openKept(v), say: v => String(v + 1), seen: v => { if (r.kept[v] !== undefined) r.ahead({ ...r.s, work: r.kept[v] }); } } as Option; }
  /** The kept one at the point comes back, as it was when it was kept. */
  private again() { if (this.run.openKept(this.run.keptAt)) this.say(W.opened); }
  private byHand = false;
  private setExtra(x: Extra) {
    this.shut(); this.extra = x; this.to = 0; this.outEl.setAttribute('aria-pressed', String(x === 'export'));
    this.f.options(x === 'export' ? SEND : this.word.get(this.m.id) ?? this.m.first); this.f.strip.locked = new Set(x ? [] : this.m.locked?.(this.run.s) ?? []); this.f.strip.rule.focus({ preventScroll: true }); this.passes();
  }
  private list(k: string, name: string, list: string[], get: () => number, set: (v: number) => void): Option { return { ...STEP, unit: room(list, this.f?.strip.V ?? false), k, name, min: 0, max: list.length - 1, get, set, say: v => list[v] ?? '' } as Option; }
  /** Dark is the start, on every device. Light is the choice of the person. */
  setTheme(t: Prefs['theme']) { this.prefs.theme = t; store.prefs(this.prefs); this.theme(); }

  // ---- the acts ----
  private acts(): FrameAct[] {
    const r = this.run, m = r.m;
    if (this.extra === 'export') { const t = this.targets()[this.to]; return [{ name: W.back, act: () => this.setExtra(null) }, { name: this.busy ? W.making : t.act, key: 'main', main: true, off: this.busy, dim: this.empty, act: () => void t.go() }]; }
    const main: FrameAct = m.sound ? { name: m.sound.playing() ? W.stop : W.play, key: 'main', main: true, act: () => { try { m.sound!.playing() ? m.sound!.stop() : m.sound!.play(r.s, r.hand); } catch (e) { this.say(e instanceof Error && e.message ? e.message : W.wrong); } r.draw(); this.repaintActs(); } } : { name: m.main!.name, key: 'main', main: true, act: () => void this.main() };
    const out: FrameAct[] = m.undo ? [{ name: W.undo, off: !r.undo.length, act: () => this.undo() }, main] : [main];
    if (m.second === 'lock') { const id = this.lockNow(), on = !!id && !!m.locked?.(r.s).includes(id), of = m.locks!.find(l => l.id === id)?.name, near = this.simple && !this.f?.strip.V; // on a phone in Simple the word stands right over the strip, and the button keeps its width
      out.push({ name: !of || near ? on ? W.locked : W.lock : on ? W.isLocked(of) : W.lockIt(of), key: 'lock', on, dim: !id, act: () => { if (!id) { const l = m.locks!.map(l => l.name); this.say(W.lockFor(`${l.slice(0, -1).join(', ')} ${W.and} ${l.at(-1)}`)); return; } r.put(s => m.lock!(s, id!, !on)); if (!on) this.say(W.sets(of!)); } }); }
    else if (m.second && !this.ownFull) { const q = m.second; out.push({ name: q.name, key: 'second', act: () => this.follow(() => { let open = ''; r.put(s => { const a = q.run(s, r.hand); if (typeof a === 'string') { open = a; return s; } return a; }); if (open) this.write(open); }) }); }
    if (m.keep) out.push({ name: r.kept.length ? `${W.keep} ${r.kept.length}` : W.keep, key: 'keep', act: () => this.keep() });
    return out;
  }
  private lockNow(): string | undefined {
    const r = this.run; if (this.simple) return this.f?.strip.word?.lock; if (!this.at || !this.panel) return undefined;
    return this.shown(this.at.section, this.at.tab).map(id => r.control(id)?.lock).find(Boolean);
  }
  /** Something that changes many values at once: the strip turns to the new one. */
  private follow(f: () => void) { const w = this.simple ? this.f.strip.word : null, old = w && !w.pad ? w.get() : undefined; f(); if (w) { this.refill(w); this.f.strip.word?.k === w.k && this.f.strip.follow(old); } }
  private async main() { const r = this.run, m = r.m.main!; if (m.run) return this.follow(() => r.put(m.run!)); const w = this.simple ? this.f.strip.word : null, old = w && !w.pad ? w.get() : undefined; r.calm(); await r.job(m.job!); if (this.run === r && w && this.simple && this.f.strip.word === w && !this.f.strip.busy) { this.f.strip.follow(old); this.refill(w); } this.repaintActs(); }
  undo() { if (this.line) return; this.toast.classList.remove('on'); let ok = true; this.follow(() => { ok = this.run.back(); }); if (!ok) this.say(W.noUndo); this.repaintActs(); }
  private keep() { const a = this.run.keep(); this.say(a === 'kept' ? W.kept : a === 'already' ? W.already : W.keptFull); if (a === 'kept') this.hop(); this.repaintActs(); }
  /** A small copy of the work flies to its place. */
  private hop() {
    const s = this.run.stage, a = s.getBoundingClientRect(), b = [...this.root.querySelectorAll('.sf-acts button')].at(-1)?.getBoundingClientRect(); if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches || !s.width) return; const c = el('canvas', 'hop'), k = 120 / Math.max(s.width, s.height); c.width = s.width * k; c.height = s.height * k; c.getContext('2d')!.drawImage(s, 0, 0, c.width, c.height); this.root.append(c); const o = this.root.getBoundingClientRect(), x = a.x + a.width / 2 - o.x, y = a.y + a.height / 2 - o.y;
    c.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(1.6)`, opacity: 1 }, { transform: `translate(${b.x + b.width / 2 - o.x}px,${b.y + b.height / 2 - o.y}px) translate(-50%,-50%) scale(.2)`, opacity: .4 }], { duration: 420, easing: 'cubic-bezier(.5,0,.7,.4)' }).onfinish = () => c.remove();
  }

  // ---- Simple and Advanced ----
  private rowOf(id: string) { return this.run.control(id)?.rows ?? []; }
  private placeOf(id: string) { const s = this.m.sections, has = (x: string) => { for (const q of s) for (const t of q.tabs) if (t.controls.includes(x)) return { section: q.name, tab: t.name }; return undefined; }; const own = has(id); if (own) return own; const rows = this.rowOf(id), same = this.m.controls.find(c => c.id !== id && c.rows.some(r => rows.includes(r)) && has(c.id)); return same && has(same.id); }
  /** What stands in the panel: one group, or all of the section. */
  private shown(section: string, tab?: string): string[] { return (this.m.sections.find(s => s.name === section)?.tabs ?? []).filter(t => !tab || t.name === tab).flatMap(t => t.controls); }
  private optionOf(section: string, tab: string | undefined, now: string) {
    const t = this.shown(section, tab), s = this.m.strip(this.run.s, this.f.strip.V), hit = (id: string) => (t.includes(id) || t.some(c => this.rowOf(c).some(r => this.rowOf(id).includes(r))));
    return hit(now) ? now : s.find(hit);
  }
  private onMode(mode: Mode) { this.extra = null; this.shut(); this.outEl.setAttribute('aria-pressed', 'false'); if (mode === 'simple') { this.panel?.destroy(); this.panel = null; this.at = null; this.toWork(); const k = this.f.strip.word.k; if (k.startsWith('suite:') && k !== KEPT) this.f.options(this.word.get(this.m.id) ?? this.m.first); this.word.set(this.m.id, this.f.strip.word.k); this.f.strip.locked = new Set(this.m.locked?.(this.run.s) ?? []); } this.viewRow(); this.passes(); this.run.draw(); this.actsKey = ''; this.beside(); }
  private fill(parts: { box: HTMLElement; list: string[] }[]) { this.panel?.destroy(); const l = parts.map(q => panel(this.run, q.box, q.list)), p = this.panel = { sync: () => l.forEach(x => x.sync()), paint: () => l.forEach(x => x.paint()), destroy: () => l.forEach(x => x.destroy()) }; queueMicrotask(() => { p.paint(); this.actsKey = ''; this.repaintActs(); this.run.draw(); }); }
  goControl(id: string) {
    if (this.f.strip.busy) return; // a finger is on the strip: nothing opens under it
    this.shut(); if (this.simple) { const k = this.m.strip(this.run.s, this.f.strip.V).find(x => x === id || this.rowOf(x).some(r => this.rowOf(id).includes(r))); if (k) { this.f.options(k); return; } this.f.setMode('advanced'); }
    const p = this.placeOf(id); if (p) this.f.open(p.section, p.tab);
  }

  // ---- views in Advanced ----
  private viewRow() {
    const r = this.run, m = r.m, c = m.views ? r.control(m.views) : undefined; this.views.hidden = this.simple; if (this.simple) return; const own = c?.kind === 'steps' ? c.steps(r.s, r.n).map(x => x.name) : [m.work.name], now = this.view === 'kept' ? -1 : c?.kind === 'steps' ? c.get(r.s, r.n) : 0;
    const go = (i: number) => { this.toWork(); if (c?.kind === 'steps') r.put(s => c.set(s, i, r.n)); this.viewRow(); };
    const bs = own.map((n, i) => { const b = el('button', '', n); b.setAttribute('aria-pressed', String(i === now)); b.addEventListener('click', () => go(i)); return b; });
    if (m.keep) { const b = el('button', '', m.keep.name); b.setAttribute('aria-pressed', String(this.view === 'kept')); b.addEventListener('click', () => { this.view = 'kept'; this.keptView(); this.viewRow(); }); bs.push(b); }
    const f = el('button', '', W.full); f.addEventListener('click', () => this.full(f)); bs.push(f); if (m.alone) { const b = this.aloneKey(); b.firstChild!.remove(); bs.push(b); } this.views.setAttribute('role', 'group'); this.views.setAttribute('aria-label', W.views); this.views.replaceChildren(...bs);
  }
  private seenView: unknown;
  /** The view changed by another way than its row. */
  private viewNow() { const r = this.run, c = r.m.views ? r.control(r.m.views) : undefined, was = this.seenView, now = c?.kind === 'steps' ? `${r.m.id} ${c.get(r.s, r.n)}` : ''; this.seenView = now; if (this.line && was !== undefined && was !== now) this.unwrite(); if (this.simple || this.view === 'kept' || c?.kind !== 'steps') return; if (was !== undefined && was !== now) this.toUse(); const at = c.get(r.s, r.n), l = c.steps(r.s, r.n).length; [...this.views.children].slice(0, l).forEach((b, i) => b.setAttribute('aria-pressed', String(i === at))); }
  /** The open group has nothing for the new view: the panel goes to where that view has its first control of the strip. On its side a whole section is open, and its first
   *  group counts: that is what stands in sight. */
  private toUse() {
    const r = this.run, q = this.panel && this.at, s = q && this.m.sections.find(s => s.name === q.section), list = s && (s.tabs.find(t => t.name === q.tab) ?? s.tabs[0]).controls; if (!list || list.some(id => { const c = r.control(id); return c && r.there(c); })) return;
    const id = this.m.strip(r.s, this.f.strip.V).find(id => id !== this.m.views && this.placeOf(id)), p = id && this.placeOf(id); if (p) this.f.open(p.section, p.tab);
  }
  private toWork() { if (this.view === 'work') return; this.view = 'work'; this.over.hidden = true; this.over.replaceChildren(); this.over.dataset.is = ''; this.viewRow(); }
  private keptView() {
    const r = this.run, box = el('div', 'kept'); if (!r.kept.length) box.append(el('p', 'none', W.nothingKept));
    r.kept.forEach((_, i) => { const q = el('div', 'one'), b = el('button', 'pic'), x = el('button', 'drop'); x.append(el('span', '', '×')); b.setAttribute('aria-label', `${r.m.keep!.name} ${i + 1}`); b.append(el('canvas')); b.addEventListener('click', () => { r.openKept(i); this.toWork(); this.say(W.opened); }); x.setAttribute('aria-label', `${W.remove}: ${i + 1}`); x.addEventListener('click', () => { r.dropKept(i); this.say(W.gone); (this.over.querySelectorAll<HTMLElement>('.drop')[Math.max(0, i - 1)] ?? this.views.querySelector<HTMLElement>('button'))?.focus(); this.repaintActs(); }); q.append(b, x, el('b', '', String(i + 1))); box.prepend(q); });
    this.over.replaceChildren(box); this.over.dataset.is = 'kept'; this.over.hidden = false; this.keptPictures();
  }
  private keptPictures() { const r = this.run, l = [...this.over.querySelectorAll<HTMLCanvasElement>('.pic canvas')].reverse(); r.kept.slice(0, l.length).forEach((w, i) => { const c = l[i]; if (c.dataset.on) return; const p = r.thumb({ ...r.s, work: w }, 'kept'); if (!p) return; c.width = p.width; c.height = p.height; c.getContext('2d')!.drawImage(p, 0, 0); c.dataset.on = '1'; }); }
  /** A picture that is drawn in the page lives and is played: it goes over all with its own canvas, and back when it is closed (`shut`). `close`: with a button, or bare. */
  private alive(back: HTMLElement | null, close: boolean) {
    const r = this.run, o = el('div', close ? 'full alive' : 'full alive bare'), x = this.closer(), name = back?.dataset.name; this.shut(); o.dataset.is = 'full'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', r.m.work.words(r.s)); o.append(r.stage); if (close) o.append(x); this.root.append(o); this.sheet = o;
    // the button that opened it can be a new one by then: it has the same name
    this.after = () => (back?.isConnected ? back : name ? this.root.querySelector<HTMLElement>(`.sf-acts [data-name="${CSS.escape(name)}"], .sf-top [data-name="${CSS.escape(name)}"]`) : null)?.focus({ preventScroll: true });
    if (close) { x.addEventListener('click', () => this.shut(true)); x.focus(); o.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === x ? r.stage : x).focus(); } }); } else { r.stage.tabIndex = 0; r.stage.focus({ preventScroll: true }); this.say(W.alone); o.addEventListener('click', () => this.back(false, o)); o.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') this.back(false, o); else if (e.key === 'Tab') e.preventDefault(); }); } r.settle();
  }
  /** `Work.full` has turned: the picture alone on the screen, or the wrapper again. */
  private byItself() { const on = !!this.m.work.full?.(this.run.s); if (on === this.alone) return; this.alone = on; if (on) this.alive(document.activeElement as HTMLElement | null, false); else if (this.sheet?.classList.contains('bare')) this.shut(true); }
  /** A tap or a key on the picture that stands alone: the wrapper comes back, whatever the app does with it. */
  private back(ask: boolean, o = this.sheet) { if (ask) this.m.work.tap?.(.5, .4, this.run.hand); if (o && this.sheet === o) this.shut(true); }
  /** The app has a way of its own into the full picture: its second button has the word for it. The wrapper shows no such button: the square key does it in Simple, the word in the row of views in Advanced, as in every app. */
  private get ownFull() { const q = this.m.second; return q && q !== 'lock' && this.m.work.full && (q.name === W.full || q.name === W.close) ? q : null; }
  /** What opened the full picture closes it: the square key, or the word. */
  private closer() { const key = this.whole.on, x = el('button', key ? 'square' : '', key ? '' : W.close); if (key) { x.append(square.controls()); x.setAttribute('aria-label', W.controls); } return x; }
  /** The whole screen: two fingers, the wheel or two taps come nearer. */
  private full(back: HTMLElement) {
    // an app with a picture that stands alone has its own way into it (`Work.full`). Where it has none for now, the picture goes there as it is
    const was = this.run.s, own = this.ownFull; if (own) { this.run.put(s => { const a = own.run(s, this.run.hand); return typeof a === 'string' ? s : a; }); if (this.run.s !== was) return; }
    if (this.run.m.work.at === 'page') return this.alive(back, true);
    const r = this.run, o = el('div', 'full'), c = el('canvas'), x = this.closer(), d = Math.min(3, devicePixelRatio || 1), size = () => r.m.work.shape(r.s) ?? [Math.round(this.root.clientWidth * d), Math.round(this.root.clientHeight * d)]; let shape = size(), asks = 0; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', r.m.work.words(r.s)); c.width = shape[0]; c.height = shape[1]; c.getContext('2d')!.drawImage(r.stage, 0, 0, shape[0], shape[1]); o.append(c, x); this.root.append(o); this.sheet = o; o.dataset.is = 'full'; this.after = () => back.isConnected && back.focus(); x.addEventListener('click', () => this.shut(true)); x.focus();
    const sharp = () => { const n = ++asks, [w, h] = shape; r.bench.ask({ do: 'draw', s: r.s, w, h, for: 'work', ink: this.ink() }, 0).then(a => { if (n === asks) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d')!; g.clearRect(0, 0, w, h); g.drawImage(a.picture, 0, 0); c.dataset.sharp = '1'; } spend(a.picture); }, () => {}); }; sharp();
    // the bars of the browser go away, or the phone is turned: a picture that fills the place is made again for the new one
    const watch = new ResizeObserver(() => { if (!o.isConnected) return watch.disconnect(); set(); const was = shape; shape = size(); if (was[0] !== shape[0] || was[1] !== shape[1]) sharp(); });
    let z = 1, X = 0, Y = 0; const at = new Map<number, [number, number]>(), set = () => { const w = c.offsetWidth * (z - 1) / 2, h = c.offsetHeight * (z - 1) / 2; X = Math.max(-w, Math.min(w, X)); Y = Math.max(-h, Math.min(h, Y)); c.style.transform = `translate(${X}px,${Y}px) scale(${z})`; }, to = (n: number, px: number, py: number) => { const b = o.getBoundingClientRect(), cx = px - b.x - b.width / 2, cy = py - b.y - b.height / 2, k = Math.max(1, Math.min(6, n)); X = cx - (cx - X) * k / z; Y = cy - (cy - Y) * k / z; z = k; set(); }; let last = 0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); at.set(e.pointerId, [e.clientX, e.clientY]); if (at.size === 1) { if (e.timeStamp - last < 320) { to(z > 1.2 ? 1 : 2.6, e.clientX, e.clientY); last = 0; } else last = e.timeStamp; } });
    c.addEventListener('pointermove', e => { const p = at.get(e.pointerId); if (!p) return; const o2 = [...at].find(q => q[0] !== e.pointerId)?.[1]; if (o2) { const was = Math.hypot(p[0] - o2[0], p[1] - o2[1]), now = Math.hypot(e.clientX - o2[0], e.clientY - o2[1]); if (was > 4) to(z * now / was, (e.clientX + o2[0]) / 2, (e.clientY + o2[1]) / 2); } else { X += e.clientX - p[0]; Y += e.clientY - p[1]; set(); } at.set(e.pointerId, [e.clientX, e.clientY]); });
    for (const n of ['pointerup', 'pointercancel'] as const) c.addEventListener(n, e => at.delete(e.pointerId)); o.addEventListener('wheel', e => { e.preventDefault(); to(z * Math.exp(-e.deltaY / 300), e.clientX, e.clientY); }, { passive: false });
    o.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') to(z * 1.4, innerWidth / 2, innerHeight / 2); if (e.key === '-') to(z / 1.4, innerWidth / 2, innerHeight / 2); const d = ({ ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] } as Record<string, number[]>)[e.key]; if (d) { X += d[0]; Y += d[1]; set(); } if (e.key === 'Tab') { e.preventDefault(); x.focus(); } }); watch.observe(o); this.say(W.zoom);
  }

  // ---- sheets of Advanced: the menu of the app name, export ----
  private after: (() => void) | null = null;
  private makeSheet(is: string, title: string, from: HTMLElement) { this.shut(); const s = el('section', 'sheet'), h = el('div', 'sf-head'), x = el('button', '', W.close); s.dataset.is = is; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', title); h.append(el('h2', '', title), x); x.addEventListener('click', () => this.shut(true)); s.append(h); this.root.append(s); this.sheet = s; from.setAttribute('aria-pressed', 'true'); this.after = () => { from.setAttribute('aria-pressed', 'false'); from.focus({ preventScroll: true }); }; const body = el('div', 'sheet-body'); s.append(body); x.focus({ preventScroll: true }); return body; }
  /** Closes what lies over the frame. `focus`: the focus goes back to what opened it. */
  private shut(focus = false) { this.untip(); this.sheetPanel?.destroy(); this.sheetPanel = null; const s = this.sheet, f = this.after; this.sheet = null; this.after = null; if (s?.contains(this.run?.stage)) { this.place.replaceChildren(this.run.stage); this.run.settle(); } s?.remove(); this.veil?.remove(); this.veil = null; this.watch?.destroy(); this.watch = null; if (s?.dataset.is === 'full') this.toast.classList.remove('on'); if (s) { this.gridEl?.setAttribute('aria-expanded', 'false'); this.outEl?.setAttribute('aria-pressed', 'false'); } if (this.line) this.unwrite(); if (s && focus) f?.(); if (s?.dataset.is === 'full') this.whole.leave(); }
  /** What closes the switch of apps beside its own button: a touch on what lies behind it, and Back on a phone. */
  private veil: HTMLElement | null = null; private watch: { destroy(): void } | null = null;
  /** Two signs of which one is on. */
  private pair(all: string, l: { mark: keyof typeof MARKS; name: string; on: () => boolean; pick: () => void }[]) { const g = el('div', 'pair'), bs = l.map(q => { const x = el('button'); x.append(MARKS[q.mark]()); x.setAttribute('aria-label', q.name); x.title = q.name; x.addEventListener('click', () => { q.pick(); now(); }); return x; }), now = () => bs.forEach((x, i) => x.setAttribute('aria-pressed', String(l[i].on()))); g.setAttribute('role', 'group'); g.setAttribute('aria-label', all); g.append(...bs); now(); return g; }
  private modes() { return this.pair(W.look, [{ mark: 'light', name: W.light, on: () => this.prefs.theme === 'light', pick: () => this.setTheme('light') }, { mark: 'dark', name: W.dark, on: () => this.prefs.theme === 'dark', pick: () => this.setTheme('dark') }]); }
  /** The switch of apps, right above the bar: a field for each app, one touch opens it. Under them the settings. */
  private menu() {
    const r = this.run, b = this.makeSheet('menu', W.apps, this.gridEl), apps = el('div', 'apps'), s = this.sheet!, v = this.veil = el('div', 'veil'), low = this.root.querySelector<HTMLElement>('.sf-acts')!.offsetHeight; this.gridEl.removeAttribute('aria-pressed'); this.gridEl.setAttribute('aria-expanded', 'true'); this.after = () => this.gridEl.focus({ preventScroll: true });
    this.root.style.setProperty('--sf-low', `${low}px`); v.addEventListener('click', () => this.shut(true)); s.before(v); const C = (globalThis as { CloseWatcher?: new () => { onclose: (() => void) | null; destroy(): void } }).CloseWatcher; if (C) { const w = new C(); w.onclose = () => { if (this.sheet === s) this.shut(true); }; this.watch = w; }
    for (const t of TILES) { const q = el('button'), here = t.id === r.m.id; q.append(sign(t.id, 28), el('b', '', t.name), el('small', '', t.later ? W.later : FACES[t.id]?.for ?? t.does)); q.dataset.app = t.id; q.disabled = !!t.later; if (here) q.setAttribute('aria-current', 'true'); q.addEventListener('click', () => here ? this.shut(true) : this.go(t.id)); apps.append(q); }
    // the settings of all apps: one line as wide as the fields
    const set = el('div', 'set'), mode = this.modes();
    const hand = (left: boolean) => ({ mark: left ? 'left' as const : 'right' as const, name: left ? W.left : W.right, on: () => this.prefs.left === left, pick: () => { this.prefs.left = left; store.prefs(this.prefs); this.f.setSide('auto', left); } });
    // the strip has a side only where it stands upright
    if (this.f.strip.V || this.root.dataset.side !== 'no') set.append(mode, this.pair(W.hand, [hand(true), hand(false)])); else set.append(el('span', 'l', W.look), mode);
    const first = el('button', 'first'); first.append(house(), el('span', '', W.first)); first.addEventListener('click', () => this.goHome());
    b.append(apps, first, set); if (!this.simple) { const own = el('div'); b.append(el('h3', '', W.only(r.m.name)), own); this.sheetPanel = panel(r, own, r.m.menu); }
    const acts = el('div', 'chips acts'); if (r.m.keep) { const k = el('button', '', `${r.m.keep.name}: ${r.kept.length}`); k.disabled = !r.kept.length; k.addEventListener('click', () => { this.shut(); this.f.setMode('advanced'); this.view = 'kept'; this.keptView(); this.viewRow(); }); acts.append(k); }
    const f = el('button', '', W.fresh); f.addEventListener('click', () => { r.fresh(); this.shut(true); this.say(W.freshDone); }); acts.append(f); if (!this.simple) b.append(acts);
    if (!this.simple) b.append(el('p', 'files', `${W.versions}: ${MIRRORS.map(m => `${m.name} ${(VERSIONS as Record<string, string>)[m.engine]}`).join('; ')}`));
  }
  private exports() {
    const r = this.run, o = r.m.out; if (!o) return; const b = this.makeSheet('export', W.export, this.outEl), own = el('div'), line = el('p', 'files'), acts = el('div', 'go'); b.append(...(o.controls.length ? [own] : []), line, acts); const p = panel(r, own, o.controls);
    const say = () => { line.textContent = o.line(r.s); line.hidden = this.empty; acts.replaceChildren(...this.targets().map((t, i) => { const q = el('button', i ? '' : 'main', this.busy && !i ? W.making : t.act); q.disabled = this.busy; if (this.empty) q.setAttribute('aria-disabled', 'true'); q.addEventListener('click', () => void t.go()); return q; })); };
    this.sheetPanel = { sync() { p.sync(); say(); }, paint() { p.paint(); }, destroy() { p.destroy(); } }; say(); p.paint();
  }

  // ---- export ----
  private exportOptions(): Option[] { const r = this.run, l = this.targets(); return [...(this.empty && r.m.out!.simple.length ? [] : [this.list(SEND, W.sendTo, l.map(t => t.name), () => this.to, v => { this.to = v; this.f.refresh(); })]), ...(r.m.out?.simple ?? []).map(id => r.control(id)).filter((c): c is Control => !!c && r.there(c)).map(c => optionOf(r, c, this.f?.strip.V))]; }
  private targets(): { name: string; act: string; app?: string; go(): Promise<void> | void }[] {
    const r = this.run, kinds = Object.keys(r.m.gives ?? {}) as Gift['kind'][], others = MIRRORS.filter(m => m !== r.m && kinds.some(k => m.takes?.[k]));
    const many = r.m.out ? r.m.out.line(r.s).split(', ').length : 1; return [{ name: W.file, act: many > 1 ? W.saveAll(many) : W.save, go: () => this.save() }, { name: W.share, act: W.share, go: () => this.shareIt() }, ...others.map(m => ({ name: m.name, act: W.openIn(m.name), app: m.id, go: () => this.send(m, kinds.find(k => m.takes?.[k])!) }))];
  }
  private async files(): Promise<File[] | null> {
    if (this.busy) return null; const r = this.run; this.late = null; this.busy = true; this.f.refresh(); this.sheetPanel?.sync(); const since = performance.now(); let told = 0;
    try { return (await r.make((d, n) => { const now = performance.now(), gone = now - since; if ((n > 1 || d < n) && now - told > 200) { told = now; const left = Math.ceil(gone * (n - d) / d / 1000), done = Math.round(d / n * 100); this.say(gone > 1500 && d > 0 ? left < 100 ? W.toGo(done, left) : W.toGoLong(done, Math.ceil(left / 60)) : `${W.making} ${done} %`, true); } })).map(m => new File([m.bytes], m.name, { type: m.type })); }
    catch (e) { this.say(e instanceof Error && e.message ? e.message : W.wrong); return null; } finally { this.busy = false; this.f.refresh(); this.sheetPanel?.sync(); }
  }
  private async save() { const l = await this.files(); if (l) await this.put(l); }
  /** The files go to the phone or the computer. */
  private async put(l: File[]) { for (const f of l) { saveFile(f, 60000); if (l.length > 1) await new Promise(r => setTimeout(r, 150)); } this.say(W.saved(l.map(f => f.name).join(', '))); if (this.extra === 'export') this.setExtra(null); if (document.getElementById('suite-code')) this.show(l); }
  /** A page that may not save a file shows it: the person holds the picture. */
  private show(l: File[]) { const p = l.filter(f => /^(image|video)\//.test(f.type)); if (!p.length) return; const b = this.makeSheet('made', W.saved(''), this.outEl); b.append(el('p', '', W.hold)); for (const f of p) { const film = f.type.startsWith('video/'), i = film ? el('video') : el('img'), u = URL.createObjectURL(f); i.src = u; if (i instanceof HTMLVideoElement) { i.controls = i.loop = i.playsInline = true; i.setAttribute('aria-label', f.name); } else i.alt = f.name; b.append(i); } }
  private async shareIt() {
    // a file waits for the next tap only while all that made it is as it was: the work, what the export is set to, and the app that is heard in it
    const { s } = this.run, heard = this.m.hears?.(s), of = JSON.stringify([this.m.id, s, this.m.out!.line(s), heard && this.runs.get(heard)?.s.work]), was = this.late?.of === of ? this.late.files : null, l = was ?? await this.files(); if (!l) return; this.late = null; if (!canShare(l)) { this.say(W.noShare); return; }
    this.late = { of, files: l };
    try { await navigator.share({ files: l }); this.late = null; if (this.extra === 'export') this.setExtra(null); } catch (e) {
      const why = (e as Error).name; if (why === 'AbortError' || why === 'InvalidStateError') return; // the sheet was closed, or it is still open: the file waits
      if (why === 'NotAllowedError' && !was) { this.say(W.ready); return; } this.late = null;
      // no matter of the tap: a browser may refuse a large file. What was made is saved, not thrown away
      if (why === 'NotAllowedError') await this.put(l); else this.say(W.wrong);
    }
  }
  /** The thing of this app goes into another one, which opens where a person sees it. */
  async send(m: Mirror, kind: Gift['kind']) {
    if (this.busy) return; const from = this.run; this.busy = true; this.f.refresh(); this.passes();
    try { const of = sum(from.s.work), gift = await from.give(kind); this.busy = false; if (kind === 'font') { this.prefs.ties[m.id] = { from: from.m.id, of }; store.prefs(this.prefs); } await this.receive(m, gift); } catch (e) { this.say(e instanceof Error && e.message ? e.message : W.wrong); } finally { this.busy = false; this.f.refresh(); this.passes(); }
  }
  /** The person comes back to an app that has a font from another one: when that has changed, the font of now takes the place of the old one. */
  private async renew(r: Run) {
    const t = this.prefs.ties[r.m.id], m = t && MIRRORS.find(x => x.id === t.from); if (!m?.gives?.font) return; const from = this.runOf(m), of = sum(from.s.work); if (of === t.of) return;
    try { await r.renew(await from.give('font')); if (this.prefs.ties[r.m.id] === t) { t.of = of; store.prefs(this.prefs); } } catch (e) { this.say(e instanceof Error && e.message ? e.message : W.wrong); }
  }
  async receive(m: Mirror, gift: Gift) { const go = m.takes![gift.kind]!.go; this.go(m.id); await this.run.take(gift); this.goControl(go); if (this.wants) this.hint(this.wants); this.say(W.from(gift.name, MIRRORS.find(q => q.id === gift.from)?.name ?? gift.from)); }

  // ---- a finger on the picture, and words ----
  private fingers(r: Run, c: HTMLCanvasElement) {
    const at = (e: PointerEvent): [number, number] => { const b = c.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height))]; }, t = r.m.work.touch, tap = r.m.work.tap, hand = r.hand as Hand<State, unknown>; const on = new Set<number>(); let down: [number, number] | null = null;
    c.addEventListener('pointerdown', e => { if (t?.on(r.s)) { on.add(e.pointerId); c.setPointerCapture(e.pointerId); t.down(e.pointerId, ...at(e), hand); } else down = [e.clientX, e.clientY]; });
    c.addEventListener('pointermove', e => { if (on.has(e.pointerId)) t!.move(e.pointerId, ...at(e), hand); }); for (const n of ['pointerup', 'pointercancel'] as const) c.addEventListener(n, e => { if (on.delete(e.pointerId)) t!.up(e.pointerId, hand); });
    c.addEventListener('click', e => { if (!tap || t?.on(r.s) || (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10)) return; const id = tap(...at(e as PointerEvent), hand); if (id) this.write(id); });
    if (tap && c === r.stage) { c.tabIndex = 0; c.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !t?.on(r.s)) { e.preventDefault(); const id = tap(.5, .4, hand); if (id) this.write(id); } }); }
    if (t && c === r.stage) this.playKeys(r, c);
    c.style.touchAction = t ? 'none' : 'manipulation';
  }
  /** The keys are one more finger of a picture that is played: the arrows move a mark, Enter or Space holds it down. */
  private playKeys(r: Run, c: HTMLCanvasElement) {
    const t = r.m.work.touch!, hand = r.hand as Hand<State, unknown>, KEY = -1, mark = el('i', 'mark'); let x = .5, y = .5, held = false; c.tabIndex = 0;
    const show = () => { const p = c.parentElement!; if (mark.parentNode !== p) p.append(mark); const a = c.getBoundingClientRect(), b = p.getBoundingClientRect(); mark.style.transform = `translate(${a.x - b.x + x * a.width}px,${a.y - b.y + y * a.height}px)`; }, lift = () => { if (held) { held = false; t.up(KEY, hand); } };
    c.addEventListener('keydown', e => {
      if (!t.on(r.s) || e.ctrlKey || e.metaKey || e.altKey) return; const z = e.shiftKey ? .1 : .02, d = ({ ArrowLeft: [-z, 0], ArrowRight: [z, 0], ArrowUp: [0, -z], ArrowDown: [0, z] } as Record<string, number[]>)[e.key];
      if (d) { e.preventDefault(); x = Math.max(0, Math.min(1, x + d[0])); y = Math.max(0, Math.min(1, y + d[1])); show(); if (held) t.move(KEY, x, y, hand); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat && !held) { held = true; show(); t.down(KEY, x, y, hand); } }
    });
    c.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') lift(); }); c.addEventListener('blur', () => { lift(); mark.remove(); }); c.addEventListener('pointerdown', () => mark.remove());
  }
  /** Own words go into one line at the top, and the work follows each letter. */
  write(id: string) {
    const c = this.run.control(id) as Text<State, unknown> | undefined; if (c?.kind !== 'text') return; this.shut(); this.viewNow(); const r = this.run, b = el('div', 'line'), i = el('input'), ok = el('button', '', W.done), key = `line ${id} ${performance.now()}`; i.value = c.get(r.s, r.n); i.setAttribute('aria-label', r.name(c)); i.placeholder = r.name(c); i.spellcheck = false; i.enterKeyHint = 'done';
    i.addEventListener('input', () => r.put(s => c.set(s, i.value, r.n), key)); i.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.unwrite(true); } }); ok.addEventListener('click', () => this.unwrite(true));
    const others = this.m.controls.filter((q): q is Text<State, unknown> => q.kind === 'text'); if (others.length > 1) { const n = el('button', 'which', r.name(c)); n.setAttribute('aria-label', `${r.name(c)}: ${W.open(r.name(others[(others.indexOf(c) + 1) % others.length]))}`); n.addEventListener('click', () => this.write(others[(others.indexOf(c) + 1) % others.length].id)); b.append(n); }
    b.append(i, ok); this.root.append(b); this.line = b; i.focus(); i.select();
  }
  private unwrite(focus = false) { this.line?.remove(); this.line = null; if (focus) this.run.stage.focus({ preventScroll: true }); this.repaintActs(); }

  // ---- the tablet on its side: the picture a second time, under the thumb ----
  private beside() {
    const s = this.f.strip, m = this.m, on = this.simple && !this.extra && s.V && this.root.clientHeight >= 500 && !!m.work.small?.includes(s.word?.k), low = this.root.querySelector('.sf-low'); if (!on || !low) { this.small.remove(); return; }
    if (this.small.parentNode !== low) { low.append(this.small); const c = el('canvas'); this.smallCv.replaceWith(c); this.smallCv = c; this.fingers(this.run, c); c.setAttribute('aria-hidden', 'true'); } this.small.dataset.side = this.prefs.left ? 'left' : 'right'; this.tiny();
  }
  private tiny() { if (!this.small.isConnected) return; const s = this.run.stage, c = this.smallCv, w = this.small.clientWidth, h = this.small.clientHeight; if (!w || !s.width) return; const k = Math.min(w / s.width, h / s.height), d = Math.min(2, devicePixelRatio || 1); c.style.width = `${s.width * k}px`; c.style.height = `${s.height * k}px`; const W2 = Math.round(s.width * k * d), H2 = Math.round(s.height * k * d); if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; } const g = c.getContext('2d')!; g.clearRect(0, 0, W2, H2); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, W2, H2); }

  // ---- small things ----
  /** An app says something while it opens: a tip about its picture. */ private opens = false; private wants = ''; private tipEnds = 0;
  /** A tip covers nothing of the picture: it stands right under it, or, where the picture goes down to the edge of the screen, over the hand beside it. */
  hint(t: string) { this.tip.textContent = t; this.tip.classList.add('on'); this.lay(); clearTimeout(this.tipEnds); this.tipEnds = window.setTimeout(() => this.untip(), 4000); }
  /** Again when the place of the picture has another size: the phone was turned. */
  private lay() {
    if (!this.tip.classList.contains('on')) return; const o = this.root.getBoundingClientRect(), p = this.place.getBoundingClientRect(), q = this.tip, low = p.bottom - o.top, under = low + q.offsetHeight <= o.height, h = under ? p : this.root.querySelector('.sf-hand')!.getBoundingClientRect(), key = under && this.wide.parentNode === this.pass ? 62 : 0; // the key of the whole screen stays in sight beside it
    q.style.maxWidth = `${h.width - 20 - key}px`; q.style.left = `${h.left - o.left + (h.width - key) / 2}px`; q.style.top = `${under ? low : h.top - o.top}px`; this.root.classList.toggle('tips', under);
  }
  private untip() { clearTimeout(this.tipEnds); this.tip.classList.remove('on'); this.root.classList.remove('tips'); }
  say(t: string, stay = false) { if (this.opens) { this.wants = t; return; } this.toast.textContent = t; this.toast.classList.add('on'); clearTimeout(this.clock); this.clock = window.setTimeout(() => this.toast.classList.remove('on'), stay ? 20000 : Math.max(2200, t.length * 60)); }
  private pick(accept: string, many: boolean): Promise<File[]> { return new Promise(ok => { const i = el('input'); i.type = 'file'; if (accept) i.accept = accept; i.multiple = many; i.hidden = true; const end = (l: File[]) => { i.remove(); ok(l); }; i.addEventListener('change', () => end([...i.files ?? []])); i.addEventListener('cancel', () => end([])); this.root.append(i); i.click(); }); }
  private ink(): Ink { return this.f?.strip.col ?? COLOURS.dark; }
  private theme() { const light = this.prefs.theme === 'light'; document.documentElement.dataset.theme = this.prefs.theme; document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#e4e3df' : '#161618'); for (const r of this.runs.values()) if (r.m.work.at === 'page') r.forget(); if (!this.f) return; this.f.strip.paint(); this.panel?.paint(); this.sheetPanel?.paint(); if (this.run.m.work.at === 'page') this.run.draw(); }
}
export { FONT };
