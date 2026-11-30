import snapshot from '@/content/live-snapshot.json';
import { fillTokens } from '@/lib/live/fields';
import type { LiveValues } from '@/lib/live/sources';
import { CLUB_EVENTS, SLLAPP_PIPELINE, SLLAPP_WALKTHROUGH } from './club';
import { CERT_TEXT, SISYPHUS_FEATURES, SISYPHUS_INTRO, TOOLS, TOOLS_INTRO, TOOLS_NOTE } from './game';
import { LEDGER } from './history';
import { LEARNING_PROJECTS, MAIN_PROJECTS, type Project } from './projects';
import { CONTACT, README_INTRO, README_SECTIONS } from './readme';
import { ABOUT_TRAITS, GAME_SCALE, HOURFORGE_CAPABILITIES, SERWIO_SUMMARY } from './site';
import { STACK } from './stack';

export const SITE_URL = 'https://macieserafin.pl';

/**
 * Prose that the page sections write inline (with links and bold), repeated here as plain text.
 * Keep it in step with Hero, HourForge, Game, About, Club, History and Contact.
 */
const PAGE = {
  lead: 'Most of my experience is in Java & Spring. I built HourForge alone and run it in production. For Serwio I designed a PostgreSQL schema split into six clear areas, and the backend on top of it. On SLLAPP I worked with a team and wrote the backend that connects their parts: the camera, the game and the AI model. I also built a game from scratch in plain Java, with no game engine.',
  hourforge:
    "A time-tracking app for small teams: start a timer or add hours by hand, then see where the week went. Free at hourforge.pl, or on your own server. Live, open source, built solo.\n\nThe API is a modular monolith with one package per area. Only the backend checks permissions, and the app's database account can't change the schema that Flyway owns.",
  gameTag: 'Fall in the forest, wake up in the village and head back out stronger.',
  game: "A top-down pixel-art action RPG I'm building alone in plain Java, with no game engine. The game loop, rendering, lighting and audio mixer are mine, and so are the editors and generators I make the maps and story scenes with.",
  gameOrigin:
    'I started the game in 2024 and wrote its core by hand, before I worked with AI tools: the game loop, camera, collisions, combat and dialogue.',
  about: [
    "I study Computer Science at PJATK in Gdańsk, Cybersecurity track, semester {{pjatk.semester}} of 7. I've also had a job since 2021, first alongside technical school and now alongside full-time studies, so I'm used to planning my week around both.",
    "Since 2024 I've been a supervisor at a cash sorting facility. I hand out the team's tasks and keep the data in the system right.",
  ],
  club: 'The student AI research club at PJATK. We build projects together and go to meetups and conferences.',
  sllapp:
    'A game that teaches Polish sign language fingerspelling. You sign letters to the camera, an AI model recognises them in real time, and your score lands in a ranking.',
  sllappTeam:
    'Built by the whole PJATK{AI} club on a GitHub Projects board, with one issue, branch and PR per task and CI on every change. We had a fixed date for ScienceCom and shipped on time. I wrote the backend and connected the camera, the game and the AI model.',
  history: "Since 2021 I've studied and worked at the same time.",
  contact: "I'm looking for an internship or my first backend role.",
};

const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n');

function project(p: Project): string {
  const out = [`### ${p.title ?? p.name}`, `${p.kind} · ${p.status} · ${p.stack}`, '', p.description];
  for (const section of p.sections ?? []) out.push('', `${section.title}:`, bullets(section.items));
  if (p.tech?.length) out.push('', `Tech: ${p.tech.join(', ')}`);
  const links = [
    ...(p.href ? [`App: ${p.href}`] : []),
    `GitHub: ${p.github}`,
    ...(p.links ?? []).map((l) => `${l.label}: ${l.href}`),
  ];
  out.push(bullets(links));
  return out.join('\n');
}

/**
 * The whole site as Markdown: every section and every window (README, project details, the game's tools),
 * so AI assistants and crawlers that do not click or run JavaScript still get all of it.
 */
export function siteMarkdown(
  today: Date = new Date(process.env.BUILD_TIME ?? Date.now()),
  values: Partial<LiveValues> = (snapshot as unknown as { values: Partial<LiveValues> }).values,
): string {
  const featured = MAIN_PROJECTS.filter((p) => !p.game);
  const sisyphus = MAIN_PROJECTS.find((p) => p.game);
  const parts = [
    '# Maciej Serafin · Software Developer',
    `Gdańsk, Poland · ${SITE_URL}`,
    '',
    'Open to an internship or first backend role in Java & Spring. Available right away.',
    bullets([`Email: ${CONTACT.email}`, `GitHub: ${CONTACT.github}`, `LinkedIn: ${CONTACT.linkedin}`]),
    '',
    PAGE.lead,

    '## README',
    README_INTRO,
    ...README_SECTIONS.flatMap((section) => [
      '',
      `### ${section.heading.replace(/^#+\s*/, '')}`,
      ...(section.items ? [bullets(section.items.map((item) => `${item.lead} ${item.text}`))] : []),
      ...(section.paragraphs ?? []).flatMap((text) => ['', text]),
    ]),

    '## Projects',
    `HourForge: ${PAGE.hourforge}`,
    bullets(HOURFORGE_CAPABILITIES.map(([what, how]) => `${what} (${how})`)),
    '',
    `Serwio: ${SERWIO_SUMMARY}`,
    '',
    ...featured.flatMap((p) => [project(p), '']),

    '## Sisyphus the Mushroom (game)',
    PAGE.gameTag,
    '',
    PAGE.game,
    bullets(GAME_SCALE.map(([value, label]) => `${value} ${label}`)),
    '',
    PAGE.gameOrigin,
    '',
    SISYPHUS_INTRO,
    ...SISYPHUS_FEATURES.flatMap((f) => ['', `${f.title}: ${f.text}`]),
    ...(sisyphus ? ['', bullets([`GitHub: ${sisyphus.github}`])] : []),
    '',
    '### Developer tools',
    TOOLS_INTRO,
    ...TOOLS.flatMap((tool) => ['', `${tool.name}: ${tool.text}`]),
    '',
    TOOLS_NOTE,

    '## Smaller projects (learning/)',
    ...LEARNING_PROJECTS.flatMap((p) => [project(p), '']),

    '## Skills',
    ...STACK.map((tile) => `- ${tile.title}: ${tile.tags.join(', ')}`),

    '## About',
    ...PAGE.about.flatMap((text) => [text, '']),
    bullets(ABOUT_TRAITS.map(([title, text]) => `${title}: ${text}`)),

    '## PJATK{AI} research club',
    PAGE.club,
    bullets(CLUB_EVENTS.map((e) => `${e.date}: ${e.title}`)),
    '',
    '### SLLAPP, ScienceCom 2026',
    PAGE.sllapp,
    '',
    PAGE.sllappTeam,
    '',
    'How a sign becomes a point:',
    bullets(SLLAPP_WALKTHROUGH.map((s) => `${s.title}: ${s.text} ${s.contribution}`)),
    '',
    'Technical flow (parts marked "mine" are my work):',
    bullets(SLLAPP_PIPELINE.map((s) => `${s.layer}, ${s.title}: ${s.text}${s.mine ? ' (mine)' : ''}`)),

    '## History',
    PAGE.history,
    bullets(
      LEDGER.map(
        (row) => `${row.title}, ${row.where} (${row.years}${row.ongoing ? 'now' : ''}): ${row.text}`,
      ),
    ),
    '',
    `CCNA: Introduction to Networks. ${CERT_TEXT} Certificate: ${SITE_URL}/ccna.pdf`,

    '## Contact',
    PAGE.contact,
    bullets([`Email: ${CONTACT.email}`, `GitHub: ${CONTACT.github}`, `LinkedIn: ${CONTACT.linkedin}`]),
  ];
  // headings get a blank line before them; tokens become today's numbers
  const text = parts
    .map((line) => (/^#{1,3} /.test(line) ? `\n${line}\n` : line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return fillTokens(text, values, today) + '\n';
}

/** The short profile for `/llms.txt`: who, what, where to read more. */
export function llmsTxt(): string {
  return [
    '# Maciej Serafin',
    '',
    '> Software developer from Gdańsk, Poland. Most of my experience is in Java & Spring. Open to an internship or first backend role, available right away.',
    '',
    PAGE.lead,
    '',
    '## Read more',
    `- [Full text of the site](${SITE_URL}/llms-full.txt): README, every project with its details, the game and its tools, skills, history`,
    `- [Website](${SITE_URL}/)`,
    `- [CCNA: Introduction to Networks certificate](${SITE_URL}/ccna.pdf)`,
    '',
    '## Projects',
    ...MAIN_PROJECTS.map((p) => `- [${p.title ?? p.name}](${p.href ?? p.github}): ${p.kind}, ${p.status}`),
    '',
    '## Contact',
    `- Email: ${CONTACT.email}`,
    `- [GitHub](${CONTACT.github})`,
    `- [LinkedIn](${CONTACT.linkedin})`,
    '',
  ].join('\n');
}
