import { Finder } from './Finder';
import styles from './Finder.module.css';

/** "Selected projects" - every project in a Finder window. */
export function Projects() {
  return (
    <section id="projects" className={styles.section}>
      <h2 className="rv">
        Selected projects, <span className="soft">plus a learning/ folder.</span>
      </h2>
      <Finder />
    </section>
  );
}
