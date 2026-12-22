import type { ProjectStatus } from '@/content/projects';

export const STATUS_COLOR: Record<ProjectStatus, string> = {
  live: 'var(--ok)',
  deployed: 'var(--ok)',
  demo: 'var(--blue)',
  'in progress': 'var(--warn)',
  completed: 'var(--ok)',
  complete: 'var(--dim)',
  v1: 'var(--dim)',
};
