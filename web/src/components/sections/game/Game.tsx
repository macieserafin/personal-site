import { OpenButton } from '@/components/ui/OpenButton';
import { GameFilm } from './GameFilm';
import styles from './Game.module.css';
import { GAME_SCALE } from '@/content/site';

const THUMBS = [
  ['/village-night.webp', 'The village at night'],
  ['/boss.webp', 'Slime King: a three-phase boss'],
  ['/forest.webp', 'Forest trails and a minimap'],
] as const;

/** Sisyphus the Mushroom: the game, over a looping day-night video. */
export function Game() {
  return (
    <section className={styles.game} id="game">
      <GameFilm />
      <div className={styles.inner}>
        <div className={`${styles.badges} rv`}>
          <span>Java 21</span>
          <span>no engine</span>
          <span className={styles.hot}>Beta 2027</span>
          <span>Steam soon</span>
        </div>
        <OpenButton
          modalKey="sisyphus-title"
          className={`${styles.title} rv`}
          label="Enlarge the Sisyphus the Mushroom title art"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static export; preserve pixel art */}
          <img className="pix" src="/title.webp" alt="Sisyphus the Mushroom" />
        </OpenButton>
        <div className={`${styles.tag} rv`}>
          Fall in the forest, wake up in the village and head back out stronger.
        </div>
        <p className={`p ${styles.text} rv`}>
          A top-down pixel-art action RPG I&apos;m building alone in plain Java, with no game engine. The game
          loop, rendering, lighting and audio mixer are mine, and so are the editors and generators I make the
          maps and story scenes with.
        </p>
        {/* the scale, for recruiters: every number comes from the game's repository */}
        <ul className={`${styles.scale} rv`}>
          {GAME_SCALE.map(([value, label]) => (
            <li key={label}>
              <b>{value}</b>
              {label}
            </li>
          ))}
        </ul>
        <p className={`${styles.origin} rv`}>
          I started the game in 2024 and wrote its core by hand, before I worked with AI tools: the game loop,
          camera, collisions, combat and dialogue.
        </p>
        <div className={`row ${styles.actions} rv`}>
          <a
            className="btn w"
            href="https://github.com/macieserafin/sisyphus-the-mushroom-game/releases/latest/download/SisyphusTheMushroom-Demo.jar"
          >
            Download demo ↓
          </a>
          <a
            className="btn"
            href="https://github.com/macieserafin/sisyphus-the-mushroom-game"
            target="_blank"
            rel="noopener"
          >
            GitHub ↗
          </a>
          <OpenButton modalKey="sisyphus-tools">Developer tools →</OpenButton>
          <OpenButton modalKey="sisyphus-game">How it&apos;s built →</OpenButton>
        </div>
        <small className={`${styles.note} rv`}>Windows, macOS, Linux · ~166 MB · Java 21+</small>
        <div className={`${styles.thumbs} rv`}>
          {THUMBS.map(([src, label]) => (
            <OpenButton key={src} modalKey="sisyphus-game" className={styles.thumb} label={label}>
              <span className={`${styles.thumbImage} pix`} style={{ backgroundImage: `url(${src})` }} />
            </OpenButton>
          ))}
        </div>
      </div>
    </section>
  );
}
