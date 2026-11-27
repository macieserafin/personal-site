'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import styles from './Menu.module.css';

export type MenuItem = { label: string; hint?: string; run: () => void };
export type MenuEntry = MenuItem | 'separator';

/**
 * A macOS-style menu: first item focused, arrow keys move, Enter picks, Escape or a click outside closes.
 * Escape stops here, so it does not also close the front window. Used by the dock and the desktop menu.
 */
export const Menu = forwardRef<
  HTMLDivElement,
  {
    entries: MenuEntry[];
    /** `returnFocus` = put focus back where the menu was opened from (after Escape) */
    onClose: (returnFocus?: boolean) => void;
    footer?: ReactNode;
    className?: string;
    style?: CSSProperties;
    testId?: string;
  }
>(function Menu({ entries, onClose, footer, className = '', style, testId }, forwarded) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwarded, () => ref.current!);

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    // next tick, so the click that opened the menu does not close it
    const timer = setTimeout(() => document.addEventListener('pointerdown', outside), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', outside);
    };
  }, [onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose(true);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      buttons[(index + step + buttons.length) % buttons.length]?.focus();
    } else if (e.key === 'Tab') {
      onClose();
    }
  };

  return (
    <div
      ref={ref}
      className={`${styles.menu} ${className}`}
      style={style}
      role="menu"
      data-testid={testId}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      {entries.map((entry, i) =>
        entry === 'separator' ? (
          <div key={`sep-${i}`} className={styles.separator} role="separator" />
        ) : (
          <button
            key={entry.label}
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={() => {
              onClose();
              entry.run();
            }}
          >
            <span>{entry.label}</span>
            {entry.hint && <kbd>{entry.hint}</kbd>}
          </button>
        ),
      )}
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
});
