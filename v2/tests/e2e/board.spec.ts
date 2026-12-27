import { expect, test } from '@playwright/test';

test('analysis board supports real placement, turn switching, reset and isolated homepage preference', async ({ page }) => {
  await page.goto('/#/analysis');
  const canvas = page.locator('canvas[role="grid"]');
  await expect(canvas).toBeVisible();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
  await expect(page.getByText('分析模式：关闭')).toBeVisible();

  await page.getByRole('button', { name: '引擎执红' }).click();
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');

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

  await page.getByRole('button', { name: '新局' }).click();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
});

test('play-session AI settings do not overwrite homepage AI preferences', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '引擎执红' }).click();
  await page.goto('/#/play');

  await page.getByLabel('对弈 AI 控制位').selectOption('3');
  await page.getByLabel('难度').selectOption('beginner');
  await page.goto('/#/analysis');

  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
  await expect(page.getByText('分析模式：关闭')).toBeVisible();
});
