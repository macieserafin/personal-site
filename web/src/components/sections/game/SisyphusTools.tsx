'use client';

import { useOs } from '@/components/os/OsProvider';
import { TOOLS, TOOLS_INTRO, TOOLS_NOTE } from '@/content/game';
import { TOOL_IMAGE_WINDOW } from '@/features/windows/keys';
import styles from './SisyphusTools.module.css';

/** The private tools behind Sisyphus the Mushroom, with real screenshots. */
export function SisyphusTools() {
  const { openWindow } = useOs();
  return (
    <>
      <div className={styles.category}>~/projects/sisyphus-the-mushroom/tools</div>
      <h3>The tools behind the game</h3>
      <p>{TOOLS_INTRO}</p>
      <div className={styles.list}>
        {TOOLS.map((tool) => (
          <figure key={tool.name} className={styles.tool}>
            <button
              type="button"
              className={styles.imageButton}
              aria-haspopup="dialog"
              aria-label={`Enlarge: ${tool.name}`}
              onClick={(e) => openWindow(TOOL_IMAGE_WINDOW, e.currentTarget, tool.src)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static export; keep the pixels */}
              <img
                className={tool.pixel ? 'pix' : undefined}
                src={tool.src}
                alt={tool.alt}
                width={tool.width}
                height={tool.height}
                loading="lazy"
              />
            </button>
            <figcaption>
              <b>{tool.name}</b>
              {tool.text}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className={styles.note}>{TOOLS_NOTE}</p>
    </>
  );
}
