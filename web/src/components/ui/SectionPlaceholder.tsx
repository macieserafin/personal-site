'use client';

import { useWindowActions } from '@/features/windows/WindowsProvider';
import styles from './SectionPlaceholder.module.css';

/** What stays in the page while an in-page window (Finder, ERD) sits minimised in the dock. */
export function SectionPlaceholder({ name, title }: { name: string; title: string }) {
  const { restoreSection } = useWindowActions();
  return (
    <div className={styles.placeholder} data-testid="section-placeholder">
      <span>{title} · minimised</span>
      <button type="button" className="more" onClick={() => restoreSection(name)}>
        Restore
      </button>
    </div>
  );
}
