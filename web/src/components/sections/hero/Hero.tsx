import { PROJECTS_BY_ID, type ProjectId } from '@/content/projects';
import type { ReactNode } from 'react';
import { Scramble } from '@/components/ui/Scramble';
import { StarIcon } from '@/components/ui/StarIcon';
import { TerminalButton } from '@/components/ui/TerminalButton';
import { LiveBar } from './LiveBar';
import { Portrait } from './Portrait';
import styles from './Hero.module.css';

/** What each featured project proves, in the order the lead names them, each linking to the proof below. */
const FACTS: [string, ReactNode][] = [
  [
    '#work',
    <>
      <b>live</b> in production
    </>,
  ],
  [
    '#serwio',
    <>
      schema <b>from scratch</b>
    </>,
  ],
  [
    '#sll',
    <>
      <b>AI</b> game, built as a team
    </>,
  ],
  [
    '#game',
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
            <span>Maciej Serafin</span>
            <span className="soft">/</span>
            <span>Gdańsk, PL</span>
            <span className="soft">/</span>
            <span>open to an internship or first backend role</span>
          </div>
          <h1 className={styles.title}>
            {/* the name is already drawn in the eyebrow above; here it tells search engines whose page this is */}
            <span className="sr-only">Maciej Serafin, </span>
            <Scramble text="Software" delay={120} />
            <br />
            <span className="soft">
              <Scramble text="Developer." delay={280} />
            </span>
          </h1>
          <p className={`${styles.lead} rv`}>
            Most of my experience is in <a href="#stack">Java &amp; Spring</a>. I built{' '}
            <a href="#work">HourForge</a> alone and run it in production. For <a href="#serwio">Serwio</a> I
            designed a PostgreSQL schema split into six clear areas, and the backend on top of it. On{' '}
            <a href="#sll">SLLAPP</a> I worked with a team and wrote the backend that connects their parts:
            the camera, the game and the AI model. I also built <a href="#game">a game from scratch</a> in
            plain Java, with no game engine.
          </p>
          <LiveBar />
          <div className={`row ${styles.actions} rv`}>
            <a className="btn w" href="#work">
              View work
            </a>
            <a className="btn" href="#contact">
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
        {FACTS.map(([href, fact]) => (
          <a key={href} href={href}>
            {/* one flex item, so the spaces inside the phrase survive */}
            <em>{fact}</em> <span>↓</span>
          </a>
        ))}
      </nav>

      <div className={styles.peek}>
        <PeekWindow
          href="#work"
          name="hourforge"
          title="HourForge"
          meta="SaaS · live"
          image={PROJECTS_BY_ID.hourforge.cover}
        />
        <PeekWindow
          href="#serwio"
          name="serwio"
          title="Serwio"
          meta="ERD · backend"
          image={PROJECTS_BY_ID.serwio.views[1].src}
        />
        <PeekWindow
          href="#game"
          name="sisyphus-the-mushroom"
          title="Sisyphus the Mushroom"
          meta="game · Java"
        />
        <PeekWindow href="#sll" name="sllapp-sign-language-learning-game" title="SLLAPP" meta="club · AI" />
      </div>
    </div>
  );
}

function PeekWindow({
  href,
  name,
  title,
  meta,
  image,
}: {
  href: string;
  name: ProjectId;
  title: string;
  meta: string;
  image?: string;
}) {
  return (
    <a className={styles.peekWindow} href={href} aria-label={`${title} · ${meta}`}>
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
