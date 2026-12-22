# serafin-os - personal site (Next.js)

The site at https://macieserafin.pl: a portfolio that behaves like a small desktop. Next.js App Router, exported to
static files and published on GitHub Pages.

## Commands

|                    |                                                         |
| ------------------ | ------------------------------------------------------- |
| `npm run dev`      | dev server on http://localhost:3000                     |
| `npm run build`    | live-data snapshot and static export to `out/`          |
| `npm run snapshot` | only the snapshot (see [Snapshot data](#snapshot-data)) |
| `npm run check`    | typecheck, lint, formatting and unit tests              |
| `npm test`         | unit tests for live data, ERD and fuzzy search          |

`npm --ignore-scripts run build` builds from the saved data without fetching anything.

CI ([`deploy.yml`](../.github/workflows/deploy.yml)) runs the checks and that offline build on pull requests. A push
to `master`, and once a day a schedule, runs the checks, takes a fresh snapshot, builds and deploys.

## Layout

```
app/                      routes: home, projects/[slug], sitemap, robots, llms.txt, llms-full.txt; the layout
scripts/                  snapshot of live data before a build
postcss/                  px to rem conversion of the stylesheets
public/                   static files, served from the root
src/content/              data and shared texts: profile, projects, sections, stack, club, history...; no JSX or CSS
src/content/snapshot/     tracked fallback of the live data
src/lib/                  logic shared by several modules: live sources and cache, formatting, rich text, dates
src/hooks/                generic hooks: compact layout, today's date
src/styles/               global CSS: fonts, tokens, base, classes shared by modules
src/components/ui/        presentational pieces that know nothing about the app's state
src/components/sections/  page sections and the windows that belong to them
src/components/seo/       JSON-LD, hidden full text, generator of the llms*.txt files
src/features/             modules used across sections, each with its state and UI:
  boot/                   boot screen, reveal on scroll, text that decodes itself
  windows/                window keys, metadata, content, state, dragging and resizing
  dock/  terminal/  spotlight/
  desktop/                menubar, menus, island, navigation, shared actions, shortcuts, composition of providers
  live-data/              refreshing, ping, numbers and texts that show live values
tests/unit/               focused unit tests
```

Imports go one way: `app` → `sections`, `seo` → `features` → `ui`, `hooks` → `lib` → `content`. The one exception is
`features/windows/WindowContent.tsx`, the registry of window views, which imports them from the sections.

State and actions have separate hooks (`useWindows` / `useWindowActions`, `useTerminal` / `useTerminalActions`...).
Actions never change, so a component that only opens things does not re-render. `features/desktop/useActiveLayer.ts`
says which layer is on top; shortcuts, inert background and the phone keyboard follow it.

## How to add

**A project.** An entry in `src/content/projects.ts` and its pictures in `public/shots/`. The Finder, its window,
the terminal, search and the text export pick it up; JSON-LD lists the projects outside `learning/`.

- Order and star: `ORDER` and `FEATURED` in the same file.
- A picture that is not 16:10: its ratio in `IMAGE_RATIOS` (`features/windows/metadata.ts`).
- An address of its own: `src/content/project-pages.ts`, then the section to show in `app/projects/[slug]/page.tsx`.

**A page section.** Its id and label in `src/content/sections.ts`, a folder in `src/components/sections/` and a line in
`app/page.tsx`. Its root element carries the same id; links and the dock look it up there. Then choose where it is
listed:

- the menubar and the phone's More panel: `features/desktop/menu.ts`; only the phone panel: `MORE_MENU` in
  `features/desktop/MobileNav.tsx`
- the dock: `features/dock/items.tsx`, in page order
- search: `features/spotlight/useSpotlightItems.ts`

Add its text to `components/seo/digest.ts`.

**A window that is not a project card.** Its key in `features/windows/keys.ts`. TypeScript then asks for a title in
`metadata.ts` and a view in `WindowContent.tsx`. Open it with `<OpenButton window="...">` or
`useWindowActions().open(...)`, and add its text to `components/seo/digest.ts`. The dock shows a letter unless
`THUMBNAILS` in `features/dock/items.tsx` has a picture.

**A terminal command.** One entry in `features/terminal/commands.ts`: what it runs, its row in `help` and what Tab
offers. Commands that call GitHub live in `github.ts`.

**A live value.** A source in `src/lib/live/sources.ts` (mind the hourly request budget described there), read with
`useLive(key)`. To quote it in a text as `{{token}}`, add it to `src/lib/live/fields.ts`;
it works where the text is drawn with `<LiveText>` (section items yes, project descriptions no). Run `npm run snapshot` so
the first paint has a value.

## Snapshot data

The static page starts from saved live values and the contribution calendar, in two places:

- `.snapshot/{live,activity}.json`: fresh data, written by `npm run snapshot` (and so by `npm run build`).
  Ignored by Git.
- `src/content/snapshot/{live,activity}.json`: the tracked fallback.

Code imports `@snapshot/live.json` and `@snapshot/activity.json`; the paths in `tsconfig.json` take the fresh file
if it exists and the tracked one otherwise. The snapshot script keeps the newest saved value of every source it cannot
fetch, so a build never fails because a service is down.

An old `.snapshot/` hides a newer tracked copy, for example after a pull. Rerun `npm run snapshot` or delete the
folder.

To refresh the tracked fallback on purpose, run `npm run snapshot`, copy the files over it and commit them:

```sh
cp .snapshot/*.json src/content/snapshot/
```

## Styles

- Global CSS is in `src/styles/`: fonts, tokens (custom properties), base (elements and page layers) and the
  classes shared by several modules. Everything else is a CSS Module next to its component.
- A module class never sets a property that a shared class on the same element sets, unless a more specific selector
  overrides it on purpose. Otherwise the result would depend on the order of the stylesheets in the build.
- The compact layout starts at `max-width: 1000px`. In TypeScript use `isCompact()` or `useCompactLayout()`
  from `src/hooks/useCompactLayout.ts`.
- Write px in CSS files: the build turns them into rem (`postcss/px-to-rem.cjs`; 1px and less stays px).
- Inline styles bypass that, so a size there is written in rem, unless it must not grow with the page.
- Canvas drawing and pointer maths multiply design px by `uiScale()` (`src/lib/ui-scale.ts`).
- `.svg …` rules, drawn inside the ERD, stay px: there a px is one unit of the diagram.

## Notes

- Fonts are self-hosted (`public/fonts`, `src/styles/fonts.css`).
- The static HTML shows snapshot values; the browser replaces them after mount. An inline script in `<head>` decides
  before first paint whether the boot screen shows.
- Known deviation: the dim secondary text has low contrast (fails WCAG AA); to be decided in a design pass.
