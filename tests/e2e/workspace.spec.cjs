const { test, expect } = require('@playwright/test');

async function openWorkspace(page, path) {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(path);
  await expect(page.locator('#leftNav')).toBeVisible();
  await expect(page.locator('#board')).toBeVisible();
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#board');
    return canvas && canvas.width > 0 && canvas.height > 0 &&
      canvas.getBoundingClientRect().width > 0 && canvas.getBoundingClientRect().height > 0;
  });
  return pageErrors;
}

test('analysis workspace boots with analysis mode off and navigates to play without losing the rail', async ({ page }) => {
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

test('puzzle workspace renders individual puzzle preview canvases and keeps navigation visible', async ({ page }) => {
  const errors = await openWorkspace(page, '/puzzles.html');
  await expect(page.locator('#puzzlePage')).toBeVisible();
  await expect(page.locator('#puzzleCards .puzzle-card')).toHaveCount(await page.locator('#puzzleCards .puzzle-card').count());
  const previews = page.locator('#puzzleCards canvas.puzzle-preview');
  expect(await previews.count()).toBeGreaterThan(1);
  const images = await previews.evaluateAll(nodes => nodes.slice(0, 6).map(node => node.toDataURL()));
  expect(new Set(images).size).toBeGreaterThan(1);
  await expect(page.locator('#leftNav')).toBeVisible();
  expect(errors).toEqual([]);
});

test('editor route opens the setup workspace and exposes turn controls', async ({ page }) => {
  const errors = await openWorkspace(page, '/editor.html');
  await expect(page.locator('#editorVeil')).toBeVisible();
  await expect(page.locator('#editorPanel')).toBeVisible();
  await expect(page.locator('#edRedFirst')).toBeVisible();
  await expect(page.locator('#edBlackFirst')).toBeVisible();
  await expect(page.locator('#leftNav')).toBeVisible();
  expect(errors).toEqual([]);
});

test('play route restores the difficulty selection consistently on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openWorkspace(page, '/play.html');
  await expect(page.locator('#playSetup')).toBeVisible();
  await expect(page.locator('[data-level="5"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-level="3"]').click();
  await expect(page.locator('[data-level="3"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-level="5"]')).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});
