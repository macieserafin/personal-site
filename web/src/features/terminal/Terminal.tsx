'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useSpotlight } from '@/features/spotlight/SpotlightProvider';
import { useWindows } from '@/features/windows/WindowsProvider';
import { useTerminal, useTerminalActions } from './TerminalProvider';
import { PromptLabel, TerminalOutput } from './TerminalOutput';
import { useTerminalSession } from './useTerminalSession';
import styles from './Terminal.module.css';

/** Drop-down "quake" terminal with real commands, history (↑ ↓) and Tab completion. */
export function Terminal() {
  const { open: terminalOpen } = useTerminal();
  const { toggle: toggleTerminal } = useTerminalActions();
  const { open: spotlightOpen } = useSpotlight();
  const windows = useWindows();
  const { entries, started, input, setInput, submit, completeInput, previous, next } = useTerminalSession();
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // the prompt takes focus when the terminal opens, and again after any change among the windows
  useEffect(() => {
    if (!terminalOpen) return;
    const focus = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(focus);
  }, [terminalOpen, windows]);

  useEffect(() => {
    const out = outputRef.current;
    if (out) out.scrollTop = out.scrollHeight;
  }, [entries]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation(); // typing here must not trigger page shortcuts
    if (e.key === '`' || e.key === 'Escape') {
      e.preventDefault();
      toggleTerminal(false);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      completeInput();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      previous();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      next();
    } else if (e.key === 'Enter') submit();
  };

  return (
    <div
      className={styles.quake}
      data-os-layer={terminalOpen ? 'terminal' : undefined}
      data-open={terminalOpen}
      data-testid="terminal"
      inert={!terminalOpen || spotlightOpen}
      aria-hidden={!terminalOpen}
    >
      <div className={styles.header}>
        <span>
          <b>visitor@serafin-os</b> · zsh
        </span>
        <span>` or esc to close · ↑ history · tab complete</span>
        <button
          type="button"
          className="compact-close"
          aria-label="Close terminal"
          onClick={() => toggleTerminal(false)}
        >
          Close
        </button>
      </div>
      <div
        className={styles.output}
        ref={outputRef}
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        <TerminalOutput entries={entries} />
        {started && (
          <div>
            <PromptLabel />{' '}
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal command"
              tabIndex={terminalOpen ? 0 : -1}
            />
          </div>
        )}
      </div>
    </div>
  );
}
