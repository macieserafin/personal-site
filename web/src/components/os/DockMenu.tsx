'use client';

import { Menu, type MenuItem } from '@/components/ui/Menu';
import styles from './Dock.module.css';

export type DockMenuItem = MenuItem;

/** Context menu above a dock icon (keyboard and closing behaviour come from <Menu>). */
export function DockMenu({
  items,
  left,
  onClose,
}: {
  items: DockMenuItem[];
  left: number;
  onClose: (returnFocus?: boolean) => void;
}) {
  return <Menu entries={items} onClose={onClose} className={styles.menu} style={{ left }} />;
}
