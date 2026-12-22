# serafin-os - personal site (Next.js)

The Mono OS portfolio, ported 1:1 from `../prototype/index.html` to Next.js. The live site
(`../index.html`) is untouched; this app is not deployed yet.

## Commands

|                 |                                                |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | dev server on http://localhost:3000            |
| `npm run build` | live-data snapshot and static export to `out/` |
| `npm run check` | typecheck, lint, formatting and unit tests     |
| `npm test`      | unit tests for live data, ERD and fuzzy search |

Unit tests cover live-data caching and API responses, ERD parsing and layout, and fuzzy search.
CI runs the checks and builds from saved data on pull requests; before deployment it takes a fresh snapshot and
builds.

## Snapshot data

The static page starts from saved live values and the contribution calendar, in two places:

- `.snapshot/{live,activity}.json`: fresh data, written by `npm run snapshot` (and so by `npm run build`).
  Ignored by Git.
- `src/content/snapshot/{live,activity}.json`: the tracked fallback.

Code imports `@snapshot/live.json` and `@snapshot/activity.json`; the paths in `tsconfig.json` take the fresh file
if it exists and the tracked one otherwise. `npm --ignore-scripts run build` builds from whatever is saved, without
fetching. The snapshot script keeps the newest saved value of every source it cannot fetch.

An old `.snapshot/` hides a newer tracked copy, for example after a pull. Rerun `npm run snapshot` or delete the
folder.

To refresh the tracked fallback on purpose, run `npm run snapshot`, copy the files over it and commit them:

```sh
cp .snapshot/*.json src/content/snapshot/
```

## Layout

```
app/                 layout (providers, desktop chrome), page (sections in order)
src/styles/          global CSS: fonts, tokens, base (elements, page layers), classes shared by modules
src/components/ui/   small presentational pieces: Chips, Menu, RichText, StarIcon, WindowLights
src/components/sections/  one folder per page section, each with its CSS Module, window views and own logic
src/components/seo/  search engines and LLMs: JSON-LD, hidden text digest, llms*.txt generator
src/features/        modules used across sections, each with its state and UI:
                     boot, windows, dock, terminal, spotlight, desktop (menubar, menus, shortcuts, layers),
                     live-data
src/hooks/           generic hooks: compact layout, today's date
src/content/         all copy and data (profile, projects, stack, club, history, Serwio ERD source)
src/lib/             shared logic: live sources and cache, contribution calendar, rich text, dates and formatting
tests/unit           focused unit tests
```

Content changes go in `src/content/`; components only render it.

## Styles

- Global CSS is in `src/styles/`: fonts, tokens (custom properties), base (elements and page layers) and the
  classes shared by several modules. Everything else is a CSS Module next to its component. A module class
  never sets a property that a shared class on the same element sets, unless a more specific selector overrides
  it on purpose.
- The compact layout starts at `max-width: 1000px`. In TypeScript use `isCompact()` or `useCompactLayout()`
  from `src/hooks/useCompactLayout.ts`.
- Write px in CSS files: the build turns them into rem (`postcss/px-to-rem.cjs`; 1px and less stays px).
- Inline styles bypass that, so write rem there.
- Canvas drawing and pointer maths multiply design px by `uiScale()` (`src/lib/ui-scale.ts`).
- `.svg …` rules, drawn inside the ERD, stay px: there a px is one unit of the diagram.

## Notes

- Fonts are self-hosted (`public/fonts`, `src/styles/fonts.css`): the exact Geist files the prototype used.
- Browser-only state (boot screen, clock, live data) renders after mount; an inline script in `<head>`
  decides before first paint whether the boot screen shows.
- Known deviation: the dim secondary text keeps the prototype's low contrast (fails WCAG AA); to be decided
  in a design pass.
