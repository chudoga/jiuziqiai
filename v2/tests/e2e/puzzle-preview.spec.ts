import { expect, test } from '@playwright/test';

test('P0 D-04: every puzzle card renders its own distinct board position', async ({ page }) => {
  await page.goto('/#/puzzles');
  await expect(page.getByRole('heading', { name: '残局题库' })).toBeVisible();

  const previews = page.locator('.puzzle-preview canvas[role="img"]');
  await expect(previews).toHaveCount(30);

  await expect.poll(async () => previews.evaluateAll((canvases) =>
    canvases.every((canvas) => {
      const element = canvas as HTMLCanvasElement;
      return element.width > 0 && element.height > 0;
    }),
  )).toBe(true);

  const renderedPositions = await previews.evaluateAll((canvases) =>
    canvases.map((canvas) => (canvas as HTMLCanvasElement).toDataURL('image/png')),
  );

  expect(new Set(renderedPositions).size).toBe(30);
});

test('D-04: puzzle favorites persist after reload and remain independently filterable', async ({ page }) => {
  await page.goto('/#/puzzles');
  const firstPuzzle = page.locator('.puzzle-card').first();
  const favoriteButton = firstPuzzle.locator('button[aria-label^="收藏 "]');
  const favoriteLabel = await favoriteButton.getAttribute('aria-label');
  if (!favoriteLabel) throw new Error('Puzzle favorite button has no accessible label');

  await favoriteButton.click();
  await expect(firstPuzzle.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await page.getByLabel('筛选').selectOption('favorites');
  await expect(page.locator('.puzzle-list button[data-puzzle-id]')).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel('筛选')).toHaveValue('favorites');
  await expect(page.locator('.puzzle-list button[data-puzzle-id]')).toHaveCount(1);
  await expect(page.locator('.puzzle-list button[aria-label^="取消收藏 "]')).toHaveCount(1);
});
