import styles from './WindowLights.module.css';

/** macOS traffic lights that do something: red closes, yellow minimises, green toggles full screen. */
export function WindowLights({
  onClose,
  onMinimise,
  onFull,
  showFull = true,
}: {
  onClose: () => void;
  onMinimise: () => void;
  onFull: () => void;
  showFull?: boolean;
}) {
  const light = (className: string, label: string, onClick: () => void) => (
    <button
      type="button"
      className={`${styles.light} ${className}`}
      aria-label={label}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    />
  );

  return (
    <div className={styles.lights}>
      {light(styles.close!, 'Close window', onClose)}
      {/* phones have no dock to minimise into */}
      {light(`${styles.minimise} ${styles.phoneHidden}`, 'Minimise window', onMinimise)}
      {showFull && light(styles.full!, 'Full screen', onFull)}
    </div>
  );
}
