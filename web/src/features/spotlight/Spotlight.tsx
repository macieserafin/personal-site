'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { search } from '@/lib/fuzzy';
import { useSpotlight, useSpotlightActions } from './SpotlightProvider';
import { useSpotlightItems, type SpotlightItem } from './useSpotlightItems';
import styles from './Spotlight.module.css';

/** The title with the typed letters picked out. */
function Title({ text, at }: { text: string; at: number[] }) {
  if (!at.length) return <>{text}</>;
  const hit = new Set(at);
  return <>{[...text].map((letter, i) => (hit.has(i) ? <mark key={i}>{letter}</mark> : letter))}</>;
}

/**
 * ⌘K / Ctrl+K search over projects, sections, files and actions. Typing matches fuzzily; → opens a project's
 * own page of actions, ⌫ goes back, and actions that ask something answer in their row.
 */
export function Spotlight() {
  const { open: spotlightOpen } = useSpotlight();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
  const items = useSpotlightItems();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  /** title of the project whose actions are shown */
  const [page, setPage] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const parent = page ? items.find((item) => item.title === page) : undefined;
  const results = search(query, parent?.actions ?? items, (item) => item);

  // reset every time it opens
  const [wasOpen, setWasOpen] = useState(false);
  if (spotlightOpen !== wasOpen) {
    setWasOpen(spotlightOpen);
    if (spotlightOpen) {
      setQuery('');
      setSelected(0);
      setPage(null);
      setAnswers({});
    }
  }

  useEffect(() => {
    if (!spotlightOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 10);
    return () => clearTimeout(t);
  }, [spotlightOpen]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [selected, query, page]);

  const show = (next: string | null, select = 0) => {
    setPage(next);
    setQuery('');
    setSelected(select);
    inputRef.current?.focus();
  };

  const back = () =>
    show(
      null,
      Math.max(
        0,
        items.findIndex((item) => item.title === page),
      ),
    );

  const pick = (item: SpotlightItem | undefined) => {
    if (!item) return;
    if (item.ask) {
      const { waiting, answer } = item.ask;
      setAnswers((a) => ({ ...a, [item.title]: waiting }));
      void answer().then((text) => setAnswers((a) => ({ ...a, [item.title]: text })));
    } else if (item.run) {
      setSpotlightOpen(false);
      item.run();
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const current = results[selected]?.item;
    const caretAtEnd = e.currentTarget.selectionStart === query.length;
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      setSpotlightOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(results.length - 1, s + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(0, s - 1));
    } else if ((e.key === 'Tab' || (e.key === 'ArrowRight' && caretAtEnd)) && current?.actions) {
      e.preventDefault();
      show(current.title);
    } else if ((e.key === 'Backspace' || e.key === 'ArrowLeft') && !query && parent) {
      e.preventDefault();
      back();
    } else if (e.key === 'Enter') pick(current);
  };

  if (!spotlightOpen) return null;

  return (
    <div
      className={styles.backdrop}
      data-testid="spotlight"
      data-os-layer="search"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSpotlightOpen(false);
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
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={parent ? 'Actions' : 'Spotlight · projects, sections, actions'}
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="spotlight-results"
          />
          <button
            className="compact-close"
            type="button"
            aria-label="Close search"
            onClick={() => setSpotlightOpen(false)}
          >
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
              <div
                key={item.title}
                className={styles.item}
                role="option"
                aria-selected={i === selected}
                onPointerMove={() => setSelected(i)}
                onClick={() => pick(item)}
              >
                <span>
                  <Title text={item.title} at={at} />
                  {item.featured && <span aria-label="featured"> ★</span>}
                </span>
                <span className={styles.meta}>
                  {(answers[item.title] ?? item.detail) && (
                    <small
                      className={styles.detail}
                      data-waiting={answers[item.title] === item.ask?.waiting || undefined}
                    >
                      {answers[item.title] ?? item.detail}
                    </small>
                  )}
                  <small>{item.kind}</small>
                  {item.actions && (
                    // the keyboard way in is →; this is the same for the pointer
                    <span
                      className={styles.more}
                      aria-hidden="true"
                      data-testid="spotlight-actions"
                      onClick={(e) => {
                        e.stopPropagation();
                        show(item.title);
                      }}
                    >
                      →
                    </span>
                  )}
                </span>
              </div>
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
