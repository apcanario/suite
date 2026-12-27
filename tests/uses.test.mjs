// What an app imports, read out of the text (tools/uses.mjs), against the parser of the build.
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parseSync } from 'vite';
import { follow, imports } from '../tools/uses.mjs';

test('what is an import and what only looks like one', () => {
  expect(imports(`import a from './a.js'; import './b.css'\nimport type { C } from "../c";\nimport {\n  d,\n} from './d';export*from'./e'; export { f } from './f'; const g = await import('./g'); type H = import('./h').H;`)).toEqual(['./a.js', './b.css', '../c', './d', './e', './f', './g', './h']);
  expect(imports(`// import './a.js'\n/* import './b.js' */ const t = "from './c.js'", u = \`import './d.js'\`, v = x.replace(/['"/*]/g, ''), w = Array.from('./e'), y = 'http://x'; import z from 'preact'; import q from './q';`)).toEqual(['./q']);
});
test('a comment before the path and a plain template are read; a template that is put together is not', () => {
  expect(imports("import(/* @vite-ignore */ './a.js'); import b from /* c */ './b'; import(`./c.js`); import(`./${x}.js`); /* import */ f('./no'); import('./d')")).toEqual(['./a.js', './b', './c.js', './d']);
  const t0 = performance.now(); imports(`from${' '.repeat(50000)}x`); expect(performance.now() - t0, 'ms, a long run of blanks').toBeLessThan(500);
});
test('a file with types alone answers an import too', () => {
  const files = { 'a.ts': "import './t'; import './u.js'; import './v.cjs'; import './w'", 't.d.ts': '', 'u.d.ts': '', 'v.cts': '', 'w.mts': '' }, r = follow(['a.ts'], new Set(Object.keys(files)), f => files[f]); expect(r.lost).toEqual([]); expect(r.more.map(m => m.path)).toEqual(['t.d.ts', 'u.d.ts', 'v.cts', 'w.mts']);
});
test('a file is found with its ending, without it, as a folder, and as the TypeScript behind a .js', () => {
  const files = { 'src/a.ts': "import './b'; import './c'; import './d.js'; import '../lib/e.js?raw'; import './no.js'", 'src/b.tsx': '', 'src/c/index.ts': '', 'src/d.ts': '', 'lib/e.js': "import './f.js'", 'lib/f.js': "import '../src/a.ts'", 'lib/idle.js': '' };
  expect(follow(['src/a.ts'], new Set(Object.keys(files)), f => files[f])).toEqual({ more: [['src/a.ts', 'src/b.tsx'], ['src/a.ts', 'src/c/index.ts'], ['src/a.ts', 'src/d.ts'], ['src/a.ts', 'lib/e.js'], ['lib/e.js', 'lib/f.js']].map(([from, path]) => ({ from, path })), lost: [{ from: 'src/a.ts', path: 'src/no.js' }] });
});
test('in every file of every app it sees what the parser of the build sees', () => {
  const bad = []; let n = 0; for (const [app, { files }] of Object.entries(JSON.parse(readFileSync('apps/lock.json', 'utf8')).apps)) for (const f of files.map(l => `apps/${app}/${l.slice(65)}`)) if (/\.(m|c)?[jt]sx?$/.test(f) && existsSync(f)) {
    const text = readFileSync(f, 'utf8'), { module: m } = parseSync(f, text), seen = new Set(imports(text)); n++;
    for (const path of [...m.staticImports.map(i => i.moduleRequest.value), ...m.staticExports.flatMap(e => e.entries.map(x => x.moduleRequest?.value ?? '')), ...m.dynamicImports.map(d => /^(['"])(.*)\1$/.exec(text.slice(d.moduleRequest.start, d.moduleRequest.end))?.[2] ?? '')]) if (/^\.\.?\//.test(path) && !seen.has(path)) bad.push(`${f}: ${path}`);
  }
  expect(n).toBeGreaterThan(500); expect(bad).toEqual([]);
});
