// The sync (tools/sync.mjs), the whole way: small repos on this disk stand for the apps and for the suite, a small server for the API of GitHub.
import { execFile, execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { AGAIN, body, broken, choose, line, logged, memory, message, round, verdict } from '../tools/sync.mjs';

const A = 'a'.repeat(40), B = 'b'.repeat(40), M = 'c'.repeat(40);
describe('what is decided', () => {
  const run = (id, name, conclusion, status = 'completed') => ({ id, name, conclusion, status, app: { slug: 'x' } });
  test('a commit is green only when a check says so, and the newest run of a name counts', () => {
    expect(verdict([])).toBe('wait'); expect(verdict([run(1, 'gate', 'skipped')])).toBe('wait'); expect(verdict([run(1, 'gate', 'success'), run(2, 'x', null, 'queued')])).toBe('wait');
    expect(verdict([run(1, 'gate', 'success'), run(2, 'x', 'failure')])).toBe('red'); expect(verdict([run(1, 'gate', 'success'), run(2, 'x', 'cancelled')])).toBe('red');
    expect(verdict([run(3, 'guard', 'success'), run(1, 'guard', 'failure'), run(2, 'x', 'skipped')])).toBe('green');
  });
  const red = { commit: A, main: M, was: B, round: 1, at: 0 };
  test('a red take is tried once more later, and then only when something is new', () => {
    expect(round(null, A, M, 1)).toBe(1); expect(round(red, B, M, 1)).toBe(1); expect(round(red, A, B, 1)).toBe(1);
    expect(round(red, A, M, AGAIN)).toBe(0); expect(round(red, A, M, AGAIN + 1)).toBe(2); expect(round({ ...red, round: 2 }, A, M, 9 * AGAIN)).toBe(0);
  });
  test('a red app does not hold up another one, and the apps take turns', () => {
    const f = (app, round) => ({ app, round });
    expect(choose([f('p', 0), f('q', 1)], 0).app).toBe('q'); expect(choose([f('p', 2), f('q', 1)], 0).app).toBe('q'); expect(choose([f('p', 0)], 5)).toBe(null); expect(choose([], 5)).toBe(null);
    expect([0, 1, 2].map(h => choose([f('p', 1), f('q', 1), f('r', 1)], h).app)).toEqual(['p', 'q', 'r']);
  });
  test('an app that was red with this very commit goes last: a red one ends the chain, so the others go before it', () => {
    const old = { app: 'p', round: 1, known: true }, fresh = { app: 'q', round: 1, known: false }; for (const h of [0, 1, 2, 3]) { expect(choose([old, fresh], h).app).toBe('q'); expect(choose([{ ...old, round: 2 }, old], h)).toBe(old); expect(choose([old], h).app).toBe('p'); }
  });
  test('the memory is read back, and only from a commit of the sync', () => {
    const c = message => ({ sha: '1', parents: [{ sha: M }], commit: { message, committer: { date: '2026-01-01T00:00:00Z' } } }), mine = c(message({ app: 'rstr', commit: A, was: B, round: 2 }).trim());
    expect(memory('rstr', mine)).toMatchObject({ commit: A, was: B, round: 2, main: M }); expect(memory('fnt', mine)).toBe(null); expect(memory('rstr', null)).toBe(null); expect(memory('rstr', c(`sync: rstr ${A} and more`))).toBe(null);
  });
  test('a commit of a merged branch was never main', () => {
    const c = (sha, ...p) => ({ sha, parents: p.map(sha => ({ sha })) }); expect(line([c('m', 'x', 'side'), c('side', 'old'), c('x', 'was'), c('was', 'old')], 'was')).toEqual(['m', 'x']); expect(line([c('was', 'old')], 'was')).toEqual([]);
  });
  test('the changelog has one line for each app, in the part that is not released', () => {
    const t = '# Log\n\n## [Unreleased]\n\n## [1.0.0]\n\n### Changed\n- old\n', a = logged(t, 'rstr', A), b = logged(logged(a, 'fnt', A), 'rstr', B);
    expect(a).toBe(`# Log\n\n## [Unreleased]\n\n### Changed\n- rstr is the one of ${A.slice(0, 7)}, taken by the sync.\n\n## [1.0.0]\n\n### Changed\n- old\n`); expect(b.match(/rstr is/g)).toHaveLength(1); expect(b).toContain(`rstr is the one of ${B.slice(0, 7)}`); expect(b).toContain('fnt is'); expect(b.endsWith('\n- old\n')).toBe(true);
  });
  test('the note: what failed, once, and nothing in it calls a person or leaves its block', () => {
    const log = ['fine', '\x1b[31m  ✘  4 tests/page/rstr.mjs:45:3 › rstr › the poster (17.0s)\x1b[0m', '  1) tests/page/rstr.mjs:45:3 › rstr › the poster ───', ' FAIL  tests/known.test.mjs > rstr', "src/a.ts(1,2): error TS2305: no 'x'", ' FAIL  tests/known.test.mjs > rstr', '✓ good'].join('\n'), l = broken(log);
    expect(l).toHaveLength(4); expect(l.join()).toMatch(/the poster.*known\.test.*TS2305/s); expect(broken('one\n\ntwo')).toEqual(['one', 'two']);
    const t = body({ app: 'rstr', repo: 'o/rstr', commit: A, was: B, lines: ['``` @someone', 'x'], run: '' }), [out, block] = t.split('```text'); expect(block.split('```')).toHaveLength(2); expect(block.split('```')[0]).toContain("''' @someone"); expect(out).not.toContain('@'); expect(out).toContain(A); expect(out).toContain(B);
  });
});

test('the workflow: only the job that merges may start another one, and the jobs that run code of an app only read', () => {
  const flow = readFileSync('.github/workflows/sync.yml', 'utf8'), [top, jobs] = flow.split('\njobs:\n'), rights = Object.fromEntries(jobs.split(/^  (?=\w+:\n)/m).filter(j => /^\w+:\n/.test(j)).map(j => [j.slice(0, j.indexOf(':')), [.../^    permissions:\n((?: {6}.*\n)+)/m.exec(j)[1].matchAll(/^ {6}([\w-]+: \w+)/gm)].map(m => m[1])]));
  expect(top).toMatch(/^permissions: \{\}$/m); expect(rights).toEqual({ look: ['contents: read', 'pull-requests: read'], take: ['contents: read'], check: ['contents: read'], merge: ['contents: write', 'pull-requests: write', 'actions: write'], note: ['contents: write', 'pull-requests: write'] });
  expect(readFileSync('.github/workflows/pages.yml', 'utf8'), 'pages.yml can be started').toMatch(/^  workflow_dispatch:/m);
});
test('the workflow: it can be started from a run, and two runs never go at the same time: the next one waits, and stops nothing', () => {
  const flow = readFileSync('.github/workflows/sync.yml', 'utf8'), [top] = flow.split('\njobs:\n'), rule = /^concurrency:\n((?: {2}.*\n)+)/m.exec(top)?.[1].replace(/ #.*/g, '');
  expect(top).toMatch(/^  workflow_dispatch:/m); expect(rule, 'one group for the whole workflow, with a fixed name, so each run is in it').toBe('  group: sync\n  cancel-in-progress: false\n'); expect(flow.match(/concurrency:/g), 'no job has a rule of its own').toHaveLength(1);
});

describe('the whole way', () => {
  const TOP = mkdtempSync(join(tmpdir(), 'sync-')), ME = ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid'], at = (...p) => join(TOP, ...p);
  const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...ME, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = (dir, files, m = 'x') => { for (const [f, t] of Object.entries(files)) { mkdirSync(join(dir, f, '..'), { recursive: true }); writeFileSync(join(dir, f), t); } git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', m); return git(dir, 'rev-parse', 'HEAD'); };
  const repo = (name, files) => { const d = at('repos', `${name}.git`); mkdirSync(d, { recursive: true }); git(d, 'init', '-q', '-b', 'main'); git(d, 'config', 'uploadpack.allowAnySHA1InWant', 'true'); git(d, 'config', 'receive.denyCurrentBranch', 'ignore'); return [d, commit(d, files)]; };
  const suite = at('repos', 'o/suite.git'), bad = new Set(), gone = new Set(), pulls = [], started = [], next = []; let deaf = false, numb = false, mute = false, api, url, one, two, start; const calls = [];
  const log = (d, ref) => { try { return git(d, 'log', '-20', '--format=%H%x00%P%x00%cI%x00%B%x01', ref, '--').split('\x01').filter(x => x.trim()).map(x => { const [sha, p, date, m] = x.trim().split('\0'); return { sha, parents: p.split(' ').filter(Boolean).map(sha => ({ sha })), commit: { message: m.trim(), committer: { date } } }; }); } catch { return null; } };
  function answer(q, u, b) {
    const p = u.pathname, r = /^\/repos\/(o\/\w+)\/(.*)$/.exec(p); if (!r || gone.has(r[1])) return [404, {}]; const d = at('repos', `${r[1]}.git`), rest = r[2]; let m;
    if (rest === 'commits') { const l = log(d, u.searchParams.get('sha')); return l ? [200, l] : [404, {}]; }
    if (m = /^commits\/(\w+)\/check-runs$/.exec(rest)) return [200, { check_runs: [{ id: 1, name: 'gate', status: 'completed', conclusion: bad.has(m[1]) ? 'failure' : 'success' }] }];
    if (/^commits\/\w+\/pulls$/.test(rest)) return [200, []];
    if (rest === 'pulls' && q.method === 'POST') { pulls.push({ number: pulls.length + 1, state: 'open', ...b, head: { ref: b.head, sha: git(d, 'rev-parse', b.head), repo: { full_name: 'o/suite' } }, user: { login: 'github-actions[bot]' } }); return [201, {}]; }
    if (m = /^compare\/(.+)\.\.\.(\w+)$/.exec(rest)) { const is = (a, b) => { try { git(d, 'merge-base', '--is-ancestor', a, b); return true; } catch { return false; } }, a = git(d, 'rev-parse', m[1]); return [200, { status: a === m[2] ? 'identical' : is(a, m[2]) ? 'ahead' : is(m[2], a) ? 'behind' : 'diverged' }]; }
    if (rest === 'actions/workflows/pages.yml/dispatches' && q.method === 'POST') { if (deaf) return [403, {}]; started.push({ ...b, main: git(d, 'rev-parse', 'main') }); return [204, {}]; }
    if (rest === 'actions/workflows/sync.yml/dispatches' && q.method === 'POST') { if (numb) return [403, {}]; next.push({ ...b, main: git(d, 'rev-parse', 'main') }); return [204, {}]; }
    if (rest === 'pulls') return [200, pulls.filter(x => x.state === u.searchParams.get('state') && `o:${x.head.ref}` === u.searchParams.get('head'))];
    if (m = /^pulls\/(\d+)$/.exec(rest)) { if (mute) return [503, {}]; Object.assign(pulls[m[1] - 1], b); return [200, {}]; }
    return [404, {}];
  }
  beforeAll(async () => {
    api = createServer((q, s) => { let t = ''; q.on('data', x => t += x).on('end', () => { calls.push(`${q.method} ${q.url}`); const [code, o] = answer(q, new URL(q.url, 'http://x'), t && JSON.parse(t)); s.writeHead(code).end(JSON.stringify(o)); }); }); await new Promise(r => api.listen(0, '127.0.0.1', r)); url = `http://127.0.0.1:${api.address().port}`;
    let c1, c2; [one, c1] = repo('o/one', { 'src/a.js': '1', 'package.json': '{"version":"1.0.0"}', 'own/tool.sh': 'echo made 1' }); [two, c2] = repo('o/two', { 'src/b.js': '1', 'notes.md': 'n' });
    const app = (r, commit) => ({ repo: r, ...(r === 'o/one' ? { take: ['src', 'package.json'], make: 'tools/make.sh', made: ['public/made.bin'] } : { take: ['src'] }), commit, files: [] });
    repo('o/suite', { 'apps/lock.json': JSON.stringify({ apps: { one: app('o/one', c1), two: app('o/two', c2) } }), 'docs/words.md': 'none', 'docs/CHANGELOG.md': '## [Unreleased]\n', 'public/made.bin': 'made 0\n', 'tools/make.sh': 'sh "$1/own/tool.sh" > public/made.bin', 'tools/words.mjs': "import{readFileSync as r,writeFileSync as w}from'node:fs';w('docs/words.md','words '+r('apps/one/src/a.js')+(process.env.GITHUB_OUTPUT??''))" });
    for (const f of ['tools/apps.mjs', 'tools/uses.mjs']) cpSync(f, join(suite, f)); for (const [n, c] of [['one', c1], ['two', c2]]) execFileSync(process.execPath, ['tools/apps.mjs', 'take', n, c], { cwd: suite, stdio: 'ignore', env: { ...process.env, SUITE_APPS_FROM: `file://${at('repos')}/` } }); start = commit(suite, {}, 'start');
  }, 60000);
  afterAll(() => { api.close(); rmSync(TOP, { recursive: true, force: true }); });

  /** One command in a fresh clone of main, as a job of the workflow. */
  let n = 0; const clone = () => { const d = at(`w${++n}`); git(TOP, 'clone', '-q', `file://${suite}`, d); return d; };
  const sync = (what, env = {}, dir = clone()) => new Promise(done => { const out = at(`out${++n}`); writeFileSync(out, ''); execFile(process.execPath, ['tools/sync.mjs', what], { env: { ...process.env, GH_TOKEN: '', GITHUB_STEP_SUMMARY: '', GITHUB_RUN_ID: '', SYNC_ROOT: dir, GITHUB_API_URL: url, GITHUB_REPOSITORY: 'o/suite', SUITE_APPS_FROM: `file://${at('repos')}/`, GITHUB_OUTPUT: out, ...env } }, (e, text, err) => done({ ok: !e, text: text + err, dir, ...Object.fromEntries(readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; })) })); });
  const take = async l => { const env = { APP: l.app, COMMIT: l.commit, ROUND: l.round, SYNC_DIR: at(`art${++n}`) }, t = await sync('take', env); return { ...t, env: { ...env, SHA: t.sha } }; };
  const main = () => git(suite, 'rev-parse', 'refs/heads/main'), show = (ref, f) => git(suite, 'show', `${ref}:${f}`), has = ref => git(suite, 'for-each-ref', '--format=%(refname)', ref) !== '';

  test('nothing new: it ends, and writes nothing', async () => { calls.length = 0; const l = await sync('look'); expect(l.ok, l.text).toBe(true); expect([l.app, l.commit, l.stale]).toEqual(['', '', '']); expect(main()).toBe(start); expect(calls.filter(c => !c.startsWith('GET'))).toEqual([]); expect(started).toEqual([]); expect(next, 'and starts no other run').toEqual([]); });

  test('green: exactly the commit that was tested goes into main, with the made files', async () => {
    const c = commit(one, { 'src/a.js': '2', 'src/new.js': 'n', 'secret/x': 'no', 'own/tool.sh': 'echo made 2', 'package.json': '{"version":"1.1.0"}' }, '$(touch /tmp/no) `x` @someone'), l = await sync('look'); expect([l.app, l.commit, l.round, l.main]).toEqual(['one', c, '1', start]);
    const t = await take(l); expect(t.ok, t.text).toBe(true); expect(git(t.dir, 'status', '--porcelain')).toBe(''); const m = await sync('merge', t.env); expect(m.ok, m.text).toBe(true); expect(main()).toBe(t.sha); expect(started, 'the site is published once, after the push').toEqual([{ ref: 'main', main: t.sha }]); expect(next, 'one more run looks for the next app, after the push').toEqual([{ ref: 'main', main: t.sha }]);
    expect(show('main', 'apps/one/src/new.js')).toBe('n'); expect(show('main', 'docs/words.md'), 'the made file, and its tool did not see the files of the workflow').toBe('words 2'); expect(show('main', 'public/made.bin')).toBe('made 2'); expect(JSON.parse(show('main', 'apps/versions.json')).one).toBe(`1.1.0, ${c.slice(0, 7)}`); expect(git(suite, 'log', '-1', '--format=%B', 'main')).not.toContain('someone'); expect(git(suite, 'ls-tree', '-r', '--name-only', 'main')).not.toContain('secret'); expect((await sync('look')).app).toBe('');
  });

  test('an app whose newest commit is red: the newest green one; none is green: nothing', async () => {
    const good = commit(two, { 'src/b.js': '2' }), worse = commit(two, { 'src/b.js': 'broken' }); bad.add(worse); expect((await sync('look')).commit).toBe(good); bad.add(good); const l = await sync('look'); expect(l.app).toBe(''); expect(l.text).toMatch(/two: 2 new, none/); bad.delete(good);
  });

  test('red: one note, main stays, no second try each hour, and the other app is not held up', async () => {
    const was = main(), l = await sync('look'); expect(l.app).toBe('two'); const t = await take(l), env = { ...t.env, VERDICT: 'failure', STALE: '' }; writeFileSync(join(t.env.SYNC_DIR, 'check.log'), ' FAIL  tests/two.test.mjs > the sound\n'); expect((await sync('report', env)).ok).toBe(true);
    const w = await sync('note', env); expect(w.ok, w.text).toBe(true); expect(main()).toBe(was); expect(pulls).toHaveLength(1); expect(pulls[0]).toMatchObject({ base: 'main', state: 'open' }); expect(pulls[0].body).toContain('tests/two.test.mjs > the sound'); expect(pulls[0].body).toContain(l.commit); expect(git(suite, 'rev-parse', 'sync/two')).toBe(t.sha);
    const broke = commit(one, { 'own/tool.sh': 'echo half; exit 1' }), t0 = await take({ app: 'one', commit: broke, round: '1' }); expect(t0.ok, t0.text).toBe(true); expect(git(t0.dir, 'show', 'HEAD:public/made.bin'), 'what cannot be made stays as it was').toBe('made 2'); commit(one, { 'own/tool.sh': 'echo made 3' }); bad.add(broke); bad.add(git(one, 'rev-parse', 'HEAD'));
    const again = await sync('look'); expect(again.app).toBe(''); expect(again.text).toMatch(/was red here, and nothing changed/);
    const c = commit(one, { 'src/a.js': '3' }); expect((await sync('look')).commit).toBe(c);
    // the app has something newer: the same note is written again
    bad.clear(); const next = commit(two, { 'src/b.js': '4' }), t2 = await take({ app: 'two', commit: next, round: '1' }), e2 = { ...t2.env, VERDICT: 'failure' }; await sync('report', e2); const w2 = await sync('note', e2); expect(w2.ok, w2.text).toBe(true); expect(pulls).toHaveLength(1); expect(pulls[0].body).toContain(next); expect(git(suite, 'rev-parse', 'sync/two')).toBe(t2.sha);
  });

  test('main moved: nothing is written, and the run is no error', async () => {
    started.length = next.length = 0;
    const l = { app: 'one', commit: git(one, 'rev-parse', 'HEAD'), round: '1' }, t = await take(l), old = clone(), d = clone(), moved = commit(d, { 'README.md': 'hello' }); git(d, 'push', '-q', 'origin', 'main'); const m = await sync('merge', t.env, old); expect(m.ok, m.text).toBe(true); expect(m.text).toMatch(/main moved/); expect(main()).toBe(moved);
    const late = await sync('merge', t.env); expect(late.ok, 'a take on another main is no take').toBe(false); expect(late.text).toMatch(/does not stand on this main/); expect(main()).toBe(moved); expect(started, 'nothing taken, nothing published').toEqual([]); expect(next, 'and no other run').toEqual([]);
  });

  test('a commit with more than the take in it never comes to main', async () => {
    const l = { app: 'one', commit: git(one, 'rev-parse', 'HEAD'), round: '1' }, was = main();
    for (const f of ['tools/apps.mjs', 'docs/CHANGELOG.md', 'apps/one/src/a.js', 'apps/two/src/b.js', '.github/workflows/x.yml', 'apps/lock.json']) {
      const t = await take(l); mkdirSync(join(t.dir, f, '..'), { recursive: true }); appendFileSync(join(t.dir, f), '\n'); git(t.dir, 'add', '-A'); git(t.dir, '-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-q', '--amend', '--no-edit'); git(t.dir, 'update-ref', 'refs/sync/take', 'HEAD'); rmSync(join(t.env.SYNC_DIR, 'take.bundle')); git(t.dir, 'bundle', 'create', '-q', join(t.env.SYNC_DIR, 'take.bundle'), 'refs/sync/take', '^HEAD^');
      const other = await sync('merge', t.env); expect(other.text).toMatch(/not the one that was tested/); const m = await sync('merge', { ...t.env, SHA: git(t.dir, 'rev-parse', 'HEAD') }); expect(m.ok, f).toBe(false); expect(m.text, f).toMatch(/more than the take/); expect(main()).toBe(was);
    }
  }, 60000);

  /** From now on an app has nothing green that is new. */
  const quiet = r => git(r, 'rev-list', '--all').split('\n').forEach(c => bad.add(c));
  const push = (d, ref, ...how) => git(d, 'push', '-q', ...how, 'origin', ref), redTake = async (commit, more = {}) => { const t = await take({ app: 'two', commit, round: '1' }), env = { ...t.env, VERDICT: 'failure', ...more }; if (t.fits === 'true') await sync('report', env); const w = await sync('note', env); expect(w.ok, w.text).toBe(true); return t; };
  test('a person works on the branch, also with an amended commit: the sync leaves it alone', async () => {
    const d = clone(); git(d, 'checkout', '-q', 'sync/two'); writeFileSync(join(d, 'repair.ts'), 'repaired'); git(d, 'add', '-A'); git(d, 'commit', '-q', '--amend', '--no-edit'); push(d, 'sync/two', '-f'); const mine = git(d, 'rev-parse', 'HEAD');
    const next = commit(two, { 'src/b.js': '5' }), l = await sync('look'); expect(l.app).toBe('one'); expect(l.text).toMatch(/a person works on sync\/two/); await redTake(next); expect(git(suite, 'rev-parse', 'sync/two'), 'and a run that was on its way').toBe(mine);
  });

  test('the repair of a person is in main: the note goes, and the next red take is a new note, once', async () => {
    const p = clone(); git(p, 'merge', '-q', '--no-edit', 'origin/sync/two'); push(p, 'main'); const l = await sync('look'); expect(l.stale).toBe('two'); const w = await sync('note', { STALE: l.stale, VERDICT: '' }); expect(w.ok, w.text).toBe(true); expect(pulls[0].state).toBe('closed'); for (const b of ['sync/two', 'sync-seen/two']) expect(has(`refs/heads/${b}`), b).toBe(false); expect((await sync('look')).stale).toBe('');
    // the branch still stands after a squash: nothing on it is lost, so it does not block
    const c = git(two, 'rev-parse', 'HEAD'); quiet(one); await redTake(c); const d = clone(); git(d, 'checkout', '-q', 'sync/two'); const mine = commit(d, { 'more.ts': '1' }, 'other words'); push(d, 'sync/two'); expect((await sync('look')).app).toBe('');
    Object.assign(pulls.at(-1), { state: 'closed', merged_at: 'now' }); pulls.at(-1).head.sha = mine; git(d, 'checkout', '-q', 'main'); git(d, 'merge', '-q', '--squash', 'sync/two'); git(d, 'commit', '-q', '-m', 'squashed'); push(d, 'main');
    const c2 = commit(two, { 'src/b.js': '7' }), l2 = await sync('look'); expect([l2.app, l2.commit, l2.stale]).toEqual(['two', c2, 'two']); await redTake(c2, { STALE: 'two' }); expect(pulls.at(-1)).toMatchObject({ state: 'open' }); expect((await sync('look')).app).toBe(''); expect((await sync('look')).stale).toBe('');
  });

  test('green after red: the note and its branches go by themselves', async () => {
    const t = await take({ app: 'two', commit: git(two, 'rev-parse', 'HEAD'), round: '2' }), m = await sync('merge', t.env); expect(m.ok, m.text).toBe(true); expect(pulls.at(-1).state).toBe('closed'); for (const b of ['sync/two', 'sync-seen/two']) expect(has(`refs/heads/${b}`), b).toBe(false); expect(main()).toBe(t.sha);
  });

  test('the site cannot be published: red, it says what to do also when the note cannot be closed, and the same job once more repairs both', async () => {
    const c = commit(two, { 'src/b.js': '7b' }); await redTake(c); const t = await take({ app: 'two', commit: c, round: '2' }), old = [clone(), clone()]; started.length = next.length = 0; deaf = mute = true; const m = await sync('merge', t.env, old[0]); deaf = mute = false;
    expect(m.ok).toBe(false); expect(m.text).toMatch(/not published\. Start pages\.yml by hand/); expect(main()).toBe(t.sha); expect(started).toEqual([]); expect(next, 'the next run does not need the site').toHaveLength(1);
    const again = await sync('merge', t.env, old[1]); expect(again.ok, again.text).toBe(true); expect(main()).toBe(t.sha); expect(started).toEqual([{ ref: 'main', main: t.sha }]); expect(pulls.at(-1).state).toBe('closed'); expect(has('refs/heads/sync/two')).toBe(false);
  });

  test('only what was main of the app is taken: not the commit of a branch, while its merge is red', async () => {
    git(two, 'checkout', '-q', '-b', 'side', 'HEAD~1'); const side = commit(two, { 'src/side.js': 's' }); git(two, 'checkout', '-q', 'main'); git(two, 'merge', '-q', '--no-edit', 'side'); bad.add(git(two, 'rev-parse', 'HEAD')); const l = await sync('look'); expect(l.commit).not.toBe(side); expect(l.app).toBe('');
  });

  test('a file that .gitignore names comes along, and `place` gives the tested commit in a clean checkout', async () => {
    const d = clone(); commit(d, { '.gitignore': 'dist/\n' }); push(d, 'main'); const c = commit(two, { 'src/dist/x.js': 'x' }), t = await take({ app: 'two', commit: c, round: '1' }), at2 = clone(), p = await sync('place', t.env, at2); expect(p.ok, p.text).toBe(true); expect(git(at2, 'rev-parse', 'HEAD')).toBe(t.sha); expect(readFileSync(join(at2, 'apps/two/src/dist/x.js'), 'utf8')).toBe('x'); expect(execFileSync(process.execPath, ['tools/apps.mjs', 'check'], { cwd: at2, encoding: 'utf8' })).toMatch(/as they came/); expect((await sync('merge', t.env)).ok).toBe(true); expect(main()).toBe(t.sha);
  });

  /** The runs as GitHub makes them: the one of the hour, then one for each start. `red` is a commit whose check is red. Gives the app of each run. */
  const chain = async red => {
    const took = []; started.length = next.length = 0;
    while (took.length < 1 + next.length) { if (took.length > 8) throw new Error(`no end: ${took}`); const l = await sync('look'); expect(l.ok, l.text).toBe(true); took.push(l.app); if (!l.app) continue; if (l.commit === red) { await redTake(red, { STALE: l.stale }); continue; } const m = await sync('merge', (await take(l)).env); expect(m.ok, m.text).toBe(true); }
    return took;
  };
  test('more than one app waits: each take starts one more run, and the run that finds nothing new is the last', async () => {
    commit(one, { 'src/a.js': '20' }); commit(two, { 'src/b.js': '20' }); const took = await chain(); expect([...took].sort()).toEqual(['', 'one', 'two']); expect(took.at(-1)).toBe(''); expect(next).toHaveLength(2); expect(started, 'each take is published').toHaveLength(2); expect(show('main', 'apps/one/src/a.js') + show('main', 'apps/two/src/b.js')).toBe('2020'); expect(await chain()).toEqual(['']); expect(next).toEqual([]);
  });
  test('a red app starts no run: it is tried once more on the new main, after the others, and the chain ends', async () => {
    const red = commit(two, { 'src/b.js': 'red' }); expect(await chain(red)).toEqual(['two']); expect([next, started]).toEqual([[], []]);
    // main moves, so the red one has its one more try: at no hour does it go before the other app, or it would end the chain there
    const d = clone(); commit(d, { 'README.md': 'main moved' }); push(d, 'main'); expect((await sync('look')).app).toBe('two'); commit(one, { 'src/a.js': '21' });
    for (const h of [0, 1]) expect((await sync('look', { NODE_OPTIONS: `--import=data:text/javascript,Date.prototype.getUTCHours=()=>${h}` })).app, `hour ${h}`).toBe('one');
    expect(await chain(red)).toEqual(['one', 'two']); expect(next).toHaveLength(1); expect(await chain(red), 'and the next hour does not try it again').toEqual(['']);
    commit(two, { 'src/b.js': '21' }); expect(await chain(red)).toEqual(['two', '']); expect(pulls.at(-1).state).toBe('closed');
  });
  test('the next run cannot be started: the take stays, the site is published, the run is red and says so; the same job once more repairs it, also later', async () => {
    const t = await take({ app: 'two', commit: commit(two, { 'src/b.js': '22' }), round: '1' }), old = [clone(), clone(), clone(), clone()]; started.length = next.length = 0;
    numb = true; const m = await sync('merge', t.env, old[0]); expect(m.ok).toBe(false); expect(m.text).toMatch(/next run is not started/); expect(m.text).not.toMatch(/not published/); expect(main()).toBe(t.sha); expect(started).toEqual([{ ref: 'main', main: t.sha }]); expect(next).toEqual([]);
    deaf = true; const both = await sync('merge', t.env, old[1]); numb = deaf = false; expect(both.ok).toBe(false); expect(both.text).toMatch(/not published/); expect(both.text).toMatch(/next run is not started/);
    const again = await sync('merge', t.env, old[2]); expect(again.ok, again.text).toBe(true); expect(main()).toBe(t.sha); expect(next).toEqual([{ ref: 'main', main: t.sha }]);
    const d = clone(), moved = commit(d, { 'README.md': 'later' }); push(d, 'main'); const late = await sync('merge', t.env, old[3]); expect(late.ok, late.text).toBe(true); expect(main(), 'main went on: nothing is put back').toBe(moved); expect(next).toHaveLength(1);
  });

  /** apps.mjs check in a clone, as `npm test` runs it. */
  const checked = dir => { try { return [0, execFileSync(process.execPath, ['tools/apps.mjs', 'check'], { cwd: dir, encoding: 'utf8' })]; } catch (e) { return [e.status, e.stdout]; } };
  test('an app begins to use one more file, outside of what `take` names: it comes along with what it imports itself, and nothing else', async () => {
    commit(two, { 'src/b.js': "import { n } from '../lib/more.js';", 'lib/more.js': "// import './idle.js'\nexport { n } from './deep';", 'lib/deep.js': 'export const n = 1;', 'lib/idle.js': '0' });
    const l = await sync('look'); expect(l.app).toBe('two'); const t = await take(l); expect(t.fits, t.text).toBe('true'); const has = f => existsSync(join(t.dir, 'apps/two', f)); expect({ more: has('lib/more.js'), deep: has('lib/deep.js'), idle: has('lib/idle.js') }).toEqual({ more: true, deep: true, idle: false });
    const m = await sync('merge', t.env); expect(m.ok, m.text).toBe(true); expect(main()).toBe(t.sha); expect(checked(clone())[0]).toBe(0);
    // a copy that lacks it says which file needs it, also when the lock does not name it
    const d = clone(), f = join(d, 'apps/lock.json'), lock = JSON.parse(readFileSync(f, 'utf8')); rmSync(join(d, 'apps/two/lib/more.js')); lock.apps.two.files = lock.apps.two.files.filter(x => !x.endsWith(' lib/more.js')); writeFileSync(f, JSON.stringify(lock, null, 1) + '\n'); const [code, text] = checked(d); expect(code).toBe(1); expect(text).toContain('apps/two/src/b.js: it imports lib/more.js'); expect(broken(text), 'and the note shows it').toHaveLength(1);
    // the app uses it no longer: it goes again
    commit(two, { 'src/b.js': 'alone' }); const t2 = await take(await sync('look')); expect(existsSync(join(t2.dir, 'apps/two/lib'))).toBe(false); expect((await sync('merge', t2.env)).ok).toBe(true);
  });
  test('an app imports a file that it does not have, or that the lock keeps out: red, and the note names the file and the app', async () => {
    const was = main(), t = await redTake(commit(two, { 'src/b.js': "import '../lib/gone.js';" })); expect(t.fits, t.text).toBe('false'); expect(main()).toBe(was); expect(pulls.at(-1).state).toBe('open'); expect(pulls.at(-1).body).toContain('two: src/b.js imports lib/gone.js, and two has no such file');
    const d = clone(), f = join(d, 'apps/lock.json'), lock = JSON.parse(readFileSync(f, 'utf8')); lock.apps.two.leave = '^lib/'; writeFileSync(f, JSON.stringify(lock, null, 1) + '\n'); commit(two, { 'src/b.js': "import '../lib/more.js';" });
    let e; try { execFileSync(process.execPath, ['tools/apps.mjs', 'take', 'two'], { cwd: d, encoding: 'utf8', stdio: 'pipe', env: { ...process.env, SUITE_APPS_FROM: `file://${at('repos')}/` } }); } catch (x) { e = x; } expect(e?.status).toBe(3); expect(e.stderr).toContain('two: src/b.js imports lib/more.js, and "leave" in apps/lock.json keeps it out'); expect(git(d, 'status', '--porcelain'), 'nothing was taken').toBe('M apps/lock.json');
    // a link is no plain file: it is refused and never read, also one that points nowhere and one that an import leads to
    for (const [link, text] of [['src/l.js', '29'], ['lib/l.js', "import '../lib/l.js';"]]) { symlinkSync('../nowhere.js', join(two, link)); const t = await redTake(commit(two, { 'src/b.js': text })); expect(t.fits, t.text).toBe('false'); expect(pulls.at(-1).body).toContain(`two has something that is no plain file: ${link}`); rmSync(join(two, link)); }
    const m = await sync('merge', (await take({ app: 'two', commit: commit(two, { 'src/b.js': '30' }), round: '1' })).env); expect(m.ok, m.text).toBe(true); expect(pulls.at(-1).state).toBe('closed');
  });

  test('main refuses the push: one note, and not the whole check again each hour', async () => {
    const hook = join(suite, '.git/hooks/pre-receive'); mkdirSync(join(hook, '..'), { recursive: true }); writeFileSync(hook, '#!/bin/sh\nwhile read a b ref; do [ "$ref" != refs/heads/main ] || { echo "a rule protects main" >&2; exit 1; }; done\n', { mode: 0o755 });
    started.length = next.length = 0; const was = main(), c = commit(two, { 'src/b.js': '8' }), t = await take({ app: 'two', commit: c, round: '1' }), m = await sync('merge', t.env); expect(m.ok).toBe(false); expect(main()).toBe(was); expect(started).toEqual([]); expect(next).toEqual([]); expect(pulls.at(-1)).toMatchObject({ state: 'open' }); expect(pulls.at(-1).body).toMatch(/a rule protects main/); expect((await sync('look')).app).toBe(''); rmSync(hook);
  });

  test('a repo that cannot be read says so; one that lost a folder gets its note, once', async () => {
    gone.add('o/two'); const c = commit(one, { 'src/a.js': '6' }), l = await sync('look'); expect(l.commit).toBe(c); expect(l.text).toMatch(/o\/two cannot be read/); gone.clear();
    bad.add(c); git(two, 'mv', 'src', 'code'); const lost = commit(two, {}), was = main(), t = await redTake(lost); expect(t.fits).toBe('false'); expect(main()).toBe(was); expect(pulls.at(-1).body).toMatch(/two has no longer all/); expect((await sync('look')).app).toBe(''); expect((await sync('merge', t.env)).ok).toBe(false);
  });
}, 120000);
