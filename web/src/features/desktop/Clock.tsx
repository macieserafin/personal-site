'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Menubar.module.css';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/**
 * The days of a month as calendar weeks, Monday first. `null` fills the days before the 1st and
 * after the last day, so every week has 7 cells.
 */
function monthWeeks(year: number, month: number): (number | null)[][] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array<null>(offset).fill(null)];
  for (let day = 1; day <= days; day++) cells.push(day);
  while (cells.length % 7) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** The clock; clicking it opens a month calendar, as on a Mac. */
export function Clock() {
  const [now, setNow] = useState('');
  useEffect(() => {
    const tick = () =>
      setNow(new Date().toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <button
        type="button"
        className={`${styles.status} ${styles.clock}`}
        id="clock"
        popoverTarget="menubar-calendar"
        aria-label={`${now}, open calendar`}
      >
        {now}
      </button>
      <Calendar />
    </>
  );
}

function Calendar() {
  const panel = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState<Date | null>(null);
  // months away from the current one; resets each time the calendar opens
  const [shift, setShift] = useState(0);

  const onToggle = (e: React.ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== 'open') return;
    setToday(new Date());
    setShift(0);
  };

  const shown = today ? new Date(today.getFullYear(), today.getMonth() + shift, 1) : null;
  const isToday = (day: number | null) => !!day && !!today && shift === 0 && day === today.getDate();

  return (
    <div
      className={`${styles.panel} ${styles.calendar}`}
      id="menubar-calendar"
      popover="auto"
      ref={panel}
      onToggle={onToggle}
    >
      {shown && (
        <>
          <div className={styles.calHead}>
            <b>{shown.toLocaleString('en-GB', { month: 'long', year: 'numeric' })}</b>
            <span>
              <button type="button" aria-label="Previous month" onClick={() => setShift(shift - 1)}>
                ‹
              </button>
              <button
                type="button"
                aria-label="This month"
                onClick={() => setShift(0)}
                disabled={shift === 0}
              >
                •
              </button>
              <button type="button" aria-label="Next month" onClick={() => setShift(shift + 1)}>
                ›
              </button>
            </span>
          </div>
          <table className={styles.calGrid}>
            <thead>
              <tr>
                {WEEKDAYS.map((day) => (
                  <th key={day} scope="col">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthWeeks(shown.getFullYear(), shown.getMonth()).map((week, i) => (
                <tr key={i}>
                  {week.map((day, j) => (
                    <td key={j} data-today={isToday(day) || undefined} data-weekend={j > 4 || undefined}>
                      {day ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
