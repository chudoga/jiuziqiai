import { expect, test } from '@playwright/test';

test('root opens the analysis workspace with analysis mode off', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/#\/analysis$/);
  await expect(page.getByRole('heading', { name: '棋局分析' })).toBeVisible();
  await expect(page.getByText('分析模式：关闭')).toBeVisible();
});

test('play settings do not change home engine preference', async ({ page }) => {
  await page.goto('/#/analysis');
  const red = page.getByRole('button', { name: '引擎执红' });
  await red.click();
  await expect(red).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: '对弈' }).click();
  await page.getByRole('group', { name: '执子选择' }).getByRole('button', { name: '黑' }).click();

  await page.getByRole('link', { name: '分析' }).click();
  await expect(page.getByRole('button', { name: '引擎执红' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
});

test('restarting immediately during the opening transition does not raise a runtime error', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  await page.getByRole('button', { name: '新局' }).click();
  await expect(page.locator('.play-opening-overlay')).toBeVisible();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('bundled module worker boots and returns a legal opening action', async ({ page }) => {
  await page.goto('/#/analysis');
  const result = await page.evaluate(async () => {
    const run = (window as Window & { __runEngineSmoke?: () => Promise<unknown> }).__runEngineSmoke;
    if (!run) throw new Error('E2E engine smoke hook is not installed');
    return run();
  });

  expect(result).toMatchObject({ from: -1, depth: 0 });
  expect((result as { to: number }).to).toBeGreaterThanOrEqual(0);
  expect((result as { to: number }).to).toBeLessThan(24);
});

test('2.2 restores the persistent left rail and preserves the 1.17 More-menu entry', async ({ page }) => {
  await page.goto('/#/analysis');
  await expect(page.locator('.side-rail')).toBeVisible();
  await expect(page.locator('.top-navigation')).toHaveCount(0);
  for (const label of ['分析', '对弈', '题库', '设置']) {
    await expect(page.getByRole('link', { name: label, exact: true })).toBeVisible();
  }
  await page.getByRole('link', { name: '题库', exact: true }).click();
  await expect(page).toHaveURL(/puzzles$/);
  await expect(page.getByRole('heading', { name: '残局题库' })).toBeVisible();
  await expect(page.locator('.side-rail')).toBeVisible();

  await page.getByRole('button', { name: '待完善' }).click();
  await expect(page.getByRole('menu', { name: '更多功能' })).toBeVisible();
  await page.getByRole('menuitem', { name: /摆局/ }).click();
  await expect(page).toHaveURL(/editor$/);
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();
  await expect(page.locator('.side-rail')).toBeVisible();

  await page.getByRole('link', { name: '设置', exact: true }).click();
  await expect(page).toHaveURL(/settings$/);
  await expect(page.getByRole('heading', { name: '设置' })).toBeVisible();
});

test('2.2 mobile navigation stays visible while analysis panels switch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/analysis');
  await expect(page.locator('.side-rail')).toBeVisible();
  const tabs = page.locator('.mobile-panel-tabs');
  await expect(tabs).toBeVisible();
  await tabs.getByRole('button', { name: '棋谱' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-panel', 'moves');
  await expect(page.locator('.move-panel')).toBeVisible();
  await tabs.getByRole('button', { name: '引擎' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-panel', 'engine');
  await expect(page.locator('.engine-panel')).toBeVisible();
  await tabs.getByRole('button', { name: '棋盘' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-panel', 'board');
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
});

test('2.2 tablet workspace keeps navigation and exposes the analysis panel switcher', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 1180 });
  await page.goto('/#/analysis');
  const tabs = page.locator('.mobile-panel-tabs');
  await expect(tabs).toBeVisible();
  await tabs.getByRole('button', { name: '棋谱' }).click();
  await expect(page.locator('.move-panel')).toBeVisible();
  await tabs.getByRole('button', { name: '引擎' }).click();
  await expect(page.locator('.engine-panel')).toBeVisible();
});
