import { LiveText } from '@/features/live-data/LiveText';
import { OpenButton } from '@/features/windows/OpenButton';
import { PROFILE } from '@/content/profile';
import { ABOUT_TEXT, ABOUT_TRAITS } from '@/content/site';
import styles from './About.module.css';

/** Short about section with photo; the full text lives in the README window. */
export function About() {
  return (
    <section id="about">
      <div className={styles.about}>
        <OpenButton
          window="about-photo"
          className={`${styles.photo} rv`}
          label="Enlarge Maciej Serafin's photo"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src="/photo.webp" alt={PROFILE.name} />
        </OpenButton>
        <div>
          <h2 className="rv">About</h2>
          <p className={`p ${styles.text} ${styles.intro} rv`}>
            <LiveText text={ABOUT_TEXT[0]} />
          </p>
          <p className={`p ${styles.text} rv`}>{ABOUT_TEXT[1]}</p>
          <div className={`${styles.traits} rv`}>
            {ABOUT_TRAITS.map(([title, text], i) => (
              <div key={title}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <p>
                  <b>{title}</b>
                  <em>{text}</em>
                </p>
              </div>
            ))}
          </div>
          <div className={`row ${styles.actions} rv`}>
            <OpenButton window="readme">Read the full README →</OpenButton>
          </div>
        </div>
      </div>
    </section>
  );
}
