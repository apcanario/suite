// The clock of Tone, the library under grv, asks when the next tick is, again and again. While the tempo glides between two values that are the
// same but for the last digits (a song that is loaded while its own tempo glides), the formula for a glide divides by almost nothing: a tick lasts
// 0 seconds, the clock asks without end, and the whole page stands. So flat a glide is a steady tempo here, and is worked out as one.
import { TickParam } from 'tone/build/esm/core/clock/TickParam.js';
interface Point { type: string; time: number; value: number; ticks: number }
interface Tempo { _events: { get(at: number, by: 'ticks'): Point | null; getAfter(at: number, by: 'ticks'): Point | null } }
/** Of the tempo: below this a glide is flat. The error in the time of a tick is then below a millionth of its length. */
const FLAT = 1e-6;
const p = TickParam.prototype as unknown as { getTimeOfTick(tick: number): number }, own = p.getTimeOfTick;
p.getTimeOfTick = function (tick) {
  const { _events: e } = this as unknown as Tempo, a = e.get(tick, 'ticks'), b = e.getAfter(tick, 'ticks');
  return a && b?.type === 'linearRampToValueAtTime' && a.value > 0 && a.value !== b.value && Math.abs(a.value - b.value) < a.value * FLAT ? a.time + (tick - a.ticks) / a.value : own.call(this, tick);
};
