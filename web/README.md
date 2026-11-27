# serafin-os - personal site (Next.js)

The Mono OS portfolio, ported 1:1 from `../prototype/index.html` to Next.js. The live site
(`../index.html`) is untouched; this app is not deployed yet.

## Commands

|                 |                                                                        |
| --------------- | ---------------------------------------------------------------------- |
| `npm run dev`   | dev server on http://localhost:3000                                    |
| `npm run build` | static export to `out/`                                                |
| `npm run check` | typecheck, lint, format check, unit tests: seconds, run after a change |
| `npm test`      | unit tests (Vitest): live data rules, live ERD, calendar               |
| `npm run e2e`   | four browser smoke tests on the export; run before publishing          |

Tests stay minimal on purpose (see `../CLAUDE.md`): only logic that cannot be checked by looking at the page.

## Layout

```
app/                 layout (providers, OS chrome), page (sections in order), globals.css (tokens), fonts.css
src/components/os/   the "operating system": boot, menubar, dock, dot grid, modal, terminal, spotlight, OsProvider
src/components/ui/   small shared pieces: CountUp, Scramble, StarIcon, OpenButton, TerminalButton, StatusDot
src/components/sections/  one folder per page section, each with its CSS Module
src/content/         all copy and data (projects, window pages, stack, club, history, Serwio ERD source)
src/lib/             pure logic: ERD parse/layout/geometry, terminal commands, live data, formatting
tests/unit · tests/e2e · tests/fixtures
```

Content changes go in `src/content/`; components only render it.

## Notes

- Fonts are self-hosted (`public/fonts`, `app/fonts.css`): the exact Geist files the prototype used.
- Browser-only state (boot screen, clock, live data) renders after mount; an inline script in `<head>`
  decides before first paint whether the boot screen shows.
- Known deviation: the dim secondary text keeps the prototype's low contrast (fails WCAG AA); to be decided
  in a design pass.
