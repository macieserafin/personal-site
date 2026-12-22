import { LiveText } from '@/features/live-data/LiveText';
import { STACK } from '@/content/stack';
import styles from './Stack.module.css';

/** Skills as a tiling grid: Java & Spring large, the rest around it. */
export function Stack() {
  return (
    <section id="stack">
      <div className={styles.head}>
        <h2 className="rv">
          My stack. <span className="soft">Mostly Java and Spring.</span>
        </h2>
      </div>
      <div className={styles.tiles}>
        {STACK.map((tile) => (
          <div
            key={tile.title}
            className={`${styles.tile} ${tile.size === 'core' ? styles.core : ''} ${tile.size ? styles.wide : ''} rv`}
          >
            <div className={styles.index}>
              <span>{tile.label}</span>
              {tile.size === 'core' ? (
                <span className={styles.badge}>core</span>
              ) : (
                tile.note && (
                  <span>
                    <LiveText text={tile.note} />
                  </span>
                )
              )}
            </div>
            <h3>{tile.title}</h3>
            <div className={`chips ${styles.chips}`}>
              {tile.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
