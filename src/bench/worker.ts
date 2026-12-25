// The worker's side. The bundle of the page runs here too (src/main.ts): the first word says which app this bench is for.
import type { Kit } from '../contract.ts';
import { MIRRORS } from '../mirrors/index.ts';
import { bench } from './serve.ts';
import type { FromBench, ToBench } from './wire.ts';

export function work() {
  const say = (m: FromBench, give: Transferable[] = []) => (postMessage as (m: unknown, t: Transferable[]) => void)(m, give);
  let mine: ReturnType<typeof bench> | null = null, row: Promise<unknown> = Promise.resolve();
  addEventListener('message', (e: MessageEvent<ToBench>) => {
    const q = e.data;
    if ('start' in q) {
      const ask = fetch.bind(globalThis), kit: Kit = { small: q.small, file: async path => { const p = q.packs[path]; if (p) return new Uint8Array(p); const r = await ask(q.base + path); if (!r.ok) throw new Error(`${path}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); } };
      mine = bench(MIRRORS.find(m => m.id === q.start)!, kit); mine.open.then(() => say({ ready: true }), () => say({ ready: true })); return;
    }
    // one after the other, in the order in which they came
    row = row.then(async () => {
      try { const answer = await mine!.serve(q.ask, (done, of) => say({ id: q.id, done, of })); say({ id: q.id, answer }, 'picture' in answer && answer.picture instanceof ImageBitmap ? [answer.picture] : []); }
      catch (err) { say({ id: q.id, wrong: err instanceof Error ? err.message : String(err) }); }
    });
  });
}
