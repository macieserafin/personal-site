'use client';

import { useEffect, useRef, useState } from 'react';
import { PROJECTS_BY_ID } from '@/content/projects';
import { announce, onAnnounce, type IslandMessage } from '@/features/desktop/messages';
import { liveEvents, type Watched } from '@/features/desktop/liveEvents';
import { useLive } from '@/features/live-data/LiveDataProvider';
import { usePing } from '@/features/live-data/PingProvider';
import styles from './Island.module.css';

const SHOW_MS = 3500;
const LEAVE_MS = 280;

/** Announces what changed in the live data while the visitor is here. */
function useLiveNews() {
  const repo = useLive('hf.repo');
  const ci = useLive('hf.ci');
  const issues = useLive('sll.issues');
  const { up } = usePing();
  const since = useRef(0);
  const seen = useRef<Watched | null>(null);
  const wasUp = useRef<boolean | null>(null);

  // effects of children run before the provider starts fetching, so this is the start of the visit
  useEffect(() => {
    since.current ||= Date.now();
  }, []);

  useEffect(() => {
    const next = { repo, ci, issues };
    if (seen.current) liveEvents(seen.current, next, since.current).forEach(announce);
    seen.current = next;
  }, [repo, ci, issues]);

  useEffect(() => {
    if (up === null || up === wasUp.current) return;
    if (!up) {
      announce({
        key: 'ping',
        icon: '○',
        tone: 'bad',
        text: 'hourforge.pl not answering',
        href: PROJECTS_BY_ID.hourforge.href,
      });
    } else if (wasUp.current === false) {
      announce({
        key: 'ping',
        icon: '✓',
        tone: 'ok',
        text: 'hourforge.pl is back',
        href: PROJECTS_BY_ID.hourforge.href,
      });
    }
    wasUp.current = up;
  }, [up]);
}

/**
 * The "dynamic island": a short dash in the middle of the menubar that opens up when there is something to say
 * and folds back a few seconds later. It stays open while pointed at.
 */
export function Island() {
  const [queue, setQueue] = useState<IslandMessage[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [held, setHeld] = useState(false);
  const message = queue[0];

  useEffect(
    () =>
      onAnnounce((next) => {
        setLeaving(false);
        setQueue((q) => {
          const rest = q.filter((m) => m.key !== next.key);
          return next.urgent ? [next, ...rest] : [...rest, next];
        });
      }),
    [],
  );
  // declared after the listener: the first news must find it ready
  useLiveNews();

  useEffect(() => {
    if (!message || held) return;
    const timer = setTimeout(() => setLeaving(true), SHOW_MS);
    return () => clearTimeout(timer);
  }, [message, held]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      setQueue((q) => q.slice(1));
      setLeaving(false);
      setHeld(false);
    }, LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  const content = message && (
    <>
      <i className={styles[message.tone]} aria-hidden="true">
        {message.icon}
      </i>
      {message.text}
    </>
  );
  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
  };

  return (
    <div className={styles.island} data-testid="island" data-open={!!message || undefined} role="status">
      {message &&
        (message.href ? (
          <a
            key={message.key}
            className={styles.pill}
            data-leaving={leaving || undefined}
            href={message.href}
            target="_blank"
            rel="noopener"
            {...hold}
          >
            {content}
            <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span key={message.key} className={styles.pill} data-leaving={leaving || undefined} {...hold}>
            {content}
          </span>
        ))}
    </div>
  );
}
