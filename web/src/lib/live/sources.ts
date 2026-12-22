/**
 * Every live number on the site comes from one of these sources. `select` keeps only what the page needs, so
 * the build-time snapshot stays small. Used both in the browser (features/live-data) and by
 * `scripts/snapshot.ts`.
 */

import { GITHUB_LOGIN as ME } from '@/content/profile';
import { PROJECTS_BY_ID, repoName } from '@/content/projects';

const GITHUB = 'https://api.github.com';
const HOURFORGE = repoName(PROJECTS_BY_ID.hourforge);
const SLLAPP = repoName(PROJECTS_BY_ID['sllapp-sign-language-learning-game']);
const SERWIO = repoName(PROJECTS_BY_ID.serwio);

const MINUTE = 60_000;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === 'object' ? (v as Json) : {});
const str = (v: unknown): string => (typeof v === 'string' ? v : '');

/*
 * Strict readers. An answer without the expected field is an error, so the page keeps the last good value
 * instead of showing a made-up zero.
 */
const unexpected = (what: string) => new Error(`unexpected answer: ${what}`);
function count(v: unknown, what: string): number {
  if (typeof v !== 'number') throw unexpected(what);
  return v;
}
function list(v: unknown, what: string): unknown[] {
  if (!Array.isArray(v)) throw unexpected(what);
  return v;
}
function filled(v: unknown, what: string): string {
  if (typeof v !== 'string' || !v) throw unexpected(what);
  return v;
}

const search = (q: string, extra = '') =>
  `${GITHUB}/search/issues?q=${encodeURIComponent(q)}&per_page=${extra ? 9 : 1}${extra}`;

/** "mine / total" commits from a contributors list. */
function commitShare(raw: unknown) {
  const people = list(raw, 'contributors').map(obj);
  if (!people.length) throw unexpected('no contributors');
  const total = people.reduce((sum, p) => sum + count(p.contributions, 'contributions'), 0);
  const mine = people.find((p) => p.login === ME);
  return {
    mine: mine ? count(mine.contributions, 'contributions') : 0,
    total,
    people: people.filter((p) => p.type !== 'Bot').length,
  };
}

const totalCount = (raw: unknown) => count(obj(raw).total_count, 'total_count');

export type CiRun = {
  status: string;
  /** success, failure, cancelled... or '' while running */
  conclusion: string;
  sha: string;
  message: string;
  startedAt: string;
  updatedAt: string;
  url: string;
};

export type Issue = { number: number; title: string; mine: boolean };

type Source<T> = { url: string; everyMs: number; text?: boolean; select: (raw: unknown) => T };
const source = <T>(s: Source<T>) => s;

/*
 * How often each source is asked. A visitor has no token, so GitHub allows 60 core requests an hour and 10
 * searches a minute, and an unchanged answer (304) counts too. The core intervals below add up to 32 an hour,
 * which leaves room for the terminal commands. Raw files and GitHub Pages have no such limit.
 */
export const SOURCES = {
  'gh.user': source({
    url: `${GITHUB}/users/${ME}`,
    everyMs: 15 * MINUTE,
    select: (raw) => ({ publicRepos: count(obj(raw).public_repos, 'public_repos') }),
  }),
  /** the latest push to any of the account's own public repositories */
  'gh.lastPush': source({
    url: `${GITHUB}/users/${ME}/repos?sort=pushed&per_page=1`,
    everyMs: 15 * MINUTE,
    select: (raw) => {
      const repos = list(raw, 'repos');
      if (!repos.length) throw unexpected('no repositories');
      return { pushedAt: filled(obj(repos[0]).pushed_at, 'pushed_at') };
    },
  }),
  'hf.repo': source({
    url: `${GITHUB}/repos/${HOURFORGE}`,
    everyMs: 15 * MINUTE,
    select: (raw) => ({ pushedAt: filled(obj(raw).pushed_at, 'pushed_at') }),
  }),
  'hf.ci': source({
    url: `${GITHUB}/repos/${HOURFORGE}/actions/runs?per_page=1&branch=main`,
    everyMs: 5 * MINUTE,
    select: (raw): CiRun | null => {
      const runs = list(obj(raw).workflow_runs, 'workflow_runs');
      if (!runs.length) return null;
      const run = obj(runs[0]);
      return {
        status: filled(run.status, 'status'),
        conclusion: str(run.conclusion),
        sha: str(run.head_sha).slice(0, 7),
        message: str(obj(run.head_commit).message).split('\n')[0] ?? '',
        startedAt: str(run.run_started_at),
        updatedAt: str(run.updated_at),
        url: str(run.html_url),
      };
    },
  }),
  /**
   * Real totals: every green CI run on main publishes the counts of the tests it ran (hour-forge,
   * `.github/scripts/test-stats.py`) to GitHub Pages, which any site may read.
   */
  'hf.tests': source({
    url: `https://${ME}.github.io/hour-forge/test-stats.json`,
    everyMs: 10 * MINUTE,
    select: (raw) => {
      const backend = obj(obj(raw).backend);
      const frontend = obj(obj(raw).frontend);
      const total = count(backend.total, 'backend.total');
      const vitest = count(frontend.vitest, 'frontend.vitest');
      const playwright = count(frontend.playwright, 'frontend.playwright');
      return {
        backend: total,
        integration: count(backend.integration, 'backend.integration'),
        vitest,
        playwright,
        all: total + vitest + playwright,
        commit: str(obj(raw).commit),
      };
    },
  }),
  'sll.issues': source({
    url: search(`repo:${SLLAPP} type:issue`, '&sort=created&order=desc'),
    everyMs: 3 * MINUTE,
    select: (raw) => ({
      total: totalCount(raw),
      recent: list(obj(raw).items, 'items')
        .map(obj)
        .map((i): Issue => ({
          number: count(i.number, 'number'),
          title: str(i.title),
          mine:
            (Array.isArray(i.assignees) && i.assignees.some((a) => obj(a).login === ME)) ||
            obj(i.user).login === ME,
        })),
    }),
  }),
  'sll.closed': source({
    url: search(`repo:${SLLAPP} type:issue state:closed`),
    everyMs: 3 * MINUTE,
    select: totalCount,
  }),
  'sll.merged': source({
    url: search(`repo:${SLLAPP} type:pr is:merged`),
    everyMs: 3 * MINUTE,
    select: totalCount,
  }),
  'sll.mergedMine': source({
    url: search(`repo:${SLLAPP} type:pr is:merged author:${ME}`),
    everyMs: 3 * MINUTE,
    select: totalCount,
  }),
  'sll.commits': source({
    url: `${GITHUB}/repos/${SLLAPP}/contributors`,
    everyMs: 15 * MINUTE,
    select: commitShare,
  }),
  'serwio.commits': source({
    url: `${GITHUB}/repos/${SERWIO}/contributors`,
    everyMs: 15 * MINUTE,
    select: commitShare,
  }),
  'serwio.erd': source({
    url: `https://raw.githubusercontent.com/${SERWIO}/main/docs/erd/serwio_erd_current.mmd`,
    everyMs: 5 * MINUTE,
    text: true,
    select: (raw) => {
      const text = filled(raw, 'schema');
      if (!/^\s*erDiagram\b/m.test(text)) throw unexpected('not a Mermaid ER diagram');
      return text;
    },
  }),
};

export type SourceKey = keyof typeof SOURCES;
export type LiveValues = { [K in SourceKey]: ReturnType<(typeof SOURCES)[K]['select']> };

export type Resource = 'core' | 'search';

/** The GitHub rate limit a URL counts against, if any. */
export function resourceOf(url: string): Resource | null {
  if (url.startsWith(`${GITHUB}/search/`)) return 'search';
  return url.startsWith(GITHUB) ? 'core' : null;
}

export class RateLimitError extends Error {
  /** epoch milliseconds */
  readonly resetAt: number;
  constructor(message: string, resetAt: number) {
    super(message);
    this.name = 'RateLimitError';
    this.resetAt = resetAt;
  }
}

/** When a refused request may be tried again, or null when the refusal is not about a limit. */
function limitReset({ status, headers }: Response): number | null {
  if (status !== 403 && status !== 429) return null;
  const retryAfter = Number(headers.get('retry-after'));
  if (retryAfter > 0) return Date.now() + retryAfter * 1000;
  const reset = Number(headers.get('x-ratelimit-reset'));
  if (headers.get('x-ratelimit-remaining') === '0' && reset > 0) return reset * 1000;
  return status === 429 ? Date.now() + MINUTE : null;
}

/** Fetches one source. `cache: 'no-cache'` makes sure an answer is never older than the request. */
export async function fetchSource<K extends SourceKey>(
  key: K,
  init: { token?: string } = {},
): Promise<LiveValues[K]> {
  const s = SOURCES[key] as Source<LiveValues[K]>;
  // only the GitHub API gets its media type: a custom header elsewhere would need a CORS preflight
  const headers: Record<string, string> = s.url.startsWith(GITHUB)
    ? { Accept: 'application/vnd.github+json' }
    : {};
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  const response = await fetch(s.url, { headers, cache: 'no-cache' });
  if (!response.ok) {
    const message = `${key}: HTTP ${response.status}`;
    const resetAt = limitReset(response);
    throw resetAt === null ? new Error(message) : new RateLimitError(message, resetAt);
  }
  return s.select(s.text ? await response.text() : await response.json());
}
