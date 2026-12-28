import { expect, test } from '@playwright/test';

test('layout panel hides panels, persists, and restores defaults', async ({ page }) => {
  await page.goto('/#/analysis');
  const toggle = page.getByRole('button', { name: '布局⌄' });
  await toggle.click();
  const panel = page.getByRole('group', { name: '布局设置' });
  const box = await panel.boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  const engineTab = page.locator('.mobile-panel-tabs button', { hasText: '引擎' });
  await panel.getByRole('button', { name: '靠左' }).click();
  await panel.getByRole('switch', { name: '引擎' }).uncheck();
  await expect(page.locator('.engine-panel')).toBeHidden();

  await expect(engineTab).toHaveCount(0);

  await page.reload();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'left');
  await expect(page.locator('.engine-panel')).toBeHidden();

  await toggle.click();
  await panel.getByRole('button', { name: '恢复默认' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'center');
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-engine', 'true');

  await expect(engineTab).toHaveCount(1);
  await panel.getByRole('button', { name: '靠右' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'right');
  await panel.getByRole('switch', { name: '局势图' }).uncheck();
  await expect(page.locator('.evaluation-curve')).toBeHidden();
  await panel.getByRole('switch', { name: '棋谱' }).uncheck();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-side', 'false');

  await page.getByRole('heading', { name: '棋局分析' }).click();
  await expect(panel).toBeHidden();
});

test.describe('startup', () => {
// A cached response from the service worker would bypass request interception.
test.use({ serviceWorkers: 'block' });

test('a failed first route load shows the startup error page', async ({ page }) => {
  // Dev serves AnalysisView.vue; production builds emit an AnalysisView-*.js chunk.
  await page.route(/AnalysisView(\.vue|-[^/]*\.js)/, (route) => route.abort());
  await page.goto('/#/analysis');
  await expect(page.getByRole('heading', { name: '九子棋暂时无法启动' })).toBeVisible();
});

test('a missing application bundle shows the load failure message', async ({ page }) => {
  await page.route(/(\/src\/main\.ts|\/assets\/index-[^/]*\.js)/, (route) => route.abort());
  await page.goto('/#/analysis');
  await expect(page.getByRole('alert')).toContainText('九子棋暂时无法启动');
});
});
