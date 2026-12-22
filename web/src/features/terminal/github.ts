/** The commands that ask the GitHub API when they run. */
import { GITHUB_LOGIN } from '@/content/profile';
import { PROJECTS_BY_ID, repoName } from '@/content/projects';
import { formatAgo } from '@/lib/format';
import { line, p, type Block } from './blocks';

const GITHUB_API = 'https://api.github.com';

/** GET a GitHub REST endpoint; throws on non-2xx (rate limits, offline). */
async function githubJson<T>(path: string): Promise<T> {
  const response = await fetch(GITHUB_API + path, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()) as T;
}

export async function hourforgeStats(): Promise<Block[]> {
  type Repo = {
    full_name: string;
    license: { spdx_id: string } | null;
    pushed_at: string;
    created_at: string;
    stargazers_count: number;
  };
  const path = `/repos/${repoName(PROJECTS_BY_ID.hourforge)}`;
  const repo = await githubJson<Repo>(path);
  const langs = await githubJson<Record<string, number>>(`${path}/languages`);
  const total = Object.values(langs).reduce((a, b) => a + b, 0);
  const languages = Object.entries(langs)
    .slice(0, 5)
    .flatMap(([name, bytes], i) => [
      ...(i ? [p(' · ')] : []),
      p(`${name} `),
      p(`${((bytes / total) * 100).toFixed(1)}%`, 'm'),
    ]);
  return [
    {
      kind: 'keyValue',
      rows: [
        [[p('repo', 'm')], [p(repo.full_name, 'w')]],
        [[p('license', 'm')], [p(repo.license ? repo.license.spdx_id : '-')]],
        [[p('last push', 'm')], [p(formatAgo(repo.pushed_at))]],
        [[p('created', 'm')], [p(new Date(repo.created_at).toDateString())]],
        [[p('stars', 'm')], [p(String(repo.stargazers_count))]],
        [[p('languages', 'm')], languages],
      ],
    },
    line(p('source: api.github.com, fetched just now', 'm')),
  ];
}

export async function gitLog(): Promise<Block[]> {
  type Commit = { sha: string; commit: { message: string; author: { date: string } } };
  const repos = (
    await githubJson<{ name: string }[]>(`/users/${GITHUB_LOGIN}/repos?sort=pushed&per_page=3`)
  ).map((r) => r.name);
  const commits = (
    await Promise.all(
      repos.map((repo) =>
        githubJson<Commit[]>(`/repos/${GITHUB_LOGIN}/${repo}/commits?per_page=4`).then((list) =>
          list.map((c) => ({
            repo,
            sha: c.sha.slice(0, 7),
            message: c.commit.message.split('\n')[0] ?? '',
            date: c.commit.author.date,
          })),
        ),
      ),
    )
  )
    .flat()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);
  return commits.map((c) =>
    line(p(c.sha, 'y'), p(' '), p(c.repo, 'p'), p(` ${c.message} `), p(`(${formatAgo(c.date)})`, 'm')),
  );
}
