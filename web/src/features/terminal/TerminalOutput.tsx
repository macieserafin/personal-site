'use client';

import { Fragment } from 'react';
import type { Block, Part } from './blocks';
import { COMMANDS, HELP_GROUPS } from './commands';
import type { Entry } from './useTerminalSession';
import styles from './Terminal.module.css';

/** What the terminal has printed so far. */
export function TerminalOutput({ entries }: { entries: Entry[] }) {
  return (
    <>
      {entries.map((entry) => (
        <div key={entry.id}>
          <Printed entry={entry} />
        </div>
      ))}
    </>
  );
}

export function PromptLabel() {
  return (
    <>
      <span className={styles.u}>visitor@serafin-os</span> <span className={styles.p}>~</span>{' '}
      <span className={styles.m}>%</span>
    </>
  );
}

function Printed({ entry }: { entry: Entry }) {
  switch (entry.kind) {
    case 'blocks':
      return <Blocks blocks={entry.blocks} />;
    case 'prompt':
      return (
        <>
          <PromptLabel /> <span>{entry.command}</span>
        </>
      );
    case 'muted':
      return <span className={styles.m}>{entry.text}</span>;
    case 'error':
      return <span className={styles.r}>error: {entry.message} (offline or rate-limited)</span>;
  }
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

function Help() {
  return (
    <div className={styles.help}>
      {HELP_GROUPS.map((group) => (
        <Fragment key={group}>
          <div className={styles.group}>{group}</div>
          {COMMANDS.map(({ name, help }) =>
            help?.group === group ? (
              <div key={name} className={styles.helpRow}>
                <b>
                  {help.usage ?? name}
                  {help.args && <em> {help.args}</em>}
                </b>
                <span>
                  {help.text}
                  {help.example && <span className={styles.w}>{help.example}</span>}
                </span>
              </div>
            ) : null,
          )}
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
