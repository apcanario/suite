// The page in named places, for a theme (docs/themes.md). Only the build of a theme brings this file, its sheet (rows.css) and its picture (flat.js): the page of rdr has them not.
// The controls are those of the page itself, moved into the places, so what they do stands one time, in main.js. A list becomes a row of keys that sets the list.
import { LOOK } from './look.js';
import { flat } from './flat.js';
import { drawWith } from './screen.js';
import { bloom, pad, radar, strip } from './plate.js';

const WORDS = {
  play: 'Play', stop: 'Stop', blocked: 'Audio blocked', dice: 'Dice', reset: 'Reset', menu: 'Menu', done: 'Done', radar: 'Radar', pad: 'Pad', bloom: 'Bloom', open: 'Open Bloom', back: 'Back to the radar', left: '←', right: '→',
  melody: 'Melody', harmony: 'Harmony', sound: 'Sound', fx: 'FX', drum: 'Drum', views: 'View', groups: 'Groups',
  root: 'Root', scale: 'Scale', prog: 'Chords', bprog: 'Chords', stage: 'Stage', fine: 'Fine', border: 'Order', also: 'Also', dSync: 'Tempo', dOwn: 'Effects',
  none: 'Press a stage in the picture', synced: 'Synced', free: 'Free', song: 'Of the song', own: 'Its own', mine: 'Your own chords', count: '{n} on this device', privacy: 'Privacy policy',
};
const FIRST = { melody: 'rings', harmony: 'root', bloom: 'bprog', sound: 'loop', fx: 'tone', drum: 'drum' }; // the control that is open first, on a phone
const NUM = /^\d/; // a word behind a slider that is a number: data-num, for the letters of a theme
const TWICE = 400; // ms: the second tap of a double tap is not for what the first one brought
const word = (w, own = WORDS[w]) => LOOK.words[w] ?? own;

/** @type {<E extends HTMLElement = any>(q: string, from?: ParentNode) => E} */ const $ = (q, from = document) => /** @type {any} */ (from.querySelector(q));
/** @type {(tag: string, set?: Record<string, any>, ...kids: (Node | string)[]) => any} */ const el = (tag, set = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(set)) e.setAttribute(k, v); e.append(...kids); return e; };
const flag = (e, name, v) => { if (e.getAttribute(name) !== String(v)) e.setAttribute(name, String(v)); };

export function rows(app) {
  const { C } = app, still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 900px) and (min-height: 481px)'), dark = matchMedia('(prefers-color-scheme: dark)'), shown = new WeakMap();
  let stands = false; // the first drawing is done
  /** The word of a key, or what the theme puts there. The same html is not written again, so a theme can move what stands in it. */
  function put(key, w, own) { const text = word(w, own), html = LOOK.face(w, text), now = html ?? text; key.dataset.word = w; if (html === null) key.removeAttribute('aria-label'); else flag(key, 'aria-label', text); if (shown.get(key) === now) return; shown.set(key, now); if (html === null) key.textContent = text; else key.innerHTML = html; if (stands) LOOK.drawn(root); }
  const key = (w, tap, as = w) => { const b = el('button', { type: 'button', 'data-key': as }); put(b, w); b.onclick = tap; return b; }, taken = (e, w, own) => { e.dataset.key = w; e.className = ''; put(e, w, own); return e; };
  const slot = (name, ...kids) => el('div', { 'data-slot': name }, ...kids), given = name => { const e = slot(name); e.innerHTML = LOOK.slots[name] ?? ''; e.hidden = !e.innerHTML; return e; };

  // ---- a row that scrolls to the side says so: a key with an arrow at each end that has more ----
  const lanes = [];
  function lane(box) {
    const e = el('div', { class: 'lane' }, box), go = d => box.scrollBy({ left: d * Math.max(90, box.clientWidth - 150), behavior: still.matches ? 'instant' : 'smooth' });
    for (const [w, d] of /** @type {[string, number][]} */ ([['left', -1], ['right', 1]])) { const b = key(w, () => go(d)); b.classList.add('go'); b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); e.append(b); } // the keys of a keyboard reach each button in the row itself
    const look = () => { e.toggleAttribute('data-left', box.scrollLeft > 2); e.toggleAttribute('data-right', box.scrollLeft + box.clientWidth < box.scrollWidth - 2); };
    box.classList.add('names', 'panel'); /* panel: taps.js knows by it what rolls */ box.addEventListener('scroll', look, { passive: true }); new ResizeObserver(look).observe(box); lanes.push({ box, look });
    box.addEventListener('focusin', ev => { const b = ev.target.closest('button:focus-visible'); if (b) clear(box, b); }); box.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b?.isConnected) clear(box, b); }); return e;
  }
  /** The key comes out from under the arrows. */
  function clear(box, b) { if (box.scrollWidth <= box.clientWidth + 1) return; const { left, width } = box.getBoundingClientRect(), r = b.getBoundingClientRect(), side = 48; if (r.left < left + side) box.scrollLeft += r.left - left - side; else if (r.right > left + width - side) box.scrollLeft += Math.min(r.right - left - width + side, r.left - left - side); }
  const near = from => { for (const { box, look } of lanes) if (from.contains(box)) { const on = $('[aria-pressed=true],[aria-selected=true]', box); if (on) clear(box, on); look(); } };
  const group = (name, ...kids) => el('div', { role: 'group', 'aria-label': name }, ...kids);

  // ---- the picture: the rings and the pad on the front, the lines behind it ----
  const page = $('main'), front = $('#cv'), low = $('#strip'), back = el('canvas', { 'aria-hidden': 'true' }); for (const c of [front, low]) { c.removeAttribute('aria-label'); c.setAttribute('aria-hidden', 'true'); }
  const pull = key('open', () => view(C.view === 'bloom' ? 'radar' : 'bloom'), 'pull'), views = ['radar', 'pad', 'bloom'].map(v => key(v, () => view(v))), work = slot('work', el('div', { class: 'behind' }, back, bloom), el('div', { class: 'front' }, front, radar, pad), pull, el('div', { class: 'low' }, low, strip));
  function view(to) { if (to === C.view) return; app.turn(to); app.kick(); near(root); }

  // ---- the places ----
  const tabs = $('#tabsL'), tiles = $('#panel'), line = slot('line'), play = $('#play'), dice = $('#dice'), reset = $('#reset'), privacy = $('#privacy'), menu = key('menu', () => door(!root.hasAttribute('data-door'))), done = key('done', () => door(false)), count = el('b');
  tiles.before(...tiles.children); tiles.dataset.slot = 'tiles'; tabs.className = ''; tabs.setAttribute('aria-label', word('groups')); for (const t of tabs.children) { t.className = ''; t.removeAttribute('style'); }
  privacy.href = LOOK.privacy; privacy.removeAttribute('target'); privacy.textContent = word('privacy'); privacy.dataset.key = 'privacy';
  const side = slot('door', done, el('div', { class: 'facts panel' }, el('h2', {}, LOOK.name), el('div', { class: 'fact' }, el('span', {}, word('mine')), count), privacy)); side.setAttribute('role', 'dialog'); side.setAttribute('aria-label', word('menu'));
  const own = slot('own', ...views), groups = slot('groups', lane(tabs)); own.setAttribute('role', 'group'); own.setAttribute('aria-label', word('views')); taken(play, 'play').dataset.slot = 'main'; taken(dice, 'dice').dataset.slot = 'second'; dice.removeAttribute('style'); taken(reset, 'reset'); menu.setAttribute('aria-expanded', 'false');
  const root = el('main', { class: 'places' }, slot('bar', given('bar-start'), el('h1', {}, LOOK.name), reset, given('bar-end'), menu), work, own, line, tiles, groups, slot('foot', dice, play), side);

  // ---- what a group holds. Phone: the names in the tiles, and the open one in the line. Large screen: all of them open in the tiles, sliders first ----
  const panes = {}, picked = { ...FIRST }, redo = []; // redo: what a list or a pair of keys says now
  const item = (g, id, name, kid, there = () => true, slider = null) => { const p = panes[g] ??= { items: [], names: group(word(g)), box: el('div', { 'data-pane': g }) }, b = el('button', { type: 'button', 'data-pick': id }, name); b.onclick = () => { picked[g] = id; show(); near(line); }; p.names.append(b); p.items.push({ id, b, there, slider, e: el('div', { class: 'item', 'data-item': id }, ...slider ? [] : [el('p', { class: 'head', 'aria-hidden': 'true' }, name)], kid) }); };
  /** A list of the page as keys: a press sets the list, and the page hears it as from a hand. */
  function list(g, id) { const from = $(`#${id}`), box = group(word(id)); let was = ''; item(g, id, word(id), lane(box));
    redo.push(() => { const all = [...from.options].map(o => { const text = id === 'border' ? o.value : o.textContent; return [o.value, word(text, text)]; }), is = JSON.stringify(all); if (is !== was) { was = is; box.replaceChildren(...all.map(([v, text]) => { const b = el('button', { type: 'button', value: v }, text); b.onclick = () => { if (from.value === v) return; from.value = v; from.dispatchEvent(new Event('change')); }; return b; })); } for (const b of box.children) flag(b, 'aria-pressed', b.value === from.value); }); }
  /** A key of the page that goes between two states, as two keys. */
  function pair(id, off, on) { const from = $(`#${id}`), box = group(word(id), ...[[on, 1], [off, 0]].sort(id === 'dOwn' ? (a, b) => +a[1] - +b[1] : () => 0).map(([w, v]) => { const b = el('button', { type: 'button', value: v }, word(w)); b.onclick = () => { if (+C.P[id] !== v) from.click(); }; return b; })); item('drum', id, word(id), lane(box)); redo.push(() => { for (const b of box.children) flag(b, 'aria-pressed', +b.value === +C.P[id]); }); }
  const sliders = app.sliders.map(s => ({ ...s, input: $('input', s.row), label: $('label', s.row), out: $('output', s.row) })), fine = { k: 'fine', min: -50, max: 50, step: 1, row: $('#s_fine').parentElement, input: $('#s_fine'), label: $('[for=s_fine]'), out: $('#o_fine'), say: v => LOOK.value('fine', v, `${v > 0 ? '+' : ''}${v} ct`) };
  const slide = (g, s) => { s.label.textContent = word(s.k, s.label.textContent); item(g, s.k, s.label.textContent, s.row, s === fine ? () => !fine.input.disabled : () => !s.row.hidden, s); }, take = ids => ids.map(id => taken($(`#${id}`), id, $(`#${id}`).textContent));
  for (const id of ['root', 'scale', 'prog']) list('harmony', id);
  const steps = group('', ...take(['bdn', 'bup', 'bcopy', 'badd', 'bdel'])), row = lane(steps), none = el('p', { class: 'say' }, word('none'));
  list('bloom', 'bprog'); item('bloom', 'stage', word('stage'), el('div', {}, none, row)); slide('bloom', fine); list('bloom', 'border'); item('bloom', 'also', word('also'), lane(group(word('also'), ...take(['unison', 'rover', 'saw']))));
  pair('dSync', 'free', 'synced'); pair('dOwn', 'song', 'own'); for (const s of sliders) slide(s.tab, s);
  for (const p of Object.values(panes)) { p.lane = lane(p.names); tiles.append(p.lane); }
  redo.push(() => { const on = !!C.sel; row.hidden = !on; none.hidden = on; flag(steps, 'aria-label', $('#bsel').textContent); });
  /** The bar never moves under a finger: the word behind it has the room of its longest one. */
  const pen = document.createElement('canvas').getContext('2d'), room = s => { const all = new Set(); for (let i = 0; i <= Math.round((s.max - s.min) / s.step); i++) all.add(String(s.say(+(s.min + i * s.step).toFixed(4)))); const is = s.out.hasAttribute('data-num'), widest = num => { s.out.toggleAttribute('data-num', num); pen.font = getComputedStyle(s.out).font; return Math.max(0, ...[...all].filter(t => NUM.test(t) === num).map(t => pen.measureText(t).width)); }, most = Math.max(widest(true), widest(false)); s.out.toggleAttribute('data-num', is); return Math.ceil(most) + 1; };
  /** On a large screen all bars of a group have one length. */
  const fit = seen => { const most = seen.map(room); seen.forEach((s, i) => s.row.style.setProperty('--room', `${wide.matches ? Math.max(...most) : most[i]}px`)); };
  let fitted = ''; const at = s => { s.row.style.setProperty('--at', (s.input.value - s.min) / (s.max - s.min)); s.out.toggleAttribute('data-num', NUM.test(s.out.textContent)); };
  root.addEventListener('input', e => { const s = [fine, ...sliders].find(x => x.input === e.target); if (s) at(s); });

  // ---- the menu, a door over the rows ----
  const under = [work, own, line, tiles, groups], quiet = () => { const open = root.hasAttribute('data-door'); side.inert = !open; for (const e of under) e.inert = open; if (stands) LOOK.drawn(root); };
  /** A door that a theme moves is hidden in its first pictures, and takes no focus there. */
  function focus(e, asked, tries = 20) { if (!asked()) return; e.focus({ preventScroll: true }); if (document.activeElement !== e && tries) requestAnimationFrame(() => focus(e, asked, tries - 1)); }
  function door(open) { if (open === root.hasAttribute('data-door')) return; if (open) app.letGo(); root.toggleAttribute('data-door', open); menu.setAttribute('aria-expanded', String(open)); quiet(); focus(open ? done : menu, () => open === root.hasAttribute('data-door')); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) door(false); });
  // a second tap at the same place, after a key that brings something else there. A theme says data-moves on a key of its own
  let when = -TWICE, x0 = 0, y0 = 0; const second = e => { if (e.timeStamp - when < TWICE && (e.type !== 'click' || e.detail) && Math.hypot(e.clientX - x0, e.clientY - y0) < 30) { e.stopPropagation(); e.preventDefault(); } }; // a click of the keyboard has no detail
  for (const type of ['pointerdown', 'mousedown', 'click']) root.addEventListener(type, second, true);
  for (const b of [menu, done, pull]) b.dataset.moves = ''; root.addEventListener('click', e => { if (e.target.closest('[data-moves]')) { when = e.timeStamp; x0 = e.clientX; y0 = e.clientY; } });
  // on a large screen the groups stand one under the other: up and down go there too
  tabs.addEventListener('keydown', e => { const way = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!way || !wide.matches || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; e.preventDefault(); const all = [...tabs.children], b = all[(all.indexOf(e.target.closest('button')) + way + all.length) % all.length]; b.focus(); b.click(); });
  // a stage that is picked in the picture opens its keys
  bloom.addEventListener('partchange', (/** @type {any} */ e) => { if (e.detail.stage < 0) return; picked.bloom = 'stage'; app.pick('harmony'); near(root); });

  function layout() { const all = wide.matches; root.toggleAttribute('data-wide', all); flag(tabs, 'aria-orientation', all ? 'vertical' : 'horizontal'); for (const p of Object.values(panes)) { const items = all ? [...p.items.filter(x => x.slider), ...p.items.filter(x => !x.slider)] : p.items; p.box.append(...items.map(x => x.e)); (all ? tiles : line).append(p.box); } }
  function show() {
    const bl = C.view === 'bloom', tab = app.group(), g = tab === 'harmony' && bl ? 'bloom' : tab; root.dataset.view = C.view; root.dataset.group = g; root.toggleAttribute('data-playing', C.playing);
    for (const t of tabs.children) { const w = t.dataset.tab === 'harmony' && bl ? 'bloom' : t.dataset.tab, text = word(w); if (t.textContent !== text) { t.textContent = text; t.setAttribute('aria-label', text); } flag(t, 'aria-selected', t.dataset.tab === tab); }
    for (const v of views) flag(v, 'aria-pressed', v.dataset.key === C.view); put(pull, bl ? 'back' : 'open'); pull.dataset.way = bl ? 'right' : 'left'; pull.inert = !bl && !wide.matches;
    for (const f of redo) f(); count.textContent = word('count').replace('{n}', String(C.mine.length));
    for (const [name, p] of Object.entries(panes)) { p.lane.hidden = name !== g || wide.matches; p.box.hidden = name !== g; if (name !== g) continue;
      const open = p.items.find(x => x.id === picked[g] && x.there()) ?? p.items.find(x => x.there());
      for (const x of p.items) { const there = x.there(), seen = there && (wide.matches || x === open); x.b.hidden = !there; flag(x.b, 'aria-pressed', x === open); x.e.hidden = !seen; if (seen && x.slider) at(x.slider); }
      const seen = p.items.filter(x => x.slider && !x.e.hidden).map(x => x.slider), now = `${wide.matches} ${seen.map(s => s.k)} ${C.P.loop}`; if (now !== fitted) { fitted = now; fit(seen); } } // the hits of the drum say the tempo, which the loop sets
    for (const l of lanes) l.look(); if (!stands) { stands = true; LOOK.start(root); } LOOK.drawn(root);
  }
  page.before(root); page.hidden = true; const picture = flat({ front, back, low, root }, LOOK.colours); drawWith(picture.draw); layout(); quiet();
  const paint = () => { picture.fresh(); app.draw(); if (LOOK.bar) $('meta[name=theme-color]').content = LOOK.bar[dark.matches ? 'dark' : 'light']; }; dark.addEventListener('change', paint); if (LOOK.bar) paint();
  wide.addEventListener('change', () => { const had = document.activeElement; layout(); show(); near(root); if (had !== document.activeElement && root.contains(had)) /** @type {HTMLElement} */ (had).focus({ preventScroll: true }); }); new ResizeObserver(() => app.draw()).observe(work); document.fonts.ready.then(() => { fitted = ''; show(); near(root); app.draw(); });
  return { show, moving: picture.moving, put(e, w) { put(e, w); root.toggleAttribute('data-playing', C.playing); if (stands) LOOK.drawn(root); } };
}
