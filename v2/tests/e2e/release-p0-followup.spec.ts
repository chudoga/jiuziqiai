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
  await dialog.locator('textarea').fill('r.r.r...b.b.b..........._0_0_1_0_0');
  await dialog.getByRole('button', { name: '载入 FEN' }).click();
  await expect(page.locator('.analysis-feedback')).toContainText('FEN 局面已载入。');

  const canvas = page.locator('canvas[role="grid"]');
  await expect(canvas).toHaveAttribute('data-piece-count', '6');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Analysis board is not laid out');
  const size = Math.min(bounds.width, bounds.height);
  const offsetX = (bounds.width - size) / 2;
  const offsetY = (bounds.height - size) / 2;
  const sourceX = bounds.x + offsetX + size * 0.09;
  const sourceY = bounds.y + offsetY + size * 0.09;
  const targetX = bounds.x + offsetX + size * (0.09 + 0.82 / 6);
  const targetY = sourceY;
  await page.mouse.move(sourceX, sourceY);
  await page.mouse.down();
  await page.mouse.move(targetX, targetY, { steps: 8 });
  await page.mouse.up();
  await expect(canvas).toHaveAttribute('data-piece-count', '6');
  await expect(canvas).toHaveAttribute('data-last-move', '1');
});


test('P0 J-02: editor tray rejects off-board drops and supports mouse drag placement', async ({ page }) => {
  await page.goto('/#/editor');
  const canvas = page.locator('.editor-board-panel canvas[role="grid"]');
  const redTray = page.locator('.editor-piece-trays button').first();
  const trayBounds = await redTray.boundingBox();
  const boardBounds = await canvas.boundingBox();
  if (!trayBounds || !boardBounds) throw new Error('Editor tray or board is not laid out');

  const size = Math.min(boardBounds.width, boardBounds.height);
  const offsetX = (boardBounds.width - size) / 2;
  const offsetY = (boardBounds.height - size) / 2;
  const startX = trayBounds.x + trayBounds.width / 2;
  const startY = trayBounds.y + trayBounds.height / 2;
  const targetX = boardBounds.x + offsetX + size * 0.09;
  const targetY = boardBounds.y + offsetY + size * 0.09;
  const outsideX = boardBounds.x + offsetX + size + 36;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(outsideX, targetY, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator('.challenge-message')).toContainText('未命中有效棋盘点');
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 0 / 棋盒 9 / 合计 9');
  await expect(canvas).toHaveAttribute('data-piece-count', '0');

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(targetX, targetY, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 1 / 棋盒 8 / 合计 9');
  await expect(canvas).toHaveAttribute('data-piece-count', '1');
});

test('P0 J-02: editor tray accepts touch pointer drag placement', async ({ page }) => {
  await page.goto('/#/editor');
  await page.evaluate(() => {
    const tray = document.querySelector('.editor-piece-trays button');
    const canvas = document.querySelector('.editor-board-panel canvas');
    if (!(tray instanceof globalThis.HTMLElement) || !(canvas instanceof globalThis.HTMLCanvasElement)) {
      throw new Error('Editor tray or canvas is missing');
    }
    const trayRect = tray.getBoundingClientRect();
    const boardRect = canvas.getBoundingClientRect();
    const size = Math.min(boardRect.width, boardRect.height);
    const offsetX = (boardRect.width - size) / 2;
    const offsetY = (boardRect.height - size) / 2;
    const pointerId = 73;
    const startX = trayRect.left + trayRect.width / 2;
    const startY = trayRect.top + trayRect.height / 2;
    const targetX = boardRect.left + offsetX + size * 0.09;
    const targetY = boardRect.top + offsetY + size * 0.09;
    tray.dispatchEvent(new globalThis.PointerEvent('pointerdown', {
      bubbles: true, cancelable: true, pointerId, pointerType: 'touch', button: 0,
      clientX: startX, clientY: startY,
    }));
    window.dispatchEvent(new globalThis.PointerEvent('pointermove', {
      bubbles: true, cancelable: true, pointerId, pointerType: 'touch', button: 0,
      clientX: targetX, clientY: targetY,
    }));
    window.dispatchEvent(new globalThis.PointerEvent('pointerup', {
      bubbles: true, cancelable: true, pointerId, pointerType: 'touch', button: 0,
      clientX: targetX, clientY: targetY,
    }));
  });
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 1 / 棋盒 8 / 合计 9');
  await expect(page.locator('.editor-board-panel canvas')).toHaveAttribute('data-piece-count', '1');
});
