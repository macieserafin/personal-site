/** The little markup shared texts use: `[text](href)` for links and `**bold**`. */
export type Segment = { text: string; href?: string; bold?: boolean };

const MARK = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;

export function parseRichText(markup: string): Segment[] {
  const segments: Segment[] = [];
  let end = 0;
  for (const match of markup.matchAll(MARK)) {
    const [whole, label, href, bold] = match;
    if (match.index > end) segments.push({ text: markup.slice(end, match.index) });
    segments.push(href ? { text: label!, href } : { text: bold!, bold: true });
    end = match.index + whole.length;
  }
  if (end < markup.length) segments.push({ text: markup.slice(end) });
  return segments;
}

/** The text without its markup. */
export const plainText = (markup: string) =>
  parseRichText(markup)
    .map((segment) => segment.text)
    .join('');
