import { expect, test } from '@playwright/test';

test('P0 C-05: narrow play layout places the move list below the board', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();

  const board = page.locator('.play-layout .board-region');
  const moves = page.locator('.play-layout .play-move-panel');
  await expect(board).toBeVisible();
  await expect(moves).toBeVisible();
  const boardBox = await board.boundingBox();
  const movesBox = await moves.boundingBox();
  expect(boardBox).not.toBeNull();
  expect(movesBox).not.toBeNull();
  expect(movesBox!.y).toBeGreaterThanOrEqual(boardBox!.y + boardBox!.height - 1);
  expect(movesBox!.width).toBeGreaterThanOrEqual(340);
});

test('P0 D-04: puzzle previews render distinct positions and favorites persist', async ({ page }) => {
  await page.goto('/#/puzzles');
  const cards = page.locator('.puzzle-list article.puzzle-card');
  await expect(cards).toHaveCount(30);

  const previewSignatures = await page.locator('.puzzle-preview canvas').evaluateAll((canvases) =>
    canvases.slice(0, 6).map((canvas) => (canvas as HTMLCanvasElement).toDataURL()),
  );
  expect(new Set(previewSignatures).size).toBeGreaterThan(1);

  const firstCard = cards.first();
  const favorite = firstCard.locator('.puzzle-card-actions button').nth(1);
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  const puzzleId = await firstCard.getAttribute('data-puzzle-id');

  await page.reload();
  await expect(cards).toHaveCount(30);
  const restoredFavorite = page.locator(`.puzzle-list article[data-puzzle-id="${puzzleId}"]`).getByRole('button', { name: /^取消收藏 / });
  await expect(restoredFavorite).toHaveAttribute('aria-pressed', 'true');
});

test('P0 J-02: dragging a selected piece to an adjacent point performs a move', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '导入' }).click();
  const dialog = page.getByRole('dialog', { name: '导入 FEN' });
  await dialog.locator('textarea').fill('r.r.r...b.b.b..........._0_0_1_0_1');
  await dialog.getByRole('button', { name: '载入 FEN' }).click();
  await expect(page.locator('.analysis-feedback')).toContainText('FEN 局面已载入。');

  const canvas = page.locator('canvas[role="grid"]');
  await expect(canvas).toHaveAttribute('data-piece-count', '6');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Analysis board is not laid out');
  await page.mouse.move(bounds.x + bounds.width * 0.09, bounds.y + bounds.height * 0.09);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.2267, bounds.y + bounds.height * 0.09, { steps: 8 });
  await page.mouse.up();
  await expect(canvas).toHaveAttribute('data-piece-count', '2');
  await expect(canvas).toHaveAttribute('data-last-move', '1');
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();
});
