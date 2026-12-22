import { CONTACT, GITHUB_LOGIN } from '@/content/profile';
import {
  FEATURED,
  LEARNING_PROJECTS,
  MAIN_PROJECTS,
  PROJECTS,
  PROJECTS_BY_ID,
  repoName,
  type ProjectTag,
} from '@/content/projects';
import { windowKeyFor, type PlainWindow } from '@/features/windows/keys';
import { formatAgo } from '@/lib/format';
import { githubJson } from '@/lib/live-data';

/** Colours of the quake terminal (u = user/green, p = path/blue, m = muted, w = white, y, r, v, o). */
export type Tone = 'u' | 'p' | 'm' | 'w' | 'y' | 'r' | 'v' | 'o';
export type Part = { text: string; tone?: Tone; bold?: boolean };
export type Block =
  | { kind: 'line'; parts: Part[] }
  | { kind: 'help' }
  | { kind: 'table'; items: Part[][] }
  | { kind: 'keyValue'; rows: [Part[], Part[]][] };
export type Effect = { type: 'open'; key: PlainWindow } | { type: 'close' };
export type CommandResult =
  | { kind: 'output'; blocks: Block[]; effect?: Effect }
  | { kind: 'async'; pending: Block; run: () => Promise<Block[]> }
  | { kind: 'clear' }
  | { kind: 'exit' };

const p = (text: string, tone?: Tone): Part => ({ text, tone });
const line = (...parts: Part[]): Block => ({ kind: 'line', parts });
const out = (...blocks: Block[]): CommandResult => ({ kind: 'output', blocks });

/** Plain text of a block (for tests and Tab completion listings). */
export function blockText(block: Block): string {
  const join = (parts: Part[]) => parts.map((x) => x.text).join('');
  switch (block.kind) {
    case 'line':
      return join(block.parts);
    case 'help':
      return 'help';
    case 'table':
      return block.items.map(join).join(' ');
    case 'keyValue':
      return block.rows.map(([k, v]) => `${join(k)} ${join(v)}`).join('\n');
  }
}

const TAG_TONE: Record<ProjectTag, Tone> = { java: 'r', web: 'p', php: 'v', game: 'u' };

function list(tag: string | undefined): CommandResult {
  if (tag === 'learning' || tag === 'learning/') {
    return out(line(p(`learning/ · total ${LEARNING_PROJECTS.length}`, 'm')), {
      kind: 'table',
      items: LEARNING_PROJECTS.map((x) => [p(`${x.id}/`, TAG_TONE[x.tag])]),
    });
  }
  if (tag && !(tag in TAG_TONE)) return out(line(p(`ls: no such tag or folder: ${tag}`, 'r')));
  const projects = MAIN_PROJECTS.filter((x) => !tag || x.tag === tag);
  const items: Part[][] = projects.map((x) => [
    p(`${x.id}/`, TAG_TONE[x.tag]),
    ...(FEATURED.has(x.id) ? [p(' '), p('★', 'y')] : []),
  ]);
  if (!tag) items.push([p('learning/', 'm')]);
  return out(line(p(`total ${projects.length + (tag ? 0 : 1)}`, 'm')), { kind: 'table', items });
}

async function ping(): Promise<Block[]> {
  const times: number[] = [];
  for (let i = 0; i < 3; i++) {
    const started = performance.now();
    await fetch(`${PROJECTS_BY_ID.hourforge.href}/?p=${Date.now()}${i}`, {
      mode: 'no-cors',
      cache: 'no-store',
    });
    times.push(Math.round(performance.now() - started));
  }
  const avg = Math.round(times.reduce((a, b) => a + b) / 3);
  return [
    ...times.map((ms, i) => line(p(`reply from hourforge.pl: seq=${i} time=`), p(`${ms} ms`, 'u'))),
    line(p(`--- 3 requests, avg ${avg} ms (HTTPS round-trip from your browser) ---`, 'm')),
  ];
}

async function hourforgeStats(): Promise<Block[]> {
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

async function gitLog(): Promise<Block[]> {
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

const COMMANDS: Record<string, (arg: string) => CommandResult> = {
  help: () => out({ kind: 'help' }),
  whoami: () =>
    out(
      line(p('Maciej Serafin', 'w'), p(', software developer, Gdańsk.')),
      line(p('Java & Spring developer, looking for an internship or first backend role.', 'm')),
    ),
  cat: (arg) =>
    arg === 'readme' || arg === 'README.md'
      ? {
          kind: 'output',
          blocks: [line(p('opening README.md...', 'm'))],
          effect: { type: 'open', key: 'readme' },
        }
      : out(line(p(`cat: ${arg}: no such file`, 'r'))),
  ls: (arg) => list(arg || undefined),
  open: (arg) => {
    const project = PROJECTS.find((x) => x.id === arg) ?? PROJECTS.find((x) => arg && x.id.startsWith(arg));
    if (!project)
      return out(line(p(arg ? `open: ${arg}: no such project` : 'usage: open <project>', arg ? 'r' : 'm')));
    return {
      kind: 'output',
      blocks: [line(p(`opening ${project.name}...`, 'm'))],
      effect: { type: 'open', key: windowKeyFor(project) },
    };
  },
  skills: () =>
    out(
      line(p('core ', 'r'), p(' java 21 · spring boot · spring security · jpa · oauth2/oidc')),
      line(p('test ', 'u'), p(' junit 5 · mockito · testcontainers · vitest · playwright')),
      line(p('web  ', 'p'), p(' react · typescript · vite')),
      line(p('ops  ', 'o'), p(' docker · github actions · caddy · nginx · linux · prometheus')),
      line(p('other', 'v'), p(' postgresql · ccna itn · c# · c++ · scrum · jira')),
    ),
  ping: (arg) =>
    arg === 'hourforge.pl' || arg === 'hourforge'
      ? { kind: 'async', pending: line(p('PING hourforge.pl over HTTPS', 'm')), run: ping }
      : out(line(p('usage: ping hourforge.pl', 'm'))),
  hourforge: (arg) =>
    arg === '--stats'
      ? { kind: 'async', pending: line(p('fetching from GitHub...', 'm')), run: hourforgeStats }
      : out(line(p('usage: hourforge --stats', 'm'))),
  git: (arg) =>
    arg === 'log'
      ? { kind: 'async', pending: line(p('fetching latest commits from public repos...', 'm')), run: gitLog }
      : out(line(p('usage: git log', 'm'))),
  contact: () =>
    out({
      kind: 'keyValue',
      rows: [
        [[p('email', 'w')], [p(CONTACT.email)]],
        [[p('github', 'w')], [p(CONTACT.github.replace('https://', ''))]],
        [[p('linkedin', 'w')], [p('linkedin.com/in/maciej-serafin')]],
      ],
    }),
  clear: () => ({ kind: 'clear' }),
  exit: () => ({ kind: 'exit' }),
};

/** Runs one line typed into the terminal. */
export function runCommand(input: string): CommandResult {
  const [name = '', ...rest] = input.trim().split(/\s+/);
  const command = COMMANDS[name];
  if (command) return command(rest.join(' '));
  return out(
    line(p(`zsh: command not found: ${name}`, 'r'), p(' '), p('· try', 'm'), p(' '), p('help', 'w')),
  );
}

const COMPLETIONS = [
  'help',
  'whoami',
  'cat readme',
  'skills',
  'ping hourforge.pl',
  'hourforge --stats',
  'git log',
  'contact',
  'clear',
  'exit',
  'ls java',
  'ls web',
  'ls game',
  'ls learning',
  ...PROJECTS.map((x) => `open ${x.id}`),
];

/** Tab completion candidates for what has been typed so far. */
export function complete(prefix: string): string[] {
  return COMPLETIONS.filter((c) => c.startsWith(prefix));
}
