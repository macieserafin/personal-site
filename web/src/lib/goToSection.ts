/** Scrolls to a section on this page, or opens the home page at it when this page doesn't have it. */
export function goToSection(selector: string) {
  const section = document.querySelector(selector);
  if (section) section.scrollIntoView({ behavior: 'smooth' });
  else location.assign(`/${selector}`);
}
