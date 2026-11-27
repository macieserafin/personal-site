import { defineConfig, devices } from '@playwright/test';

/** A short browser smoke test against the static export; run before publishing. */
const URL = 'http://127.0.0.1:3100/';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: URL, ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  webServer: {
    command: 'npm run build && python -m http.server 3100 --bind 127.0.0.1 --directory out',
    url: URL,
    stderr: 'ignore',
    timeout: 240_000,
  },
});
