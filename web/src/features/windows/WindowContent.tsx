import type { ReactNode } from 'react';
import { ReadmeWindow } from '@/components/sections/about/ReadmeWindow';
import { ActivityPanel } from '@/components/sections/activity/ActivityPanel';
import { SllappGalleryWindow } from '@/components/sections/club/SllappGallery';
import { SllappWalkthrough } from '@/components/sections/club/SllappWalkthrough';
import { SisyphusTools } from '@/components/sections/game/SisyphusTools';
import { SisyphusWindow } from '@/components/sections/game/SisyphusWindow';
import { CertificateWindow } from '@/components/sections/history/CertificateWindow';
import { ProjectWindow } from '@/components/sections/projects/ProjectWindow';
import { findProject } from '@/content/projects';
import { ImageWindow } from './ImageWindow';
import { SLLAPP_GALLERY_WINDOW, type SpecialWindow, type WindowKey } from './keys';
import { galleryIndex, isSpecialWindow, windowMeta, type WindowMeta } from './metadata';

const picture = (meta: WindowMeta | null) =>
  meta?.image && <ImageWindow {...meta.image} title={meta.title} />;

const SPECIAL: Record<SpecialWindow, ReactNode> = {
  activity: <ActivityPanel />,
  'sllapp-walkthrough': <SllappWalkthrough />,
  'sisyphus-title': picture(windowMeta('sisyphus-title')),
  'about-photo': picture(windowMeta('about-photo')),
  'sisyphus-game': <SisyphusWindow />,
  'sisyphus-tools': <SisyphusTools />,
  readme: <ReadmeWindow />,
  cert: <CertificateWindow />,
};

/** The body of the window that `windowMeta` describes. */
export function WindowContent({ windowKey, item }: { windowKey: WindowKey; item?: string }) {
  if (windowKey === SLLAPP_GALLERY_WINDOW) return <SllappGalleryWindow index={galleryIndex(item)} />;
  if (isSpecialWindow(windowKey)) return SPECIAL[windowKey];
  const project = findProject(windowKey);
  if (project) return <ProjectWindow project={project} />;
  // the tool and project screenshot windows
  return picture(windowMeta(windowKey, item));
}
