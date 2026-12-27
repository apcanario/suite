// Which files a file of an app imports, by the text alone: apps.mjs runs where no package is installed, and it runs no code of an app.
// It sees `import`, `export ... from` and `import()` with a plain path that begins with a dot. It does not see a path that is put together or that
// begins in another way (`/`, `#`, a name of its own), `require`, `new URL(...)`, `import.meta.glob`, or what a style sheet loads: such a file must be
// under a name of `take`. Known limit: an import that is only text, in a template inside a template, counts as one.
import { posix } from 'node:path';

const CODE = /\.(m|c)?[jt]sx?$/, ENDS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json', '.mts', '.cts', '.d.ts', '/index.ts', '/index.tsx', '/index.js', '/index.d.ts'];
// What is no import comes with it, so that a comment, a string or a pattern with the same words is passed over as a whole
const GAP = String.raw`\s{0,200}(?:\/\*(?:(?!\*\/)[\s\S])*\*\/\s{0,200}){0,3}`; // blanks and comments
const PARTS = new RegExp(/\/\*[\s\S]*?\*\/|\/\/.*|(?<![.\w$#])(?:from|import)GAP\(?GAP(['"`])(\.{1,2}\/(?:(?!\$\{)[^'"`\n])*)\1|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`|(?=\/)(?<=(?:[=(,:;!&|?{}[>\n]|\breturn)\s*)\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//.source.replaceAll('GAP', GAP), 'g');
/** The paths as they stand in the text. */
export const imports = text => [...text.matchAll(PARTS)].flatMap(m => m[2] ? [m[2]] : []);
/** The file of a path, out of all that are there: with its ending, without it, as a folder, or `.js` for a file in TypeScript. Null: there is none. */
function find(from, path, there) {
  const p = posix.join(posix.dirname(from), path.replace(/[?#].*$/, '')).replace(/\/$/, '');
  return [p, ...ENDS.map(e => p + e), p.replace(/\.([mc]?)js(x?)$/, '.$1ts$2'), p.replace(/\.([mc]?)js$/, '.d.$1ts')].find(f => there.has(f)) ?? null;
}
/** All that `files` import, and what those import. `there`: every file that can be had; `read` gives the text of one.
 *  `more`: files that are not in `files`, each with one that imports it; `lost`: an import with no file behind it. */
export function follow(files, there, read) {
  const all = new Set(files), more = [], lost = [];
  for (const from of all) if (CODE.test(from)) for (const path of imports(read(from))) {
    const at = find(from, path, there); if (!at) lost.push({ from, path: posix.join(posix.dirname(from), path) }); else if (!all.has(at)) { all.add(at); more.push({ from, path: at }); }
  }
  return { more, lost };
}
