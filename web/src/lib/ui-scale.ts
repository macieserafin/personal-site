/**
 * How much bigger than the 1920×1080 design the page is drawn (1 on normal screens, about 1.33 at 2560×1440).
 * The stylesheets scale through rem; scripts that place or draw things in pixels multiply by this.
 */
export function uiScale(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
}
