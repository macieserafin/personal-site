import { CONTACT, PROFILE, SITE_URL } from '@/content/profile';
import { fillTokens } from '@/lib/live/fields';
import { SNAPSHOT } from '@/lib/live/snapshot';
import { plainText } from '@/lib/rich-text';
import type { LiveValues } from '@/lib/live/sources';
import { CERTIFICATE } from '@/content/certificate';
import { CLUB_EVENTS, SLLAPP_PIPELINE, SLLAPP_WALKTHROUGH } from '@/content/club';
import { SISYPHUS_FEATURES, SISYPHUS_INTRO, TOOLS, TOOLS_INTRO, TOOLS_NOTE } from '@/content/game';
import { LEDGER } from '@/content/history';
import { LEARNING_PROJECTS, MAIN_PROJECTS, type Project } from '@/content/projects';
import { README_INTRO, README_SECTIONS } from '@/content/readme';
import {
  ABOUT_TEXT,
  ABOUT_TRAITS,
  CLUB_TEXT,
  CONTACT_TEXT,
  GAME_ORIGIN,
  GAME_SCALE,
  GAME_TAGLINE,
  GAME_TEXT,
  HERO_LEAD,
  HISTORY_TEXT,
  HOURFORGE_CAPABILITIES,
  HOURFORGE_TEXT,
  SERWIO_SUMMARY,
  SLLAPP_TEAM,
  SLLAPP_TEXT,
} from '@/content/site';
import { STACK } from '@/content/stack';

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
  values: Partial<LiveValues> = SNAPSHOT.values,
): string {
  const featured = MAIN_PROJECTS.filter((p) => !p.game);
  const sisyphus = MAIN_PROJECTS.find((p) => p.game);
  const parts = [
    `# ${PROFILE.name} · ${PROFILE.role}`,
    `Gdańsk, Poland · ${SITE_URL}`,
    '',
    'Open to an internship or first backend role in Java & Spring. Available right away.',
    bullets([`Email: ${CONTACT.email}`, `GitHub: ${CONTACT.github}`, `LinkedIn: ${CONTACT.linkedin}`]),
    '',
    plainText(HERO_LEAD),

    '## README',
    README_INTRO,
    ...README_SECTIONS.flatMap((section) => [
      '',
      `### ${section.heading.replace(/^#+\s*/, '')}`,
      ...(section.items ? [bullets(section.items.map((item) => `${item.lead} ${item.text}`))] : []),
      ...(section.paragraphs ?? []).flatMap((text) => ['', text]),
    ]),

    '## Projects',
    `HourForge: ${plainText(HOURFORGE_TEXT[0])} Live, open source, built solo.\n\n${HOURFORGE_TEXT[1]}`,
    bullets(HOURFORGE_CAPABILITIES.map(([what, how]) => `${what} (${how})`)),
    '',
    `Serwio: ${SERWIO_SUMMARY}`,
    '',
    ...featured.flatMap((p) => [project(p), '']),

    '## Sisyphus the Mushroom (game)',
    GAME_TAGLINE,
    '',
    GAME_TEXT,
    bullets(GAME_SCALE.map(([value, label]) => `${value} ${label}`)),
    '',
    GAME_ORIGIN,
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
    ...ABOUT_TEXT.flatMap((text) => [text, '']),
    bullets(ABOUT_TRAITS.map(([title, text]) => `${title}: ${text}`)),

    '## PJATK{AI} research club',
    CLUB_TEXT,
    bullets(CLUB_EVENTS.map((e) => `${e.date}: ${e.title}`)),
    '',
    '### SLLAPP, ScienceCom 2026',
    SLLAPP_TEXT,
    '',
    plainText(SLLAPP_TEAM),
    '',
    'How a sign becomes a point:',
    bullets(SLLAPP_WALKTHROUGH.map((s) => `${s.title}: ${s.text} ${s.contribution}`)),
    '',
    'Technical flow (parts marked "mine" are my work):',
    bullets(SLLAPP_PIPELINE.map((s) => `${s.layer}, ${s.title}: ${s.text}${s.mine ? ' (mine)' : ''}`)),

    '## History',
    HISTORY_TEXT,
    bullets(
      LEDGER.map(
        (row) => `${row.title}, ${row.where} (${row.years}${row.ongoing ? 'now' : ''}): ${row.text}`,
      ),
    ),
    '',
    `${CERTIFICATE.title}. ${CERTIFICATE.text} Certificate: ${SITE_URL}${CERTIFICATE.pdf}`,

    '## Contact',
    CONTACT_TEXT,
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
    `# ${PROFILE.name}`,
    '',
    '> Software developer from Gdańsk, Poland. Most of my experience is in Java & Spring. Open to an internship or first backend role, available right away.',
    '',
    plainText(HERO_LEAD),
    '',
    '## Read more',
    `- [Full text of the site](${SITE_URL}/llms-full.txt): README, every project with its details, the game and its tools, skills, history`,
    `- [Website](${SITE_URL}/)`,
    `- [${CERTIFICATE.title} certificate](${SITE_URL}${CERTIFICATE.pdf})`,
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
