// The clock of the music goes on: see doors/tempo.ts.
import { expect, test } from 'vitest';
import { Timeline } from 'tone';
import { TickParam } from 'tone/build/esm/core/clock/TickParam.js';
import '#grv';

type Point = { type: string; time: number; value: number; ticks: number };
/** A glide of the tempo as Tone writes it down, in ticks a second, and the time of a tick on it. */
const glide = (from: number, to: number, seconds = .1) => {
  const e = new Timeline<Point>(), t0 = 4.003854875283446, k0 = 1484.2070204081629; e.add({ type: 'setValueAtTime', time: t0, value: from, ticks: k0 }); e.add({ type: 'linearRampToValueAtTime', time: t0 + seconds, value: to, ticks: k0 + seconds * (from + to) / 2 });
  const of = (tick: number): number => TickParam.prototype.getTimeOfTick.call({ _events: e, _fromType: (v: number) => v, getValueAtTime: (t: number) => from + (to - from) * (t - t0) / seconds } as never, tick) as number; return { of, k0, t0 };
};
test('a glide to the same tempo but for the last digits: each tick has its length, so the clock does not stand', () => {
  const { of, k0 } = glide(387.19999999999993, 387.20000000000005); for (let i = 1; i < 38; i++) expect(of(k0 + i + 1) - of(k0 + i), `tick ${i}`).toBeCloseTo(1 / 387.2, 9);
});
test('a glide that is heard is worked out as before, also a small one', () => {
  for (const to of [390.4, 384, 387.2 * (1 + 1e-5)]) { const { of, k0, t0 } = glide(387.2, to), d = (to - 387.2) / .1; for (let i = 1; i < 37; i++) { const t = of(k0 + i) - t0; expect(387.2 * t + d * t * t / 2).toBeCloseTo(i, 4); } }
});
test('a tick that falls on the start of a glide but for the last digits has the time of that start: the clock jumps neither back nor ahead', () => {
  for (const to of [390.4, 384]) for (const off of [-1e-9, -1e-12, 1e-12]) { const { of, k0, t0 } = glide(387.2, to); expect(of(k0 + off), `${to} ${off}`).toBeCloseTo(t0, 8); }
});
