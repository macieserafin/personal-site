import type { CSSProperties } from 'react';

const STAR_PATH = 'M12 2.6l2.75 5.95 6.5.72-4.85 4.4 1.36 6.4L12 16.8l-5.76 3.27 1.36-6.4-4.85-4.4 6.5-.72z';

/** Gold "featured" star. Its gradient (#starg) is defined once in the layout. */
export function StarIcon({
  label,
  twinkle = false,
  className = '',
  style,
}: {
  label?: string;
  twinkle?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={`star${twinkle ? ' tw' : ''} ${className}`.trim()}
      viewBox="0 0 24 24"
      style={style}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
    >
      {label && <title>{label}</title>}
      <path d={STAR_PATH} />
    </svg>
  );
}

/** Hidden SVG defs shared by every StarIcon. */
export function StarGradient() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="starg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset=".5" stopColor="#ffd60a" />
          <stop offset="1" stopColor="#ff9f0a" />
        </linearGradient>
      </defs>
    </svg>
  );
}
