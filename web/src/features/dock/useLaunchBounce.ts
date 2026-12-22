'use client';

import { useEffect, useRef, useState } from 'react';
import { useTerminal } from '@/features/terminal/TerminalProvider';
import { useWindows } from '@/features/windows/WindowsProvider';

const BOUNCE_MS = 1000;

/** The icons that bounce because something has just launched: `terminal` or `w<window id>`. */
export function useLaunchBounce(): string[] {
  const windows = useWindows();
  const { open: terminalOpen } = useTerminal();
  const [bouncing, setBouncing] = useState<string[]>([]);
  const seen = useRef<{ open: Set<number>; terminal: boolean }>({ open: new Set(), terminal: false });

  useEffect(() => {
    const launched: string[] = [];
    const nowOpen = new Set(windows.filter((w) => !w.minimised && !w.closing).map((w) => w.id));
    for (const id of nowOpen) if (!seen.current.open.has(id)) launched.push(`w${id}`);
    if (terminalOpen && !seen.current.terminal) launched.push('terminal');
    seen.current = { open: nowOpen, terminal: terminalOpen };
    if (!launched.length) return;
    const start = setTimeout(() => setBouncing((b) => [...b, ...launched]), 0);
    const stop = setTimeout(() => setBouncing((b) => b.filter((id) => !launched.includes(id))), BOUNCE_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, [windows, terminalOpen]);

  return bouncing;
}
