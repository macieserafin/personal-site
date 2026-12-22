import { PROJECTS_BY_ID } from '@/content/projects';

const GITHUB_API = 'https://api.github.com';

/** GET a GitHub REST endpoint; throws on non-2xx (rate limits, offline). */
export async function githubJson<T>(path: string): Promise<T> {
  const response = await fetch(GITHUB_API + path, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()) as T;
}

/** Round-trip time to hourforge.pl in ms, or null when it cannot be reached. */
export async function pingHourForge(): Promise<number | null> {
  const started = performance.now();
  try {
    await fetch(`${PROJECTS_BY_ID.hourforge.href}/?ping=${Date.now()}`, {
      mode: 'no-cors',
      cache: 'no-store',
    });
    return Math.round(performance.now() - started);
  } catch {
    return null;
  }
}
