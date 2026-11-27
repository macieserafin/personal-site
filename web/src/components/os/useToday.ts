'use client';

import { useEffect, useState } from 'react';

/** When the page was built: what the static HTML says until the browser knows today's date. */
const BUILT = new Date(process.env.BUILD_TIME ?? Date.now());

/**
 * Today, kept current (checked every hour). The first render uses the build time so the HTML and the
 * hydrated page agree; it switches to the visitor's clock right after.
 */
export function useToday(): Date {
  const [today, setToday] = useState(BUILT);
  useEffect(() => {
    const tick = () => setToday(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 3_600_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  return today;
}
