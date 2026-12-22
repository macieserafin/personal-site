import { llmsTxt } from '@/components/seo/digest';

export const dynamic = 'force-static';

/** /llms.txt: a short profile for AI assistants, with a link to the full text. */
export function GET() {
  return new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
