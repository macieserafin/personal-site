import type { Project, ProjectId } from '@/content/projects';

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

export const PROJECT_IMAGE_WINDOW_PREFIX = 'project-image:';

/** Windows that show one `item` of a collection, so they cannot open without it. */
export type CollectionWindow =
  'sllapp-gallery' | 'sisyphus-tool-image' | `${typeof PROJECT_IMAGE_WINDOW_PREFIX}${ProjectId}`;

/** Windows that open by their key alone. */
export type PlainWindow = SpecialWindow | ProjectId;

export type WindowKey = PlainWindow | CollectionWindow;

/** The window key a project opens (the game has its own page). */
export const windowKeyFor = (p: Project): PlainWindow => (p.game ? 'sisyphus-game' : p.id);

export const projectImageKey = (id: ProjectId): CollectionWindow => `${PROJECT_IMAGE_WINDOW_PREFIX}${id}`;

export const SLLAPP_GALLERY_WINDOW = 'sllapp-gallery';
export const SLLAPP_WALKTHROUGH_WINDOW = 'sllapp-walkthrough';

/** The window that shows one tool screenshot large; the screenshot's src is the window item. */
export const TOOL_IMAGE_WINDOW = 'sisyphus-tool-image';
