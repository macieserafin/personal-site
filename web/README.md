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
CI runs the checks on pull requests, then checks and builds the site before deployment.

## Layout

```
app/                 layout (providers, desktop chrome), page (sections in order), globals.css (tokens), fonts.css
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

## Notes

- Fonts are self-hosted (`public/fonts`, `app/fonts.css`): the exact Geist files the prototype used.
- Browser-only state (boot screen, clock, live data) renders after mount; an inline script in `<head>`
  decides before first paint whether the boot screen shows.
- Known deviation: the dim secondary text keeps the prototype's low contrast (fails WCAG AA); to be decided
  in a design pass.
