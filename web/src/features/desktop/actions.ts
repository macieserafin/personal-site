/** What the dock menu, the desktop menu and Spotlight all do. */
import { CONTACT } from '@/content/profile';
import { copyText } from './messages';

export function openExternal(url: string) {
  window.open(url, '_blank', 'noopener');
}

export const copyLink = (url: string) => copyText(url, 'link copied');
export const copySectionLink = (id: string) => copyLink(`${location.origin}${location.pathname}#${id}`);
export const copyEmail = () => copyText(CONTACT.email, 'email copied');

/** Opens a menubar panel, after the menu or Spotlight that asked for it closes, so that does not dismiss it. */
export function openPanel(id: string) {
  setTimeout(() => document.getElementById(id)?.showPopover());
}
