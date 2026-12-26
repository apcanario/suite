// The names stand in one place, and the home page, the title, the manifest and each app show them. The home page itself: tests/page/home.mjs.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MIRRORS } from '../src/mirrors/index.ts';
import { APPS, NAME, SHORT } from '../src/names.ts';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the product is kuro suite, in the title, the meta tags, the manifest and the privacy page', () => {
  expect([NAME, SHORT]).toEqual(['kuro suite', 'kuro']); const page = read('index.html'), m = JSON.parse(read('public/manifest.webmanifest'));
  expect(page).toContain('<title>kuro suite</title>'); for (const [k, v] of [['name="application-name"', NAME], ['name="apple-mobile-web-app-title"', SHORT], ['property="og:title"', NAME]]) expect(page).toContain(`<meta ${k} content="${v}">`);
  expect([m.name, m.short_name]).toEqual(['kuro suite', 'kuro']); expect(read('public/privacy.html')).toContain('<title>kuro suite: privacy policy</title>');
});

test('the icon: every file is there in its size, made from one drawing, and the maskable one has its own', () => {
  const size = f => { const b = readFileSync(new URL(`../${f}`, import.meta.url)); expect(b.subarray(1, 4).toString(), f).toBe('PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }, m = JSON.parse(read('public/manifest.webmanifest'));
  expect(m.icons.map(i => [i.src, i.sizes, i.purpose])).toEqual([['icon-192.png', '192x192', undefined], ['icon-512.png', '512x512', undefined], ['icon-maskable-512.png', '512x512', 'maskable']]);
  for (const i of m.icons) expect(size(`public/${i.src}`).join('x'), i.src).toBe(i.sizes); expect(size('docs/play/icon-512.png')).toEqual([512, 512]);
  const drawing = f => read(f).match(/<path[^]*(?=<\/g>|<\/svg>)/)[0].replace('</g>', ''); expect(read('public/icon.svg').match(/<circle/g)).toHaveLength(6); expect(drawing('public/icon-maskable.svg')).toBe(drawing('public/icon.svg'));
  for (const f of ['/icon.svg', '/icon-192.png']) expect(read('index.html')).toContain(`href="${f}"`); expect([m.start_url, m.scope, m.id]).toEqual(['./', './', undefined]);
});

test('each app has its name in small letters, and its id is the one of before: the storage and the address go by it', () => {
  expect(APPS).toEqual({ rstr: 'rstr', fnt: 'fnt', esc: 'esc', rdr: 'rdr', grv: 'grv', vdo: 'vdo' });
  expect(MIRRORS.map(m => [m.id, m.name])).toEqual(['rstr', 'fnt', 'esc', 'rdr', 'grv', 'vdo'].map(id => [id, APPS[id]]));
});
