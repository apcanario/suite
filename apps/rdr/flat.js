// The picture of a theme (docs/themes.md): the rings, the pad, the lines of the voices and the held notes in flat lines, with no glow, no tail of light and no cloud of colour.
// Drawn for hikite, approved by Pedro on 30 December 2026. Where a dot stands, when it sounds and how the voices glide comes from the engines, as in screen.js. A theme gives the colours alone.
import * as B from './bloom.js';
import * as H from './harmony.js';
import * as Plate from './plate.js';
import { C, bp, bloomSide, hp, padNow, padRange, scalePcs, turnNow } from './clock.js';
import * as Radar from './lib/instruments/radar.js';
import { NAMES } from './screen.js';

const ACROSS = 12, NEAR = 16, RIM = 24, SIDE = 16, TAU = 2 * Math.PI; // turns in view; px from a line to a finger; px from the rim to the edge, and from the held notes to the sides
const COLOURS = { voices: ['#ff6b6b', '#f4a261', '#e9c46a', '#14b383', '#5d95b8', '#aa75e9'], ink: 'currentColor', line: 'GrayText', field: 'Canvas', sun: 'currentColor', quiet: 'GrayText' };
const mod = (a, n) => ((a % n) + n) % n, still = matchMedia('(prefers-reduced-motion: reduce)');
/** Lowest and highest pitch of the lines: as drawn, and more when the settings need it, so that no voice is out of view. */
const reach = (low, high) => { const b = bp(), h = hp(), [lo, hi] = bloomSide() ? Plate.bloomRange(b) : [h.centre - h.span * 6 - 2, h.centre + h.span * 6 + 2]; return [Math.min(low, lo), Math.max(high, hi)]; };

/** front: the rings and the pad; back: the lines; low: the held notes. root: where the colours count. */
export function flat({ front, back, low, root }, given) {
  let K = null, shift = C.view === 'pad' ? 1 : 0, last = 0; // the colours; 0 is the rings, 1 the pad, and between them one slides over the other
  const probe = document.createElement('i'); probe.hidden = true; probe.style.setProperty('forced-color-adjust', 'none'); /* else a person's own colours make all of them one */ root.append(probe);
  const colour = c => { probe.style.color = ''; probe.style.color = c; return getComputedStyle(probe).color; }, colours = () => { const all = { ...COLOURS, ...given }; return { ...Object.fromEntries(Object.entries(all).filter(([k]) => k !== 'voices').map(([k, c]) => [k, colour(c)])), voices: all.voices.map(colour) }; };
  /** The canvas has the size of its box; what: draws on it. */
  function on(canvas, what) {
    const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H_ = Math.round(h * k), g = canvas.getContext('2d'); if (!W || !H_) return;
    if (canvas.width !== W || canvas.height !== H_) { canvas.width = W; canvas.height = H_; } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); what(g, w, h);
  }
  const line = (g, c, w, ...pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

  function rings(g, w, h, { rings: all, marks }) {
    const R = Math.min(w, h) / 2 - RIM, cx = w / 2, cy = h / 2, N = all.length, pt = (a, r) => [cx + r * Math.sin(a * TAU), cy - r * Math.cos(a * TAU)];
    // the trigger points; one that is on reaches to the middle
    for (const { at, on: is } of marks) { const [x, y] = pt(at, R); if (is) line(g, K.ink, 1, [cx, cy], [x, y]); g.fillStyle = is ? K.sun : K.field; g.strokeStyle = is ? K.sun : K.line; g.lineWidth = 1; g.beginPath(); g.rect(Math.round(x) - 8.5, Math.round(y) - 8.5, 17, 17); g.fill(); g.stroke(); }
    // a ring that sounds is a thick flat band that gets thin again; its dots carry a tail along the ring
    all.forEach(({ level, dots }, i) => {
      const r = R * .9 * (i + 1.15) / (N + .15), c = K.voices[i % 6]; g.strokeStyle = level > .02 ? c : K.line; g.lineWidth = 1 + Math.min(13, R * .9 / (N + .15) * .42) * level; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      for (const { at } of dots) { const [x, y] = pt(at, r), end = (at - .25) * TAU; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, end - (.12 + .5 * level), end); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 6.5, 0, TAU); g.fill(); }
    });
  }
  function pad(g, w, h) {
    const [lo, hi] = padRange(), scale = scalePcs(), set = hp(), chord = H.chordPcs(set, H.progress(set, turnNow()).n), { fontSize, fontFamily } = getComputedStyle(front); g.font = `${fontSize} ${fontFamily}`; g.textBaseline = 'middle';
    for (let n = Math.ceil(lo); n <= hi; n++) { const pc = mod(n, 12); if (!scale.includes(pc)) continue; const y = Math.round(h * (hi - n) / (hi - lo)) + .5, is = chord.includes(pc); line(g, is ? K.quiet : K.line, is ? 2 : 1, [is ? 52 : 0, y], [w, y]); if (is && y > 12 && y < h - 12) { g.fillStyle = K.ink; g.fillText(NAMES[pc] + (Math.floor(n / 12) - 1), 16, y); } }
    for (const t of C.touches.values()) { const x = t.x * w; g.fillStyle = K.sun; g.fillRect(x - 34, t.y * h - 5, 68, 10); line(g, K.ink, 1, [x + .5, 0], [x + .5, h]); }
  }
  /** Time goes from left to right, the pitch from the foot up: one line for each voice, the past thick and what comes thin. */
  function lines(g, w, h) {
    const T = turnNow(), [lo, hi] = reach(30, 88), Y = p => h * (1 - (p - lo) / (hi - lo)), X = t => w / 2 + t / ACROSS * w, sel = bloomSide() ? C.sel : null, now = padNow(T);
    if (sel) { const b = bp(), S = b.stageLaps, len = Plate.stagesOf(b); g.fillStyle = K.field; for (let n = Math.floor((T - ACROSS / 2) / S); n * S < T + ACROSS / 2; n++) if (mod(n, len) === sel.s) g.fillRect(X(n * S - T), 0, S / ACROSS * w, h); }
    g.lineJoin = 'round';
    for (const [a, b, wide] of [[-ACROSS / 2, 0, 5], [0, ACROSS / 2, 1.5]]) { const at = Array.from({ length: 61 }, (_, i) => a + (b - a) * i / 60), all = at.map(t => padNow(T + t)); for (let v = 0; v < 8; v++) line(g, K.voices[v % 6], sel?.v === v ? wide + 4 : wide, ...at.map((t, i) => [X(t), Y(all[i][v])])); }
    const x = Math.round(w / 2) + .5; line(g, K.ink, 1, [x, 0], [x, h]); for (let v = 0; v < 8; v++) { g.fillStyle = K.voices[v % 6]; g.fillRect(w / 2 - 6, Y(now[v]) - 6, 13, 13); }
  }
  function held(g, w, h) {
    const [a, b] = reach(24, 96), lo = Math.floor(a / 12) * 12, hi = Math.ceil(b / 12) * 12, X = n => SIDE + (w - 2 * SIDE) * (n - lo) / (hi - lo), now = padNow(turnNow()); g.fillStyle = K.line; for (let n = lo; n <= hi; n += 12) g.fillRect(X(n), h / 2 - 5, 1, 10);
    for (let v = 0; v < 8; v++) { g.fillStyle = K.voices[v % 6]; g.fillRect(X(now[v]) - 4, h / 2 - 8, 9, 16); }
  }

  let to = null; Radar.wear(Plate.radar, { frame(_, view) { rings(to.g, to.w, to.h, view); } });
  // a press on the lines takes the stage under the finger, and the voice when it is near one: as the part does, in the turns that are in view here
  const surface = Plate.bloom.querySelector('[data-el="surface"]');
  Plate.bloom.addEventListener('pointerdown', e => {
    if (e.button || !surface.contains(/** @type {Node} */ (e.target))) return; e.stopPropagation(); const r = surface.getBoundingClientRect(), T = turnNow() + ((e.clientX - r.left) / r.width - .5) * ACROSS, b = bp(), [lo, hi] = reach(30, 88), y = e.clientY - r.top;
    const far = padNow(T).slice(0, 8).map(p => Math.abs(r.height * (1 - (p - lo) / (hi - lo)) - y)), k = far.indexOf(Math.min(...far));
    Plate.bloom.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail: { stage: mod(Math.floor(T / b.stageLaps), Plate.stagesOf(b)), line: far[k] < NEAR ? k : -1, by: 'hand', item: surface } }));
  });

  const goal = () => C.view === 'pad' ? 1 : 0;
  return {
    draw() {
      K ??= colours(); const now = performance.now(), dt = now - last < 200 ? (now - last) / 1000 : .016; last = now; C.thumps = [];
      if (C.view === 'pad' ? shift === 1 : C.view === 'bloom' && getComputedStyle(front).visibility === 'hidden') C.flashes = []; // a ring gets thin while its door still moves
      if (shift !== goal()) { shift += (goal() - shift) * (still.matches ? 1 : Math.min(1, dt * 9)); if (Math.abs(shift - goal()) < .002) shift = goal(); }
      on(back, lines); on(low, held);
      on(front, (g, w, h) => {
        if (shift < 1) { g.save(); g.translate(-shift * w, 0); to = { g, w, h }; Radar.draw(Plate.radar); g.restore(); }
        if (shift > 0) { g.save(); g.translate((1 - shift) * w, 0); pad(g, w, h); g.restore(); }
      });
    },
    /** More pictures are wanted though nothing plays: the rings and the pad change places, or a ring still gets thin. */
    moving: () => shift !== goal() || C.flashes.length > 0,
    fresh() { K = null; },
  };
}
