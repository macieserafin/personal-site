import { PROFILE } from './profile';
import { PROJECTS_BY_ID, type ProjectId } from './projects';

/** Projects that also get a page of their own (/projects/<slug>), so each can show up in search results. */
export const PROJECT_PAGES = [
  { slug: 'hourforge', name: 'HourForge', project: 'hourforge' },
  { slug: 'serwio', name: 'Serwio', project: 'serwio' },
  { slug: 'sllapp', name: 'SLLAPP', project: 'sllapp-sign-language-learning-game' },
  { slug: 'sisyphus-the-mushroom', name: 'Sisyphus the Mushroom', project: 'sisyphus-the-mushroom' },
] as const satisfies readonly { slug: string; name: string; project: ProjectId }[];

export type ProjectPageSlug = (typeof PROJECT_PAGES)[number]['slug'];

export function projectPageMeta(slug: ProjectPageSlug) {
  const page = PROJECT_PAGES.find((p) => p.slug === slug)!;
  return { title: `${page.name} · ${PROFILE.name}`, description: PROJECTS_BY_ID[page.project].description };
}
