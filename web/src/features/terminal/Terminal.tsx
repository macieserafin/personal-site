'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useSpotlight } from '@/features/spotlight/SpotlightProvider';
import { useWindowActions, useWindows } from '@/features/windows/WindowsProvider';
import { complete, runCommand, type Block, type Part } from './commands';
import { useTerminal, useTerminalActions } from './TerminalProvider';
import styles from './Terminal.module.css';

type Entry = { id: number; content: ReactNode };

const EFFECT_DELAY_MS = 300;
const AUTO_TYPE = 'help';

/** Drop-down "quake" terminal with real commands, history (↑ ↓) and Tab completion. */
export function Terminal() {
  const { open: terminalOpen, pendingCommand } = useTerminal();
  const { toggle: toggleTerminal, clearPendingCommand } = useTerminalActions();
  const { open: spotlightOpen } = useSpotlight();
  const { windows } = useWindows();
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
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const print = useCallback((content: ReactNode) => {
    const id = nextId.current++;
    setEntries((list) => [...list, { id, content }]);
    return id;
  }, []);
  const replace = (id: number, content: ReactNode) =>
    setEntries((list) => list.map((e) => (e.id === id ? { id, content } : e)));

  const run = useCallback(
    async (command: string) => {
      print(<Prompt>{command}</Prompt>);
      if (!command) return;
      const result = runCommand(command);
      if (result.kind === 'clear') return setEntries([]);
      if (result.kind === 'exit') return toggleTerminal(false);
      if (result.kind === 'output') {
        print(<Blocks blocks={result.blocks} />);
        const effect = result.effect;
        if (effect)
          setTimeout(() => {
            toggleTerminal(false);
            if (effect.type === 'open') openWindow(effect.key);
          }, EFFECT_DELAY_MS);
        return;
      }
      const id = print(<Blocks blocks={[result.pending]} />);
      try {
        replace(id, <Blocks blocks={await result.run()} />);
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        replace(id, <span className={styles.r}>error: {message} (offline or rate-limited)</span>);
      }
    },
    [openWindow, print, toggleTerminal],
  );

  // first open: greet, then type "help" by itself; any change among the windows also brings focus back to the
  // prompt, hence `windows` in the dependencies
  useEffect(() => {
    if (!terminalOpen) return;
    const focus = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    if (startedRef.current) return () => clearTimeout(focus);
    startedRef.current = true;
    let typed = 0;
    let timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      setStarted(true);
      print(<span className={styles.m}>Last login: {new Date().toDateString()} on ttys001</span>);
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
          setHistory((h) => [...h, AUTO_TYPE]);
          setHistoryIndex((i) => i + 1);
          void run(AUTO_TYPE);
        }, 250);
      }
    };
    return () => {
      clearTimeout(focus);
      clearTimeout(timer);
    };
  }, [terminalOpen, print, run, windows]);

  // run a command queued by the dock once the prompt exists
  useEffect(() => {
    if (!terminalOpen || !started || !pendingCommand) return;
    const command = pendingCommand;
    const timer = setTimeout(() => {
      clearPendingCommand();
      setHistory((h) => [...h, command]);
      setHistoryIndex((i) => i + 1);
      void run(command);
    }, 0);
    return () => clearTimeout(timer);
  }, [terminalOpen, started, pendingCommand, clearPendingCommand, run]);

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
      const matches = complete(input);
      if (matches.length === 1) setInput(matches[0]!);
      else if (matches.length > 1) print(<span className={styles.m}>{matches.join('   ')}</span>);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) {
        setHistoryIndex(historyIndex - 1);
        setInput(history[historyIndex - 1] ?? '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        setHistoryIndex(historyIndex + 1);
        setInput(history[historyIndex + 1] ?? '');
      } else {
        setHistoryIndex(history.length);
        setInput('');
      }
    } else if (e.key === 'Enter') {
      const command = input.trim();
      setInput('');
      if (command) {
        setHistory((h) => [...h, command]);
        setHistoryIndex(history.length + 1);
      }
      void run(command);
    }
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
        {entries.map((e) => (
          <div key={e.id}>{e.content}</div>
        ))}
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

function PromptLabel() {
  return (
    <>
      <span className={styles.u}>visitor@serafin-os</span> <span className={styles.p}>~</span>{' '}
      <span className={styles.m}>%</span>
    </>
  );
}

function Prompt({ children }: { children: string }) {
  return (
    <>
      <PromptLabel /> <span>{children}</span>
    </>
  );
}

function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((part, i) =>
        part.tone ? (
          <span key={i} className={styles[part.tone]}>
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'line':
            return (
              <div key={i}>
                <Parts parts={block.parts} />
              </div>
            );
          case 'help':
            return <Help key={i} />;
          case 'table':
            return (
              <div key={i} className={styles.table}>
                {block.items.map((item, j) => (
                  <span key={j}>
                    <Parts parts={item} />
                  </span>
                ))}
              </div>
            );
          case 'keyValue':
            return (
              <div key={i} className={styles.keyValue}>
                {block.rows.map(([k, v], j) => (
                  <span key={j} style={{ display: 'contents' }}>
                    <span>
                      <Parts parts={k} />
                    </span>
                    <span>
                      <Parts parts={v} />
                    </span>
                  </span>
                ))}
              </div>
            );
        }
      })}
    </>
  );
}

const HELP: [string, [string, ReactNode, string][]][] = [
  [
    'explore',
    [
      ['whoami', null, 'who I am, in two lines'],
      ['ls', <em key="a"> [java|web|game|learning]</em>, 'list projects, by tag or folder'],
      ['open', <em key="b"> &lt;project&gt;</em>, 'open a project window, e.g. '],
      ['skills', null, 'what I work with'],
      ['cat readme', null, 'the longer version of me'],
    ],
  ],
  [
    'live data',
    [
      ['ping hourforge.pl', null, 'real round-trip from your browser'],
      ['hourforge --stats', null, 'repo stats from the GitHub API'],
      ['git log', null, 'my latest public commits'],
    ],
  ],
  ['get in touch', [['contact', null, 'email, GitHub, LinkedIn']]],
  ['system', [['clear · exit', null, '']]],
];

function Help() {
  return (
    <div className={styles.help}>
      {HELP.map(([group, rows]) => (
        <Fragment key={group}>
          <div className={styles.group}>{group}</div>
          {rows.map(([name, args, text]) => (
            <div key={name} className={styles.helpRow}>
              <b>
                {name}
                {args}
              </b>
              <span>
                {text}
                {name === 'open' && <span className={styles.w}>open hourforge</span>}
              </span>
            </div>
          ))}
        </Fragment>
      ))}
      <div className={styles.tips}>
        <span>
          <kbd>tab</kbd> autocomplete
        </span>
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> history
        </span>
        <span>
          <kbd>`</kbd> close
        </span>
        <span>
          <kbd>⌘K</kbd> spotlight
        </span>
      </div>
    </div>
  );
}
