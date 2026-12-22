import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/profile';
import { CERTIFICATE } from '@/content/certificate';
import { PROJECT_PAGES } from '@/content/project-pages';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(process.env.BUILD_TIME ?? Date.now());
  return [
    { url: `${SITE_URL}/`, lastModified, priority: 1 },
    ...PROJECT_PAGES.map(({ slug }) => ({
      url: `${SITE_URL}/projects/${slug}`,
      lastModified,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/llms.txt`, lastModified, priority: 0.5 },
    { url: `${SITE_URL}/llms-full.txt`, lastModified, priority: 0.5 },
    { url: `${SITE_URL}${CERTIFICATE.pdf}`, lastModified, priority: 0.3 },
  ];
}
