import { expect, test } from '@playwright/test';

test('analysis board supports placement, turn switching and new-game reset', async ({ page }) => {
  await page.goto('/#/analysis');
  const canvas = page.locator('canvas[role="grid"]');
  await expect(canvas).toBeVisible();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
  await expect(page.getByText('分析模式：关闭')).toBeVisible();

  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Board canvas has no layout bounds');
  await canvas.click({
    position: { x: bounds.width * 0.09, y: bounds.height * 0.09 },
  });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await canvas.click({
    position: { x: bounds.width * 0.2267, y: bounds.height * 0.2267 },
  });
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: '新局' }).click();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
});

test('analysis mode computes Multi-PV without automatically changing the game', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '分析模式' }).click();

  const mobilePanels = page.locator('.mobile-panel-tabs');
  if (await mobilePanels.isVisible()) {
    await mobilePanels.getByRole('button', { name: '引擎' }).click();
  }
  await expect(page.getByText('PV 1', { exact: true })).toBeVisible({ timeout: 15000 });
  if (await mobilePanels.isVisible()) {
    await mobilePanels.getByRole('button', { name: '棋盘' }).click();
  }
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
  await expect(page.getByText('分析模式：开启')).toBeVisible();
});

test('homepage engine only moves its selected side and new game preserves the preference', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '引擎执红' }).click();
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible({ timeout: 20000 });

  await page.getByRole('button', { name: '新局' }).click();
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
});

test('play-session AI settings do not overwrite homepage AI preferences', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '引擎执红' }).click();
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
  await page.goto('/#/play');

  await page.getByLabel('对弈模式').selectOption('local-two-player');
  await page.getByLabel('对弈 AI 控制位').selectOption('3');
  await page.getByLabel('难度').selectOption('beginner');
  await page.goto('/#/analysis');

  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
  await expect(page.getByText('分析模式：关闭')).toBeVisible();
});


test('play AI controls only the configured side and applies its Worker move', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByLabel('对弈 AI 控制位').selectOption('1');

  await expect(page.getByText('红 1 / 黑 0')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('黑方行棋', { exact: true })).toBeVisible();
});


test('analysis toolbar can request an immediate legal engine move without changing AI-side preferences', async ({ page }) => {
  await page.goto('/#/analysis');
  await expect(page.getByTestId('home-ai-mask')).toHaveText('0');
  await page.getByRole('button', { name: '立即出着' }).click();
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('home-ai-mask')).toHaveText('0');
});
