import type { ReactNode } from 'react';
import { PROFILE } from '@/content/profile';
import { PROJECTS_BY_ID, type ProjectId } from '@/content/projects';
import { sectionHref, type SectionId } from '@/content/sections';
import { HERO_LEAD } from '@/content/site';
import { RichText } from '@/components/ui/RichText';
import { Scramble } from '@/features/boot/Scramble';
import { StarIcon } from '@/components/ui/StarIcon';
import { TerminalButton } from '@/features/terminal/TerminalButton';
import { LiveBar } from './LiveBar';
import { Portrait } from './Portrait';
import styles from './Hero.module.css';

/** What each featured project proves, in the order the lead names them, each linking to the proof below. */
const FACTS: [SectionId, ReactNode][] = [
  [
    'work',
    <>
      <b>live</b> in production
    </>,
  ],
  [
    'serwio',
    <>
      schema <b>from scratch</b>
    </>,
  ],
  [
    'sll',
    <>
      <b>AI</b> game, built as a team
    </>,
  ],
  [
    'game',
    <>
      game in <b>plain Java</b>
    </>,
  ],
];

/** First screen: name, one-line pitch, live facts, dot portrait, quick links and peeking project windows. */
export function Hero() {
  return (
    <div className={styles.wrap} id="top">
      <header className={styles.hero}>
        <div>
          <div className={`${styles.eyebrow} rv`}>
            <span>{PROFILE.name}</span>
            <span className="soft">/</span>
            <span>Gdańsk, PL</span>
            <span className="soft">/</span>
            <span>open to an internship or first backend role</span>
          </div>
          <h1 className={styles.title}>
            {/* the name is already drawn in the eyebrow above; here it tells search engines whose page this is */}
            <span className={styles.srOnly}>{`${PROFILE.name}, `}</span>
            <Scramble text="Software" delay={120} />
            <br />
            <span className="soft">
              <Scramble text="Developer." delay={280} />
            </span>
          </h1>
          <p className={`${styles.lead} rv`}>
            <RichText text={HERO_LEAD} />
          </p>
          <LiveBar />
          <div className={`row ${styles.actions} rv`}>
            <a className="btn w" href={sectionHref('work')}>
              View work
            </a>
            <a className="btn" href={sectionHref('contact')}>
              Contact
            </a>
            <TerminalButton className="btn">
              Terminal <kbd>`</kbd>
            </TerminalButton>
          </div>
        </div>
        <Portrait />
      </header>

      <nav className={styles.facts} aria-label="Jump to">
        <span className={styles.scroll}>
          <i />
          scroll
        </span>
        {FACTS.map(([id, fact]) => (
          <a key={id} href={sectionHref(id)}>
            {/* one flex item, so the spaces inside the phrase survive */}
            <em>{fact}</em> <span>↓</span>
          </a>
        ))}
      </nav>

      <div className={styles.peek}>
        <PeekWindow
          section="work"
          name="hourforge"
          title="HourForge"
          meta="SaaS · live"
          image={PROJECTS_BY_ID.hourforge.cover}
        />
        <PeekWindow
          section="serwio"
          name="serwio"
          title="Serwio"
          meta="ERD · backend"
          image={PROJECTS_BY_ID.serwio.cover}
        />
        <PeekWindow
          section="game"
          name="sisyphus-the-mushroom"
          title="Sisyphus the Mushroom"
          meta="game · Java"
        />
        <PeekWindow section="sll" name="sllapp-sign-language-learning-game" title="SLLAPP" meta="club · AI" />
      </div>
    </div>
  );
}

function PeekWindow({
  section,
  name,
  title,
  meta,
  image,
}: {
  section: SectionId;
  name: ProjectId;
  title: string;
  meta: string;
  image?: string;
}) {
  return (
    <a className={styles.peekWindow} href={sectionHref(section)} aria-label={`${title} · ${meta}`}>
      <div className={styles.peekBar}>
        <i />
        <i />
        <i />
        <span className={styles.fileLabel}>{name}</span>
        <span className={styles.projectLabel}>{title}</span>
        <StarIcon />
      </div>
      <div
        className={styles.peekImage}
        style={{
          backgroundImage: `url(${image ?? PROJECTS_BY_ID[name].image})`,
          backgroundPosition: image ? 'center' : undefined,
        }}
      />
      <span className={styles.peekCaption}>{meta}</span>
    </a>
  );
}
