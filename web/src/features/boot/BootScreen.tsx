'use client';

import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { useBoot } from './BootProvider';
import styles from './BootScreen.module.css';

const ok = (
  <>
    [ <span className={styles.ok}> OK </span>]
  </>
);

const BOOT_LINES: ReactNode[] = [
  <>{ok} Mounted /home/maciej/projects</>,
  <>{ok} Started spring-boot.service</>,
  <>{ok} Pinging hourforge.pl</>,
  '',
  <>
    <span className={styles.white}>serafin-os</span> ready.
  </>,
];
const LINE_MS = 200;
const HOLD_MS = 350;

/**
 * Fake systemd boot log, shown once per browser session. Whether it shows at all is decided
 * before first paint by the inline script in the layout (`html[data-booted]`), so it never flashes.
 */
export function BootScreen() {
  const { ready, finishBoot } = useBoot();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (document.documentElement.dataset.booted === '1') {
      finishBoot();
      return;
    }
    let line = 0;
    let hold: ReturnType<typeof setTimeout> | undefined;
    const timer = setInterval(() => {
      line += 1;
      setShown(line);
      if (line >= BOOT_LINES.length) {
        clearInterval(timer);
        hold = setTimeout(finishBoot, HOLD_MS);
      }
    }, LINE_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(hold);
    };
  }, [finishBoot]);

  return (
    <div className={`${styles.boot} ${ready ? styles.done : ''}`} data-testid="boot" onClick={finishBoot}>
      <div id="bootlog">
        {BOOT_LINES.slice(0, shown).map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {line}
          </Fragment>
        ))}{' '}
        {shown > 0 && <span className={styles.cursor} />}
      </div>
    </div>
  );
}

/** Runs before first paint: skips the boot screen for returning visitors and reduced motion. */
export const BOOT_GATE_SCRIPT = `try{if(sessionStorage.getItem('booted')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.booted='1'}catch(e){}`;
