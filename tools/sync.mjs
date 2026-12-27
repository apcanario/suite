// Takes what is new in the apps, one app in a run; a run that took one starts the next (docs/sync.md). The workflow .github/workflows/sync.yml calls it, each command in a job of its own:
//   look     which app has a newer commit whose own checks are green                       a token that reads
//   take     that commit in apps/, the made files, all as one commit on main; a bundle      no token: here code of the apps runs
//   place    puts that commit, proved, into a clean checkout, for the check                 no token: the check runs code of the apps
//   report   what broke, out of the output of the check                                     no token
//   merge    makes the take again, compares, puts that same commit on main, starts pages.yml and the next run  a token that writes; no code of an app runs
//   note     the one pull request of an app that is red; closes one that is no longer true  the same
// The branch sync/<app> has the red take, for a person to repair. sync-seen/<app> is the memory of the sync: nobody works there.
// Nothing that an app wrote (a message, the name of a branch, the output of a test) goes into a shell or decides what is written where.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = process.env.SYNC_ROOT ?? fileURLToPath(new URL('..', import.meta.url)), API = process.env.GITHUB_API_URL ?? 'https://api.github.com', SELF = process.env.GITHUB_REPOSITORY ?? '';
const HEX = /^[0-9a-f]{40}$/, BOT = ['github-actions[bot]', '41898282+github-actions[bot]@users.noreply.github.com'];
/** A red take is tried once more after this time: a slow machine is not the fault of an app. */
export const AGAIN = 6 * 3600e3;

// ---- what is decided, with no network: tests/sync.test.mjs ----

/** What the checks of a commit say: 'green', 'red', or 'wait' (one still runs, or there is none). Only the newest run of each name counts:
 *  a check that was red and ran again, for example after a label, is a new run with the same name. */
export function verdict(runs) {
  const last = new Map();
  for (const r of runs) { const k = `${r.app?.slug} ${r.name}`, was = last.get(k); if (!was || r.id > was.id) last.set(k, r); }
  const all = [...last.values()], ok = ['success', 'neutral', 'skipped'];
  if (all.some(r => r.status === 'completed' && !ok.includes(r.conclusion))) return 'red';
  return all.some(r => r.status !== 'completed') || !all.some(r => r.conclusion === 'success') ? 'wait' : 'green';
}
export const title = (app, commit) => `sync: ${app} ${commit}`;
export const message = ({ app, commit, was, round }) => `${title(app, commit)}\n\nWas: ${was}\nTry: ${round}\n`;
/** The red take that sync-seen/<app> remembers, out of its commit. */
export function memory(app, c) {
  const m = c && /^sync: ([a-z0-9-]+) ([0-9a-f]{40})\n\nWas: ([0-9a-f]{40})\nTry: (\d)\n*$/.exec(c.commit.message);
  return m && m[1] === app ? { commit: m[2], was: m[3], round: +m[4], main: c.parents[0]?.sha, at: Date.parse(c.commit.committer.date), sha: c.sha } : null;
}
/** Which try this is, or 0: this commit was red on this main, and nothing is new. */
export function round(red, commit, main, now) {
  if (!red || red.commit !== commit || red.main !== main) return 1;
  return red.round < 2 && now - red.at > AGAIN ? red.round + 1 : 0;
}
/** What main of an app was, the newest first, down to `was`. The API also lists the commits of merged branches: those were never main. */
export function line(commits, was) {
  const by = new Map(commits.map(c => [c.sha, c])), out = []; let c = commits[0];
  while (c && c.sha !== was) { out.push(c.sha); c = by.get(c.parents[0]?.sha); }
  return out;
}
/** One app in a run. The apps take turns by the hour, so a busy one holds up nobody. One that was red with this very commit (`known`) goes after the
 *  others: a red run starts no other run, so it would end the chain before them. */
export function choose(found, hour) {
  const n = found.length, turn = found.map((_, i) => found[(i + hour) % n]).filter(f => f.round);
  return turn.find(f => f.round === 1 && !f.known) ?? turn.find(f => f.round === 1) ?? turn[0] ?? null;
}
const plain = t => t.replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '');
/** The changelog with one line for what the sync took: an app has one place in it, with its newest commit. */
export function logged(text, app, commit) {
  const at = text.indexOf('## [Unreleased]'), to = text.indexOf('\n## ', at + 1), end = to < 0 ? text.length : to; if (at < 0) throw new Error('docs/CHANGELOG.md has no [Unreleased]');
  let part = text.slice(at, end); const line = `- ${app} is the one of ${commit.slice(0, 7)}, taken by the sync.`, old = new RegExp(`^- ${app} is the one of [0-9a-f]{7}, taken by the sync\\.$`, 'm');
  if (old.test(part)) part = part.replace(old, line); else if (part.includes('\n### Changed\n')) part = part.replace('\n### Changed\n', `\n### Changed\n${line}\n`); else part = `${part.trimEnd()}\n\n### Changed\n${line}\n`;
  return text.slice(0, at) + part + text.slice(end);
}
const clean = t => plain(t).replace(/[^\x20-\x7e\u00a0-\u024f\u2010-\u2027]/g, ' ').replace(/`/g, "'").trimEnd().slice(0, 220);
/** The lines of the output that say what failed. */
export function broken(log) {
  const lines = log.split('\n').map(plain), hit = lines.filter(l => /^\s*(FAIL|✘|×|x)\s+\S|^\s*\d+\) \S*tests\/|: error TS\d+|^(apps|lib|engines)\/\S+: |^\W*\w+: (new in|gone from|not on|both known) |docs\/words\.md is old|^\s*(Assertion|Type|Reference|Syntax)?Error: /.test(l)).map(l => clean(l).trim().replace(/ \(\d+(\.\d+)?(ms|s|m)\)$/, ''));
  const one = [...new Set(hit)]; return one.length ? [...one.slice(0, 25), ...(one.length > 25 ? [`and ${one.length - 25} more`] : [])] : lines.map(clean).filter(l => l.trim()).slice(-15);
}
/** The text of the pull request. What a test printed stands in a block of code: there no name calls a person, and no word closes anything. */
export function body({ app, repo, commit, was, lines, run }) {
  return [`The suite did not take the new version of ${app}. The suite still has the old one, and it works.`, '',
    `- App: ${app} (${repo})`, `- In the suite: \`${was}\``, `- New, and it does not fit yet: \`${commit}\``, `- What changed: https://github.com/${repo}/compare/${was}...${commit}`, ...(run ? [`- The whole output: ${run}`] : []), '',
    'What broke:', '', '```text', ...lines.map(clean), '```', '',
    `What to do: this branch has the new version. Repair the mirror here (\`src/mirrors/${app}/\`), or repair ${app} in its own repo: the next hour takes that by itself. \`docs/sync.md\` says how. This page is written again when something changes.`, ''].join('\n');
}

// ---- git, the API, and the files between the jobs ----

const env = () => ({ ...process.env, GIT_TERMINAL_PROMPT: '0' });
const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', env: env(), maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
/** git with the token of the job. It is in the environment of this one call: never in an argument, in the config or in a file. */
const sign = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: process.env.GH_TOKEN ? { ...env(), GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `http.${process.env.GITHUB_SERVER_URL ?? 'https://github.com'}/.extraheader`, GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${process.env.GH_TOKEN}`).toString('base64')}` } : env() }).trim();
async function api(path, how = {}) {
  const r = await fetch(API + path, { ...how, headers: { accept: 'application/vnd.github+json', 'user-agent': 'suite-sync', ...(process.env.GH_TOKEN ? { authorization: `Bearer ${process.env.GH_TOKEN}` } : {}) }, ...(how.body ? { body: JSON.stringify(how.body) } : {}) });
  if (!r.ok) throw Object.assign(new Error(`${how.method ?? 'GET'} ${path}: ${r.status} ${clean((await r.text()).replace(/\s+/g, ' '))}`), { status: r.status });
  return r.status === 204 ? null : r.json();
}
const lockAt = ref => JSON.parse(git('show', `${ref}:apps/lock.json`)).apps;
const put = (file, o) => { if (process.env[file]) appendFileSync(process.env[file], typeof o === 'string' ? `${o}\n` : Object.entries(o).map(([k, v]) => `${k}=${v}\n`).join('')); };
const say = t => { console.log(t); put('GITHUB_STEP_SUMMARY', `- ${t}`); };
/** The app and the commit of this run. They come from `look`, through the environment, and are looked at again in each job. */
function job() {
  const { APP: app = '', COMMIT: commit = '', ROUND: round = '1', SYNC_DIR: dir } = process.env, one = lockAt('HEAD')[app];
  if (!one || !HEX.test(commit) || !/^[12]$/.test(round) || !dir) throw new Error('APP, COMMIT, ROUND or SYNC_DIR is not right');
  return { app, commit, round: +round, dir, repo: one.repo, was: one.commit };
}

/** The runs of a commit, and those of the pull request that it came from: a repo can check only there. */
async function checksOf(repo, sha) {
  const of = async c => (await api(`/repos/${repo}/commits/${c}/check-runs?per_page=100`)).check_runs, own = await of(sha);
  if (verdict(own) === 'red') return 'red'; if (own.some(r => r.status !== 'completed')) return 'wait';
  const pr = (await api(`/repos/${repo}/commits/${sha}/pulls?per_page=10`)).find(p => p.merged_at && p.merge_commit_sha === sha);
  return verdict(pr ? await of(pr.head.sha) : own);
}
/** The newest commit of main, after the one of the lock, whose checks are green. */
async function newest(app, { repo, commit: was }) {
  const fresh = line(await api(`/repos/${repo}/commits?sha=main&per_page=100`), was).filter(c => HEX.test(c)); if (!fresh.length) return { app, say: `${app}: nothing new` };
  for (const c of fresh.slice(0, 5)) if (await checksOf(repo, c) === 'green') {
    if ((await api(`/repos/${repo}/compare/${was}...${c}`)).status !== 'ahead') return { app, say: `${app}: ${c.slice(0, 7)} does not come after the one of the suite. Is its history another one? Take it by hand` };
    return { app, commit: c };
  }
  return { app, say: `${app}: ${fresh.length} new, none of the newest has green checks. The next run looks again` };
}
const tip = async branch => { try { return (await api(`/repos/${SELF}/commits?sha=${branch}&per_page=1`))[0] ?? null; } catch (e) { if (e.status === 404 || e.status === 422) return null; throw e; } };
const pullsOf = async (app, state) => (await api(`/repos/${SELF}/pulls?state=${state}&per_page=100&head=${encodeURIComponent(`${SELF.split('/')[0]}:sync/${app}`)}`)).filter(p => p.head.repo?.full_name === SELF);
const openOf = async app => (await pullsOf(app, 'open')).find(p => p.user.login === BOT[0]) ?? null;
/** What stands on GitHub for an app: the memory, the head of its branch, and whether the sync may write or delete that branch. It may not while
 *  something of a person is on it that is not in main. An amended commit is another commit, so that is seen too. */
async function stateOf(app) {
  const red = memory(app, await tip(`sync-seen/${app}`)), there = (await tip(`sync/${app}`))?.sha ?? '';
  const free = !there || there === red?.sha || ['behind', 'identical'].includes((await api(`/repos/${SELF}/compare/main...${there}`)).status) || (await pullsOf(app, 'closed')).some(p => p.merged_at && p.head.sha === there);
  return { red, there, free };
}

async function look() {
  const main = git('rev-parse', 'HEAD'), lock = lockAt('HEAD'), found = [], stale = [];
  for (const [app, one] of Object.entries(lock)) {
    const { red, free } = await stateOf(app); if (!free) { say(`${app}: a person works on sync/${app}, the sync waits for it`); continue; }
    if (red && red.was !== one.commit) stale.push(app);
    try { const f = await newest(app, one); if (!f.commit) { say(f.say); continue; } const n = round(red, f.commit, main, Date.now()); if (!n) say(`${app}: ${f.commit.slice(0, 7)} was red here, and nothing changed since`); found.push({ ...f, round: n, known: red?.commit === f.commit }); }
    // one repo that cannot be read, or that answers badly, does not hold up the others
    catch (e) { console.log(`::warning title=sync::${app} cannot be read (${e.status ?? 'no answer'})`); say(`${app}: ${one.repo} cannot be read. ${e.status === 404 ? 'Is it private?' : clean(String(e.message))}`); }
  }
  const go = choose(found, new Date().getUTCHours()); if (go) say(`${go.app}: takes ${go.commit}`);
  put('GITHUB_OUTPUT', { main, app: go?.app ?? '', commit: go?.commit ?? '', round: go?.round ?? '', stale: stale.join(' ') });
}

/** A tool of this repo. It does not get the files that speak to the workflow: words.mjs loads the mirrors, and so code of the apps. */
const node = (...a) => {
  const r = spawnSync(process.execPath, a, { cwd: ROOT, stdio: ['inherit', 'inherit', 'pipe'], encoding: 'utf8', maxBuffer: 1e8, env: Object.fromEntries(Object.entries(env()).filter(([k]) => !/^(GITHUB|ACTIONS|RUNNER)_|TOKEN/.test(k))) });
  process.stderr.write(r.stderr ?? ''); if (r.error) throw r.error; if (r.status) throw Object.assign(new Error(`${a[0]} ended with ${r.status}`), { status: r.status, stderr: r.stderr }); if (r.signal) throw new Error(`${a[0]} was stopped: ${r.signal}`);
};
/** The files that are made after a take: the words, and what the lock names for this app. Only these may come out of the job that runs code of an app. */
const madeOf = app => ['docs/words.md', ...lockAt('HEAD')[app].made ?? []];
const LOG = 'docs/CHANGELOG.md', chronicle = j => { const f = join(ROOT, LOG); writeFileSync(f, logged(readFileSync(f, 'utf8'), j.app, j.commit)); };
/** Why the last take did not fit, in the words of apps.mjs. */ let why = [];
/** apps.mjs take, and the line in the changelog. False: the app itself does not fit any more (it lost a folder, or a file that it imports), and the tree is as before. */
function taken(j) {
  try { node('tools/apps.mjs', 'take', j.app, j.commit); } catch (e) { if (e.status !== 3) throw e; why = e.stderr.split('\n').filter(l => l.trim()).slice(0, 20); git('reset', '-q', '--hard'); return false; }
  chronicle(j); return true;
}
// `-f`: a file of an app that .gitignore names here belongs to the take as well
const add = made => { git('add', '-A', '-f', '--', 'apps'); git('add', '--', LOG, ...made.filter(f => existsSync(join(ROOT, f)))); };
function take() {
  const j = job(); if (git('status', '--porcelain')) throw new Error('the tree is not clean');
  const made = madeOf(j.app), fits = taken(j); mkdirSync(j.dir, { recursive: true });
  if (fits) {
    if (lockAt('HEAD')[j.app].make) try { node('tools/apps.mjs', 'make', j.app); } catch { git('checkout', '-q', '--', ...made); console.log(`what is made for ${j.app} could not be made: the check says whether the old files still fit`); }
    // the words come out of the mirrors. When a mirror does not fit any more this fails, and the check says so with its reason
    try { node('tools/words.mjs'); } catch { console.log('docs/words.md could not be made: the check says why'); }
    add(made);
  } else writeFileSync(join(j.dir, 'broken.json'), JSON.stringify([`${j.app} has no longer all that the suite needs of it. Nothing was taken.`, ...why]));
  git('-c', `user.name=${BOT[0]}`, '-c', `user.email=${BOT[1]}`, 'commit', '-q', '--allow-empty', '-m', message(j));
  git('update-ref', 'refs/sync/take', 'HEAD'); git('bundle', 'create', '-q', join(j.dir, 'take.bundle'), 'refs/sync/take', '^HEAD^');
  put('GITHUB_OUTPUT', { sha: git('rev-parse', 'HEAD'), fits }); console.log(`one commit on ${git('rev-parse', 'HEAD^')}`);
}
function report() { const j = job(), log = join(j.dir, 'check.log'); writeFileSync(join(j.dir, 'broken.json'), JSON.stringify(broken(existsSync(log) ? readFileSync(log, 'utf8') : 'The check gave no output'))); }

/** The commit out of the bundle, after it is proved: one commit on the main of this checkout, by its message this take, and all of it but the made
 *  files byte for byte what a second take here gives. The job before ran code of the app, so nothing from it is believed. */
function proved(j) {
  const main = git('rev-parse', 'HEAD'), at = 'refs/sync/take', made = madeOf(j.app), no = t => { throw new Error(`the commit is not what it should be: ${t}`); };
  git('fetch', '-q', '--no-tags', join(j.dir, 'take.bundle'), `+${at}:${at}`); const sha = git('rev-parse', at);
  if (process.env.SHA !== sha) no('it is not the one that was tested');
  if (git('rev-list', '--parents', '-n', '1', sha) !== `${sha} ${main}`) no('it does not stand on this main');
  if (git('log', '-1', '--format=%B', sha) !== message(j).trim()) no('its message');
  if (git('log', '-1', '--format=%an %ae %cn %ce', sha) !== [...BOT, ...BOT].join(' ') || +git('log', '-1', '--format=%ct', sha) > Date.now() / 1000 + 300) no('who made it, or when');
  const fits = taken(j); if (fits) add([]);
  const other = git('diff', '--cached', '--no-renames', '--raw', '-z', sha).split('\0').filter(Boolean), names = other.filter((_, i) => i % 2), kinds = other.filter((_, i) => !(i % 2));
  if (names.some(n => !made.includes(n)) || kinds.some(k => !/^:100644 100644 .* M$/.test(k))) no(`it has more than the take: ${names.map(clean).slice(0, 5).join(', ')}`);
  git('reset', '-q', '--hard', main); return { sha, main, fits };
}
function place() { const { sha, fits } = proved(job()); if (!fits) throw new Error('there is nothing to check'); git('checkout', '-q', '--detach', sha); }
const remote = ref => sign('ls-remote', 'origin', ref).split(/\s/)[0];
const lease = (branch, was, sha) => sign('push', '-q', `--force-with-lease=refs/heads/${branch}:${was}`, 'origin', `${sha}:refs/heads/${branch}`);
/** Takes the note away when it is no longer true. A branch on which a person works stays. */
async function tidy(app) {
  const { red, there, free } = await stateOf(app); if (!free) return; const pr = await openOf(app);
  if (pr) { await api(`/repos/${SELF}/pulls/${pr.number}`, { method: 'PATCH', body: { state: 'closed' } }); say(`${app}: the note ${pr.number} is closed, it is no longer true`); }
  if (there) lease(`sync/${app}`, there, ''); if (red) lease(`sync-seen/${app}`, red.sha, '');
}
/** Writes the memory first, so that nothing is tried again each hour, then the branch and the pull request. */
async function tell(j, sha, lines) {
  const { there, free } = await stateOf(j.app), run = process.env.GITHUB_RUN_ID ? `https://github.com/${SELF}/actions/runs/${process.env.GITHUB_RUN_ID}` : '', text = body({ ...j, lines, run });
  lease(`sync-seen/${j.app}`, remote(`refs/heads/sync-seen/${j.app}`), sha); if (!free) { say(`${j.app}: a person works on sync/${j.app}, it stays as it is`); return; }
  lease(`sync/${j.app}`, there, sha); const pr = await openOf(j.app), head = `The suite cannot take ${j.app} ${j.commit.slice(0, 7)} yet`;
  if (pr) await api(`/repos/${SELF}/pulls/${pr.number}`, { method: 'PATCH', body: { title: head, body: text } });
  else try { await api(`/repos/${SELF}/pulls`, { method: 'POST', body: { title: head, body: text, head: `sync/${j.app}`, base: 'main' } }); }
  catch (e) { put('GITHUB_STEP_SUMMARY', text); throw new Error(`${e.message}\nThe note stands in the summary of this run. If GitHub does not permit the pull request: Settings, Actions, General, "Allow GitHub Actions to create and approve pull requests".`); }
  say(`${j.app}: ${j.commit.slice(0, 7)} is not taken, the note says why`);
}
/** Starts a workflow on main: a push by a workflow starts no other one, but this call does. Says what happened and gives '' or what failed: one
 *  start that fails holds up neither the other one nor the notes. */
async function begin(file, good, bad) {
  try { await api(`/repos/${SELF}/actions/workflows/${file}/dispatches`, { method: 'POST', body: { ref: 'main' } }); say(`${file} is started: ${good}`); return ''; }
  catch (e) { const t = `main has the take, but ${bad}\n${e.message}`; say(t); return t; }
}
const publish = () => begin('pages.yml', 'it publishes the site', 'the site is not published. Start pages.yml by hand: Actions, Deploy to GitHub Pages, Run workflow.');
/** The next app that waits. The new run waits until this one is over (`concurrency` in sync.yml). It ends the chain when it finds nothing new, or a red app. */
const onward = () => begin('sync.yml', 'it takes the next app, if one waits', 'the next run is not started. The next hour that GitHub starts takes the apps that wait. Or start sync.yml by hand: Actions, sync, Run workflow.');
async function merge() {
  const j = job(), { sha, main, fits } = proved(j); if (!fits) throw new Error('there is nothing to merge');
  // main can have this very commit: the job runs once more after a failed start, or git lost the answer to its push. Then only the rest is done
  const at = remote('refs/heads/main'); if (at !== main && at !== sha) { say('main moved in the meantime. The next run starts again'); return; }
  // a plain push: when main moves in this very moment, git refuses it
  if (at !== sha) try { sign('push', '-q', 'origin', `${sha}:refs/heads/main`); } catch (e) {
    const now = remote('refs/heads/main'); if (now !== main && now !== sha) { say('main moved in the meantime. The next run starts again'); return; }
    if (now !== sha) { await tell(j, sha, ['Every check is green, but main did not let the sync push. Does a rule protect main?', ...String(e.stderr ?? '').split('\n').filter(l => l.trim()).slice(0, 8)]); throw new Error('main did not let the sync push'); }
  }
  say(`${j.app}: main has ${j.commit}`); const failed = [await publish(), await onward()].filter(Boolean); await tidy(j.app); if (failed.length) throw new Error(failed.join('\n'));
}
async function note() {
  for (const app of (process.env.STALE ?? '').split(' ').filter(Boolean)) if (lockAt('HEAD')[app]) await tidy(app);
  if (process.env.VERDICT !== 'failure') return;
  const j = job(), { sha } = proved(j), lines = JSON.parse(readFileSync(join(j.dir, 'broken.json'), 'utf8')); await tell(j, sha, Array.isArray(lines) ? lines.map(String).slice(0, 30) : []);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = { look, take, place, report, merge, note }, what = all[process.argv[2]]; if (!what) throw new Error(`node tools/sync.mjs ${Object.keys(all).join(' | ')}`);
  await what();
}
