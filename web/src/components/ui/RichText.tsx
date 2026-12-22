import { Fragment } from 'react';
import { parseRichText } from '@/lib/rich-text';

/** Renders a content string with links and bold. Web links open in a new tab. */
export function RichText({ text }: { text: string }) {
  return parseRichText(text).map(({ text: part, href, bold }, i) => {
    if (href) {
      const external = href.startsWith('http');
      return (
        <a
          key={i}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener' : undefined}
        >
          {part}
        </a>
      );
    }
    return bold ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>;
  });
}
