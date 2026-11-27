import { LiveText } from '@/components/ui/LiveText';
import { Scramble } from '@/components/ui/Scramble';
import styles from './Contact.module.css';

/** Closing call to action. */
export function Contact() {
  return (
    <section id="contact" className={styles.contact}>
      <h2 className="rv">
        <Scramble text="Get in touch." />
      </h2>
      <p className="p rv" style={{ marginTop: '1.375rem' }}>
        I&apos;m looking for an internship or my first backend role.
      </p>
      <a className={`${styles.mail} rv`} href="mailto:macieserafin@gmail.com">
        macieserafin@gmail.com
      </a>
      <div className={`row ${styles.actions} rv`}>
        <a className="btn" href="https://github.com/macieserafin" target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <a
          className="btn"
          href="https://www.linkedin.com/in/maciej-serafin-4b2739174/"
          target="_blank"
          rel="noopener"
        >
          LinkedIn ↗
        </a>
      </div>
    </section>
  );
}

/** Page footer (outside <main>, so it is the page's contentinfo landmark). */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <span>
        © <LiveText text="{{year}}" /> Maciej Serafin
      </span>
      <span>` terminal · ⌘K search</span>
    </footer>
  );
}
