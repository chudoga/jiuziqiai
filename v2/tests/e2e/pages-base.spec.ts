import { expect, test } from '@playwright/test';

test('GitHub Pages subpath build keeps routing, manifest and offline scope inside v2', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'github-pages-subpath', 'Runs against the dedicated Pages subpath preview only.');

  await page.goto('./#/analysis');
  await expect(page.getByRole('heading', { name: '棋局分析' })).toBeVisible();
  expect(new globalThis.URL(page.url()).pathname).toBe('/jiuziqiai/v2/');

  const manifest = await page.evaluate(async () => {
    const link = globalThis.document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (!link) throw new Error('PWA manifest link is missing.');
    const response = await globalThis.fetch(link.href);
    if (!response.ok) throw new Error('PWA manifest could not be loaded.');
    return {
      path: new globalThis.URL(link.href).pathname,
      value: await response.json() as { scope: string; start_url: string },
    };
  });
  expect(manifest.path).toBe('/jiuziqiai/v2/manifest.webmanifest');
  expect(manifest.value.scope).toBe('./');
  expect(manifest.value.start_url).toBe('./#/analysis');

  await page.evaluate(async () => {
    await globalThis.navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => Boolean(globalThis.navigator.serviceWorker.controller));
  const scope = await page.evaluate(async () => (await globalThis.navigator.serviceWorker.ready).scope);
  expect(new globalThis.URL(scope).pathname).toBe('/jiuziqiai/v2/');

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: '棋局分析' })).toBeVisible();
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
});
