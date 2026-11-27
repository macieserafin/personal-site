import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

/*
 * Only what cannot be judged by looking at the page: console errors, and how the live data behaves over time
 * and when GitHub refuses. Looks and interactions are checked by eye.
 */

const FIXTURES = join(import.meta.dirname, '..', 'fixtures');
const NOW = new Date('2026-11-25T12:00:00+01:00');
const MINUTES = 60_000;

function fixture(url: string): string {
  const { hostname, pathname, searchParams } = new URL(url);
  if (hostname === 'raw.githubusercontent.com') return 'raw/serwio-erd.txt';
  if (hostname === 'macieserafin.github.io') return 'pages/test-stats.json';
  if (pathname !== '/search/issues') return `github/${pathname.slice(1).replaceAll('/', '_')}.json`;
  const q = searchParams.get('q') ?? '';
  if (q.includes('author:')) return 'github/search_sllapp_mine.json';
  if (q.includes('is:merged')) return 'github/search_sllapp_merged.json';
  if (q.includes('state:closed')) return 'github/search_sllapp_closed.json';
  return 'github/search_sllapp_issues.json';
}

/** Opens the page with a fixed clock and every outside request answered from fixtures (or refused). */
async function open(page: Page, { offline = false } = {}): Promise<string[]> {
  const github: string[] = [];
  await page.addInitScript(() => sessionStorage.setItem('booted', '1'));
  await page.clock.setFixedTime(NOW);
  await page.route(/api\.github\.com|raw\.githubusercontent\.com|macieserafin\.github\.io/, (route) => {
    const url = route.request().url();
    if (url.startsWith('https://api.github.com/')) github.push(url);
    if (offline) return route.abort();
    return route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      body: readFileSync(join(FIXTURES, fixture(url))),
    });
  });
  await page.route('https://hourforge.pl/**', (route) =>
    offline ? route.abort() : route.fulfill({ body: '' }),
  );
  await page.goto('/');
  await page.waitForFunction(() => document.body.classList.contains('ready'));
  return github;
}

/** Moves the clock forward and brings the tab "back", which is when overdue sources refresh. */
async function comeBackAfter(page: Page, ms: number) {
  await page.clock.setFixedTime(new Date(NOW.getTime() + ms));
  await page.evaluate(() => dispatchEvent(new Event('focus')));
  await page.waitForTimeout(500);
}

test('the whole page scrolls through without console errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || /hydrat|did not match/i.test(m.text())) problems.push(m.text());
  });
  await open(page);
  for (const id of ['work', 'game', 'serwio', 'sll', 'history', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
  }
  expect(problems).toEqual([]);
});

test('fresh data is not asked for again after a reload or a tab return', async ({ page }) => {
  const github = await open(page);
  await expect.poll(() => github.length).toBe(9);
  await comeBackAfter(page, 10_000);
  await page.reload();
  await page.waitForTimeout(1500);
  expect(github).toHaveLength(9);
});

test('a used-up GitHub limit pauses requests until it resets', async ({ page }) => {
  const github = await open(page);
  await expect.poll(() => github.length).toBe(9);
  await page.route('https://api.github.com/**', (route) => {
    github.push(route.request().url());
    return route.fulfill({
      status: 403,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-expose-headers': 'x-ratelimit-remaining, x-ratelimit-reset',
        'x-ratelimit-remaining': '0',
        'x-ratelimit-reset': String((NOW.getTime() + 60 * MINUTES) / 1000),
      },
      body: '{}',
    });
  });
  await comeBackAfter(page, 20 * MINUTES);
  await expect.poll(() => github.length).toBe(18);
  await comeBackAfter(page, 40 * MINUTES);
  expect(github, 'nothing while blocked').toHaveLength(18);
  await comeBackAfter(page, 61 * MINUTES);
  await expect.poll(() => github.length).toBeGreaterThan(18);
});

test('offline keeps the build-time numbers and says they are not live', async ({ page }) => {
  await open(page, { offline: true });
  await page.locator('#sll').scrollIntoViewIfNeeded();
  const stats = page.getByTestId('sll-stats');
  await expect(stats.locator('b').first()).toHaveText(/^\d+$/);
  await expect(stats).not.toContainText(/undefined|NaN|(^|\s)-(\s|$)/);
  await expect(page.locator('#sll [data-testid=live-stamp]')).toContainText('offline · last known');
});
