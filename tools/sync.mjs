// Takes what is new in the apps, one app in a run (docs/sync.md). The workflow .github/workflows/sync.yml calls it, each command in a job of its own:
//   look     which app has a newer commit whose own checks are green                       needs a token that reads
//   take     that commit in apps/, the made files, all as one commit on main; a bundle      no token: here code of the apps runs
//   report   what broke, out of the output of the check                                     no token
//   merge    makes the take again, compares, and puts that same commit on main              a token that writes; no code of an app runs
//   note     the one pull request of an app that is red; closes one that is no longer true  the same
// Nothing that an app wrote (a message, the name of a branch, the output of a test) goes into a shell or decides what is written where.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = process.env.SYNC_ROOT ?? fileURLToPath(new URL('..', import.meta.url)), API = process.env.GITHUB_API_URL ?? 'https://api.github.com', SELF = process.env.GITHUB_REPOSITORY ?? '';
const HEX = /^[0-9a-f]{40}$/, BOT = ['github-actions[bot]', '41898282+github-actions[bot]@users.noreply.github.com'];
/** A red take is tried once more after this time: a slow machine is not the fault of an app. */
export const AGAIN = 6 * 3600e3;

// ---- what is decided, with no network: tests/sync.test.mjs ----

/** What the checks of a commit say: 'green', 'red', or 'wait' (one still runs, or there is none). Only the newest run of each name counts. */
export function verdict(runs) {
  const last = new Map();
  for (const r of runs) { const k = `${r.app?.slug} ${r.name}`, was = last.get(k); if (!was || r.id > was.id) last.set(k, r); }
  const all = [...last.values()], ok = ['success', 'neutral', 'skipped'];
  if (all.some(r => r.status === 'completed' && !ok.includes(r.conclusion))) return 'red';
  return all.some(r => r.status !== 'completed') || !all.some(r => r.conclusion === 'success') ? 'wait' : 'green';
}
/** The first line of the commit of a take. It is the memory of the sync too: a branch sync/<app> has it when that take was red. */
export const title = (app, commit) => `sync: ${app} ${commit}`;
export const message = ({ app, commit, was, round }) => `${title(app, commit)}\n\nWas: ${was}\nTry: ${round}\n`;
/** Reads it back out of the commits of a branch, the newest first. `own`: nobody has worked on the branch since. */
export function memory(app, commits) {
  for (const [i, c] of commits.entries()) {
    const m = /^sync: ([a-z0-9-]+) ([0-9a-f]{40})\n\nWas: ([0-9a-f]{40})\nTry: (\d)\n*$/.exec(c.commit.message);
    if (m && m[1] === app) return { commit: m[2], was: m[3], round: +m[4], main: c.parents[0]?.sha, at: Date.parse(c.commit.committer.date), sha: c.sha, own: !i };
  }
  return null;
}
/** Which try this is, or 0: this commit was red on this main and nothing is new, or a person works on the branch now. */
export function round(red, commit, main, now, was = red?.was) {
  if (red && !red.own && red.was === was) return 0;
  if (!red || red.commit !== commit || red.main !== main) return 1;
  return red.round < 2 && now - red.at > AGAIN ? red.round + 1 : 0;
}
/** One app in a run. The apps take turns by the hour, so a busy one holds up nobody. */
export function choose(found, hour) {
  const n = found.length, turn = found.map((_, i) => found[(i + hour) % n]).filter(f => f.round);
  return turn.find(f => f.round === 1) ?? turn[0] ?? null;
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
  const all = await api(`/repos/${repo}/commits?sha=main&per_page=30`), at = all.findIndex(c => c.sha === was), fresh = (at < 0 ? all : all.slice(0, at)).map(c => c.sha).filter(c => HEX.test(c));
  if (!fresh.length) return { app, say: `${app}: nothing new` };
  for (const c of fresh.slice(0, 5)) if (await checksOf(repo, c) === 'green') return { app, commit: c };
  return { app, say: `${app}: ${fresh.length} new, none of the newest has green checks. The next run looks again` };
}
const redOf = async app => { try { return memory(app, await api(`/repos/${SELF}/commits?sha=sync/${app}&per_page=20`)); } catch (e) { if (e.status === 404 || e.status === 422) return null; throw e; } };
const openOf = async app => (await api(`/repos/${SELF}/pulls?state=open&head=${encodeURIComponent(`${SELF.split('/')[0]}:sync/${app}`)}`)).find(p => p.head.repo?.full_name === SELF && p.user.login === BOT[0]) ?? null;

async function look() {
  const main = git('rev-parse', 'HEAD'), lock = lockAt('HEAD'), found = [], stale = [];
  for (const [app, one] of Object.entries(lock)) {
    const red = await redOf(app); if (red && red.was !== one.commit && (red.own || await openOf(app))) stale.push(app);
    try { const f = await newest(app, one); if (!f.commit) { say(f.say); continue; } const n = round(red, f.commit, main, Date.now(), one.commit); if (!n) say(red.own ? `${app}: ${f.commit.slice(0, 7)} was red here, and nothing changed since` : `${app}: a person works on sync/${app}, the sync waits for it`); found.push({ ...f, round: n }); }
    // one repo that cannot be read, or that answers badly, does not hold up the others
    catch (e) { console.log(`::warning title=sync::${app} cannot be read (${e.status ?? 'no answer'})`); say(`${app}: ${one.repo} cannot be read. ${e.status === 404 ? 'Is it private?' : clean(String(e.message))}`); }
  }
  const go = choose(found, new Date().getUTCHours()); if (go) say(`${go.app}: takes ${go.commit}`);
  put('GITHUB_OUTPUT', { main, app: go?.app ?? '', commit: go?.commit ?? '', round: go?.round ?? '', stale: stale.join(' ') });
}

/** A tool of this repo. It does not get the files that speak to the workflow: words.mjs loads the mirrors, and so code of the apps. */
const node = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit', env: Object.fromEntries(Object.entries(env()).filter(([k]) => !/^(GITHUB|ACTIONS|RUNNER)_|TOKEN/.test(k))) });
/** The files that are made after a take: the words, and what the lock names for this app. Only these may come out of the job that runs code of an app. */
const madeOf = app => ['docs/words.md', ...lockAt('HEAD')[app].made ?? []];
const LOG = 'docs/CHANGELOG.md', chronicle = j => { const f = join(ROOT, LOG); writeFileSync(f, logged(readFileSync(f, 'utf8'), j.app, j.commit)); };
function take() {
  const j = job(); if (git('status', '--porcelain')) throw new Error('the tree is not clean');
  const made = madeOf(j.app); node('tools/apps.mjs', 'take', j.app, j.commit);
  if (lockAt('HEAD')[j.app].make) try { node('tools/apps.mjs', 'make', j.app); } catch { git('checkout', '-q', '--', ...made); console.log(`what is made for ${j.app} could not be made: the check says whether the old files still fit`); }
  // the words come out of the mirrors. When a mirror does not fit any more this fails, and the check after it says so with its reason
  try { node('tools/words.mjs'); } catch { console.log('docs/words.md could not be made: the check says why'); }
  chronicle(j); git('add', '-A', '--', 'apps', LOG, ...made.filter(f => existsSync(join(ROOT, f))));
  git('-c', `user.name=${BOT[0]}`, '-c', `user.email=${BOT[1]}`, 'commit', '-q', '-m', message(j)); mkdirSync(j.dir, { recursive: true });
  git('update-ref', 'refs/sync/take', 'HEAD'); git('bundle', 'create', '-q', join(j.dir, 'take.bundle'), 'refs/sync/take', '^HEAD^');
  put('GITHUB_OUTPUT', { sha: git('rev-parse', 'HEAD') }); console.log(`one commit on ${git('rev-parse', 'HEAD^')}`);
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
  node('tools/apps.mjs', 'take', j.app, j.commit); chronicle(j); git('add', '-A', '--', 'apps', LOG);
  const other = git('diff', '--cached', '--no-renames', '--raw', '-z', sha).split('\0').filter(Boolean), names = other.filter((_, i) => i % 2), kinds = other.filter((_, i) => !(i % 2));
  if (names.some(n => !made.includes(n)) || kinds.some(k => !/^:100644 100644 .* M$/.test(k))) no(`it has more than the take: ${names.map(clean).slice(0, 5).join(', ')}`);
  git('reset', '-q', '--hard', main); return { sha, main };
}
const remote = ref => sign('ls-remote', 'origin', ref).split(/\s/)[0];
/** Takes the note away when it is no longer true. A branch on which a person worked stays. */
async function tidy(app) {
  const red = await redOf(app), pr = await openOf(app);
  if (pr) { await api(`/repos/${SELF}/pulls/${pr.number}`, { method: 'PATCH', body: { state: 'closed' } }); say(`${app}: the note ${pr.number} is closed, it is no longer true`); }
  if (red?.own) sign('push', '-q', `--force-with-lease=refs/heads/sync/${app}:${red.sha}`, 'origin', `:refs/heads/sync/${app}`);
}
async function merge() {
  const j = job(), { sha, main } = proved(j);
  if (remote('refs/heads/main') !== main) { say('main moved in the meantime. The next run starts again'); return; }
  // a plain push: when main moves in this very moment, git refuses it
  try { sign('push', '-q', 'origin', `${sha}:refs/heads/main`); } catch (e) { if (remote('refs/heads/main') === main) throw e; say('main moved in the meantime. The next run starts again'); return; }
  say(`${j.app}: main has ${j.commit}`); await tidy(j.app);
}
async function note() {
  for (const app of (process.env.STALE ?? '').split(' ').filter(Boolean)) if (lockAt('HEAD')[app] && app !== process.env.APP) await tidy(app);
  if (process.env.VERDICT !== 'failure') return;
  const j = job(), { sha } = proved(j), red = await redOf(j.app), ref = `refs/heads/sync/${j.app}`, there = remote(ref), run = process.env.GITHUB_RUN_ID ? `https://github.com/${SELF}/actions/runs/${process.env.GITHUB_RUN_ID}` : '';
  const lines = JSON.parse(readFileSync(join(j.dir, 'broken.json'), 'utf8')), text = body({ ...j, lines: Array.isArray(lines) ? lines.map(String).slice(0, 30) : [], run });
  // the branch is written again, but not over the work of a person
  const free = !there || red?.own && red.sha === there; if (free) sign('push', '-q', `--force-with-lease=${ref}:${there}`, 'origin', `${sha}:${ref}`); else say(`${j.app}: a person works on sync/${j.app}, it stays as it is`);
  const pr = await openOf(j.app), head = `The suite cannot take ${j.app} ${j.commit.slice(0, 7)} yet`;
  if (pr) await api(`/repos/${SELF}/pulls/${pr.number}`, { method: 'PATCH', body: { title: head, body: text } });
  else try { await api(`/repos/${SELF}/pulls`, { method: 'POST', body: { title: head, body: text, head: `sync/${j.app}`, base: 'main' } }); }
  catch (e) { put('GITHUB_STEP_SUMMARY', text); throw new Error(`${e.message}\nThe note stands in the summary of this run. For a pull request: Settings, Actions, General, "Allow GitHub Actions to create and approve pull requests".`); }
  say(`${j.app}: ${j.commit.slice(0, 7)} is red, the note says why`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = { look, take, report, merge, note }, what = all[process.argv[2]]; if (!what) throw new Error(`node tools/sync.mjs ${Object.keys(all).join(' | ')}`);
  await what();
}
