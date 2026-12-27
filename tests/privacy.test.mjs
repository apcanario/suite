// The promise on the privacy page, in the words that the owner approved on 27 December 2026. They change only with a yes of the owner.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

const at = f => new URL(`../${f}`, import.meta.url), read = f => readFileSync(at(f), 'utf8'), page = read('public/privacy.html');
/** The page as its headings, each with the text of its paragraphs. */
const parts = Object.fromEntries(page.split('<h2>').slice(1).map(p => [p.slice(0, p.indexOf('</h2>')), [...p.matchAll(/<p>([^]*?)<\/p>/g)].map(m => m[1])]));

test('the promise stands word for word under what the app collects, and Changes and Copyright under it', () => {
  expect(parts['What I collect']).toEqual([
    'Nothing. There is no account and no sign-in. The app has no ads, no analytics, no tracking and no crash reports, and it sends me nothing.',
    'I will never gather your data. I will never use this app, or anything that you make with it, to train AI or large language models. This holds for everything that I publish.',
  ]);
  expect(parts.Changes).toEqual(['That promise does not change. If another part of this page changes, the new text comes to this address with a new date.']);
  expect(parts.Copyright).toEqual(['All rights reserved. You may not use my work, or any part of it, to train, test or improve AI or machine learning models, and you may not mine it for text and data. This reserves my rights under Article 4(3) of Directive (EU) 2019/790. Parts that come with their own licence keep it.']);
  expect(Object.keys(parts).slice(-3)).toEqual(['Changes', 'Copyright', 'Contact']);
  expect(page).toContain('<p class="muted">Last updated 27 December 2026</p>');
});

test('each page that the suite publishes reserves its text and data in its head', () => {
  const pages = ['index.html', ...readdirSync(at('public'), { recursive: true }).filter(f => f.endsWith('.html')).map(f => `public/${f}`)]; // dist/suite.html is made from index.html
  expect(pages).toContain('public/privacy.html');
  for (const f of pages) expect(read(f).split('</head>')[0], f).toContain('<meta name="tdm-reservation" content="1">');
});
