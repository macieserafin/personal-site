import { SERWIO_SUMMARY } from '@/content/site';
import { ErdWindow } from './erd/ErdWindow';
import styles from './Serwio.module.css';

/** Serwio: the data model behind a team-built service-order platform, shown as a live ERD. */
export function Serwio() {
  return (
    <section className={styles.section} id="serwio">
      <h2 className={`${styles.title} rv`}>
        Serwio. <span className="soft">The data model behind a service-order platform.</span>
      </h2>
      <ErdWindow description={SERWIO_SUMMARY} />
    </section>
  );
}
