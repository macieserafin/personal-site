'use client';

import Image from 'next/image';
import { useOs } from '@/components/os/OsProvider';
import {
  SLLAPP_BOOTH,
  SLLAPP_MEDIA,
  SLLAPP_LAB_PHOTOS,
  SLLAPP_SCREENS,
  type SllappMedia,
} from '@/content/club';
import { SLLAPP_GALLERY_WINDOW } from '@/features/windows/keys';
import styles from './SllappGallery.module.css';

function Thumbnails({ images }: { images: readonly SllappMedia[] }) {
  const { openWindow } = useOs();

  return images.map(({ id, src, label, caption, width, height, video }) => (
    <button
      key={id}
      type="button"
      className={styles.thumb}
      aria-haspopup="dialog"
      aria-label={video ? `${label} · 16 seconds` : `Open ${label.toLowerCase()} · ${caption}`}
      onClick={(e) => openWindow(SLLAPP_GALLERY_WINDOW, e.currentTarget, id)}
    >
      <span className={styles.frame}>
        <Image src={src} alt="" width={width} height={height} />
        <span className={video ? styles.play : styles.expand} aria-hidden="true">
          {video ? '▶ 0:16' : '↗'}
        </span>
      </span>
      <span>{label}</span>
    </button>
  ));
}

export function SllappBooth() {
  return (
    <div className={styles.booth}>
      <h4 className={styles.head}>At ScienceCom 2026</h4>
      <div className={styles.boothStrip}>
        <Thumbnails images={SLLAPP_BOOTH} />
      </div>
    </div>
  );
}

/** SLLAPP in pictures: the game and the tests in the lab. */
export function SllappGallery() {
  return (
    <div className={styles.block}>
      <div className={styles.group} data-testid="sll-gallery">
        <h4 className={styles.head}>The app</h4>
        <div className={styles.screens}>
          <Thumbnails images={SLLAPP_SCREENS} />
        </div>
      </div>

      <div className={styles.group} data-testid="sll-lab">
        <h4 className={styles.head}>Lab testing</h4>
        <div className={styles.lab}>
          <div className={styles.note}>
            <b>Tested on the real setup.</b>
            <p>
              Before ScienceCom the whole stack ran on the club&apos;s machines: the game on a vertical
              screen, two webcams, the model on the GPU next to it. We played full rounds, tuned the camera
              framing and watched the load while people signed.
            </p>
          </div>
          <div className={styles.photos}>
            <Thumbnails images={SLLAPP_LAB_PHOTOS} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SllappGalleryWindow({ index }: { index: number }) {
  const { openWindow } = useOs();
  const media = SLLAPP_MEDIA[index]!;

  const browse = (step: number) => {
    const next = SLLAPP_MEDIA[(index + step + SLLAPP_MEDIA.length) % SLLAPP_MEDIA.length]!;
    openWindow(SLLAPP_GALLERY_WINDOW, null, next.id);
  };

  return (
    <figure className={styles.viewer}>
      <div className={styles.stage}>
        {media.video ? (
          <video
            poster={media.src}
            width={media.width}
            height={media.height}
            controls
            playsInline
            autoPlay
            muted
            aria-label={media.caption}
          >
            <source src={media.video.hdr} media="(dynamic-range: high)" type='video/mp4; codecs="hvc1"' />
            <source src={media.video.sdr} type="video/mp4" />
          </video>
        ) : (
          <Image
            src={media.src}
            alt={media.caption}
            width={media.width}
            height={media.height}
            loading="eager"
          />
        )}
      </div>
      <figcaption className={styles.controls}>
        <button type="button" aria-label="Previous gallery item" onClick={() => browse(-1)}>
          ←
        </button>
        <span className={styles.caption} aria-live="polite">
          <span>{media.caption}</span>
          <small>
            {index + 1} / {SLLAPP_MEDIA.length}
          </small>
        </span>
        <button type="button" aria-label="Next gallery item" onClick={() => browse(1)}>
          →
        </button>
      </figcaption>
    </figure>
  );
}
