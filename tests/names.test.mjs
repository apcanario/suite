// The names stand in one place, and the home page, the title, the manifest and each app show them. The home page itself: tests/page/home.mjs.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MIRRORS } from '../src/mirrors/index.ts';
import { APPS, NAME, PERIOD, SHORT, titled } from '../src/names.ts';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the product is kuro suite, in the title, the meta tags, the manifest and the privacy page', () => {
  expect([NAME, SHORT]).toEqual(['kuro suite', 'kuro']); const page = read('index.html'), m = JSON.parse(read('public/manifest.webmanifest'));
  expect(page).toContain('<title>kuro suite</title>'); for (const [k, v] of [['name="application-name"', NAME], ['name="apple-mobile-web-app-title"', SHORT], ['property="og:title"', NAME]]) expect(page).toContain(`<meta ${k} content="${v}">`);
  expect([m.name, m.short_name]).toEqual(['kuro suite', 'kuro']); expect(read('public/privacy.html')).toContain('<title>kuro suite: privacy policy</title>');
});

test('each app has its name in small letters, and its id is the one of before: the storage and the address go by it', () => {
  expect(APPS).toEqual({ rstr: 'rstr', fnt: 'fnt', esc: 'esc', rdr: 'rdr', grv: 'grv', vdo: 'vdo' });
  expect(titled('rdr')).toBe(PERIOD ? 'rdr.' : 'rdr');
  expect(MIRRORS.map(m => [m.id, m.name])).toEqual(['rstr', 'fnt', 'esc', 'rdr', 'grv', 'vdo'].map(id => [id, APPS[id]]));
});
