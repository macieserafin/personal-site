import { OpenButton } from '@/components/ui/OpenButton';
import { StarIcon } from '@/components/ui/StarIcon';
import { CLUB_EVENTS, SLLAPP_WALKTHROUGH_WINDOW } from '@/content/club';
import { Kanban } from './Kanban';
import { Pipeline } from './Pipeline';
import { SllappBooth, SllappGallery } from './SllappGallery';
import { SllappStats } from './SllappStats';
import styles from './Club.module.css';

const RULES = [
  <>
    <b>1</b> issue = <b>1</b> branch = <b>1</b> PR
  </>,
  <>
    tasks ≤ <b>2 days</b>
  </>,
  <>
    protected <b>master</b>
  </>,
  'CI on every PR',
  'conventional commits',
  'area owners',
  'merge commits, no squash',
];

/** PJATK{AI}: the student AI club, its events, and the SLLAPP project shipped there. */
export function Club() {
  return (
    <section id="club">
      <div className={styles.head}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
        <img className="rv" src="/logo.png" alt="" />
        <div>
          <h2 className="rv">PJATK{'{AI}'}</h2>
          <p className="p rv" style={{ marginTop: '0.625rem' }}>
            The student AI research club at PJATK. We build projects together and go to meetups and
            conferences.
          </p>
        </div>
        <div className="row rv">
          <a className="btn" href="https://www.instagram.com/pjaitk/" target="_blank" rel="noopener">
            Instagram ↗
          </a>
          <a className="btn" href="https://www.linkedin.com/company/pjatk-ai/" target="_blank" rel="noopener">
            LinkedIn ↗
          </a>
        </div>
      </div>

      <div className={`${styles.strip} rv`}>
        {CLUB_EVENTS.map((e) => (
          <a
            key={e.title}
            href={e.href}
            target="_blank"
            rel="noopener"
            style={{ backgroundImage: `url(${e.image})` }}
          >
            <span>
              <small>{e.date}</small>
              {e.title}
            </span>
          </a>
        ))}
      </div>

      <div className={`${styles.sll} rv`} style={{ marginTop: '2.75rem' }} id="sll">
        <div className={styles.top}>
          <div>
            <div className={styles.kicker}>
              <StarIcon />
              <span>featured club project</span>
              <span className={styles.pill}>ScienceCom 2026</span>
              <span className={`${styles.pill} ${styles.due}`}>completed · Nov 2026</span>
            </div>
            <h3>
              SLLAPP
              <br />
              <span>sign language, live.</span>
            </h3>
            <p className={styles.lead}>
              A game that teaches Polish sign language fingerspelling. You sign letters to the camera, an AI
              model recognises them in real time, and your score lands in a ranking.
            </p>
            <p className={styles.me}>
              Built by <b>the whole PJATK{'{AI}'} club</b> on a GitHub Projects board, with one issue, branch
              and PR per task and CI on every change. We had a fixed date for ScienceCom and shipped on time.{' '}
              <b>I wrote the backend</b> and connected the camera, the game and the AI model.
            </p>
            <div className="row">
              <a
                className="btn w"
                href="https://github.com/PJATK-AI/SLLAPP-ScienceCom-2026"
                target="_blank"
                rel="noopener"
              >
                Repository ↗
              </a>
              <a
                className="btn"
                href="https://github.com/orgs/PJATK-AI/projects/1"
                target="_blank"
                rel="noopener"
              >
                Project board ↗
              </a>
              <OpenButton modalKey="sllapp-sign-language-learning-game">My part →</OpenButton>
            </div>
          </div>
          <div>
            <Kanban />
            <div className={styles.boardFoot}>
              <span>PJATK {'{AI}'} · our GitHub project board</span>
              <span>replay of real issues</span>
            </div>
            <SllappBooth />
          </div>
        </div>

        <SllappStats />

        <div className={styles.walkthrough}>
          <OpenButton modalKey={SLLAPP_WALKTHROUGH_WINDOW} className={styles.walkthroughButton}>
            <span>
              <strong>How a sign becomes a point</strong>
              <small>Camera → recognition → score</small>
            </span>
            <span className={styles.walkthroughArrow} aria-hidden="true">
              ↗
            </span>
          </OpenButton>
          <div className={styles.technicalFlow}>
            <div className={styles.flowHeading}>
              <h4>Technical flow</h4>
              <span>My work</span>
            </div>
            <Pipeline />
          </div>
        </div>

        <SllappGallery />

        <div className={styles.rules}>
          {RULES.map((rule, i) => (
            <span key={i}>{rule}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
