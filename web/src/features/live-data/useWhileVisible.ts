'use client';

import { useEffect, useEffectEvent } from 'react';

const TICK_MS = 5_000;

/**
 * Calls `run` while the page can be seen: with `returned` on mount, when the tab becomes visible and on window
 * focus; without it every few seconds. Never while the tab is hidden. `signal` is aborted on unmount.
 */
export function useWhileVisible(run: (returned: boolean, signal: AbortSignal) => void) {
  const onTick = useEffectEvent(run);

  useEffect(() => {
    const controller = new AbortController();
    const tick = (returned: boolean) => {
      if (!document.hidden) onTick(returned, controller.signal);
    };
    const onReturn = () => tick(true);

    tick(true);
    const timer = setInterval(() => tick(false), TICK_MS);
    document.addEventListener('visibilitychange', onReturn);
    addEventListener('focus', onReturn);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onReturn);
      removeEventListener('focus', onReturn);
    };
  }, []);
}
