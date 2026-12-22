'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import type { WindowKey } from './keys';
import { frontWindow, type DesktopWindow } from './state';

/**
 * On phones, closing the front window gives focus back to what opened it. Returns the function that notes
 * the opener, to be called whenever a window is opened.
 */
export function useFocusReturn(windows: DesktopWindow[]) {
  const openers = useRef(new Map<string, HTMLElement>());
  const compact = useCompactLayout();
  const topWindow = frontWindow(windows);
  const previous = useRef<typeof topWindow>(undefined);

  useEffect(() => {
    const last = previous.current;
    previous.current = topWindow;
    if (!last || last.id === topWindow?.id) return;
    if (!windows.find((w) => w.id === last.id)?.closing) return;
    const opener = openers.current.get(last.key);
    openers.current.delete(last.key);
    if (compact && opener?.isConnected && !opener.closest('[inert]')) opener.focus({ preventScroll: true });
  }, [compact, topWindow, windows]);

  return useCallback((key: WindowKey, origin?: Element | null) => {
    const trigger = origin ?? document.activeElement;
    if (
      trigger instanceof HTMLElement &&
      trigger.closest('[data-window-key]')?.getAttribute('data-window-key') !== key
    )
      openers.current.set(key, trigger);
  }, []);
}
