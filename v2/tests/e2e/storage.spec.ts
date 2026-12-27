import { expect, test } from '@playwright/test';

test('IndexedDB saves a 2.0 game and restores it from a versioned backup', async ({ page }) => {
  await page.goto('/#/analysis');
  const result = await page.evaluate(async () => {
    const run = (window as Window & { __runStorageSmoke?: () => Promise<unknown> }).__runStorageSmoke;
    if (!run) throw new Error('E2E storage smoke hook is not installed');
    return run();
  });

  expect(result).toMatchObject({ restored: true });
  const value = result as { beforeFen: string; afterFen: string };
  expect(value.beforeFen).toBeTruthy();
  expect(value.afterFen).toBe(value.beforeFen);
});
