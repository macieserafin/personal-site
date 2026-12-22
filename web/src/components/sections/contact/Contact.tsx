import { LiveText } from '@/features/live-data/LiveText';
import { Scramble } from '@/components/ui/Scramble';
import { CONTACT } from '@/content/profile';
import { CONTACT_TEXT } from '@/content/site';
import styles from './Contact.module.css';

/** Closing call to action. */
export function Contact() {
  return (
    <section id="contact" className={styles.contact}>
      <h2 className="rv">
        <Scramble text="Get in touch." />
      </h2>
      <p className="p rv" style={{ marginTop: '1.375rem' }}>
        {CONTACT_TEXT}
      </p>
      <a className={`${styles.mail} rv`} href={`mailto:${CONTACT.email}`}>
        {CONTACT.email}
      </a>
      <div className={`row ${styles.actions} rv`}>
        <a className="btn" href={CONTACT.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <a className="btn" href={CONTACT.linkedin} target="_blank" rel="noopener">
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
