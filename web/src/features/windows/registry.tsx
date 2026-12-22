import type { ReactNode } from 'react';
import { ReadmeWindow } from '@/components/sections/about/ReadmeWindow';
import { ActivityPanel } from '@/components/sections/activity/ActivityPanel';
import { SllappGalleryWindow } from '@/components/sections/club/SllappGallery';
import { SllappWalkthrough } from '@/components/sections/club/SllappWalkthrough';
import { SisyphusTools } from '@/components/sections/game/SisyphusTools';
import { SisyphusWindow } from '@/components/sections/game/SisyphusWindow';
import { CertificateWindow } from '@/components/sections/history/CertificateWindow';
import { ProjectWindow } from '@/components/sections/projects/ProjectWindow';
import { SLLAPP_MEDIA } from '@/content/club';
import { TOOLS } from '@/content/game';
import { findProject, projectScreens, type Project } from '@/content/projects';
import { ImageWindow } from './ImageWindow';
import {
  PROJECT_IMAGE_WINDOW_PREFIX,
  SLLAPP_GALLERY_WINDOW,
  SLLAPP_WALKTHROUGH_WINDOW,
  TOOL_IMAGE_WINDOW,
} from './keys';

export type WindowPage = { title: string; body: ReactNode; imageRatio?: number; imageControls?: boolean };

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

function imageWindow(src: string, title: string, pixelated = false, ratio?: number): WindowPage {
  return {
    title,
    imageRatio: ratio ?? IMAGE_RATIOS[src] ?? 16 / 10,
    body: <ImageWindow src={src} title={title} pixelated={pixelated} />,
  };
}

/** Windows that are not plain project cards. Keys are what buttons, the terminal and Spotlight open. */
export const PAGES: Record<string, WindowPage> = {
  activity: { title: 'activity · last 3 months', body: <ActivityPanel /> },
  [SLLAPP_WALKTHROUGH_WINDOW]: { title: 'SLLAPP · How a sign becomes a point', body: <SllappWalkthrough /> },
  'sisyphus-title': imageWindow('/title.webp', 'Sisyphus the Mushroom', true),
  'about-photo': imageWindow('/photo.webp', 'Maciej Serafin'),
  'sisyphus-game': { title: "Sisyphus the Mushroom · how it's built", body: <SisyphusWindow /> },
  'sisyphus-tools': { title: 'Sisyphus the Mushroom · developer tools', body: <SisyphusTools /> },
  readme: { title: 'README.md · maciej', body: <ReadmeWindow /> },
  cert: { title: 'ccna-introduction-to-networks.pdf', body: <CertificateWindow /> },
};

function projectPage(p: Project): WindowPage {
  return { title: `${p.title ?? p.name} · ${p.kind}`, body: <ProjectWindow project={p} /> };
}

/** Resolves a window key: special pages first, then projects (same order as the prototype). */
export function resolveWindow(key: string, item?: string): WindowPage | null {
  if (key === SLLAPP_GALLERY_WINDOW) {
    const index = Math.max(
      0,
      SLLAPP_MEDIA.findIndex((media) => media.id === item),
    );
    const { width, height } = SLLAPP_MEDIA[index]!;
    return {
      title: 'SLLAPP · gallery',
      body: <SllappGalleryWindow index={index} />,
      imageRatio: width / height,
      imageControls: true,
    };
  }
  if (key === TOOL_IMAGE_WINDOW) {
    const tool = TOOLS.find((t) => t.src === item);
    return tool
      ? imageWindow(tool.src, `Sisyphus the Mushroom · ${tool.name}`, tool.pixel, tool.width / tool.height)
      : null;
  }
  if (key.startsWith(PROJECT_IMAGE_WINDOW_PREFIX)) {
    const project = findProject(key.slice(PROJECT_IMAGE_WINDOW_PREFIX.length));
    if (!project || project.mediaLayout === 'hidden') return null;
    const screen = projectScreens(project).find((view) => view.src === item);
    if (!screen) return null;
    return imageWindow(screen.src, screen.caption);
  }
  const page = PAGES[key];
  if (page) return page;
  const project = findProject(key);
  return project ? projectPage(project) : null;
}
