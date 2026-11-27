import { LiveText } from '@/components/ui/LiveText';
import { OpenButton } from '@/components/ui/OpenButton';
import styles from './About.module.css';
import { ABOUT_TRAITS } from '@/content/site';

/** Short about section with photo; the full text lives in the README window. */
export function About() {
  return (
    <section id="about">
      <div className={styles.about}>
        <OpenButton
          modalKey="about-photo"
          className={`${styles.photo} rv`}
          label="Enlarge Maciej Serafin's photo"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src="/photo.webp" alt="Maciej Serafin" />
        </OpenButton>
        <div>
          <h2 className="rv">About</h2>
          <p className={`p ${styles.text} rv`} style={{ marginTop: '1.625rem' }}>
            I study Computer Science at PJATK in Gdańsk, Cybersecurity track, semester{' '}
            <LiveText text="{{pjatk.semester}}" /> of 7. I&apos;ve also had a job since 2021, first alongside
            technical school and now alongside full-time studies, so I&apos;m used to planning my week around
            both.
          </p>
          <p className={`p ${styles.text} rv`}>
            Since 2024 I&apos;ve been a supervisor at a cash sorting facility. I hand out the team&apos;s
            tasks and keep the data in the system right.
          </p>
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
            <OpenButton modalKey="readme">Read the full README →</OpenButton>
          </div>
        </div>
      </div>
    </section>
  );
}
