/** Short texts shown in the page sections, shared with the full-text version for AI readers. */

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
  ['28k', 'lines of engine and game code'],
  ['3', 'developer tools I built'],
  ['130+', 'automated tests'],
] as const;
