import type { SectionId } from './sections';

export type HistoryKind = 'edu' | 'work' | 'comm';

/** Timeline starts here; "now" (and the end of the track) comes from today's date. */
export const FIRST_YEAR = 2019;
/** room after "now" at the right end of the track */
export const AFTER_NOW = 0.35;

export type LedgerRow = {
  title: string;
  /** shown on hover instead of `where` */
  summary: string;
  where: string;
  kind: HistoryKind;
  years: string;
  /** still ongoing: years end with "now" in green */
  ongoing?: boolean;
  /** indented under the previous row */
  child?: boolean;
  text: string;
  tags?: string[];
  /** a bar from start to end (or now), or single milestones */
  span?: { from: number; to?: number };
  milestones?: number[];
  /** opens a window or jumps to a section of the page */
  link?: { label: string } & ({ window: 'cert' } | { section: SectionId });
};

export const LEDGER: LedgerRow[] = [
  {
    title: 'Technikum',
    summary: 'IT technician · Microsoft cloud',
    where: 'TEB Edukacja, Gdynia',
    kind: 'edu',
    span: { from: 2019.67, to: 2024.5 },
    years: '2019-2024',
    text: 'I trained as an IT technician with a focus on Microsoft cloud and graduated as an IT specialist.',
    tags: ['Microsoft cloud', 'networking', 'hardware'],
  },
  {
    title: 'Solid MCG',
    summary: 'First job, kept through school and uni',
    where: 'Cash Sorting Facility',
    kind: 'work',
    span: { from: 2021 },
    years: '2021-',
    ongoing: true,
    text: 'I started here in 2021 and stayed through school and university.',
  },
  {
    title: 'Supervisor',
    summary: 'Tasks, data and team organisation',
    where: 'at Solid MCG',
    kind: 'work',
    span: { from: 2024 },
    years: '2024-',
    ongoing: true,
    child: true,
    text: "Assigning tasks, entering data into the system and organising the team's work.",
    tags: ['team coordination', 'prioritisation', 'data accuracy'],
  },
  {
    title: 'PJATK',
    summary: 'Engineering degree · Cybersecurity',
    where: 'Computer Science, Gdańsk',
    kind: 'edu',
    span: { from: 2024.75 },
    years: '2024-',
    ongoing: true,
    text: 'Full-time engineering degree at the Polish-Japanese Academy of Information Technology, Cybersecurity specialisation, semester {{pjatk.semester}} of 7.',
    tags: ['cybersecurity', 'algorithms', 'networks'],
  },
  {
    title: 'CCNA ITN',
    summary: 'Introduction to Networks course',
    where: 'Cisco Networking Academy',
    kind: 'comm',
    milestones: [2026.5],
    years: '2026',
    text: 'CCNA: Introduction to Networks, offered by PJATK through the Cisco Networking Academy program. Completed 30 June 2026.',
    link: { label: 'View certificate →', window: 'cert' },
  },
  {
    title: 'PJATK{AI}',
    summary: 'Club projects, meetups, SLLAPP',
    where: 'AI research club',
    kind: 'comm',
    milestones: [2026.62],
    years: '2026',
    text: 'I wrote the backend of SLLAPP, a sign language learning game, for ScienceCom 2026.',
    link: { label: 'Jump to the club →', section: 'club' },
  },
];

export type YearItem = {
  year: string;
  kind: HistoryKind;
  label: string;
  title: string;
  text: string;
  /** the window with the proof behind this entry */
  open?: 'cert';
};

/** The same story as a vertical log for phones. */
export const YEAR_LOG: YearItem[] = [
  {
    year: '2019',
    kind: 'edu',
    label: 'education',
    title: 'Technikum, TEB Edukacja',
    text: 'IT technician in Gdynia, Microsoft cloud technologies.',
  },
  {
    year: '2021',
    kind: 'work',
    label: 'work',
    title: 'First job, Solid MCG',
    text: 'Cash Sorting Facility, alongside school.',
  },
  {
    year: '2024',
    kind: 'edu',
    label: 'education',
    title: 'Graduated as an IT specialist',
    text: 'Technikum, 2019-2024.',
  },
  {
    year: '2024',
    kind: 'work',
    label: 'work',
    title: 'Supervisor at Solid MCG',
    text: 'Tasks, data and team organisation, since 2024.',
  },
  {
    year: '2024',
    kind: 'edu',
    label: 'education',
    title: 'Computer Science @ PJATK',
    text: 'Gdańsk, Cybersecurity specialisation, semester {{pjatk.semester}} of 7.',
  },
  {
    year: '2026',
    kind: 'comm',
    label: 'certificate',
    title: 'CCNA: Introduction to Networks',
    text: 'Cisco Networking Academy · PJATK.',
    open: 'cert',
  },
  {
    year: '2026',
    kind: 'comm',
    label: 'community',
    title: 'PJATK{AI} research club',
    text: 'Club projects, meetups, SLLAPP.',
  },
  {
    year: 'now',
    kind: 'work',
    label: 'status',
    title: 'Open to work',
    text: 'Internship or first backend role.',
  },
];
