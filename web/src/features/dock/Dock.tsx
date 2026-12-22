'use client';

import { useRef } from 'react';
import { SectionIcons, WindowIcons } from './DockIcons';
import { DockMenu } from './DockMenu';
import { useDockMagnification } from './useDockMagnification';
import { useDockMenu } from './useDockMenu';
import { useLaunchBounce } from './useLaunchBounce';
import styles from './Dock.module.css';

/**
 * The dock: sections on the left; terminal and contact; then, after a separator, every open or minimised
 * window - like macOS. Icons magnify under the pointer, bounce when something launches and have context
 * menus (right click, long press, or the menu key / Shift+F10).
 */
export function Dock() {
  const dockRef = useRef<HTMLElement>(null);
  // while a menu is open the icons hold still, or the menu would slide with the dock
  const menuOpenRef = useRef(false);
  const snapToRest = useDockMagnification(dockRef, menuOpenRef);
  const { menu, closeMenu, menuTriggers } = useDockMenu(dockRef, menuOpenRef, snapToRest);
  const bouncing = useLaunchBounce();

  return (
    <nav className={styles.dock} ref={dockRef} aria-label="Dock" data-testid="dock">
      <SectionIcons bouncing={bouncing} menuTriggers={menuTriggers} />
      <WindowIcons bouncing={bouncing} menuTriggers={menuTriggers} />
      {menu && <DockMenu items={menu.items} left={menu.left} onClose={closeMenu} />}
    </nav>
  );
}
