# macieserafin.pl

Personal site of Maciej Serafin, software developer. The site lives in [`web/`](web/): a Next.js app exported as static files ("serafin-os").

```sh
cd web
npm ci
npm run dev      # local preview on http://localhost:3000
npm run check    # types, lint, formatting, unit tests
npm run build    # static site in web/out
```

Every push to `master` builds `web/` and publishes `web/out` to GitHub Pages ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). A daily rebuild refreshes the build-time numbers.

For AI assistants and crawlers the build also writes `llms.txt`, `llms-full.txt` (the whole site as text, README included), `robots.txt`, `sitemap.xml` and schema.org data in the page.
