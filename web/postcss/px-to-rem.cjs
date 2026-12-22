/**
 * Turns every px in the stylesheets into rem (16px = 1rem). The pages are designed in px for a 1920×1080
 * screen; the root font size (styles/base.css) then grows on bigger screens, so they show the same picture, larger.
 * Hairlines of 1px and less stay in px. Media queries are not declarations, so they are left alone.
 *
 * Rules for what is drawn inside the ERD (`.svg …`) keep their px: there a px is one unit of the diagram, whose
 * tables have fixed sizes, so text that grew with the page would overflow them.
 */
const IN_DIAGRAM = /^\.svg(\[[^\]]*\])?\s+\S/;

const pxToRem = () => ({
  postcssPlugin: 'px-to-rem',
  Declaration(declaration) {
    if (IN_DIAGRAM.test(declaration.parent.selector ?? '')) return;
    const next = declaration.value.replace(/(-?\d*\.?\d+)px\b/g, (px, n) =>
      Math.abs(Number(n)) <= 1 ? px : `${Number((n / 16).toFixed(5))}rem`,
    );
    // assigning an unchanged value would make PostCSS visit the declaration forever
    if (next !== declaration.value) declaration.value = next;
  },
});
pxToRem.postcss = true;

module.exports = pxToRem;
