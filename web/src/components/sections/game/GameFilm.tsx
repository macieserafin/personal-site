'use client';

import { useEffect, useRef } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import styles from './Game.module.css';

export function GameFilm() {
  const compact = useCompactLayout();
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (compact || matchMedia('(max-width: 1000px)').matches) element.pause();
    else void element.play().catch(() => {});
  }, [compact]);
  return (
    <video
      ref={video}
      className={`${styles.video} pix`}
      src="/day-night.mp4"
      poster="/day-night-poster.webp"
      preload="metadata"
      muted
      loop
      playsInline
      controls={compact}
      aria-hidden={!compact}
      aria-label="Day and night in Sisyphus the Mushroom"
    />
  );
}
