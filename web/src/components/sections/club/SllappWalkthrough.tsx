'use client';

import Image from 'next/image';
import { useState } from 'react';
import { SLLAPP_WALKTHROUGH } from '@/content/club';
import styles from './SllappWalkthrough.module.css';

export function SllappWalkthrough() {
  const [current, setCurrent] = useState(0);
  const { title, image, text, contribution } = SLLAPP_WALKTHROUGH[current]!;

  return (
    <>
      <h3>How a sign becomes a point</h3>
      <div className={styles.steps} role="group" aria-label="Walkthrough steps">
        {SLLAPP_WALKTHROUGH.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={current === index}
            onClick={() => setCurrent(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.step}>
        <figure className={styles.image}>
          <Image src={image.src} width={image.width} height={image.height} alt={image.caption} />
        </figure>
        <div className={styles.copy} aria-live="polite">
          <h4>{title}</h4>
          <p>{text}</p>
          <div className={styles.contribution}>
            <strong>My part</strong>
            <p>{contribution}</p>
          </div>
        </div>
      </div>
    </>
  );
}
