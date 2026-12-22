import { PROJECTS_BY_ID } from '@/content/projects';

/** One round trip to hourforge.pl in ms; `query` keeps it out of the cache. Throws when the request fails. */
export async function timeHourForge(query: string): Promise<number> {
  const started = performance.now();
  await fetch(`${PROJECTS_BY_ID.hourforge.href}/?${query}`, { mode: 'no-cors', cache: 'no-store' });
  return Math.round(performance.now() - started);
}

/** Round-trip time to hourforge.pl in ms, or null when it cannot be reached. */
export async function pingHourForge(): Promise<number | null> {
  try {
    return await timeHourForge(`ping=${Date.now()}`);
  } catch {
    return null;
  }
}
