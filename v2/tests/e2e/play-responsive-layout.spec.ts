import { expect, test } from '@playwright/test';

test('C-05: narrow play layouts place the move list below the board without horizontal overflow', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();

  for (const viewport of [{ width: 390, height: 844 }, { width: 834, height: 1112 }]) {
    await page.setViewportSize(viewport);
    const layout = page.locator('.play-layout');
    const board = layout.locator('.board-region');
    const moves = layout.locator('.play-move-panel');
    await expect(board).toBeVisible();
    await expect(moves).toBeVisible();

    const boardBounds = await board.boundingBox();
    const movesBounds = await moves.boundingBox();
    if (!boardBounds || !movesBounds) throw new Error('Play board or move list is not laid out');
    expect(boardBounds.y + boardBounds.height).toBeLessThanOrEqual(movesBounds.y + 2);
    expect(await layout.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  }
});
