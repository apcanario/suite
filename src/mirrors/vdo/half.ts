// vdo in the suite has two halves: the film of the real app, and the poster that moves. Each has its own state and its own controls. This turns a control
// of one half into one of the whole, so neither half knows of the other.
import type { Control, Hand, State } from '../../contract.ts';

export interface Half<S, P> {
  /** Its part of the whole. */ of(s: S): P; put(s: S, p: P): S;
  /** The hand works on it now. */ on(s: S): boolean;
  /** Ids that the other half has too. */ id(id: string): string;
}
type Any = Record<string, any>;
/** What takes the state first, in every kind of control. `set`, `flip` and `free` give a new one back. */
const READS = ['why', 'hint', 'ends', 'get', 'steps', 'on', 'acts', 'name'], WRITES = ['set', 'flip', 'free'];
export function whole<S extends State, P extends State>(c: Control<P, any>, h: Half<S, P>, more: Any = {}): Control<S, any> {
  const q = c as Any, o: Any = { ...q, id: h.id(q.id), there: (s: S, n: unknown) => h.on(s) && (q.there?.(h.of(s), n) ?? true) };
  for (const k of READS) if (typeof q[k] === 'function') o[k] = (s: S, ...a: unknown[]) => q[k](h.of(s), ...a);
  for (const k of WRITES) if (q[k]) o[k] = (s: S, ...a: unknown[]) => h.put(s, q[k](h.of(s), ...a));
  if (q.held) o.held = (s: S, n: unknown) => q.held(h.of(s), n);
  if (q.say) o.say = (v: number, s: S, n: unknown) => q.say(v, h.of(s), n);
  if (q.run) o.run = (id: string, hand: Hand<S, any>) => q.run(id, handOf(hand, h));
  return { ...o, ...more } as Control<S, any>;
}
const hands = new WeakMap<object, Map<object, Hand<any, any>>>();
/** The hand as the half sees it: always the same one. */
export function handOf<S extends State, P extends State>(hand: Hand<S, any>, h: Half<S, P>): Hand<P, any> {
  let by = hands.get(hand); if (!by) hands.set(hand, by = new Map()); const had = by.get(h); if (had) return had;
  const one: Hand<P, any> = { get s() { return h.of(hand.s); }, get n() { return hand.n; }, // what comes late, such as a poster of rstr, changes nothing when the person is in the other half by then
    put: (f, as) => hand.put(s => { if (!h.on(s)) return s; const was = h.of(s), p = f(was); return p === was ? s : h.put(s, p); }, as), job: (n, a) => hand.job(n, a), files: (a, m) => hand.files(a, m), say: w => hand.say(w), copy: t => hand.copy(t), draw: () => hand.draw(), go: id => hand.go(h.id(id)) };
  by.set(h, one); return one;
}
