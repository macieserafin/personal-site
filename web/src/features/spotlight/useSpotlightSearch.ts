'use client';

import { useEffect, useState, type KeyboardEvent, type RefObject } from 'react';
import { search } from '@/lib/fuzzy';
import { useSpotlight, useSpotlightActions } from './SpotlightProvider';
import { useSpotlightItems, type SpotlightItem } from './useSpotlightItems';

/** What Spotlight is searching: the query, the selected row, the open page of actions and the answers. */
export function useSpotlightSearch(
  inputRef: RefObject<HTMLInputElement | null>,
  listRef: RefObject<HTMLDivElement | null>,
) {
  const { open: spotlightOpen } = useSpotlight();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
  const items = useSpotlightItems();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  /** title of the project whose actions are shown */
  const [page, setPage] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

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
  }, [spotlightOpen, inputRef]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [selected, query, page, listRef]);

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

  const type = (value: string) => {
    setQuery(value);
    setSelected(0);
  };

  return {
    open: spotlightOpen,
    close: () => setSpotlightOpen(false),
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
  };
}
