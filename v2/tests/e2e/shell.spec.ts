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


test('mobile analysis tabs match the 1.17 panels and persist the selected panel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/analysis');

  const tabs = page.locator('.mobile-panel-tabs [role="tab"]');
  await expect(tabs).toHaveText(['棋谱', '局势图', '引擎']);
  await expect(page.locator('.board-region')).toBeVisible();
  await expect(page.locator('.move-list')).toBeVisible();
  await expect(page.locator('.evaluation-curve')).toBeHidden();

  await tabs.filter({ hasText: '局势图' }).click();
  await expect(page.locator('.evaluation-curve')).toBeVisible();
  await expect(page.locator('.move-list')).toBeHidden();
  await page.reload();
  await expect(tabs.filter({ hasText: '局势图' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.board-region')).toBeVisible();

  await tabs.filter({ hasText: '引擎' }).click();
  await expect(page.locator('.engine-panel')).toBeVisible();
  await page.reload();
  await expect(tabs.filter({ hasText: '引擎' })).toHaveAttribute('aria-pressed', 'true');
});

test('desktop analysis panels resize by keyboard and pointer and persist widths', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/#/analysis');

  const notationHandle = page.getByRole('separator', { name: '调整棋谱面板宽度' });
  const engineHandle = page.getByRole('separator', { name: '调整引擎面板宽度' });
  await expect(notationHandle).toBeVisible();
  await expect(engineHandle).toBeVisible();

  const notationStart = Number(await notationHandle.getAttribute('aria-valuenow'));
  await notationHandle.focus();
  await notationHandle.press('ArrowRight');
  await expect(notationHandle).toHaveAttribute('aria-valuenow', String(notationStart + 16));

  const engineStart = Number(await engineHandle.getAttribute('aria-valuenow'));
  const bounds = await engineHandle.boundingBox();
  if (!bounds) throw new Error('Engine panel resize handle is not laid out');
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 40);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 - 32, bounds.y + 40);
  await page.mouse.up();
  await expect(engineHandle).toHaveAttribute('aria-valuenow', String(engineStart + 32));

  await page.reload();
  await expect(notationHandle).toHaveAttribute('aria-valuenow', String(notationStart + 16));
  await expect(engineHandle).toHaveAttribute('aria-valuenow', String(engineStart + 32));
});

test('tablet analysis keeps the board visible while switching the three side panels', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/#/analysis');
  const tabs = page.locator('.mobile-panel-tabs [role="tab"]');
  await expect(tabs).toHaveText(['棋谱', '局势图', '引擎']);
  await expect(page.locator('.board-region')).toBeVisible();
  await tabs.filter({ hasText: '局势图' }).click();
  await expect(page.locator('.board-region')).toBeVisible();
  await expect(page.locator('.evaluation-curve')).toBeVisible();
});
