'use client';

import { useState } from 'react';
import { projectScreens, type Project } from '@/content/projects';
import { projectImageKey } from '@/features/windows/keys';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import styles from './ProjectScreens.module.css';

export function ProjectScreens({ project }: { project: Project }) {
  const [selected, setSelected] = useState(0);
  const { open: openWindow } = useWindowActions();
  const screens = projectScreens(project);
  const screen = screens[selected]!;

  return (
    <figure className={styles.gallery} data-layout={project.mediaLayout} data-project={project.id}>
      <button
        type="button"
        className={styles.imageButton}
        aria-haspopup="dialog"
        aria-label={`Enlarge: ${screen.caption}`}
        onClick={(e) => openWindow(projectImageKey(project.id), e.currentTarget, screen.src)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- screenshots keep their original ratios */}
        <img src={screen.preview ?? screen.src} alt={screen.caption} className={styles.screen} />
      </button>
      <figcaption className={styles.caption}>
        <span className={styles.captionText} aria-live="polite">
          {screens.map((view, index) => (
            <span key={view.src} aria-hidden={selected !== index}>
              {view.caption}
            </span>
          ))}
        </span>
        {screens.length > 1 && (
          <div className={styles.choices} role="group" aria-label="Project screenshots">
            {screens.map((view, index) => (
              <button
                key={view.src}
                type="button"
                aria-pressed={selected === index}
                aria-label={view.caption}
                title={view.caption}
                onClick={() => setSelected(index)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static thumbnail */}
                <img src={view.preview ?? view.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
