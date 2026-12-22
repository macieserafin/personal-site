/** What a command prints, as data. */

/** Colours of the quake terminal (u = user/green, p = path/blue, m = muted, w = white, y, r, v, o). */
export type Tone = 'u' | 'p' | 'm' | 'w' | 'y' | 'r' | 'v' | 'o';
export type Part = { text: string; tone?: Tone; bold?: boolean };
export type Block =
  | { kind: 'line'; parts: Part[] }
  | { kind: 'help' }
  | { kind: 'table'; items: Part[][] }
  | { kind: 'keyValue'; rows: [Part[], Part[]][] };

export const p = (text: string, tone?: Tone): Part => ({ text, tone });
export const line = (...parts: Part[]): Block => ({ kind: 'line', parts });

/** Plain text of a block (for tests and Tab completion listings). */
export function blockText(block: Block): string {
  const join = (parts: Part[]) => parts.map((x) => x.text).join('');
  switch (block.kind) {
    case 'line':
      return join(block.parts);
    case 'help':
      return 'help';
    case 'table':
      return block.items.map(join).join(' ');
    case 'keyValue':
      return block.rows.map(([k, v]) => `${join(k)} ${join(v)}`).join('\n');
  }
}
