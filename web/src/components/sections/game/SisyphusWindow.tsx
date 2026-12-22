import { Fragment } from 'react';
import { ProjectScreens } from '@/components/sections/projects/ProjectScreens';
import { STATUS_COLOR } from '@/components/sections/projects/statusColor';
import { Chips } from '@/components/ui/Chips';
import { OpenButton } from '@/features/windows/OpenButton';
import { SISYPHUS_CHIPS, SISYPHUS_DEMO, SISYPHUS_FEATURES, SISYPHUS_INTRO } from '@/content/game';
import { PROJECTS_BY_ID } from '@/content/projects';
import styles from '@/features/windows/Window.module.css';

const sisyphus = PROJECTS_BY_ID['sisyphus-the-mushroom'];

/** The "how it's built" window of the game. */
export function SisyphusWindow() {
  return (
    <>
      <div className={styles.projectOverview}>
        <div className={styles.projectIntro}>
          <div className={styles.projectCopy}>
            <div className={styles.category}>
              ~/projects/sisyphus-the-mushroom ·{' '}
              <span style={{ color: STATUS_COLOR[sisyphus.status] }}>{`● ${sisyphus.status}`}</span>
            </div>
            <h3>Sisyphus the Mushroom</h3>
            <p>{SISYPHUS_INTRO}</p>
          </div>
          <ProjectScreens project={sisyphus} />
        </div>
      </div>
      <div className={styles.cols}>
        {[SISYPHUS_FEATURES.slice(0, 2), SISYPHUS_FEATURES.slice(2)].map((column) => (
          <div key={column[0]!.title}>
            {column.map((feature) => (
              <Fragment key={feature.title}>
                <h5>{feature.title}</h5>
                <p className={styles.flush}>{feature.text}</p>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
      <Chips items={SISYPHUS_CHIPS} />
      <div className="row">
        <a className="btn w" href={SISYPHUS_DEMO}>
          Download demo ↓
        </a>
        <a className="btn" href={sisyphus.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <OpenButton window="sisyphus-tools">Developer tools →</OpenButton>
      </div>
    </>
  );
}
