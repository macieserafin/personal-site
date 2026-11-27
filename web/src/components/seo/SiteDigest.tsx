import { Fragment } from 'react';
import { siteMarkdown } from '@/content/digest';

/**
 * The full text of the site (every section and window, the README included) in plain HTML, kept `hidden`.
 * People see the same text in the page and its windows; crawlers and AI assistants that do not click
 * or run JavaScript read it here. Nothing in it is visible or focusable.
 */
export function SiteDigest() {
  const blocks = siteMarkdown().split(/\n{2,}/);
  return (
    <div hidden data-site-digest>
      {blocks.map((block, i) => {
        const heading = /^(#{1,3}) (.*)$/.exec(block);
        if (heading) {
          const Tag = (['h1', 'h2', 'h3'] as const)[heading[1]!.length - 1]!;
          // the page already has its own h1
          return <Tag key={i}>{heading[2]}</Tag>;
        }
        const lines = block.split('\n');
        const list = lines.filter((line) => line.startsWith('- '));
        const prose = lines.filter((line) => !line.startsWith('- '));
        return (
          <Fragment key={i}>
            {prose.length > 0 && <p>{prose.join(' ')}</p>}
            {list.length > 0 && (
              <ul>
                {list.map((line) => (
                  <li key={line}>{line.slice(2)}</li>
                ))}
              </ul>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
