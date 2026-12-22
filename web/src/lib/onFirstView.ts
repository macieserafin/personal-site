/** Calls `run` once, the first time `threshold` of `element` scrolls into view. Returns the cleanup. */
export function onFirstView(element: Element, threshold: number, run: () => void): () => void {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      run();
    },
    { threshold },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
