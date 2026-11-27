import { Ledger } from './Ledger';
import { YearLog } from './YearLog';
import styles from './History.module.css';

/** Education and work since 2021: a ledger with timelines on desktop, a year log on phones. */
export function History() {
  return (
    <section className={styles.history} id="history">
      <div className={`${styles.command} rv`}>
        <b>~/history</b> $ git log --graph --all
      </div>
      <h2 className="rv">School and work so far.</h2>
      <p className={`${styles.sub} rv`}>Since 2021 I&apos;ve studied and worked at the same time.</p>
      <Ledger />
      <YearLog />
    </section>
  );
}
