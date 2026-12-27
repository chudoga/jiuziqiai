import { expect, test } from '@playwright/test';

test('root opens the analysis workspace with analysis mode off', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/#\/analysis$/);
  await expect(page.getByRole('heading', { name: '分析主页' })).toBeVisible();
  await expect(page.getByText('分析模式：关闭')).toBeVisible();
});

test('play settings do not change home engine preference', async ({ page }) => {
  await page.goto('/#/analysis');
  const red = page.getByRole('button', { name: '引擎执红' });
  await red.click();
  await expect(red).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: '对弈' }).click();
  await page.getByLabel('对弈 AI 控制位').selectOption('2');

  await page.getByRole('link', { name: '分析' }).click();
  await expect(page.getByRole('button', { name: '引擎执红' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('home-ai-mask')).toHaveText('当前偏好：1');
});
