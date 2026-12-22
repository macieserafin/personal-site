/**
 * The saved live values: written by `scripts/snapshot.ts`, shown until newer ones are fetched. The only place
 * that reads the file as a module.
 */
import snapshot from '@/content/live-snapshot.json';
import type { LiveValues, SourceKey } from './sources';

export type Snapshot = {
  /** when each source was last fetched, as an ISO date */
  takenAt: Partial<Record<SourceKey, string>>;
  values: Partial<LiveValues>;
};

export const SNAPSHOT = snapshot as unknown as Snapshot;
