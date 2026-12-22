'use client';

import { useRef } from 'react';
import { SpotlightResult } from './SpotlightResult';
import { useSpotlightSearch } from './useSpotlightSearch';
import styles from './Spotlight.module.css';

/**
 * ⌘K / Ctrl+K search over projects, sections, files and actions. Typing matches fuzzily; → opens a project's
 * own page of actions, ⌫ goes back, and actions that ask something answer in their row.
 */
export function Spotlight() {
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const {
    open,
    close,
    query,
    type,
    selected,
    setSelected,
    page,
    parent,
    results,
    answers,
    show,
    back,
    pick,
    onKeyDown,
  } = useSpotlightSearch(inputRef, listRef);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      data-testid="spotlight"
      data-os-layer="search"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={styles.spot} role="dialog" aria-modal="true" aria-label="Spotlight">
        <div className={styles.search}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          {parent && (
            <button
              type="button"
              className={styles.crumb}
              onClick={back}
              aria-label={`Back from ${parent.title}`}
            >
              {parent.title}
            </button>
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={parent ? 'Actions' : 'Spotlight · projects, sections, actions'}
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="spotlight-results"
          />
          <button className="compact-close" type="button" aria-label="Close search" onClick={close}>
            Close
          </button>
        </div>
        {/* keyed by page, so each page slides in */}
        <div
          key={page ?? ''}
          className={`${styles.list} ${parent ? styles.sub : ''}`}
          ref={listRef}
          id="spotlight-results"
          role="listbox"
        >
          {results.length ? (
            results.map(({ item, at }, i) => (
              <SpotlightResult
                key={item.title}
                item={item}
                at={at}
                selected={i === selected}
                answer={answers[item.title]}
                onPointerMove={() => setSelected(i)}
                onPick={() => pick(item)}
                onShowActions={() => show(item.title)}
              />
            ))
          ) : (
            <div className={styles.item}>No results</div>
          )}
        </div>
        <div className={styles.hints} aria-hidden="true">
          <span>↵ {parent ? 'run' : 'open'}</span>
          {parent ? <span>⌫ back</span> : <span>→ actions</span>}
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
