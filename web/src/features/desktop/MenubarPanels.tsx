'use client';

import { LANGUAGE_PANEL, SIGN_IN_PANEL } from '@/features/desktop/panels';
import styles from './Menubar.module.css';

/** The language picker: English is the only language for now. */
export function LanguagePanel() {
  return (
    <div className={`${styles.panel} ${styles.languagePanel}`} id={LANGUAGE_PANEL} popover="auto">
      <span className={styles.panelLabel}>Language</span>
      <button
        type="button"
        aria-pressed="true"
        onClick={(e) => e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()}
      >
        English <span aria-hidden="true">✓</span>
      </button>
    </div>
  );
}

/** What Sign in opens for now: the panel is still being built. */
export function SignInPanel() {
  return (
    <div className={`${styles.panel} ${styles.signinPanel}`} id={SIGN_IN_PANEL} popover="auto">
      <div className={styles.building} aria-hidden="true" />
      <b>Coming soon</b>
      <p>
        I&apos;m still building the sign-in panel. Until it&apos;s ready, everything on this site is open
        without an account.
      </p>
      <span className={styles.soon}>
        <i />
        under construction
      </span>
    </div>
  );
}
