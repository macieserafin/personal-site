/**
 * Build-time snapshot of every live source, so the static page shows real numbers before the browser refreshes
 * them. Run by `npm run snapshot` (and before `next build`). Uses GITHUB_TOKEN when set (CI); without network it
 * keeps the values of the previous snapshot instead of failing the build.
 *
 * Also saves the contribution calendar, which GitHub only gives to signed-in requests: with GITHUB_TOKEN, or
 * through the `gh` command line if you are signed in there.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GITHUB_LOGIN } from '../src/content/profile';
import { ACTIVITY_QUERY, toActivity, windowStart } from '../src/lib/activity';
import { fetchSource, SOURCES, type LiveValues, type SourceKey } from '../src/lib/live/sources';

const FILE = fileURLToPath(new URL('../src/content/live-snapshot.json', import.meta.url));

type Snapshot = { takenAt: Record<string, string>; values: Partial<LiveValues> };

const previous: Snapshot = existsSync(FILE)
  ? (JSON.parse(readFileSync(FILE, 'utf8')) as Snapshot)
  : { takenAt: {}, values: {} };

const next: Snapshot = { takenAt: { ...previous.takenAt }, values: { ...previous.values } };
const token = process.env.GITHUB_TOKEN;

await Promise.all(
  (Object.keys(SOURCES) as SourceKey[]).map(async (key) => {
    try {
      (next.values as Record<string, unknown>)[key] = await fetchSource(key, { token });
      next.takenAt[key] = new Date().toISOString();
    } catch (error) {
      console.warn(`snapshot: kept previous ${key} (${(error as Error).message})`);
    }
  }),
);

writeFileSync(FILE, `${JSON.stringify(next, null, 2)}\n`);
console.log(`snapshot: ${Object.keys(next.values).length}/${Object.keys(SOURCES).length} sources`);

/* ---------- contribution calendar (content/activity.json) ---------- */

const ACTIVITY_FILE = fileURLToPath(new URL('../src/content/activity.json', import.meta.url));

async function askGitHub(): Promise<unknown> {
  const now = new Date();
  const variables = { login: GITHUB_LOGIN, from: windowStart(now).toISOString(), to: now.toISOString() };
  if (!token) {
    const args = ['api', 'graphql', '-f', `query=${ACTIVITY_QUERY}`];
    for (const [name, value] of Object.entries(variables)) args.push('-f', `${name}=${value}`);
    return JSON.parse(execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  }
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: ACTIVITY_QUERY, variables }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

try {
  const activity = { takenAt: new Date().toISOString(), ...toActivity(await askGitHub()) };
  writeFileSync(ACTIVITY_FILE, `${JSON.stringify(activity)}\n`);
  console.log(`snapshot: activity up to ${activity.end}`);
} catch (error) {
  console.warn(`snapshot: kept previous activity (${(error as Error).message.split('\n')[0]})`);
}
