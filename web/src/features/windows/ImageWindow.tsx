import styles from './Window.module.css';

/** A window that is one picture; `title` doubles as its alt text. */
export function ImageWindow({ src, title, pixelated }: { src: string; title: string; pixelated?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- show the full local image
    <img
      className={pixelated ? `${styles.projectScreenshot} pix` : styles.projectScreenshot}
      src={src}
      alt={title}
    />
  );
}
