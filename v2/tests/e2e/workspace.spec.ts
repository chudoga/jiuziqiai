import { expect, test } from '@playwright/test';

test('root opens the analysis workspace with analysis mode off', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/#\/analysis$/);
  await expect(page.getByRole('heading', { name: '棋局分析' })).toBeVisible();
  await expect(page.getByText('分析模式：关闭')).toBeVisible();
});

test('play settings do not change home engine preference', async ({ page }) => {
  await page.goto('/#/analysis');
  const red = page.getByRole('button', { name: '引擎执红' });
  await red.click();
  await expect(red).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: '对弈' }).click();
  await page.getByRole('group', { name: '执子选择' }).getByRole('button', { name: '黑' }).click();

  await page.getByRole('link', { name: '分析' }).click();
  await expect(page.getByRole('button', { name: '引擎执红' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('home-ai-mask')).toHaveText('1');
});

test('restarting immediately during the opening transition does not raise a runtime error', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  await page.getByRole('button', { name: '新局' }).click();
  await expect(page.locator('.play-opening-overlay')).toBeVisible();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('bundled module worker boots and returns a legal opening action', async ({ page }) => {
  await page.goto('/#/analysis');
  const result = await page.evaluate(async () => {
    const run = (window as Window & { __runEngineSmoke?: () => Promise<unknown> }).__runEngineSmoke;
    if (!run) throw new Error('E2E engine smoke hook is not installed');
    return run();
  });

  expect(result).toMatchObject({ from: -1, depth: 0 });
  expect((result as { to: number }).to).toBeGreaterThanOrEqual(0);
  expect((result as { to: number }).to).toBeLessThan(24);
});

test('2.2 left navigation routes and active states match the 1.17 shell', async ({ page }) => {
  await page.goto('/#/analysis');
  await expect(page.locator('.side-rail')).toBeVisible();
  await expect(page.locator('.top-navigation')).toHaveCount(0);

  const analysisLink = page.getByRole('link', { name: '分析', exact: true });
  const playLink = page.getByRole('link', { name: '对弈', exact: true });
  const puzzleLink = page.getByRole('link', { name: '题库', exact: true });
  const settingsLink = page.getByRole('link', { name: '设置', exact: true });
  const moreToggle = page.getByRole('button', { name: '待完善' });

  for (const link of [analysisLink, playLink, puzzleLink, settingsLink]) {
    await expect(link).toBeVisible();
  }
  await expect(analysisLink).toHaveAttribute('aria-current', 'page');
  await expect(analysisLink).toHaveClass(/router-link-active/);

  await playLink.click();
  await expect(page).toHaveURL(/play$/);
  await expect(playLink).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: '对弈设置' })).toBeVisible();

  await puzzleLink.click();
  await expect(page).toHaveURL(/puzzles$/);
  await expect(puzzleLink).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: '残局题库' })).toBeVisible();

  await page.evaluate(() => {
    globalThis.dispatchEvent(new Event('jiuziqi-pwa-update'));
  });
  await expect(page.locator('.pwa-update-banner')).toBeVisible();
  await moreToggle.click();
  await expect(moreToggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menu', { name: '更多功能' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(moreToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(moreToggle).toBeFocused();

  await page.waitForTimeout(180);
  await moreToggle.click();
  await page.getByRole('menuitem', { name: /摆局/ }).click();
  await expect(page).toHaveURL(/editor$/);
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();
  await expect(moreToggle).toHaveClass(/more-active/);
  await expect(page.locator('.side-rail')).toBeVisible();

  await moreToggle.click();
  await page.getByRole('menuitem', { name: '棋谱' }).click();
  await expect(page).toHaveURL(/replay/);
  await expect(page.getByRole('heading', { name: '棋谱回放' })).toBeVisible();
  await expect(moreToggle).toHaveClass(/more-active/);

  await moreToggle.click();
  await page.getByRole('menuitem', { name: '研究' }).click();
  await expect(page).toHaveURL(/research/);
  await expect(page.getByRole('heading', { name: '研究工作区' })).toBeVisible();
  await expect(moreToggle).toHaveClass(/more-active/);

  await settingsLink.click();
  await expect(page).toHaveURL(/settings$/);
  await expect(settingsLink).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: '设置' })).toBeVisible();
  await expect(page.locator('.side-rail')).toBeVisible();
});

test('analysis toolbar matches the nine 1.17 controls and groups secondary actions by panel', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/#/analysis');

  const controls = page.locator('.analysis-toolbar > button, .analysis-toolbar > .layout-anchor > button:first-child');
  await expect(controls).toHaveText([
    '新局', '引擎执红', '引擎执黑', '分析模式', '翻转', '导入', '分享', '摆局', '布局⌄',
  ]);

  const engineActions = page.locator('.engine-panel .engine-actions button');
  await expect(engineActions).toHaveText(['立即出着', '换着', '研究']);
  await expect(page.locator('.move-panel .notation-save-controls')).toBeVisible();

  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Analysis board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.locator('.move-panel .notation-history-actions')).toBeVisible();
  await expect(page.locator('.move-panel .notation-history-actions button')).toHaveText(['首步', '上一步', '下一步']);
});

test('share control copies a reloadable analysis URL', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          (window as Window & { __shareLink?: string }).__shareLink = value;
        },
      },
    });
  });
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '分享' }).click();
  await expect.poll(() => page.evaluate(
    () => (window as Window & { __shareLink?: string }).__shareLink ?? '',
  )).toContain('/#/analysis?fen=');
});

test('2.2 mobile navigation stays visible while analysis panels switch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/analysis');
  await expect(page.locator('.side-rail')).toBeVisible();
  const tabs = page.locator('.mobile-panel-tabs');
  await expect(tabs).toBeVisible();
  await tabs.getByRole('tab', { name: '棋谱' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-panel', 'notation');
  await expect(page.locator('.move-panel')).toBeVisible();
  await tabs.getByRole('tab', { name: '引擎' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-panel', 'engine');
  await expect(page.locator('.engine-panel')).toBeVisible();
  await expect(page.locator('.board-region')).toBeVisible();
});

test('2.2 tablet workspace keeps navigation and exposes the analysis panel switcher', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 1180 });
  await page.goto('/#/analysis');
  const tabs = page.locator('.mobile-panel-tabs');
  await expect(tabs).toBeVisible();
  await tabs.getByRole('tab', { name: '棋谱' }).click();
  await expect(page.locator('.move-panel')).toBeVisible();
  await tabs.getByRole('tab', { name: '引擎' }).click();
  await expect(page.locator('.engine-panel')).toBeVisible();
});


test('A-09 decorates toolbar and dynamically mounted buttons with icons and accessible titles', async ({ page }) => {
  await page.goto('/#/analysis');
  const toolbarButtons = page.locator('.analysis-toolbar > button, .analysis-toolbar > .layout-anchor > button:first-child');
  await expect(toolbarButtons).toHaveCount(9);
  for (const button of await toolbarButtons.all()) {
    await expect(button).toHaveAttribute('data-icon', /.+/);
    await expect(button).toHaveAttribute('title', /.+/);
  }

  await page.getByRole('button', { name: '导入' }).click();
  const dialog = page.getByRole('dialog', { name: '导入 FEN' });
  await expect(dialog).toBeVisible();
  const dialogActions = dialog.locator('.feedback-dialog-actions button');
  await expect(dialogActions).toHaveCount(2);
  for (const button of await dialogActions.all()) {
    await expect(button).toHaveAttribute('data-icon', /.+/);
    await expect(button).toHaveAttribute('title', /.+/);
  }
  await expect(dialog.getByRole('button', { name: '关闭弹窗' })).toHaveAttribute('aria-label', '关闭弹窗');
  await dialog.getByRole('button', { name: '取消' }).click();
});

test('J-03 swallows same-button clicks within 160ms but allows different buttons', async ({ page }) => {
  await page.goto('/#/analysis');
  const toggle = page.getByRole('button', { name: '布局' });
  await toggle.evaluate((button) => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
  await expect(page.locator('.layout-panel')).toBeVisible();

  const analysisMode = page.getByRole('button', { name: '分析模式' });
  const engineRed = page.getByRole('button', { name: '引擎执红' });
  await analysisMode.evaluate((button) => button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
  await engineRed.evaluate((button) => button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
  await expect(analysisMode).toHaveAttribute('aria-pressed', 'true');
  await expect(engineRed).toHaveAttribute('aria-pressed', 'true');
});
