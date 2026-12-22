/** What the dock shows: its fixed icons, and the pictures of the windows that have one. */
import type { ReactNode } from 'react';
import { CERTIFICATE } from '@/content/certificate';
import { PROJECTS_BY_ID } from '@/content/projects';
import { SECTION_LABELS, type SectionId } from '@/content/sections';
import type { WindowKey } from '@/features/windows/keys';

/** An icon with no section is the terminal's. */
export type DockItem = { label: string; section?: SectionId; icon: ReactNode };

const section = (id: SectionId, icon: ReactNode, label: string = SECTION_LABELS[id]): DockItem => ({
  label,
  section: id,
  icon,
});

export const ITEMS: (DockItem | 'separator')[] = [
  section('top', <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />),
  section(
    'work',
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18" />
    </>,
  ),
  section(
    'game',
    <>
      <rect x="2" y="7" width="20" height="11" rx="4" />
      <path d="M7 11v3M5.5 12.5h3M16 12h.01M18 14h.01" />
    </>,
  ),
  section(
    'stack',
    <>
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="13" y="3" width="8" height="8" rx="1" />
      <rect x="3" y="13" width="8" height="8" rx="1" />
      <rect x="13" y="13" width="8" height="8" rx="1" />
    </>,
  ),
  section(
    'about',
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>,
  ),
  section(
    'club',
    <path d="M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2" />,
    'PJATK{AI}',
  ),
  section(
    'history',
    <>
      <circle cx="6" cy="6" r="2" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="12" r="2" />
      <path d="M6 8v8M8 6h4a4 4 0 0 1 4 4" />
    </>,
  ),
  'separator',
  { label: 'Terminal', icon: <path d="M5 7l5 5-5 5M12 17h7" /> },
  section(
    'contact',
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>,
  ),
];

const { hourforge, 'sisyphus-the-mushroom': sisyphus } = PROJECTS_BY_ID;

/**
 * Thumbnails for windows that have a picture; the rest get a glyph with their first letter. Looked up by any
 * dock icon (also minimised sections), but only window keys can be listed.
 */
export const THUMBNAILS: Partial<Record<string, string>> = {
  hourforge: hourforge.cover,
  'sisyphus-game': sisyphus.image,
  cert: CERTIFICATE.image,
  readme: '/photo.webp',
} satisfies Partial<Record<WindowKey, string>>;
