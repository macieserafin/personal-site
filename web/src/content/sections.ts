/** The sections of the home page in page order, each with the name it goes by unless a menu has its own. */
export const SECTION_LABELS = {
  top: 'Home',
  work: 'Work',
  serwio: 'Serwio',
  projects: 'Projects',
  game: 'Game',
  stack: 'Stack',
  about: 'About',
  club: 'Club',
  sll: 'SLLAPP',
  history: 'History',
  contact: 'Contact',
} as const;

export type SectionId = keyof typeof SECTION_LABELS;

export const sectionHref = (id: SectionId) => `#${id}` as const;
