/**
 * How a link to a section works: this page goes to it if it has it, otherwise the home page opens at it (a
 * project page has only some of the sections).
 */
import { sectionHref, type SectionId } from '@/content/sections';

const openHomeAt = (hash: string) => location.assign(`/${hash}`);

/** Scrolls to a section on this page, or opens the home page at it when this page doesn't have it. */
export function goToSection(id: SectionId) {
  const section = document.getElementById(id);
  if (section) section.scrollIntoView({ behavior: 'smooth' });
  else openHomeAt(sectionHref(id));
}

/** The same for a click on a link; a link to something this page has is left to the browser. */
export function followHashLink(e: MouseEvent) {
  const link = (e.target as Element).closest?.('a[href^="#"]');
  const href = link?.getAttribute('href');
  if (!href || href === '#' || document.getElementById(href.slice(1))) return;
  e.preventDefault();
  openHomeAt(href);
}
