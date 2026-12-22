'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import type { Block } from './blocks';
import { complete, runCommand } from './commands';
import { useTerminal, useTerminalActions } from './TerminalProvider';

type Content =
  | { kind: 'blocks'; blocks: Block[] }
  | { kind: 'prompt'; command: string }
  | { kind: 'muted'; text: string }
  | { kind: 'error'; message: string };

/** One thing printed in the terminal. */
export type Entry = Content & { id: number };

const EFFECT_DELAY_MS = 300;
const AUTO_TYPE = 'help';

/**
 * What happens in the terminal: what has been printed, the line being typed and the history. The first time it
 * opens it greets and types "help" by itself, unless a command from elsewhere is waiting to run.
 */
export function useTerminalSession() {
  const { open: terminalOpen, pendingCommand } = useTerminal();
  const { toggle: toggleTerminal, clearPendingCommand } = useTerminalActions();
  const { open: openWindow } = useWindowActions();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const startedRef = useRef(false);
  const pendingRef = useRef(pendingCommand);
  useEffect(() => {
    pendingRef.current = pendingCommand;
  }, [pendingCommand]);
  const nextId = useRef(0);

  const print = useCallback((content: Content) => {
    const id = nextId.current++;
    setEntries((list) => [...list, { ...content, id }]);
    return id;
  }, []);
  const replace = (id: number, content: Content) =>
    setEntries((list) => list.map((e) => (e.id === id ? { ...content, id } : e)));

  const run = useCallback(
    async (command: string) => {
      print({ kind: 'prompt', command });
      if (!command) return;
      const result = runCommand(command);
      if (result.kind === 'clear') return setEntries([]);
      if (result.kind === 'exit') return toggleTerminal(false);
      if (result.kind === 'output') {
        print({ kind: 'blocks', blocks: result.blocks });
        const effect = result.effect;
        if (effect)
          setTimeout(() => {
            toggleTerminal(false);
            if (effect.type === 'open') openWindow(effect.key);
          }, EFFECT_DELAY_MS);
        return;
      }
      const id = print({ kind: 'blocks', blocks: [result.pending] });
      try {
        replace(id, { kind: 'blocks', blocks: await result.run() });
      } catch (e) {
        replace(id, { kind: 'error', message: e instanceof Error ? e.message : String(e) });
      }
    },
    [openWindow, print, toggleTerminal],
  );

  /** A command nobody typed at the prompt goes into the history too. */
  const runForVisitor = useCallback(
    (command: string) => {
      setHistory((h) => [...h, command]);
      setHistoryIndex((i) => i + 1);
      void run(command);
    },
    [run],
  );

  // first open only: greet, then type "help" by itself
  useEffect(() => {
    if (!terminalOpen || startedRef.current) return;
    startedRef.current = true;
    let typed = 0;
    let timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      setStarted(true);
      print({ kind: 'muted', text: `Last login: ${new Date().toDateString()} on ttys001` });
      // a command sent from the dock replaces the self-typed help on first open
      if (!pendingRef.current) timer = setTimeout(typeNext, 350);
    }, 0);
    const typeNext = () => {
      if (typed < AUTO_TYPE.length) {
        typed += 1;
        setInput(AUTO_TYPE.slice(0, typed));
        timer = setTimeout(typeNext, 45 + Math.random() * 40);
      } else {
        timer = setTimeout(() => {
          setInput('');
          runForVisitor(AUTO_TYPE);
        }, 250);
      }
    };
    return () => clearTimeout(timer);
  }, [terminalOpen, print, runForVisitor]);

  // run a command queued by the dock once the prompt exists
  useEffect(() => {
    if (!terminalOpen || !started || !pendingCommand) return;
    const command = pendingCommand;
    const timer = setTimeout(() => {
      clearPendingCommand();
      runForVisitor(command);
    }, 0);
    return () => clearTimeout(timer);
  }, [terminalOpen, started, pendingCommand, clearPendingCommand, runForVisitor]);

  /** Enter */
  const submit = () => {
    const command = input.trim();
    setInput('');
    if (command) {
      setHistory((h) => [...h, command]);
      setHistoryIndex(history.length + 1);
    }
    void run(command);
  };

  /** Tab: completes the line, or lists what it could become */
  const completeInput = () => {
    const matches = complete(input);
    if (matches.length === 1) setInput(matches[0]!);
    else if (matches.length > 1) print({ kind: 'muted', text: matches.join('   ') });
  };

  /** ↑ */
  const previous = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setInput(history[historyIndex - 1] ?? '');
    }
  };

  /** ↓ */
  const next = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setInput(history[historyIndex + 1] ?? '');
    } else {
      setHistoryIndex(history.length);
      setInput('');
    }
  };

  return { entries, started, input, setInput, submit, completeInput, previous, next };
}
