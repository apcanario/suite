import { expect, test } from 'vitest';
import type { Steps } from '../contract.ts';
import rstr from './rstr.ts';

const finish = rstr.controls.find(c => c.id === 'finish') as Steps<ReturnType<typeof rstr.start>, unknown>;
// the page of the real app does this by itself with a new Finish, and no list of its engine says so
test('Grunge that is chosen on an old design brings its paper of now; another Finish leaves the design as it was', () => {
  const s = rstr.start(), old = { ...s, work: { ...s.work, finish: 'clean' as const, params: {} } };
  finish.steps(old, null).forEach((q, i) => { const w = finish.set(old, i, null).work; expect(w.finish).toBe(q.id); expect(w.params, q.id).toEqual(q.id === 'grunge' ? { 'draw.paper': 2 } : {}); });
});
