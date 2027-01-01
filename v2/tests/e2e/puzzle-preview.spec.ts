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
