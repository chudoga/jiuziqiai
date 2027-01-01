import { expect, test } from '@playwright/test';

test('P0 J-02: tray pointer drag places the selected color and rejects drops outside board points', async ({ page }) => {
  await page.goto('/#/editor');
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();

  const canvas = page.locator('.editor-board-panel canvas[role="grid"]');
  const redTray = page.locator('.editor-piece-trays button').nth(0);
  const blackTray = page.locator('.editor-piece-trays button').nth(1);
  await expect(canvas).toBeVisible();

  await redTray.dragTo(page.locator('.editor-board-panel .challenge-message'));
  await expect(page.locator('.editor-board-panel .challenge-message')).toContainText('未命中有效棋盘点');
  await expect(canvas).toHaveAttribute('data-piece-count', '0');

  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Editor board is not laid out');
  await redTray.dragTo(canvas, {
    targetPosition: { x: bounds.width * 0.09, y: bounds.height * 0.09 },
  });
  await expect(canvas).toHaveAttribute('data-piece-count', '1');
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 1 / 棋盒 8 / 合计 9');
  await expect(blackTray).toHaveAttribute('aria-pressed', 'true');

  const updatedBounds = await canvas.boundingBox();
  if (!updatedBounds) throw new Error('Editor board is not laid out after the first placement');
  await blackTray.dragTo(canvas, {
    targetPosition: { x: updatedBounds.width * 0.2267, y: updatedBounds.height * 0.2267 },
  });
  await expect(canvas).toHaveAttribute('data-piece-count', '2');
  await expect(page.locator('.editor-counts')).toContainText('黑方：棋盘 1 / 棋盒 8 / 合计 9');
});
