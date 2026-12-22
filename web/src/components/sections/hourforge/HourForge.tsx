import { OpenButton } from '@/components/ui/OpenButton';
import { StatusDot } from '@/components/ui/StatusDot';
import { BrowserFrame } from './BrowserFrame';
import { HourForgeNumbers } from './HourForgeNumbers';
import { HourForgeStatus } from './HourForgeStatus';
import styles from './HourForge.module.css';
import { PROJECTS_BY_ID } from '@/content/projects';
import { HOURFORGE_CAPABILITIES } from '@/content/site';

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
          A time-tracking app for small teams: start a timer or add hours by hand, then see where the week
          went. Free at{' '}
          <a href={hourforge.href} target="_blank" rel="noopener">
            hourforge.pl
          </a>
          , or on your own server.
        </p>
        <p className={`p ${styles.text} ${styles.more} rv`}>
          The API is a modular monolith with one package per area. Only the backend checks permissions, and
          the app&apos;s database account can&apos;t change the schema that Flyway owns.
        </p>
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
          <OpenButton modalKey="hourforge">Details →</OpenButton>
        </div>
      </div>
      <div className={`${styles.stage} rv`}>
        <BrowserFrame />
      </div>
    </section>
  );
}
