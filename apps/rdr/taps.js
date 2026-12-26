// Taps. The browser gives a finger no click in two cases: something still rolls after a quick stroke, for example the panel, and the tap only stops it, also on a button that is not in the panel;
// and another finger is on the glass. The page then hears pointerup and nothing more. So a tap on a button or a list that gets no answer of the browser gets it here.
// What stays: in the panel that rolls a tap stops it and presses nothing; a finger that moves or rests is no tap.
const MOVE = 10, REST = 450, WAIT = 80, LATE = 1000, KEEP = 10000, STOPS = 100;   // px; then ms
const down = new Map(), rolled = new WeakMap(), waits = new Map(), given = new Map();   // finger -> its tap; a panel -> when it last moved; an element -> its taps that wait, { finger, timer }, and those that got their answer from here, { finger, at }
const list = (m, el) => { if (!m.has(el)) m.set(el, []); return m.get(el); };

function answer(el, finger) {
  if (el.disabled || !el.getClientRects().length) return;
  const at = performance.now(); given.set(el, [...list(given, el).filter(g => at - g.at < KEEP), { finger, at }]);
  if (el.localName !== 'select') el.click(); else try { el.showPicker(); } catch { el.focus(); }   // an old browser cannot open a list from here
}
const on = (type, f) => addEventListener(type, f, { capture: true, passive: type === 'scroll' });
on('scroll', e => { rolled.set(e.target, performance.now()); });
on('pointerdown', e => {
  const el = e.target.closest?.('button,select'); if (!el) return;
  if (e.pointerType !== 'touch' || el.localName === 'select') given.delete(el);
  if (e.pointerType !== 'touch') return;
  const now = performance.now(), panel = el.closest('.panel');
  if (!panel || !(now - rolled.get(panel) < STOPS)) down.set(e.pointerId, { el, x: e.clientX, y: e.clientY, at: e.timeStamp });
});
on('pointermove', e => { const t = down.get(e.pointerId); if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > MOVE) down.delete(e.pointerId); });
on('pointercancel', e => { down.delete(e.pointerId); });
on('pointerup', e => {
  const t = down.get(e.pointerId); down.delete(e.pointerId); if (!t || e.timeStamp - t.at > REST) return;
  const all = list(waits, t.el), one = { finger: e.pointerId, timer: setTimeout(() => { all.splice(all.indexOf(one), 1); answer(t.el, one.finger); }, WAIT) }; all.push(one);
});
// The answer of the browser: a click, and for a list the mouse button that opens it. A click says which finger it is of; where it does not, and for a list, it is that of the oldest tap. One that comes after the answer from here is one too many.
function came(e) {
  const el = e.target.closest?.('button,select'); if (!el || !e.isTrusted || !e.detail || (el.localName === 'select') !== (e.type === 'mousedown')) return;
  const says = e.type === 'click' && e.pointerId > 0, now = performance.now(), take = (m, ok) => { const all = m.get(el) ?? [], i = all.findIndex(says ? x => x.finger === e.pointerId : ok); return i < 0 ? undefined : all.splice(i, 1)[0]; };
  const waiting = take(waits, () => true); if (waiting) { clearTimeout(waiting.timer); return; }
  if (take(given, g => now - g.at < LATE)) { e.preventDefault(); e.stopImmediatePropagation(); }
}
on('click', came); on('mousedown', came);
