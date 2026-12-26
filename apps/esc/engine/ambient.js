// Ambient layers. Each layer plays a recording from audio/ if audio/files.json names one.
// If not, a synthesised stand-in plays, so the app works with no files. A stand-in that plays when its recording comes fades over into it.
import { noise } from './pan.js';
import { curve } from './breath.js';
export const LAYERS = ['rain', 'leaves', 'birds', 'river', 'waves', 'brown'];
// Level of one layer alone. With several layers on, each gets quieter (1 / sqrt(count)).
export const LEVEL = { rain: 0.3, leaves: 0.5, birds: 0.6, river: 0.4, waves: 0.5, brown: 0.5 };

const FILE_GAIN = 2; // recordings are stored at -24 LUFS
const OVER = 10; // seconds of the fade from a stand-in to its recording: one breath of Settle
// Equal power: two sounds that are not alike keep one loudness together while one comes (sin) and the other goes (cos).
const HALF = Math.PI / 2, COMES = Float32Array.from({ length: 129 }, (_, i) => Math.sin(i / 128 * HALF)), GOES = COMES.slice().reverse();
// Background (SPEC §14): one level for all layers together. value 0 to 100; the gain is its square, so the low half is fine.
export const bgGain = v => (Math.max(0, Math.min(100, v)) / 100) ** 2;

// A recording as a ring: its last 2 s are laid over its first 2 s, and the loop goes back before them, so nobody hears the seam and no timer has to be on time.
const seam = b => Math.min(2, Math.floor(b.duration / 4));
function ring(b) {
  const f = seam(b) * b.sampleRate, from = b.length - f;
  for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < f; i++) { const a = i / f * HALF; d[i] = d[i] * Math.sin(a) + d[from + i] * Math.cos(a); } }
  return b;
}

export class Ambient {
  constructor(ctx, out) {
    this.ctx = ctx; this.buffers = {}; this.live = {}; this.timers = []; this.swell = []; this.asked = new Set(); this.drawn = {}; // drawn: of each stand-in that plays, its sources and its last nodes
    this.out = ctx.createGain(); this.out.gain.value = bgGain(70); this.to(out);
    this.gain = {}; for (const n of LAYERS) { const g = ctx.createGain(); g.gain.value = 0; g.connect(this.out); this.gain[n] = g; }
  }
  to(dest) { if (dest === this.dest) return; if (this.dest) this.out.disconnect(); this.out.connect(this.dest = dest); }
  level(v, sec = 0.15) { this.out.gain.setTargetAtTime(bgGain(v), this.ctx.currentTime, Math.max(0.001, sec / 3)); }
  // audio/files.json lists the recordings that exist, for example {"rain":"rain.ogg","river":"river.ogg"}. Each is loaded one time; one that the
  // net did not bring is asked for again with the next call, one that is missing or broken is not.
  async load(names = LAYERS, base = 'audio/') {
    let list; try { const r = await fetch(base + 'files.json'); if (r.ok) list = await r.json(); } catch { /* no files */ }
    await Promise.all(names.filter(n => list?.[n] && !this.asked.has(n)).map(async n => { this.asked.add(n);
      const file = await fetch(base + list[n]).then(r => r.ok && r.arrayBuffer()).catch(() => { this.asked.delete(n); }); if (!file) return;
      try { this.buffers[n] = ring(await this.ctx.decodeAudioData(file)); if (this.live[n]) this.#over(n); } catch { /* stand-in plays */ }
    }));
    return Object.keys(this.buffers);
  }
  // on = the names of the layers that play. Any mix is allowed.
  set(on, sec = 3) {
    const t = this.ctx.currentTime, list = [...on], k = 1 / Math.sqrt(Math.max(1, list.length));
    for (const n of LAYERS) {
      const v = list.includes(n) ? LEVEL[n] * k : 0; if (v > 0 && !this.live[n]) this.#start(n);
      this.gain[n].gain.setTargetAtTime(v, t, sec / 3);
    }
  }
  // The swell follows the breath clock's "size" for one cycle that starts at t0: value = lo + (hi - lo) × size.
  // Only events after t0 are cancelled: the ramp of the cycle before ends exactly at t0 and must stay.
  breathe(t0, id) {
    const pts = curve(id);
    for (const { param, lo, hi } of this.swell) {
      param.cancelScheduledValues(t0 + 0.001); param.setValueAtTime(lo + (hi - lo) * pts[0][1], t0);
      for (const [t, v] of pts.slice(1)) param.linearRampToValueAtTime(lo + (hi - lo) * v, t0 + t);
    }
  }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; }
  #start(n) { this.live[n] = true; if (this.buffers[n]) this.#file(n).connect(this.gain[n]); else { this.drawn[n] = { src: [], end: [] }; this[`_${n}`](); } }
  #src(n, kind, off = 0) { const s = this.ctx.createBufferSource(); s.buffer = noise(this.ctx, kind); s.loop = true; s.start(0, off); this.drawn[n].src.push(s); return s; }
  #filt(type, f, q = 0.7) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  #lfo(n, hzv, depth, target) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.value = hzv; g.gain.value = depth; o.connect(g); g.connect(target); o.start(); this.drawn[n].src.push(o); }
  #end(n, node) { node.connect(this.gain[n]); this.drawn[n].end.push(node); }
  #file(n) { const s = this.ctx.createBufferSource(), e = this.ctx.createGain(); s.buffer = this.buffers[n]; s.loop = true; s.loopEnd = s.buffer.duration - seam(s.buffer); s.start(); e.gain.value = FILE_GAIN; s.connect(e); return e; }
  // The recording is there and the stand-in plays: one fade over. The stand-in stays on its wires, for a wire that is moved clicks: a second way
  // with the gain 0 to -1 takes it away. All before the gain of the layer, so a layer that goes, comes or changes in the middle fades as always.
  #over(n) {
    const { src, end } = this.drawn[n], t = this.ctx.currentTime + 0.05, comes = this.ctx.createGain(), less = this.ctx.createGain(); delete this.drawn[n];
    comes.gain.value = less.gain.value = 0; comes.gain.setValueCurveAtTime(COMES, t, OVER); less.gain.setValueCurveAtTime(GOES.map(v => v - 1), t, OVER);
    this.#file(n).connect(comes).connect(this.gain[n]); for (const x of end) x.connect(less); less.connect(this.gain[n]);
    for (const s of src) s.stop(t + OVER + 0.1);
    if (src[0]) src[0].onended = () => { this.swell = this.swell.filter(s => s.n !== n); for (const x of [...end, less]) x.disconnect(); };
  }
  _brown() { const g = this.ctx.createGain(); g.gain.value = 0.9; this.#end('brown', this.#src('brown', 'brown').connect(this.#filt('lowpass', 500)).connect(g)); }
  _waves() { // swell follows the breath clock (breathe): body 0.1 to 0.9, foam 0.005 to 0.065, the range of the old 10 s sine
    const body = this.ctx.createGain(), foam = this.ctx.createGain(); body.gain.value = 0.5; foam.gain.value = 0.035;
    this.swell.push({ n: 'waves', param: body.gain, lo: 0.1, hi: 0.9 }, { n: 'waves', param: foam.gain, lo: 0.005, hi: 0.065 });
    this.#end('waves', this.#src('waves', 'brown', 1).connect(this.#filt('lowpass', 900)).connect(body));
    this.#end('waves', this.#src('waves', 'white', 2).connect(this.#filt('bandpass', 2600, 0.5)).connect(foam));
  }
  _rain() {
    const g = this.ctx.createGain(), low = this.ctx.createGain(); g.gain.value = 0.11; low.gain.value = 0.25;
    this.#end('rain', this.#src('rain', 'white').connect(this.#filt('highpass', 1700)).connect(this.#filt('lowpass', 8500)).connect(g));
    this.#end('rain', this.#src('rain', 'brown', 3).connect(this.#filt('lowpass', 300)).connect(low));
    this.#lfo('rain', 0.13, 0.03, g.gain);
  }
  _leaves() { // wind in leaves
    const g = this.ctx.createGain(), hi = this.ctx.createGain(); g.gain.value = 0.3; hi.gain.value = 0.02;
    this.#end('leaves', this.#src('leaves', 'brown', 2).connect(this.#filt('bandpass', 700, 0.4)).connect(g));
    this.#end('leaves', this.#src('leaves', 'white', 1).connect(this.#filt('bandpass', 4200, 0.6)).connect(hi));
    this.#lfo('leaves', 0.07, 0.18, g.gain); this.#lfo('leaves', 0.11, 0.015, hi.gain);
  }
  _river() { // steady water with a little bubbling
    const g = this.ctx.createGain(), b = this.ctx.createGain(); g.gain.value = 0.1; b.gain.value = 0.05;
    this.#end('river', this.#src('river', 'white', 3).connect(this.#filt('highpass', 350)).connect(this.#filt('lowpass', 2600)).connect(g));
    this.#end('river', this.#src('river', 'white', 5).connect(this.#filt('bandpass', 1500, 3)).connect(b));
    this.#lfo('river', 5.3, 0.02, b.gain); this.#lfo('river', 7.9, 0.015, b.gain); this.#lfo('river', 0.21, 0.02, g.gain);
  }
  _birds() { // a few soft calls, left and right
    const bird = () => { if (this.buffers.birds) return; // the recording is there
      const ctx = this.ctx, t0 = ctx.currentTime + 0.1, base = 2400 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 3);
      const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(this.gain.birds);
      for (let i = 0; i < n; i++) {
        const t = t0 + i * 0.17, o = ctx.createOscillator(), e = ctx.createGain();
        o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * 1.3, t + 0.05); o.frequency.linearRampToValueAtTime(base * 1.05, t + 0.11);
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.06, t + 0.02); e.gain.linearRampToValueAtTime(0, t + 0.12);
        o.connect(e); e.connect(pan); o.start(t); o.stop(t + 0.14);
      }
      this.timers.push(setTimeout(bird, 2500 + Math.random() * 8000));
    };
    this.timers.push(setTimeout(bird, 1200));
  }
}
