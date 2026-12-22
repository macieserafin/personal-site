import type { Project } from '@/content/projects';

/** The window key a project opens (the game has its own page). */
export const windowKeyFor = (p: Project) => (p.game ? 'sisyphus-game' : p.id);

export const PROJECT_IMAGE_WINDOW_PREFIX = 'project-image:';

export const SLLAPP_GALLERY_WINDOW = 'sllapp-gallery';
export const SLLAPP_WALKTHROUGH_WINDOW = 'sllapp-walkthrough';

/** The window that shows one tool screenshot large; the screenshot's src is the window item. */
export const TOOL_IMAGE_WINDOW = 'sisyphus-tool-image';

/** Windows that are neither a project card nor a collection. */
export type SpecialWindow =
  | 'readme'
  | 'cert'
  | 'activity'
  | 'about-photo'
  | 'sisyphus-title'
  | 'sisyphus-game'
  | 'sisyphus-tools'
  | 'sllapp-walkthrough';
