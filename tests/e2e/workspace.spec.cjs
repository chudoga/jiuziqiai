const { test, expect } = require('@playwright/test');

async function openWorkspace(page, path) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(path);
  await expect(page.locator('#leftNav')).toBeVisible();
  await expect(page.locator('#board')).toBeVisible();
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#board');
    return canvas && canvas.width > 0 && canvas.height > 0 &&
      canvas.getBoundingClientRect().width > 0 && canvas.getBoundingClientRect().height > 0;
  });
  return errors;
}

test('analysis defaults off and play navigation retains the navigation rail', async ({ page }) => {
  const errors = await openWorkspace(page, '/analysis.html');
  await expect(page.locator('#analysisModeBtn')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#modeBtn').click();
  await expect(page).toHaveURL(/\/play\.html$/);
  await expect(page.locator('#leftNav')).toBeVisible();
  await expect(page.locator('#playSetup')).toBeVisible();
  await expect(page.locator('[data-level]')).toHaveCount(5);
  await page.locator('#playKindLocal').click();
  await expect(page.locator('#localSetupOptions')).toBeVisible();
  await expect(page.locator('#aiSetupOptions')).toBeHidden();
  expect(errors).toEqual([]);
});

test('puzzle workspace renders different position previews and retains navigation', async ({ page }) => {
  const errors = await openWorkspace(page, '/puzzles.html');
  await expect(page.locator('#puzzlePage')).toBeVisible();
  const previews = page.locator('#puzzleCards canvas.puzzle-preview');
  expect(await previews.count()).toBeGreaterThan(1);
  const images = await previews.evaluateAll(nodes => nodes.slice(0, 6).map(node => node.toDataURL()));
  expect(new Set(images).size).toBeGreaterThan(1);
  await expect(page.locator('#leftNav')).toBeVisible();
  expect(errors).toEqual([]);
});

test('editor route exposes board setup and both turn controls', async ({ page }) => {
  const errors = await openWorkspace(page, '/editor.html');
  await expect(page.locator('#editorVeil')).toBeVisible();
  await expect(page.locator('#editorPanel')).toBeVisible();
  await expect(page.locator('#edRedFirst')).toBeVisible();
  await expect(page.locator('#edBlackFirst')).toBeVisible();
  await expect(page.locator('#leftNav')).toBeVisible();
  expect(errors).toEqual([]);
});

test('play difficulty buttons remain selectable on a mobile-sized viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openWorkspace(page, '/play.html');
  await expect(page.locator('#playSetup')).toBeVisible();
  await expect(page.locator('[data-level="5"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-level="3"]').click();
  await expect(page.locator('[data-level="3"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-level="5"]')).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});
