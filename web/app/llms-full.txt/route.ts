import { siteMarkdown } from '@/components/seo/digest';

export const dynamic = 'force-static';

/** /llms-full.txt: every section and window of the site as Markdown, including the README. */
export function GET() {
  return new Response(siteMarkdown(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
