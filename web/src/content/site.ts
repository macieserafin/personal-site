/**
 * Short texts shown in the page sections, shared with the full-text version for AI readers.
 * HERO_LEAD, HOURFORGE_TEXT[0] and SLLAPP_TEAM are drawn with <RichText>, so only they may use `[text](href)` and
 * `**bold**`; ABOUT_TEXT[0] is drawn with <LiveText>, so it may use `{{tokens}}`.
 */
import { PROJECTS_BY_ID } from './projects';

export const HERO_LEAD =
  'Most of my experience is in [Java & Spring](#stack). I built [HourForge](#work) alone and run it in production. For [Serwio](#serwio) I designed a PostgreSQL schema split into six clear areas, and the backend on top of it. On [SLLAPP](#sll) I worked with a team and wrote the backend that connects their parts: the camera, the game and the AI model. I also built [a game from scratch](#game) in plain Java, with no game engine.';

export const HOURFORGE_TEXT = [
  `A time-tracking app for small teams: start a timer or add hours by hand, then see where the week went. Free at [hourforge.pl](${PROJECTS_BY_ID.hourforge.href}), or on your own server.`,
  "The API is a modular monolith with one package per area. Only the backend checks permissions, and the app's database account can't change the schema that Flyway owns.",
] as const;

export const GAME_TAGLINE = 'Fall in the forest, wake up in the village and head back out stronger.';
export const GAME_TEXT =
  "A top-down pixel-art action RPG I'm building alone in plain Java, with no game engine. The game loop, rendering, lighting and audio mixer are mine, and so are the editors and generators I make the maps and story scenes with.";
export const GAME_ORIGIN =
  'I started the game in 2024 and wrote its core by hand, before I worked with AI tools: the game loop, camera, collisions, combat and dialogue.';

export const ABOUT_TEXT = [
  "I study Computer Science at PJATK in Gdańsk, Cybersecurity track, semester {{pjatk.semester}} of 7. I've also had a job since 2021, first alongside technical school and now alongside full-time studies, so I'm used to planning my week around both.",
  "Since 2024 I've been a supervisor at a cash sorting facility. I hand out the team's tasks and keep the data in the system right.",
] as const;

export const CLUB_TEXT =
  'The student AI research club at PJATK. We build projects together and go to meetups and conferences.';
export const SLLAPP_TEXT =
  'A game that teaches Polish sign language fingerspelling. You sign letters to the camera, an AI model recognises them in real time, and your score lands in a ranking.';
export const SLLAPP_TEAM =
  'Built by **the whole PJATK{AI} club** on a GitHub Projects board, with one issue, branch and PR per task and CI on every change. We had a fixed date for ScienceCom and shipped on time. **I wrote the backend** and connected the camera, the game and the AI model.';

export const HISTORY_TEXT = "Since 2021 I've studied and worked at the same time.";
export const CONTACT_TEXT = "I'm looking for an internship or my first backend role.";

export const ABOUT_TRAITS = [
  ['I learn by building', 'I picked up Spring, Docker and CI on my own projects.'],
  ['I finish what I start', "HourForge runs in production, and SLLAPP shipped on ScienceCom's date."],
  [
    'I lead and I review',
    "I run a team at work and review my teammates' pull requests in Serwio and SLLAPP.",
  ],
] as const;

export const HOURFORGE_CAPABILITIES = [
  ['Teams, roles, invites', 'Spring Security'],
  ['Reports & exports', 'CSV · XLSX · PDF'],
  ['OAuth2 / OIDC, TOTP', 'Google · Jira'],
  ['CI, scans, VPS', 'Actions · Trivy · Caddy'],
] as const;

/** Short summary beside the diagram; the Details window tells the longer story. */
export const SERWIO_SUMMARY =
  'A service call starts with a specific asset at a specific site. Our team is building the workflow for the owner who requests a repair, the company that manages it and the technician who carries it out. I designed the data model and built the backend for locations, availability and orders.';

export const GAME_SCALE = [
  ['28k', 'lines of Java'],
  ['3', 'developer tools I built'],
  ['130+', 'automated tests'],
] as const;
