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
  const moreMenuLabels = [
    '悔棋', '提示', '棋谱库', '摆棋', '研究存档', '保存研究分支', '研究分支管理',
    '分享局面', '导入局面', '翻转棋盘', '限时对局', '认输', '求和', '回放',
    '导出文本棋谱', '收藏本局', '收藏夹', '成就',
  ];
  await expect(page.getByRole('menuitem')).toHaveCount(moreMenuLabels.length);
  for (const label of moreMenuLabels) {
    await expect(page.getByRole('menuitem', { name: label, exact: true })).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect(moreToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(moreToggle).toBeFocused();

  await page.waitForTimeout(180);
  await moreToggle.click();
  await page.getByRole('menuitem', { name: /摆棋/ }).click();
  await expect(page).toHaveURL(/editor$/);
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();
  await expect(moreToggle).toHaveClass(/more-active/);
  await expect(page.locator('.side-rail')).toBeVisible();

  await page.waitForTimeout(180);
  await moreToggle.click();
  await page.getByRole('menuitem', { name: '回放', exact: true }).click();
  await expect(page).toHaveURL(/replay/);
  await expect(page.getByRole('heading', { name: '棋谱回放' })).toBeVisible();
  await expect(moreToggle).toHaveClass(/more-active/);

  await page.waitForTimeout(180);
  await moreToggle.click();
  await page.getByRole('menuitem', { name: '研究分支管理', exact: true }).click();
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
  await page.reload();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-panel', 'engine');
  await expect(page.locator('.engine-panel')).toBeVisible();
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

test('J-03 treats rapid clicks as separate user actions without coupling toolbar controls', async ({ page }) => {
  await page.goto('/#/analysis');
  const toggle = page.getByRole('button', { name: '布局' });
  await toggle.evaluate((button) => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
  await expect(page.locator('.layout-panel')).toBeVisible();
  await page.waitForTimeout(180);
  await toggle.click();
  await expect(page.locator('.layout-panel')).toHaveCount(0);

  const analysisMode = page.getByRole('button', { name: '分析模式' });
  const engineRed = page.getByRole('button', { name: '引擎执红' });
  await analysisMode.click();
  await engineRed.click();
  await expect(analysisMode).toHaveAttribute('aria-pressed', 'true');
  await expect(engineRed).toHaveAttribute('aria-pressed', 'true');
});


test('J-01 analysis shortcuts toggle mode, undo, move through history and respect focused inputs', async ({ page }) => {
  await page.goto('/#/analysis');
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Analysis board is not laid out');

  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await canvas.click({ position: { x: bounds.width * 0.2267, y: bounds.height * 0.2267 } });
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();

  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();
  await page.keyboard.press('ArrowRight');

  await page.keyboard.press('z');
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();
  await page.keyboard.press('h');
  await expect(page.getByText('分析模式：开启')).toBeVisible();

  await page.keyboard.press('Space');
  await expect(page.getByText('分析模式：关闭')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByText('分析模式：开启')).toBeVisible();

  const gameName = page.getByLabel('棋局名称');
  await gameName.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('e');
  await expect(page).toHaveURL(/analysis$/);
  await expect(page.getByText('分析模式：开启')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/analysis$/);
  await gameName.blur();
  await page.keyboard.press('e');
  await expect(page).toHaveURL(/editor$/);
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();

  await page.getByRole('button', { name: 'FEN 导入 / 分享' }).click();
  await page.getByLabel('当前局面 FEN').focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'FEN 导入 / 分享' })).toHaveCount(0);

  await page.locator('.editor-dialog-header h1').click();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/analysis$/);
});

test('coarse-pointer controls meet the 44px minimum touch target', async ({ page }) => {
  await page.goto('/#/analysis');
  const coarsePointer = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  test.skip(!coarsePointer, 'Touch target sizing is only applicable to coarse-pointer projects.');
  const targets = await page.locator(
    'button:visible, select:visible, [role="button"]:visible, [role="tab"]:visible, a.nav-link:visible, a.rail-brand:visible, label:has(input[type="checkbox"]):visible, label:has(input[type="radio"]):visible',
  ).evaluateAll((elements) => elements.map((element) => {
    const rect = element.getBoundingClientRect();
    return { label: element.getAttribute('aria-label') || element.textContent?.trim() || element.tagName, width: rect.width, height: rect.height };
  }).filter((target) => target.width > 0 && target.height > 0));
  expect(targets.length).toBeGreaterThan(0);
  const undersized = targets.filter((target) => target.width < 44 || target.height < 44);
  expect(undersized).toEqual([]);
});

test('A-10 shows the first-load status until the application bundle mounts', async ({ page }) => {
  await page.route('**/assets/*.js', async (route) => {
    await new Promise((resolve) => globalThis.setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('#app > [role="status"]')).toHaveText('正在载入九子棋工作区……');
  await expect(page.getByRole('heading', { name: '棋局分析' })).toBeVisible();
});

test('A-02 reports an application bundle load failure instead of leaving a blank page', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('#app [role="alert"]')).toContainText('程序文件加载失败');
  await expect(page.locator('#app').getByRole('link', { name: /重新加载/ })).toBeVisible();
});


test('A-06 panel resizers support keyboard, pointer drag, bounds and persisted widths', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/#/analysis');

  const notationResizer = page.getByRole('separator', { name: '调整棋谱面板宽度' });
  const engineResizer = page.getByRole('separator', { name: '调整引擎面板宽度' });
  await expect(notationResizer).toHaveAttribute('aria-valuenow', '240');
  await expect(engineResizer).toHaveAttribute('aria-valuenow', '280');

  await notationResizer.focus();
  await page.keyboard.press('ArrowRight');
  await expect(notationResizer).toHaveAttribute('aria-valuenow', '256');

  await notationResizer.focus();
  for (let i = 0; i < 7; i += 1) await page.keyboard.press('ArrowRight');
  await expect(notationResizer).toHaveAttribute('aria-valuenow', '360');
  for (let i = 0; i < 12; i += 1) await page.keyboard.press('ArrowLeft');
  await expect(notationResizer).toHaveAttribute('aria-valuenow', '180');
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
  await expect(notationResizer).toHaveAttribute('aria-valuenow', '260');

  await engineResizer.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(engineResizer).toHaveAttribute('aria-valuenow', '296');
  for (let i = 0; i < 6; i += 1) await page.keyboard.press('ArrowLeft');
  await expect(engineResizer).toHaveAttribute('aria-valuenow', '380');
  for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
  await expect(engineResizer).toHaveAttribute('aria-valuenow', '220');
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowLeft');
  await expect(engineResizer).toHaveAttribute('aria-valuenow', '300');

  const bounds = await notationResizer.boundingBox();
  if (!bounds) throw new Error('Notation panel resizer is not laid out');
  const startX = bounds.x + bounds.width / 2;
  const startY = bounds.y + Math.min(80, bounds.height / 2);
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 32, startY, { steps: 4 });
  await page.mouse.up();
  await expect(notationResizer).toHaveAttribute('aria-valuenow', '292');

  await page.reload();
  await expect(page.getByRole('separator', { name: '调整棋谱面板宽度' })).toHaveAttribute('aria-valuenow', '292');
  await expect(page.getByRole('separator', { name: '调整引擎面板宽度' })).toHaveAttribute('aria-valuenow', '300');
});


test('A-05 layout controls persist panel visibility and board alignment, and restore defaults', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '布局' }).click();
  const panel = page.getByRole('group', { name: '布局设置' });
  const position = panel.getByRole('group', { name: '棋盘位置' });

  await position.getByRole('button', { name: '靠左' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'left');
  await position.getByRole('button', { name: '靠右' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'right');
  await position.getByRole('button', { name: '居中' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'center');

  await panel.getByRole('switch', { name: '引擎' }).uncheck();
  await expect(page.locator('.engine-panel')).toBeHidden();
  await panel.getByRole('switch', { name: '局势图' }).uncheck();
  await panel.getByRole('switch', { name: '棋谱' }).uncheck();
  await expect(page.locator('.move-panel')).toBeHidden();

  await page.reload();
  await page.getByRole('button', { name: '布局' }).click();
  const restoredPanel = page.getByRole('group', { name: '布局设置' });
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'center');
  await expect(restoredPanel.getByRole('switch', { name: '引擎' })).not.toBeChecked();
  await expect(restoredPanel.getByRole('switch', { name: '局势图' })).not.toBeChecked();
  await expect(restoredPanel.getByRole('switch', { name: '棋谱' })).not.toBeChecked();

  await restoredPanel.getByRole('button', { name: '恢复默认' }).click();
  await expect(page.locator('.analysis-layout')).toHaveAttribute('data-align', 'center');
  await expect(page.locator('.engine-panel')).toBeVisible();
  await expect(page.locator('.move-panel')).toBeVisible();
  await expect(restoredPanel).toBeVisible();

  await page.getByRole('heading', { name: '棋局分析' }).click();
  await expect(restoredPanel).toHaveCount(0);
});
