// The names stand in one place, and the home page, the title, the manifest and each app show them. The home page itself: tests/page/home.mjs.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MIRRORS } from './mirrors/index.ts';
import { APPS, NAME, SHORT } from './names.ts';

const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the product is Kuro Suite, in the title, the meta tags, the manifest and the privacy page', () => {
  expect([NAME, SHORT]).toEqual(['Kuro Suite', 'Kuro']); const page = read('index.html'), m = JSON.parse(read('public/manifest.webmanifest'));
  expect(page).toContain('<title>Kuro Suite</title>'); for (const [k, v] of [['name="application-name"', NAME], ['name="apple-mobile-web-app-title"', SHORT], ['property="og:title"', NAME]]) expect(page).toContain(`<meta ${k} content="${v}">`);
  expect([m.name, m.short_name]).toEqual(['Kuro Suite', 'Kuro']); expect(read('public/privacy.html')).toContain('<title>Kuro Suite: privacy policy</title>');
});

test('each app has its name in capitals, and its id is the one of before: the storage and the address go by it', () => {
  expect(APPS).toEqual({ rstr: 'KS RSTR', fnt: 'KS FNT', esc: 'KS ESC', rdr: 'KS RDR', grv: 'KS GRV', vdo: 'KS VDO' });
  expect(MIRRORS.map(m => [m.id, m.name])).toEqual(['rstr', 'fnt', 'esc', 'rdr', 'grv', 'vdo'].map(id => [id, APPS[id as keyof typeof APPS]]));
});
