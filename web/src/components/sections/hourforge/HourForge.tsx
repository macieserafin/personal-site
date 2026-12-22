import { OpenButton } from '@/features/windows/OpenButton';
import { RichText } from '@/components/ui/RichText';
import { StatusDot } from '@/features/live-data/StatusDot';
import { PROJECTS_BY_ID } from '@/content/projects';
import { HOURFORGE_CAPABILITIES, HOURFORGE_TEXT } from '@/content/site';
import { BrowserFrame } from './BrowserFrame';
import { HourForgeNumbers } from './HourForgeNumbers';
import { HourForgeStatus } from './HourForgeStatus';
import styles from './HourForge.module.css';

const hourforge = PROJECTS_BY_ID.hourforge;

/** Flagship project: HourForge, the SaaS that runs in production. */
export function HourForge() {
  return (
    <section className={styles.flag} id="work">
      <div>
        <div className={`${styles.kicker} rv`}>
          <StatusDot />
          live · open source · built solo
        </div>
        <h2 className="rv">HourForge</h2>
        <p className={`p ${styles.text} rv`}>
          <RichText text={HOURFORGE_TEXT[0]} />
        </p>
        <p className={`p ${styles.text} ${styles.more} rv`}>{HOURFORGE_TEXT[1]}</p>
        <HourForgeNumbers />
        <HourForgeStatus />
        <ul className={`${styles.capabilities} rv`}>
          {HOURFORGE_CAPABILITIES.map(([what, how]) => (
            <li key={what}>
              {what}
              <span>{how}</span>
            </li>
          ))}
        </ul>
        <div className={`row ${styles.actions} rv`}>
          <a className="btn w" href={hourforge.href} target="_blank" rel="noopener">
            Open app ↗
          </a>
          <a className="btn" href={hourforge.github} target="_blank" rel="noopener">
            GitHub ↗
          </a>
          <OpenButton window="hourforge">Details →</OpenButton>
        </div>
      </div>
      <div className={`${styles.stage} rv`}>
        <BrowserFrame />
      </div>
    </section>
  );
}
