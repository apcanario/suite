// The moment of a film as Keep stores it. Kept can hold 500 films and the browser has some 5 million letters for all apps, so it is written short: the echo of
// Phosphor has 84 marks, and at its start vdo gives each of them a piece of its own that is equal to the one before.
import type { Work } from '#vdo';

type From = Work['from'];
/** Five figures are finer than what is seen. */
const figures = <T>(o: T): T => JSON.parse(JSON.stringify(o), (_, v) => typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v) as T;
/** The same moment in fewer letters. */
export function short(from: From): From {
  const f = figures(from); if (!f?.past) return f; const row: typeof f.past.row = [], of: number[] = []; let last = '';
  f.past.row.forEach((p, i) => { const t = JSON.stringify(p), n = f.past!.of[i]; if (t === last) of[of.length - 1] += n; else { row.push(p); of.push(n); last = t; } }); return { ...f, past: { ...f.past, row, of } };
}
