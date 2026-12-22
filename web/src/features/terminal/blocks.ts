/** What a command prints, as data. */

/** Colours of the quake terminal (u = user/green, p = path/blue, m = muted, w = white, y, r, v, o). */
export type Tone = 'u' | 'p' | 'm' | 'w' | 'y' | 'r' | 'v' | 'o';
export type Part = { text: string; tone?: Tone };
export type Block =
  | { kind: 'line'; parts: Part[] }
  | { kind: 'help' }
  | { kind: 'table'; items: Part[][] }
  | { kind: 'keyValue'; rows: [Part[], Part[]][] };

export const p = (text: string, tone?: Tone): Part => ({ text, tone });
export const line = (...parts: Part[]): Block => ({ kind: 'line', parts });
