// The engines of the real apps, as they are, in apps/<name>/, each pinned to one commit in apps/lock.json.
//   node tools/apps.mjs check                 each file is the one of the lock; no file is missing, none is new
//   node tools/apps.mjs take rstr             the newest commit of main
//   node tools/apps.mjs take rstr <commit>    that commit, by its whole name
//   node tools/apps.mjs make rstr             what is made out of a clone of the app: the script of `make` in the lock, which gives the files of `made`
//   node tools/apps.mjs versions              writes apps/versions.json again, after a merge by hand
// `take` in the lock names what the suite uses. What those files import comes along by itself, wherever it is in the app (tools/uses.mjs).
// `take` makes a plain clone in a temporary folder, reads it, and removes it. It never writes to the repo of the app, and runs none of its code;
// `make` does run it.
// It also writes apps/versions.json, which the menu shows. Once an hour tools/sync.mjs takes what is new (docs/sync.md).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { follow } from './uses.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), APPS = join(ROOT, 'apps'), LOCK = join(APPS, 'lock.json'), VERSIONS = join(APPS, 'versions.json');
/** The app itself does not fit any more (exit 3): no accident of the network, so it is not tried again each hour. */
const lost = t => { console.error(t); throw Object.assign(new Error(t), { lost: true }); };
const FROM = process.env.SUITE_APPS_FROM ?? 'https://github.com/'; // another place only in tests/sync.test.mjs
const sum = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const walk = (d, at = '') => existsSync(d) ? readdirSync(d).sort().flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f), `${at}${f}/`) : [`${at}${f}`]) : [];
const [what, app, ref = 'main'] = process.argv.slice(2), lock = JSON.parse(readFileSync(LOCK, 'utf8'));
/** What the menu says of each app: its own version, where it has one, and the short commit. */
const versions = () => JSON.stringify(Object.fromEntries(Object.entries(lock.apps).map(([n, a]) => { const f = join(APPS, n, 'package.json'), v = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).version : ''; return [n, [v, a.commit?.slice(0, 7)].filter(Boolean).join(', ')]; })), null, 1) + '\n';

if (what === 'take' || what === 'make') {
  const one = lock.apps[app], from = what === 'make' ? one?.commit : ref;
  if (!one) throw new Error(`apps/lock.json has no ${app}`);
  const tmp = mkdtempSync(join(tmpdir(), 'suite-')), git = (...a) => execFileSync('git', ['-C', tmp, ...a], { encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, maxBuffer: 1e8 }).trim();
  try {
    git('init', '-q'); git('remote', 'add', 'origin', `${FROM}${one.repo}.git`); git('fetch', '-q', '--depth', '1', 'origin', from); git('checkout', '-q', 'FETCH_HEAD');
    if (what === 'make') { if (one.make) execFileSync(one.make.endsWith('.sh') ? 'sh' : process.execPath, [join(ROOT, one.make), tmp], { cwd: ROOT, stdio: 'inherit' }); } else {
    const commit = git('rev-parse', 'HEAD'), skip = new RegExp(one.leave ?? '^$'), to = join(APPS, app);
    const list = (...a) => git('ls-files', '-z', '--', ...a).split('\0').filter(Boolean), all = new Set(list()), files = list(...one.take).filter(f => !skip.test(f));
    // a folder that moved in the repo of the app must not go silently, and a link could show to a file outside of it
    for (const t of one.take) if (!git('ls-files', '--', t)) lost(`${app} has no ${t} any more: change "take" in apps/lock.json`);
    // before anything is read
    const odd = new Set(git('ls-files', '-s', '-z').split('\0').filter(l => l && !/^100(644|755) /.test(l)).map(l => l.slice(l.indexOf('\t') + 1))), plain = f => { if (odd.has(f)) lost(`${app} has something that is no plain file: ${f}`); return f; }; files.forEach(plain);
    const { more, lost: none } = follow(files, all, f => readFileSync(join(tmp, plain(f)), 'utf8')), out = more.filter(m => skip.test(m.path));
    if (none.length) lost(none.map(({ from, path }) => `${app}: ${from} imports ${path}, and ${app} has no such file`).join('\n'));
    if (out.length) lost(out.map(({ from, path }) => `${app}: ${from} imports ${path}, and "leave" in apps/lock.json keeps it out`).join('\n'));
    files.push(...more.map(m => plain(m.path)));
    rmSync(to, { recursive: true, force: true });
    for (const f of files) { mkdirSync(dirname(join(to, f)), { recursive: true }); cpSync(join(tmp, f), join(to, f)); }
    lock.apps[app] = { ...one, commit, files: files.sort().map(f => `${sum(join(to, f))} ${f}`) };
    writeFileSync(LOCK, JSON.stringify(lock, null, 1) + '\n'); writeFileSync(VERSIONS, versions());
    console.log(`${app}: ${files.length} files of ${one.repo} at ${commit}`);
    }
  } catch (e) { if (!e.lost) throw e; process.exitCode = 3; } finally { rmSync(tmp, { recursive: true, force: true }); }
} else if (what === 'versions') writeFileSync(VERSIONS, versions());
else {
  const bad = [];
  for (const [name, { commit, files: sums }] of Object.entries(lock.apps)) {
    const files = Object.fromEntries((sums ?? []).map(l => [l.slice(65), l.slice(0, 64)]));
    if (!/^[0-9a-f]{40}$/.test(commit ?? '')) { bad.push(`${name}: the lock names no whole commit`); continue; }
    const there = walk(join(APPS, name));
    for (const f of Object.keys(files)) if (!there.includes(f)) bad.push(`apps/${name}/${f}: missing`); else if (sum(join(APPS, name, f)) !== files[f]) bad.push(`apps/${name}/${f}: edited by hand. Change it in the repo of ${name}, then: node tools/apps.mjs take ${name}`);
    for (const { from, path } of follow(there, new Set(there), f => readFileSync(join(APPS, name, f), 'utf8')).lost) bad.push(`apps/${name}/${from}: it imports ${path}, which is not here. Take ${name} again: node tools/apps.mjs take ${name}`);
    for (const f of there) if (!(f in files)) bad.push(`apps/${name}/${f}: not in the lock`);
  }
  for (const d of readdirSync(APPS)) if (d !== 'lock.json' && d !== 'versions.json' && d !== 'README.md' && !lock.apps[d]) bad.push(`apps/${d}: not in the lock`);
  if ((existsSync(VERSIONS) ? readFileSync(VERSIONS, 'utf8') : '') !== versions()) bad.push('apps/versions.json is not that of the lock: node tools/apps.mjs versions');
  console.log(bad.join('\n') || `apps: ${Object.entries(lock.apps).map(([n, a]) => `${n} ${a.commit.slice(0, 7)}, ${a.files.length} files`).join('; ')}: as they came`);
  process.exitCode = bad.length ? 1 : 0;
}
