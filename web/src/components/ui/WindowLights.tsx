import styles from './WindowLights.module.css';

/**
 * macOS traffic lights that do something: red closes, yellow minimises, green toggles full screen.
 * A light without a handler is drawn but inert (and hidden from assistive tech).
 */
export function WindowLights({
  onClose,
  onMinimise,
  onFull,
  showFull = true,
  showMinimise = true,
}: {
  onClose?: () => void;
  onMinimise?: () => void;
  onFull?: () => void;
  showFull?: boolean;
  /** phones have no dock to minimise into */
  showMinimise?: boolean;
}) {
  const light = (className: string, label: string, onClick?: () => void) =>
    onClick ? (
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
    ) : (
      <i className={`${styles.light} ${className}`} aria-hidden="true" />
    );

  return (
    <div className={styles.lights}>
      {light(styles.close!, 'Close window', onClose)}
      {showMinimise &&
        light(`${styles.minimise} ${onMinimise ? styles.phoneHidden : ''}`, 'Minimise window', onMinimise)}
      {showFull && light(styles.full!, 'Full screen', onFull)}
    </div>
  );
}
