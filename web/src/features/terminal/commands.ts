/**
 * The registry of terminal commands: what each one does, its row in `help` and what Tab can complete it to.
 */
import { CONTACT } from '@/content/profile';
import {
  FEATURED,
  LEARNING_PROJECTS,
  MAIN_PROJECTS,
  PROJECTS,
  PROJECTS_BY_ID,
  type ProjectTag,
} from '@/content/projects';
import { windowKeyFor, type PlainWindow } from '@/features/windows/keys';
import { line, p, type Block, type Part, type Tone } from './blocks';
import { gitLog, hourforgeStats } from './github';

export type Effect = { type: 'open'; key: PlainWindow } | { type: 'close' };
export type CommandResult =
  | { kind: 'output'; blocks: Block[]; effect?: Effect }
  | { kind: 'async'; pending: Block; run: () => Promise<Block[]> }
  | { kind: 'clear' }
  | { kind: 'exit' };

/** The groups of `help`, in the order it lists them. */
export const HELP_GROUPS = ['explore', 'live data', 'get in touch', 'system'] as const;

export type Command = {
  name: string;
  run: (arg: string) => CommandResult;
  help?: {
    group: (typeof HELP_GROUPS)[number];
    /** what to type, where the name alone is not enough */
    usage?: string;
    /** a placeholder for what may follow */
    args?: string;
    text: string;
    /** a whole line to try, shown after the text */
    example?: string;
  };
  /** the whole lines Tab offers for it */
  completions: string[];
};

const out = (...blocks: Block[]): CommandResult => ({ kind: 'output', blocks });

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

/** In the order `help` lists them. */
export const COMMANDS: Command[] = [
  {
    name: 'help',
    run: () => out({ kind: 'help' }),
    completions: ['help'],
  },
  {
    name: 'whoami',
    run: () =>
      out(
        line(p('Maciej Serafin', 'w'), p(', software developer, Gdańsk.')),
        line(p('Java & Spring developer, looking for an internship or first backend role.', 'm')),
      ),
    help: { group: 'explore', text: 'who I am, in two lines' },
    completions: ['whoami'],
  },
  {
    name: 'ls',
    run: (arg) => list(arg || undefined),
    help: { group: 'explore', args: '[java|web|game|learning]', text: 'list projects, by tag or folder' },
    completions: ['ls java', 'ls web', 'ls game', 'ls learning'],
  },
  {
    name: 'open',
    run: (arg) => {
      const project = PROJECTS.find((x) => x.id === arg) ?? PROJECTS.find((x) => arg && x.id.startsWith(arg));
      if (!project)
        return out(line(p(arg ? `open: ${arg}: no such project` : 'usage: open <project>', arg ? 'r' : 'm')));
      return {
        kind: 'output',
        blocks: [line(p(`opening ${project.name}...`, 'm'))],
        effect: { type: 'open', key: windowKeyFor(project) },
      };
    },
    help: {
      group: 'explore',
      args: '<project>',
      text: 'open a project window, e.g. ',
      example: 'open hourforge',
    },
    completions: PROJECTS.map((x) => `open ${x.id}`),
  },
  {
    name: 'skills',
    run: () =>
      out(
        line(p('core ', 'r'), p(' java 21 · spring boot · spring security · jpa · oauth2/oidc')),
        line(p('test ', 'u'), p(' junit 5 · mockito · testcontainers · vitest · playwright')),
        line(p('web  ', 'p'), p(' react · typescript · vite')),
        line(p('ops  ', 'o'), p(' docker · github actions · caddy · nginx · linux · prometheus')),
        line(p('other', 'v'), p(' postgresql · ccna itn · c# · c++ · scrum · jira')),
      ),
    help: { group: 'explore', text: 'what I work with' },
    completions: ['skills'],
  },
  {
    name: 'cat',
    run: (arg) =>
      arg === 'readme' || arg === 'README.md'
        ? {
            kind: 'output',
            blocks: [line(p('opening README.md...', 'm'))],
            effect: { type: 'open', key: 'readme' },
          }
        : out(line(p(`cat: ${arg}: no such file`, 'r'))),
    help: { group: 'explore', usage: 'cat readme', text: 'the longer version of me' },
    completions: ['cat readme'],
  },
  {
    name: 'ping',
    run: (arg) =>
      arg === 'hourforge.pl' || arg === 'hourforge'
        ? { kind: 'async', pending: line(p('PING hourforge.pl over HTTPS', 'm')), run: ping }
        : out(line(p('usage: ping hourforge.pl', 'm'))),
    help: { group: 'live data', usage: 'ping hourforge.pl', text: 'real round-trip from your browser' },
    completions: ['ping hourforge.pl'],
  },
  {
    name: 'hourforge',
    run: (arg) =>
      arg === '--stats'
        ? { kind: 'async', pending: line(p('fetching from GitHub...', 'm')), run: hourforgeStats }
        : out(line(p('usage: hourforge --stats', 'm'))),
    help: { group: 'live data', usage: 'hourforge --stats', text: 'repo stats from the GitHub API' },
    completions: ['hourforge --stats'],
  },
  {
    name: 'git',
    run: (arg) =>
      arg === 'log'
        ? {
            kind: 'async',
            pending: line(p('fetching latest commits from public repos...', 'm')),
            run: gitLog,
          }
        : out(line(p('usage: git log', 'm'))),
    help: { group: 'live data', usage: 'git log', text: 'my latest public commits' },
    completions: ['git log'],
  },
  {
    name: 'contact',
    run: () =>
      out({
        kind: 'keyValue',
        rows: [
          [[p('email', 'w')], [p(CONTACT.email)]],
          [[p('github', 'w')], [p(CONTACT.github.replace('https://', ''))]],
          [[p('linkedin', 'w')], [p('linkedin.com/in/maciej-serafin')]],
        ],
      }),
    help: { group: 'get in touch', text: 'email, GitHub, LinkedIn' },
    completions: ['contact'],
  },
  {
    name: 'clear',
    run: () => ({ kind: 'clear' }),
    // one row for the two ways to tidy up
    help: { group: 'system', usage: 'clear · exit', text: '' },
    completions: ['clear'],
  },
  {
    name: 'exit',
    run: () => ({ kind: 'exit' }),
    completions: ['exit'],
  },
];

/** Runs one line typed into the terminal. */
export function runCommand(input: string): CommandResult {
  const [name = '', ...rest] = input.trim().split(/\s+/);
  const command = COMMANDS.find((c) => c.name === name);
  if (command) return command.run(rest.join(' '));
  return out(
    line(p(`zsh: command not found: ${name}`, 'r'), p(' '), p('· try', 'm'), p(' '), p('help', 'w')),
  );
}

// commands with one form first, then the lists
const COMPLETIONS = [
  ...COMMANDS.filter((c) => c.completions.length === 1),
  ...COMMANDS.filter((c) => c.completions.length > 1),
].flatMap((c) => c.completions);

/** Tab completion candidates for what has been typed so far. */
export function complete(prefix: string): string[] {
  return COMPLETIONS.filter((c) => c.startsWith(prefix));
}
