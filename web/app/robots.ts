import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/profile';

export const dynamic = 'force-static';

/** Every crawler, AI ones included, may read the whole site. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      ...['GPTBot', 'ClaudeBot', 'Google-Extended', 'PerplexityBot', 'CCBot', 'Applebot-Extended'].map(
        (userAgent) => ({
          userAgent,
          allow: '/',
        }),
      ),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
