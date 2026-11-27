/** Fuzzy search for Spotlight: the query's letters in order, with anything between them. */

export type Match = { score: number; /** positions of the matched letters */ at: number[] };

const WORD_START = 3;
const RUN = 4;
const GAP = 0.1;
const startsWord = (text: string, i: number) => i === 0 || ' -_/.·({['.includes(text[i - 1]!);

/** The best-scoring way to find `query` in `text`, or null. Spaces in the query are ignored. */
export function fuzzy(query: string, text: string): Match | null {
  const q = query.toLowerCase().replace(/\s+/g, '');
  const t = text.toLowerCase();
  if (!q) return { score: 0, at: [] };
  // best[j]: the best match of the query so far that ends at text position j
  let best: (Match | undefined)[] = [];
  for (let i = 0; i < q.length; i++) {
    const next: (Match | undefined)[] = [];
    for (let j = i; j < t.length; j++) {
      if (t[j] !== q[i]) continue;
      const own = 1 + (startsWord(t, j) ? WORD_START : 0);
      if (i === 0) {
        next[j] = { score: own - j * GAP, at: [j] };
        continue;
      }
      for (let k = 0; k < j; k++) {
        const before = best[k];
        if (!before) continue;
        const score = before.score + own + (k === j - 1 ? RUN : -(j - k - 1) * GAP);
        if (!next[j] || score > next[j]!.score) next[j] = { score, at: [...before.at, j] };
      }
    }
    best = next;
  }
  return best.reduce<Match | null>((top, m) => (m && (!top || m.score > top.score) ? m : top), null);
}

export type Found<T> = { item: T; at: number[] };

/** Items matching by title (fuzzy), then by kind (exact part of it). Equal scores keep their order. */
export function search<T>(
  query: string,
  items: T[],
  textOf: (item: T) => { title: string; kind?: string },
): Found<T>[] {
  const needle = query.trim().toLowerCase();
  return items
    .flatMap((item) => {
      const { title, kind } = textOf(item);
      const match = fuzzy(query, title);
      if (match) return [{ item, at: match.at, score: match.score }];
      return kind?.toLowerCase().includes(needle) ? [{ item, at: [], score: -Infinity }] : [];
    })
    .sort((a, b) => (a.score === b.score ? 0 : b.score - a.score))
    .map(({ item, at }) => ({ item, at }));
}
