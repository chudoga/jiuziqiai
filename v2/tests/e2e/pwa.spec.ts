import { expect, test, type BrowserName } from '@playwright/test';

test('production build exposes a standalone PWA manifest and app icons', async ({ page }) => {
  await page.goto('/#/analysis');
  await expect(page).toHaveTitle('九子棋 AI 2.1');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.webmanifest');
  const manifest = await page.request.get('/manifest.webmanifest').then((response) => response.json()) as {
    name: string;
    display: string;
    start_url: string;
    icons: { src: string; sizes: string }[];
  };
  expect(manifest.name).toBe('九子棋 AI 2.1');
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toContain('#/analysis');
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  for (const icon of manifest.icons) {
    expect((await page.request.get('/' + icon.src.replace(/^\.\//, ''))).ok()).toBe(true);
  }
});

test('service worker restores the analysis shell while offline', async ({ page, context, browserName }) => {
  test.skip((browserName as BrowserName) !== 'chromium', 'Offline service-worker control is validated in Chromium.');
  await page.goto('/#/analysis');
  await page.evaluate(async () => {
    await globalThis.navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => Boolean(globalThis.navigator.serviceWorker.controller));
  await expect(page.getByRole('heading', { name: '分析主页' })).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: '分析主页' })).toBeVisible();
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
});
