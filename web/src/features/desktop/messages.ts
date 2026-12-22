/**
 * What the pill in the menubar (the "dynamic island") can say, and how to say it from anywhere.
 */
export type IslandMessage = {
  /** a newer message with the same key replaces the older one */
  key: string;
  icon: '✓' | '✕' | '●' | '○' | '⧉';
  tone: 'ok' | 'bad' | 'info';
  text: string;
  /** opened when the pill is clicked */
  href?: string;
  /** an answer to the visitor's own click: shown before waiting messages */
  urgent?: boolean;
};

const EVENT = 'island';

/** Shows a message in the island, from anywhere. */
export function announce(message: IslandMessage): void {
  dispatchEvent(new CustomEvent<IslandMessage>(EVENT, { detail: message }));
}

/** Calls `show` for every announced message; returns the unsubscribe function. */
export function onAnnounce(show: (message: IslandMessage) => void): () => void {
  const listener = (e: Event) => show((e as CustomEvent<IslandMessage>).detail);
  addEventListener(EVENT, listener);
  return () => removeEventListener(EVENT, listener);
}

/** Copies to the clipboard and says so (or says that it could not). */
export function copyText(text: string, done: string): void {
  const say = (ok: boolean) =>
    announce({
      key: 'copy',
      icon: ok ? '⧉' : '✕',
      tone: ok ? 'info' : 'bad',
      text: ok ? done : 'could not copy',
      urgent: true,
    });
  if (!navigator.clipboard) return say(false);
  navigator.clipboard.writeText(text).then(
    () => say(true),
    () => say(false),
  );
}
