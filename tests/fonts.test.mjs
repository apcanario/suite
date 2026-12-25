// The packs of rstr's fonts are made by hand out of a clone of rstr (tools/fonts.py). A take can make them old: this says so, and what to do.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

const HOW = 'the packs are old: make them again as tools/fonts.py says';
const pack = f => { const b = readFileSync(`public/packs/${f}`), n = b.readUInt32LE(0), out = new Map(); let at = 4 + n; for (const [p, size] of JSON.parse(b.subarray(4, at).toString())) { out.set(p, b.subarray(at, at + size)); at += size; } return out; };
const first = pack('rstr.bin'), more = pack('rstr-more.bin'), faces = f => JSON.parse(first.get(`fonts/gf/${f}.json`).toString()).faces, key = f => `${f.family} ${f.weight}${f.italic ? ' italic' : ''}`;

test('the own fonts of rstr are in the pack as they are in the engine', () => {
  const dir = 'apps/rstr/public/fonts', there = readdirSync(dir), old = [...there.filter(f => !first.get(`fonts/${f}`)?.equals(readFileSync(`${dir}/${f}`))), ...[...first.keys()].filter(p => /^fonts\/[^/]+$/.test(p) && !there.includes(p.slice(6)))]; expect(old, HOW).toEqual([]);
});
test('each face that a pairing draws with is in the first pack', () => {
  const have = new Set(faces('manifest').map(key)), roles = readFileSync('tools/fonts.py', 'utf8').match(/^ROLES = \[(.*)\]$/m)[1].match(/\w+/g);
  const drawn = Object.values(JSON.parse(readFileSync('apps/rstr/src/data/pairings.json', 'utf8')).pairings).flat().flatMap(p => roles.map(r => p[r]).filter(Boolean)), lost = [...new Set(drawn.filter(f => !have.has(key(f))).map(key))]; expect(lost, HOW).toEqual([]);
  expect(faces('manifest').filter(f => !first.has(`fonts/gf/${f.file}`)).concat(faces('all').filter(f => !first.has(`fonts/gf/${f.file}`) && !more.has(`fonts/gf/${f.file}`)))).toEqual([]);
});
