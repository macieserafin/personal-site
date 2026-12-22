'use client';

import { useEffect, useRef, useState } from 'react';
import { useLive } from '@/features/live-data/LiveDataProvider';
import type { Issue } from '@/lib/live/sources';
import styles from './Club.module.css';

const STEP_MS = 1400;
const VISIBLE_CARDS = 3;
const COLUMNS = [
  { title: 'Todo', color: '#8e8e93' },
  { title: 'In progress', color: 'var(--warn)' },
  { title: 'Testing', color: 'var(--blue)' },
  { title: 'Done', color: 'var(--ok)' },
];

type Board = [Issue[], Issue[], Issue[], Issue[]];
const freshBoard = (issues: Issue[]): Board => [[...issues], [], [], []];

/**
 * One replay step: pass a tested issue (sometimes), send one to testing (usually), otherwise start the next;
 * loop when everything is done.
 */
function nextBoard([todo, doing, testing, done]: Board, issues: Issue[]): Board {
  const pass = (): Board => [todo, doing, testing.slice(1), [...done, testing[0]!]];
  if (testing.length && (testing.length > 1 || Math.random() < 0.5)) return pass();
  if (doing.length && (doing.length > 1 || !todo.length || Math.random() < 0.6))
    return [todo, doing.slice(1), [...testing, doing[0]!], done];
  if (todo.length) return [todo.slice(1), [...doing, todo[0]!], testing, done];
  if (testing.length) return pass();
  return freshBoard(issues);
}

/** Replays the newest real SLLAPP issues (read live from GitHub) across a board once it scrolls into view. */
export function Kanban() {
  const ref = useRef<HTMLDivElement>(null);
  const issues = useLive('sll.issues').value?.recent;
  const issuesRef = useRef<Issue[]>(issues ?? []);
  const [board, setBoard] = useState<Board>(() => freshBoard(issues ?? []));
  // new issues on GitHub: start the replay again with them
  const [shownIssues, setShownIssues] = useState(issues);
  if (issues !== shownIssues) {
    setShownIssues(issues);
    setBoard(freshBoard(issues ?? []));
  }
  useEffect(() => {
    issuesRef.current = issues ?? [];
  }, [issues]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || timer) return;
        timer = setInterval(() => {
          setBoard((b) => nextBoard(b, issuesRef.current));
          setStep((s) => s + 1);
        }, STEP_MS);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <div className={styles.board} ref={ref} data-testid="kanban">
      {COLUMNS.map((col, i) => {
        const issues = board[i as 0 | 1 | 2 | 3];
        return (
          <div key={col.title} className={styles.column} data-testid={`kb-col-${i}`}>
            <div className={styles.columnHead}>
              <span>
                <i style={{ background: col.color }} />
                {col.title}
              </span>
              <b data-testid={`kb-count-${i}`}>{issues.length}</b>
            </div>
            <div>
              {issues
                .slice(-VISIBLE_CARDS)
                .reverse()
                .map((issue) => (
                  // keyed by step so every card re-enters, as the prototype redraws the whole board each step
                  <div
                    key={`${step}-${issue.number}`}
                    className={`${styles.card} ${issue.mine ? styles.mine : ''}`}
                    data-card
                  >
                    <div className={styles.cardMeta}>
                      <span>#{issue.number}</span>
                      <em>{issue.mine ? 'me' : 'team'}</em>
                    </div>
                    <div className={styles.cardTitle}>{issue.title}</div>
                  </div>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
