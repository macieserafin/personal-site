<div align="center">

<a href="https://macieserafin.pl">
  <img src=".github/readme/hero.webp" width="100%" alt="macieserafin.pl in motion: the boot screen, a portrait built from dots, then HourForge, the Serwio database schema and the game section">
</a>

# macieserafin.pl

**A portfolio that behaves like a small operating system.**<br>
The personal site of Maciej Serafin, software developer from Gdańsk.

[![Deploy](https://img.shields.io/github/actions/workflow/status/macieserafin/personal-site/deploy.yml?branch=master&style=flat-square&label=deploy&labelColor=000000)](https://github.com/macieserafin/personal-site/actions/workflows/deploy.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-000000?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-000000?style=flat-square&logo=typescript&logoColor=white)
![Static export](https://img.shields.io/badge/hosting-static%20on%20GitHub%20Pages-000000?style=flat-square&logo=github&logoColor=white)

### [Open the site →](https://macieserafin.pl)

[HourForge](https://macieserafin.pl/projects/hourforge) ·
[Serwio](https://macieserafin.pl/projects/serwio) ·
[SLLAPP](https://macieserafin.pl/projects/sllapp) ·
[Sisyphus the Mushroom](https://macieserafin.pl/projects/sisyphus-the-mushroom) ·
[Run it locally](#run-it-locally)

</div>

<br>

## It works like a desktop

<table>
  <tr>
    <td width="50%" valign="top">
      <img src=".github/readme/terminal.webp" width="100%" alt="The built-in terminal listing projects and pinging hourforge.pl">
      <h3 align="center">Terminal</h3>
      <p align="center">Press <kbd>`</kbd>. List projects, open them, read <code>git log</code><br>or ping hourforge.pl from your own browser.</p>
    </td>
    <td width="50%" valign="top">
      <img src=".github/readme/search.webp" width="100%" alt="Spotlight style search finding projects and sections">
      <h3 align="center">Search</h3>
      <p align="center">Press <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>⌘</kbd> <kbd>K</kbd>. Fuzzy search<br>across projects, sections and actions.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src=".github/readme/windows.webp" width="100%" alt="A project window being dragged around, then the dock magnifying under the pointer">
      <h3 align="center">Windows and dock</h3>
      <p align="center">Projects open in windows you can drag, resize<br>and minimise. The dock magnifies under the pointer.</p>
    </td>
    <td width="50%" valign="top">
      <img src=".github/readme/erd.webp" width="100%" alt="The interactive Serwio database schema being explored and zoomed">
      <h3 align="center">Interactive database schema</h3>
      <p align="center">The Serwio ERD: follow relations,<br>filter by area, zoom and pan.</p>
    </td>
  </tr>
</table>

## How it stays alive without a server

The site is plain static files. Numbers are captured at build time, then the visitor's browser refreshes the live ones.

```mermaid
flowchart LR
    push([push to master]) --> actions
    cron([every day, 05:00 UTC]) --> actions
    subgraph actions [GitHub Actions]
        direction TB
        check[types, lint, tests] --> snapshot[snapshot of live data] --> build[static export]
    end
    api[(GitHub API)] --> snapshot
    actions --> pages[GitHub Pages]
    pages --> browser([your browser])
    browser -. live refresh .-> api
    browser -. ping .-> hf[hourforge.pl]
```

- **One source of content.** Pages, project windows, the terminal and search all read project data and shared texts from [`web/src/content`](web/src/content).
- **Readable by machines too.** The build writes `sitemap.xml`, `robots.txt`, schema.org data, and `llms.txt` with `llms-full.txt` for AI assistants.
- **A page per project.** Each featured project has its own address, title and description.

## Run it locally

You need Node.js 24.

```sh
cd web
npm ci
npm run dev      # local preview on http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run check` | types, lint, formatting and unit tests |
| `npm test` | unit tests for live data, ERD and fuzzy search |
| `npm run build` | takes the data snapshot and writes the static site to `web/out` |

Pull requests to `master` run `npm run check` and a build from the saved data. Every push to `master` checks and builds `web/` and publishes `web/out` to GitHub Pages ([`deploy.yml`](.github/workflows/deploy.yml)).

<br>

<div align="center">

<sub>Built by <a href="https://github.com/macieserafin">Maciej Serafin</a> · <a href="https://macieserafin.pl">macieserafin.pl</a> · <a href="https://www.linkedin.com/in/maciej-serafin-4b2739174/">LinkedIn</a></sub>

</div>
