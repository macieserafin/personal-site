import { SLLAPP_MEDIA } from '@/content/club';
import { TOOLS } from '@/content/game';
import { findProject, projectScreens } from '@/content/projects';
import { PROFILE } from '@/content/profile';
import { MONTHS } from '@/lib/activity';
import { PROJECT_IMAGE_WINDOW_PREFIX, type SpecialWindow, type WindowKey } from './keys';

/** What the dock and the menubar know about a window, without rendering it. */
export type WindowMeta = {
  title: string;
  /** set for picture windows, which keep these proportions */
  imageRatio?: number;
  imageControls?: boolean;
  /** the single picture such a window shows; the title is its alt text */
  image?: { src: string; pixelated: boolean };
};

// The exported desktop screenshots are 16:10. These originals have different proportions.
const IMAGE_RATIOS: Partial<Record<string, number>> = {
  '/title.webp': 4 / 3,
  '/photo.webp': 2443 / 2163,
  '/village-night.webp': 4 / 3,
  '/boss.webp': 4 / 3,
  '/forest.webp': 4 / 3,
  '/shots/sll-round.webp': 1000 / 626,
  '/shots/sll-lab-round.webp': 900 / 1056,
  '/shots/train-phone.webp': 670 / 1450,
};

function imageWindow(src: string, title: string, pixelated = false, ratio?: number): WindowMeta {
  return { title, imageRatio: ratio ?? IMAGE_RATIOS[src] ?? 16 / 10, image: { src, pixelated } };
}

const SPECIAL: Record<SpecialWindow, WindowMeta> = {
  activity: { title: `activity · last ${MONTHS} months` },
  'sllapp-walkthrough': { title: 'SLLAPP · How a sign becomes a point' },
  'sisyphus-title': imageWindow('/title.webp', 'Sisyphus the Mushroom', true),
  'about-photo': imageWindow('/photo.webp', PROFILE.name),
  'sisyphus-game': { title: "Sisyphus the Mushroom · how it's built" },
  'sisyphus-tools': { title: 'Sisyphus the Mushroom · developer tools' },
  readme: { title: 'README.md · maciej' },
  cert: { title: 'ccna-introduction-to-networks.pdf' },
};

export const isSpecialWindow = (key: string): key is SpecialWindow => Object.hasOwn(SPECIAL, key);

/** Position of the gallery item; an unknown one shows the first. */
export const galleryIndex = (item?: string) =>
  Math.max(
    0,
    SLLAPP_MEDIA.findIndex((media) => media.id === item),
  );

/** Resolves a window key: special windows first, then projects. Null when there is nothing to show. */
export function windowMeta(key: WindowKey, item?: string): WindowMeta | null {
  if (key === 'sllapp-gallery') {
    const { width, height } = SLLAPP_MEDIA[galleryIndex(item)]!;
    return { title: 'SLLAPP · gallery', imageRatio: width / height, imageControls: true };
  }
  if (key === 'sisyphus-tool-image') {
    const tool = TOOLS.find((t) => t.src === item);
    return tool
      ? imageWindow(tool.src, `Sisyphus the Mushroom · ${tool.name}`, tool.pixel, tool.width / tool.height)
      : null;
  }
  if (key.startsWith(PROJECT_IMAGE_WINDOW_PREFIX)) {
    const project = findProject(key.slice(PROJECT_IMAGE_WINDOW_PREFIX.length));
    if (!project || project.mediaLayout === 'hidden') return null;
    const screen = projectScreens(project).find((view) => view.src === item);
    return screen ? imageWindow(screen.src, screen.caption) : null;
  }
  if (isSpecialWindow(key)) return SPECIAL[key];
  const project = findProject(key);
  return project ? { title: `${project.title ?? project.name} · ${project.kind}` } : null;
}
