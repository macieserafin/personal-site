'use client';

import type { ReactNode } from 'react';
import type { PlainWindow } from '@/features/windows/keys';
import { useWindowActions } from '@/features/windows/WindowsProvider';

/** Opens a window (project details or a page such as the README); the window grows from this button. */
export function OpenButton({
  window: key,
  className = 'more',
  label,
  children,
}: {
  window: PlainWindow;
  className?: string;
  /** accessible name when the button shows only an image */
  label?: string;
  children: ReactNode;
}) {
  const { open: openWindow } = useWindowActions();
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      aria-label={label}
      onClick={(e) => openWindow(key, e.currentTarget)}
    >
      {children}
    </button>
  );
}
