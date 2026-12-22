/**
 * Build-time snapshot of every live source, so the static page shows real numbers before the browser refreshes
 * them. Run by `npm run snapshot` (and before `next build`). Uses GITHUB_TOKEN when set (CI); without network it
 * keeps the values of the previous snapshot instead of failing the build.
 *
 * Writes only to the ignored `.snapshot/`. The tracked copies in `src/content/snapshot/` are the fallback the
 * app imports when there is no fresh file (the `@snapshot/*` paths in tsconfig.json).
 *
 * Also saves the contribution calendar, which GitHub only gives to signed-in requests: with GITHUB_TOKEN, or
 * through the `gh` command line if you are signed in there.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GITHUB_LOGIN } from '../src/content/profile';
import { ACTIVITY_QUERY, toActivity, windowStart } from '../src/lib/activity';
import type { Snapshot } from '../src/lib/live/snapshot';
import { fetchSource, SOURCES, type SourceKey } from '../src/lib/live/sources';

const TRACKED = new URL('../src/content/snapshot/', import.meta.url);
const FRESH = new URL('../.snapshot/', import.meta.url);

/** The saved copies of a file, the tracked one first. A missing or unparsable one is skipped. */
function saved<T>(name: string): T[] {
  return [TRACKED, FRESH].flatMap((dir) => {
    try {
      return [JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as T];
    } catch {
      return [];
    }
  });
}

function save(name: string, json: string) {
  mkdirSync(FRESH, { recursive: true });
  writeFileSync(new URL(name, FRESH), `${json}\n`);
}

// per source, the newer of the saved values: the tracked copy can be ahead of an old local one
const next: Snapshot = { takenAt: {}, values: {} };
for (const { takenAt, values } of saved<Snapshot>('live.json')) {
  for (const [key, at] of Object.entries(takenAt) as [SourceKey, string][]) {
    if (at < (next.takenAt[key] ?? '')) continue;
    next.takenAt[key] = at;
    (next.values as Record<string, unknown>)[key] = values[key];
  }
}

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

save('live.json', JSON.stringify(next, null, 2));
console.log(`snapshot: ${Object.keys(next.values).length}/${Object.keys(SOURCES).length} sources`);

/* ---------- contribution calendar (activity.json) ---------- */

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

type Activity = { takenAt: string } & ReturnType<typeof toActivity>;

let activity = saved<Activity>('activity.json')
  .sort((a, b) => a.takenAt.localeCompare(b.takenAt))
  .at(-1);
try {
  activity = { takenAt: new Date().toISOString(), ...toActivity(await askGitHub()) };
  console.log(`snapshot: activity up to ${activity.end}`);
} catch (error) {
  console.warn(`snapshot: kept previous activity (${(error as Error).message.split('\n')[0]})`);
}
if (activity) save('activity.json', JSON.stringify(activity));
