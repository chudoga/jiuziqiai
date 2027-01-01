import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';


async function saveLocalMatchForBackup(
  page: Page,
  name: string,
  researchId: string,
): Promise<void> {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' })
    .getByRole('button', { name: '本地双人' })
    .click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await canvas.click({ position: { x: bounds.width * 0.2267, y: bounds.height * 0.2267 } });
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();
  await page.getByLabel('棋局名称').fill(name);
  await page.getByRole('button', { name: '保存棋局' }).click();
  await expect(page.locator('.analysis-toolbar [role="status"]')).toContainText('棋局已保存');

  await page.goto('/#/research/' + encodeURIComponent(researchId) + '?action=save-branch');
  await expect(page.locator('p[role="status"]')).toContainText('研究分支已保存', { timeout: 15_000 });
  await page.goto('/#/settings');
  await expect(page.locator('.preferences-grid')).toBeVisible();
}

async function readStableIndexedDbSnapshot(page: Page): Promise<Record<string, unknown[]>> {
  let previous = await readIndexedDbSnapshot(page);
  let stableSamples = 0;
  for (let attempt = 0; attempt < 12 && stableSamples < 3; attempt += 1) {
    await page.waitForTimeout(250);
    const current = await readIndexedDbSnapshot(page);
    if (JSON.stringify(current) === JSON.stringify(previous)) stableSamples += 1;
    else {
      previous = current;
      stableSamples = 0;
    }
  }
  expect(stableSamples).toBeGreaterThanOrEqual(3);
  return previous;
}

async function readIndexedDbSnapshot(page: Page): Promise<Record<string, unknown[]>> {
  return page.evaluate(async () => new Promise<Record<string, unknown[]>>((resolve, reject) => {
    const request = globalThis.indexedDB.open('jiuziqi-v2');
    request.onerror = () => reject(request.error ?? new Error('Could not open the backup database'));
    request.onsuccess = () => {
      const database = request.result;
      const names = Array.from(database.objectStoreNames);
      const transaction = database.transaction(names, 'readonly');
      const snapshot: Record<string, unknown[]> = {};
      if (names.length === 0) {
        database.close();
        resolve(snapshot);
        return;
      }
      let remaining = names.length;
      for (const name of names) {
        const storeRequest = transaction.objectStore(name).getAll();
        storeRequest.onsuccess = () => {
          snapshot[name] = storeRequest.result as unknown[];
          remaining -= 1;
          if (remaining === 0) {
            database.close();
            resolve(snapshot);
          }
        };
        storeRequest.onerror = () => {
          database.close();
          reject(storeRequest.error ?? new Error('Could not read backup database store ' + name));
        };
      }
      transaction.onabort = () => reject(
        transaction.error ?? new Error('Backup snapshot transaction aborted'),
      );
      transaction.onerror = () => reject(
        transaction.error ?? new Error('Backup snapshot transaction failed'),
      );
    };
  }));
}

interface ExportedBackupFixture {
  format: string;
  schemaVersion: number;
  createdAt: number;
  stores: Record<string, Array<Record<string, unknown>>>;
}

async function exportBackupFixture(page: Page): Promise<ExportedBackupFixture> {
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 JSON 备份' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^jiuziqi-2\.2-backup-.*\.json$/);
  const downloadPath = await download.path();
  if (!downloadPath) throw new Error('Backup download did not produce a local file.');
  return JSON.parse(await readFile(downloadPath, 'utf8')) as ExportedBackupFixture;
}


test('puzzle workspace exposes the migrated 30-puzzle catalog and progress filters', async ({ page }) => {
  await page.goto('/#/puzzles');
  await expect(page.getByRole('heading', { name: '残局题库' })).toBeVisible();
  await expect(page.locator('.puzzle-list button[data-puzzle-id]')).toHaveCount(30);
  await expect(page.locator('.puzzle-preview canvas[role="img"]')).toHaveCount(30);
  const groups = page.locator('.puzzle-group');
  await expect(groups).toHaveCount(3);
  for (const group of await groups.all()) {
    await expect(group.locator('.puzzle-group-heading span')).toHaveText('10');
  }
  await expect(page.locator('.puzzle-header-actions .state-chip')).toHaveText('0 / 30 已完成');
  await expect(page.getByRole('button', { name: '继续练习' })).toHaveCount(0);
  await page.getByLabel('筛选').selectOption('favorites');
  await expect(page.getByRole('heading', { name: '当前筛选没有题目' })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看全部题目' })).toBeVisible();
  await page.getByRole('button', { name: '查看全部题目' }).click();
  await expect(page.locator('.puzzle-list button[data-puzzle-id]')).toHaveCount(30);
  await page.getByLabel('筛选').selectOption('wrong');
  await expect(page.getByRole('heading', { name: '当前筛选没有题目' })).toBeVisible();
  await page.getByLabel('筛选').selectOption('all');
  await page.locator('.puzzle-card button[data-puzzle-id]').first().click();
  await expect(page.locator('.puzzle-detail-panel')).toBeVisible();
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
});

test('puzzle practice saves and restores the active challenge', async ({ page }) => {
  await page.goto('/#/puzzles');
  await page.locator('.puzzle-list button[data-puzzle-id]').first().click();
  await expect(page.getByRole('heading', { name: /挑战中/ })).toBeVisible();
  await expect(page.getByRole('button', { name: '继续练习' })).toBeVisible();
  await expect(page.getByRole('button', { name: '继续练习' })).toBeEnabled();
  await page.reload();
  await expect(page.getByRole('button', { name: '继续练习' })).toBeVisible();
  await expect(page.getByRole('button', { name: '继续练习' })).toBeEnabled();
  await page.getByRole('button', { name: '继续练习' }).click();
  await expect(page.getByRole('heading', { name: /挑战中/ })).toBeVisible();
  await expect(page.locator('.puzzle-board-panel canvas[role="grid"]')).toBeVisible();
});

test('opening Settings directly migrates legacy 1.17 preferences before writing 2.2 defaults', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('jiuziqi.theme', JSON.stringify(2));
    localStorage.setItem('jiuziqi.sound', JSON.stringify(false));
    localStorage.setItem('jiuziqi.quietHalf', JSON.stringify(30));
    localStorage.setItem('jiuziqi.timeLimit', JSON.stringify(300));
    localStorage.setItem('jiuziqi.game', JSON.stringify('legacy-save-untouched'));
  });
  await page.goto('/#/settings');
  await expect.poll(() => page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('jiuziqi.v2.ui') ?? '{}') as {
      theme?: string; sound?: boolean; quietLimit?: number; timeLimit?: number;
    };
    return [value.theme, value.sound, value.quietLimit, value.timeLimit];
  })).toEqual(['green', false, 60, 300]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'green');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('jiuziqi.game'))).toBe('"legacy-save-untouched"');
});

test('settings persist the 1.17 draw-limit and timed-game choices', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByLabel('无吃子和棋限步').selectOption('60');
  await page.getByLabel('限时对局（超时判负）').selectOption('300');
  await expect.poll(() => page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('jiuziqi.v2.ui') ?? '{}') as { quietLimit?: number; timeLimit?: number };
    return [value.quietLimit, value.timeLimit];
  })).toEqual([60, 300]);

  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  await expect(page.locator('.play-clock')).toContainText('05:00');
});

test('timed play declares a loss when the active player runs out of time', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'jiuziqi.v2.ui';
    const value = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
    value.timeLimit = 1;
    localStorage.setItem(key, JSON.stringify(value));
  });
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const result = page.getByRole('dialog', { name: '对局结果' });
  await expect(result).toBeVisible({ timeout: 5000 });
  await expect(result).toContainText('黑方获胜');
  await expect(result).toContainText('超时');
});

test('timed-game recovery preserves each side remaining clock', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'jiuziqi.v2.ui';
    const value = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
    value.timeLimit = 20;
    localStorage.setItem(key, JSON.stringify(value));
  });
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Timed game board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();
  await page.waitForTimeout(1300);

  const savedClock = await page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('jiuziqi.v2.play-recovery-settings') ?? '{}') as { clockRemaining?: number[] };
    return value.clockRemaining ?? null;
  });
  expect(savedClock).not.toBeNull();
  expect(savedClock?.[1]).toBeLessThan(20);

  await page.reload();
  await page.getByRole('button', { name: '继续上一局' }).click();
  await expect(page.locator('.play-clock')).toBeVisible();
  await expect(page.locator('.play-clock')).not.toContainText('黑方 00:20');
});

test('editor validates piece inventory and saves a 2.0 setup', async ({ page }) => {
  await page.goto('/#/editor');
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();
  await expect(page.getByLabel('自动交替摆棋')).toBeChecked();
  await expect(page.locator('.validity-good')).toContainText('局面合法');
  await page.getByLabel('局面名称').fill('E2E 自定义局面');
  await page.getByRole('button', { name: '保存摆局' }).click();
  await expect(page.locator('.challenge-message')).toContainText('摆局已保存');
});

test('editor automatically alternates piece trays and enforces the waiting-piece difference', async ({ page }) => {
  await page.goto('/#/editor');
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Editor board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 1');
  await expect(page.getByRole('button', { name: /黑棋/ })).toHaveAttribute('aria-pressed', 'true');

  await canvas.click({ position: { x: bounds.width * 0.91, y: bounds.height * 0.09 } });
  await expect(page.locator('.editor-counts')).toContainText('黑方：棋盘 1');
  await expect(page.getByRole('button', { name: /红棋/ })).toHaveAttribute('aria-pressed', 'true');

  await page.getByLabel('自动交替摆棋').uncheck();
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.91 } });
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 2');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.5 } });
  await expect(page.locator('.challenge-message')).toContainText('数量差距不能超过 1');

  await page.getByRole('button', { name: '擦除' }).click();
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.91 } });
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 1');
});

test('editor can erase a piece from a tray while enforcing the waiting-piece difference', async ({ page }) => {
  await page.goto('/#/editor');
  await page.getByRole('button', { name: '擦除' }).click();
  const redTray = page.getByRole('button', { name: /红棋/ });
  await redTray.click();
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 0 / 棋盒 8 / 合计 8');
  await expect(page.locator('.editor-counts')).toContainText('局面合法');
  await page.waitForTimeout(180);
  await redTray.click();
  await expect(page.locator('.challenge-message')).toContainText('数量差距不能超过 1');
  await expect(page.locator('.editor-counts')).toContainText('红方：棋盘 0 / 棋盒 8 / 合计 8');
});

test('editor completes a valid setup and transfers it into analysis', async ({ page }) => {
  await page.goto('/#/editor');
  await page.getByRole('button', { name: 'FEN 导入 / 分享' }).click();
  await page.getByLabel('当前局面 FEN').fill('r.......b..............._8_8_1_0_1_0_0');
  await page.getByRole('button', { name: '载入 FEN' }).click();
  await page.getByRole('button', { name: '完成并进入分析' }).click();
  await expect(page).toHaveURL(/#\/analysis$/);
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();
});

test('editor share link opens the exact FEN in the analysis workspace', async ({ page }) => {
  await page.goto('/#/editor');
  await page.getByRole('button', { name: 'FEN 导入 / 分享' }).click();
  await page.getByLabel('当前局面 FEN').fill('r.......b..............._8_8_1_0_1_0_0');
  const shareUrl = await page.getByLabel('局面分享链接').inputValue();
  expect(shareUrl).toContain('#/analysis?fen=');
  await page.goto(shareUrl);
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();
});

test('research workspace persists, renames and reloads a branch', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/#/research/e2e-research');
  await page.getByRole('button', { name: '开始分支试走' }).click();
  await page.getByLabel('分支名称').fill('测试分支');
  await page.getByRole('button', { name: '保存当前局面为分支' }).click();
  await expect(page.getByRole('heading', { name: '测试分支' })).toBeVisible();
  const branchRow = page.locator('.branch-list li').filter({ hasText: '测试分支' });
  const renameButton = branchRow.getByRole('button', { name: '重命名' });
  await renameButton.scrollIntoViewIfNeeded();
  await expect(renameButton).toBeVisible();
  await renameButton.click({ timeout: 15_000 });
  const renameDialog = page.getByRole('dialog', { name: '重命名研究分支' });
  await expect(renameDialog).toBeVisible();
  await renameDialog.locator('textarea').fill('重命名后的分支');
  await renameDialog.getByRole('button', { name: '保存名称' }).click();
  await expect(page.getByRole('heading', { name: '重命名后的分支' })).toBeVisible();
  const renamedBranchRow = page.locator('.branch-list li').filter({ hasText: '重命名后的分支' });
  const loadButton = renamedBranchRow.getByRole('button', { name: '载入' });
  await loadButton.scrollIntoViewIfNeeded();
  await expect(loadButton).toBeVisible();
  await loadButton.click({ timeout: 15_000 });
  await expect(page.locator('p[role="status"]')).toContainText('已载入分支');
});

test('research menu deep links open archive panels and save a branch', async ({ page }) => {
  await page.goto('/#/research/e2e-menu-archives?panel=archives');
  await expect(page.getByRole('heading', { name: '研究存档' })).toBeVisible();

  await page.goto('/#/analysis');
  await page.goto('/#/research/e2e-menu-branches?panel=branches');
  await expect(page.getByRole('heading', { name: '研究分支' })).toBeVisible();

  await page.goto('/#/analysis');
  await page.goto('/#/research/e2e-menu-save?action=save-branch');
  await expect(page.locator('p[role="status"]')).toContainText('研究分支已保存', { timeout: 15_000 });
  await expect(page.locator('.branch-list li')).toHaveCount(1, { timeout: 15_000 });
});

test('research branch trial can exit to its anchor and return to the mainline', async ({ page }) => {
  await page.goto('/#/research/e2e-branch');
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
  await page.getByRole('button', { name: '开始分支试走' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Research board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText(/1 手 · 主线 0 手/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '退出分支' })).toBeDisabled();
  await expect(page.getByText(/0 手 · 主线 0 手/)).toBeVisible();
  await page.getByRole('button', { name: '返回最新局面' }).click();
  await expect(page.locator('p[role="status"]')).toContainText('返回主线最新局面');
});

test('research archives export and import with their branches', async ({ page }) => {
  await page.goto('/#/research/e2e-archive');
  await page.getByRole('button', { name: '开始分支试走' }).click();
  await page.getByLabel('分支名称').fill('可导出分支');
  await page.getByRole('button', { name: '保存当前局面为分支' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出完整存档' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('.jiuziqi-research.json');
  const downloadPath = await download.path();
  if (!downloadPath) throw new Error('Research archive download did not produce a local file.');
  await page.setInputFiles('input[type="file"]', downloadPath);
  await expect(page.locator('p[role="status"]')).toContainText('研究存档及全部分支已导入');
  await expect(page.getByRole('heading', { name: '可导出分支' })).toBeVisible();
});

test('piece pattern preference is enabled by default and persists when disabled', async ({ page }) => {
  await page.goto('/#/settings');
  const patternToggle = page.getByLabel('棋子图案（红三角、黑方块）');
  await expect(patternToggle).toBeChecked();
  await patternToggle.uncheck();
  await expect.poll(() => page.evaluate(() => {
    const raw = localStorage.getItem('jiuziqi.v2.ui');
    return raw ? JSON.parse(raw).piecePatterns : true;
  })).toBe(false);
  await page.reload();
  await expect(page.getByLabel('棋子图案（红三角、黑方块）')).not.toBeChecked();
  await page.goto('/#/analysis');
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
});

test('settings persist independent theme and audio preferences', async ({ page }) => {
  await page.goto('/#/settings');
  await expect(page.getByRole('checkbox', { name: '震动反馈（设备支持时）' })).toBeChecked();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('jiuziqi.v2.schemaVersion'))).toBe('2');
  await expect(page.getByRole('checkbox', { name: '棋盘坐标' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: '成三威胁预警' })).not.toBeChecked();
  await expect(page.locator('input[type="range"]').first()).toHaveValue('100');
  await expect(page.locator('input[type="range"]').nth(1)).toHaveValue('35');
  await expect(page.getByLabel('背景音乐')).toBeChecked();
  const chooseTheme = async (name: '木纹' | '深色' | '护眼绿') => {
    await page.waitForTimeout(180);
    await page.getByRole('button', { name: /选择主题/ }).click();
    await page.getByRole('dialog', { name: '界面主题' }).getByRole('button', { name }).click();
  };
  await chooseTheme('深色');
  await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('dark');
  await expect.poll(() => page.locator('html').evaluate((element) => getComputedStyle(element).getPropertyValue('--border').trim())).toBe('#344455');
  await chooseTheme('护眼绿');
  await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('green');
  await expect.poll(() => page.locator('html').evaluate((element) => getComputedStyle(element).getPropertyValue('--border').trim())).toBe('#3a6653');
  await chooseTheme('木纹');
  await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('light');
  await page.getByLabel('背景音乐').uncheck();
  await expect.poll(async () => page.evaluate(() => {
    const raw = localStorage.getItem('jiuziqi.v2.ui');
    return raw ? JSON.parse(raw).music : true;
  })).toBe(false);
  await page.getByLabel('背景音乐').check();
  await expect.poll(async () => page.evaluate(() => {
    const raw = localStorage.getItem('jiuziqi.v2.ui');
    return raw ? JSON.parse(raw).music : false;
  })).toBe(true);

  const mirroredPreferences = await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('jiuziqi-v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction('settings', 'readonly')
        .objectStore('settings').get('ui-preferences');
      request.onsuccess = () => resolve(request.result?.value ?? null);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return value;
  });
  expect(mirroredPreferences).toMatchObject({ theme: 'light', music: true });
  await page.evaluate(() => localStorage.removeItem('jiuziqi.v2.ui'));
  await page.goto('/#/analysis');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('jiuziqi.v2.ui'))).not.toBeNull();
});

test('P0 F-06: more menu exposes all 18 contracted actions in the specified order', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '待完善' }).click();
  const menu = page.getByRole('menu', { name: '更多功能' });
  const labels = [
    '悔棋', '提示', '棋谱库', '摆棋', '研究存档', '保存研究分支',
    '研究分支管理', '分享局面', '导入局面', '翻转棋盘', '限时对局',
    '认输', '求和', '回放', '导出文本棋谱', '收藏本局', '收藏夹', '成就',
  ];
  await expect(menu.getByRole('menuitem')).toHaveCount(labels.length);
  const actualLabels = await menu.getByRole('menuitem').locator('span:last-child').allTextContents();
  expect(actualLabels).toEqual(labels);
});

test('more menu timer and achievement shortcuts open their settings sections', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: /限时对局/ }).click();
  await expect(page).toHaveURL(/settings\?section=game/);
  await expect(page.locator('#game')).toBeInViewport();

  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '成就' }).click();
  await expect(page).toHaveURL(/settings\?section=achievements/);
  await expect(page.locator('#achievements')).toBeInViewport();
});

test('empty replay and match-history views offer useful next actions', async ({ page }) => {
  await page.goto('/#/replay/demo');
  await expect(page.getByRole('heading', { name: '还没有保存的棋谱' })).toBeVisible();
  await expect(page.getByRole('button', { name: '开始对弈' })).toBeVisible();
  await page.goto('/#/settings');
  await expect(page.getByRole('heading', { name: '暂无已完成的对局记录' })).toBeVisible();
  await expect(page.getByRole('button', { name: '开始对弈' })).toBeVisible();
});

test('settings tutorial has four steps and rules are accessible', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByRole('button', { name: '新手教程' }).click();
  const tutorial = page.locator('.help-dialog').first();
  await expect(tutorial.getByRole('heading', { name: '落子' })).toBeVisible();
  await expect(tutorial).toContainText('双方各 9 枚棋子');
  for (const title of ['成三吃子', '走子', '飞子与专业分析']) {
    await page.waitForTimeout(180);
    await tutorial.getByRole('button', { name: '下一步' }).click();
    await expect(tutorial.getByRole('heading', { name: title })).toBeVisible();
  }
  await page.waitForTimeout(180);
  await tutorial.getByRole('button', { name: '开始体验' }).click();
  await expect(tutorial).toHaveCount(0);

  await page.getByRole('button', { name: '规则说明' }).click();
  const rules = page.getByRole('dialog', { name: '九子棋规则说明' });
  await expect(rules).toContainText('成三与吃子');
  await expect(rules).toContainText('移动与飞行');
  await rules.getByRole('button', { name: '知道了' }).click();
  await expect(rules).toHaveCount(0);
});

test('face-to-face mode shows turn reminders only in portrait local play', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/settings');
  const faceToFace = page.getByLabel('面对面模式（竖屏轮流提示）');
  await expect(faceToFace).not.toBeChecked();
  await faceToFace.check();

  await page.goto('/#/analysis');
  const homeReminder = page.locator('.analysis-layout .face-to-face-turn');
  await expect(homeReminder).toContainText('请对面的玩家观看棋盘，轮到红方了！');
  const homeCanvas = page.locator('.analysis-layout canvas[role="grid"]');
  const homeBounds = await homeCanvas.boundingBox();
  if (!homeBounds) throw new Error('Analysis board is not laid out');
  await homeCanvas.click({ position: { x: homeBounds.width * 0.09, y: homeBounds.height * 0.09 } });
  await expect(homeReminder).toContainText('轮到黑方了！');
  await page.getByRole('button', { name: '引擎执黑' }).click();
  await expect(homeReminder).toBeHidden();

  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  await expect(page.locator('.play-opening-overlay')).toBeHidden();
  const reminder = page.locator('.face-to-face-turn');
  await expect(reminder).toContainText('请对面的玩家观看棋盘，轮到红方了！');

  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(reminder).toContainText('轮到黑方了！');

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(reminder).toBeHidden();
});

test('saved setup is visible in replay library without importing legacy records', async ({ page }) => {
  await page.goto('/#/editor');
  await page.getByLabel('局面名称').fill('回放测试局');
  await page.getByRole('button', { name: '保存摆局' }).click();
  await expect(page.locator('.challenge-message')).toContainText('摆局已保存');
  await page.goto('/#/replay/demo');
  await expect(page.getByRole('heading', { name: '棋谱回放' })).toBeVisible();
  await expect(page.getByLabel('已保存对局')).toContainText('回放测试局');
});


test('P0 F-06: more-menu resign intent confirms and ends an active local match', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '认输', exact: true }).click();
  await expect(page).toHaveURL(/#\/play\?intent=resign$/);
  const dialog = page.getByRole('dialog', { name: '确认认输' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: '认输', exact: true }).click();
  await expect(page.getByRole('dialog', { name: '对局结果' })).toBeVisible();
  await expect(page.locator('.play-toolbar [role="status"]')).toContainText('本局已认输。');
});

test('more menu exports the active analysis game and supports play intents', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '待完善' }).click();
  const exportPromise = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: '导出文本棋谱' }).click();
  const exported = await exportPromise;
  expect(exported.suggestedFilename()).toMatch(/\.txt$/);

  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '求和' }).click();
  const drawDialog = page.getByRole('dialog', { name: '确认和棋' });
  await expect(drawDialog).toBeVisible();
  await drawDialog.getByRole('button', { name: '接受和棋' }).click();
  await expect(page.getByText('双方以和棋结束。')).toBeVisible();
});

test('normal play can save a match and open its replay', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const playCanvas = page.locator('canvas[role="grid"]');
  const playBounds = await playCanvas.boundingBox();
  if (!playBounds) throw new Error('Play board is not laid out');
  await playCanvas.click({ position: { x: playBounds.width * 0.09, y: playBounds.height * 0.09 } });
  await playCanvas.click({ position: { x: playBounds.width * 0.2267, y: playBounds.height * 0.2267 } });
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();
  await page.getByLabel('棋局名称').fill('保存的正式对局');
  await page.getByRole('button', { name: '保存棋局' }).click();
  await expect(page.locator('.analysis-toolbar [role="status"]')).toContainText('棋局已保存');
  await page.getByRole('button', { name: '查看棋谱' }).click();
  await expect(page.getByRole('heading', { name: '棋谱回放' })).toBeVisible();
  await expect(page.getByLabel('已保存对局')).toContainText('保存的正式对局');
  await expect(page.getByText(/第 0 \/ 2 步/)).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(/第 1 \/ 2 步/)).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(/第 2 \/ 2 步/)).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText(/第 1 \/ 2 步/)).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出文本棋谱' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.txt$/);
  await page.getByRole('button', { name: '从当前局面继续分析' }).click();
  await expect(page).toHaveURL(/#\/analysis$/);
});

test('analysis positions can be saved to and opened from the favorites library', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '收藏本局' }).click();
  await expect(page.getByText('当前局面已加入收藏夹。')).toBeVisible();
  await page.goto('/#/replay/demo?filter=favorites');
  await expect(page.getByRole('heading', { name: '棋谱回放' })).toBeVisible();
  await expect(page.getByLabel('已保存对局')).toContainText('分析棋局');
  await expect(page.getByText('已显示收藏的棋谱。')).toBeVisible();
});

test('settings can create and restore an independent 2.2 backup', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByRole('button', { name: '创建内部备份' }).click();
  await expect(page.locator('p[role="status"]')).toContainText('内部备份已创建');
  await expect(page.getByText('九子棋 AI 2.2 备份')).toBeVisible();
  await page.getByRole('button', { name: '恢复' }).click();
  const restoreDialog = page.getByRole('dialog', { name: '恢复备份' });
  await expect(restoreDialog).toBeVisible();
  await restoreDialog.getByRole('button', { name: '恢复备份' }).click();
  await expect(page.locator('p[role="status"]')).toContainText('备份已恢复');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 JSON 备份' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^jiuziqi-2\.2-backup-.*\.json$/);
  const downloadPath = await download.path();
  if (!downloadPath) throw new Error('Backup download did not produce a local file.');
  await page.setInputFiles('input[type="file"]', downloadPath);
  const importDialog = page.getByRole('dialog', { name: '导入备份' });
  await expect(importDialog).toBeVisible();
  await importDialog.getByRole('button', { name: '导入备份' }).click();
  await expect(page.locator('p[role="status"]')).toContainText('备份文件已导入并恢复');
});


test('replay starts from a saved custom FEN position', async ({ page }) => {
  await page.goto('/#/editor');
  const customFen = 'r.......b..............._8_8_1_0_1_0_0';
  await page.getByRole('button', { name: 'FEN 导入 / 分享' }).click();
  await page.getByLabel('当前局面 FEN').fill(customFen);
  await page.getByRole('button', { name: '载入 FEN' }).click();
  await expect(page.getByText('FEN 局面已载入', { exact: false })).toBeVisible();
  await page.getByLabel('局面名称').fill('自定义起始棋谱');
  await page.getByRole('button', { name: '保存摆局' }).click();
  await expect(page.locator('.challenge-message')).toContainText('摆局已保存');
  await page.goto('/#/replay/demo');
  await expect(page.getByRole('heading', { name: '棋谱回放' })).toBeVisible();
  await expect(page.getByLabel('已保存对局')).toContainText('自定义起始棋谱');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('canvas[role="grid"]')).toBeVisible();
});

test('2.1 loads the warm light theme consistently from the workspace shell', async ({ page }) => {
  await page.goto('/#/analysis');
  await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('light');
  const background = await page.locator('body').evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).toBe('rgb(255, 246, 229)');
});


test('shared feedback dialogs support Escape, choices and transient toast', async ({ page }) => {
  await page.goto('/#/settings');
  const themeButton = page.getByRole('button', { name: /选择主题/ });
  await themeButton.click();
  const themeDialog = page.getByRole('dialog', { name: '界面主题' });
  await expect(themeDialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(themeDialog).toHaveCount(0);

  await page.waitForTimeout(180);
  await themeButton.click();
  await page.getByRole('dialog', { name: '界面主题' }).getByRole('button', { name: '深色' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: '创建内部备份' }).click();
  const toast = page.locator('.app-toast');
  await expect(toast).toContainText('内部备份已创建。');
  await expect(toast).toHaveCount(0, { timeout: 5000 });
});

test('analysis FEN import uses the shared text dialog and Escape preserves the current game', async ({ page }) => {
  await page.goto('/#/analysis');
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Analysis board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await page.getByRole('button', { name: '导入' }).click();
  const importDialog = page.getByRole('dialog', { name: '导入 FEN' });
  await expect(importDialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(importDialog).toHaveCount(0);
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await page.waitForTimeout(180);
  await page.getByRole('button', { name: '导入' }).click();
  const retryDialog = page.getByRole('dialog', { name: '导入 FEN' });
  await retryDialog.locator('textarea').fill('r.......b..............._8_8_1_0_1_0_0');
  await retryDialog.getByRole('button', { name: '载入 FEN' }).click();
  await expect(page.locator('.analysis-feedback')).toContainText('FEN 局面已载入。');
});


test('play view handles shared more-menu undo and board flip actions', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  await expect(canvas).toBeVisible();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '悔棋' }).click();
  await expect(page.getByText('红 0 / 黑 0')).toBeVisible();

  await page.waitForTimeout(180);
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '翻转棋盘' }).click();
  await expect(canvas).toHaveAttribute('data-flipped', 'true');
});


test('completed local matches are recorded once and shown in settings statistics', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await canvas.click({ position: { x: bounds.width * 0.2267, y: bounds.height * 0.2267 } });
  await page.getByRole('button', { name: '认输' }).click();
  const resignDialog = page.getByRole('dialog', { name: '确认认输' });
  await expect(resignDialog).toBeVisible();
  await resignDialog.getByRole('button', { name: '认输' }).click();
  await expect(page.getByRole('dialog', { name: '对局结果' })).toBeVisible();

  await page.goto('/#/settings');
  await expect(page.locator('.stats-grid > div').nth(0).locator('strong')).toHaveText('1');
  await expect(page.locator('.stats-grid > div').nth(5).locator('strong')).toHaveText('1');
  await expect(page.locator('.stats-grid > div').nth(8).locator('strong')).toHaveText('1');
  const speedAchievement = page.locator('.achievement-list li').filter({ hasText: '速战速决' });
  await expect(speedAchievement).toContainText('已解锁');
  await expect(page.locator('.app-toast')).toContainText(/解锁成就：.*速战速决/);
  await page.reload();
  await expect(page.locator('.stats-grid > div').nth(0).locator('strong')).toHaveText('1');
});


test('more menu game library preserves the 1.17 puzzle catalog entry', async ({ page }) => {
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '棋谱库' }).click();
    await expect(page).toHaveURL(/#\/puzzles$/);
  await expect(page.getByRole('heading', { name: '残局题库' })).toBeVisible();
});

test('more-menu actions unavailable on feature pages explain where they can be used', async ({ page }) => {
  await page.goto('/#/puzzles');
  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '悔棋' }).click();
  await expect(page.locator('.app-toast')).toContainText('悔棋请在分析主页或对弈界面使用。');
});

test('P0 F-06: every analysis/play-only more-menu action gives guidance on the puzzle page without writing data', async ({ page }) => {
  await page.goto('/#/puzzles');
  await expect(page.locator('.puzzle-list button[data-puzzle-id]')).toHaveCount(30);
  await expect(page.locator('.puzzle-header-actions .state-chip')).toHaveText('0 / 30 已完成');

  const readStoredData = async () => page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('jiuziqi-v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const stores = Array.from(database.objectStoreNames);
    const records = await Promise.all(stores.map((storeName) => new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readonly');
      const request = transaction.objectStore(storeName).getAll();
      request.onsuccess = () => resolve([storeName, request.result]);
      request.onerror = () => reject(request.error);
    })));
    database.close();
    const local = Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)]);
    return JSON.stringify({ local, records });
  });
  let previousSnapshot = await readStoredData();
  let stableSamples = 0;
  for (let attempt = 0; attempt < 12 && stableSamples < 3; attempt += 1) {
    await page.waitForTimeout(250);
    const currentSnapshot = await readStoredData();
    if (currentSnapshot === previousSnapshot) stableSamples += 1;
    else {
      previousSnapshot = currentSnapshot;
      stableSamples = 0;
    }
  }
  expect(stableSamples).toBeGreaterThanOrEqual(3);
  const before = previousSnapshot;

  const unavailableActions = [
    ['悔棋', '悔棋请在分析主页或对弈界面使用。'],
    ['提示', '提示请在分析主页或对弈界面使用。'],
    ['保存研究分支', '保存研究分支请在分析主页或对弈界面使用。'],
    ['分享局面', '分享局面请在分析主页或对弈界面使用。'],
    ['导入局面', '导入局面请在分析主页或对弈界面使用。'],
    ['翻转棋盘', '翻转棋盘请在分析主页或对弈界面使用。'],
    ['导出文本棋谱', '导出文本棋谱请在分析主页或对弈界面使用。'],
    ['收藏本局', '收藏本局请在分析主页或对弈界面使用。'],
  ] as const;

  for (const [label, message] of unavailableActions) {
    await page.waitForTimeout(180);
    await page.getByRole('button', { name: '待完善' }).click();
    await page.getByRole('menuitem', { name: label, exact: true }).click();
    await expect(page.locator('.app-toast')).toContainText(message);
    await expect(page).toHaveURL(/#\/puzzles$/);
  }

  expect(await readStoredData()).toBe(before);
  await expect(page.locator('.puzzle-list button[data-puzzle-id]')).toHaveCount(30);
  await expect(page.locator('.puzzle-header-actions .state-chip')).toHaveText('0 / 30 已完成');
});

test('play more-menu import opens the shared FEN dialog from the current position', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '导入局面' }).click();
  await expect(page).toHaveURL(/analysis\?fen=/);
  const dialog = page.getByRole('dialog', { name: '导入 FEN' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('.analysis-layout')).toBeVisible();
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();
  await dialog.getByRole('button', { name: '取消' }).click();
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();
});

test('play more-menu save-branch transfers the current position into research', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('group', { name: '对弈模式' }).getByRole('button', { name: '本地双人' }).click();
  await page.getByRole('button', { name: '下棋' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Play board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await expect(page.getByText('红 1 / 黑 0')).toBeVisible();

  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '保存研究分支' }).click();
  await expect(page).toHaveURL(/research\/research-default/);
  await expect(page.getByRole('heading', { name: '研究工作区' })).toBeVisible();
  await expect(page.locator('.research-board-panel canvas[data-piece-count="1"]')).toBeVisible();
  await expect(page.locator('.state-chip')).toContainText('1 个分支');
  await expect(page.locator('.challenge-message')).toContainText('研究分支已保存');
});

test('P0 E-03: cancelling setup editing restores the original analysis position', async ({ page }) => {
  await page.goto('/#/analysis');
  const canvas = page.locator('canvas[role="grid"]');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Analysis board is not laid out');
  await canvas.click({ position: { x: bounds.width * 0.09, y: bounds.height * 0.09 } });
  await canvas.click({ position: { x: bounds.width * 0.2267, y: bounds.height * 0.2267 } });
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();

  await page.goto('/#/editor');
  await expect(page.getByRole('heading', { name: '摆棋' })).toBeVisible();
  await page.getByRole('button', { name: '取消' }).click();
  await expect(page).toHaveURL(/#\/analysis$/);
  await expect(page.getByText('红 1 / 黑 1')).toBeVisible();
  await expect(page.locator('canvas[role="grid"]')).toHaveAttribute('data-piece-count', '2');
});

test('P0 D-05: puzzle attempts, hints, completion and interrupted progress are recorded correctly', async ({ page }) => {
  await page.goto('/#/puzzles');
  await page.locator('.puzzle-list button[data-puzzle-id]').first().click();
  await expect(page.getByRole('heading', { name: /挑战中/ })).toBeVisible();
  const canvas = page.locator('.puzzle-board-panel canvas[role="grid"]');
  if (!await canvas.boundingBox()) throw new Error('Puzzle board is not laid out');
  const pointPosition = (point: number, bounds: { width: number; height: number }) => {
    const ringPoints: Array<[number, number]> = [
      [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1],
    ];
    const ring = point >> 3;
    const [x, y] = ringPoints[point % 8]!;
    const column = ring + x * (3 - ring);
    const row = ring + y * (3 - ring);
    return {
      x: bounds.width * (0.09 + column * 0.82 / 6),
      y: bounds.height * (0.09 + row * 0.82 / 6),
    };
  };
  const clickPoint = async (point: number) => {
    const bounds = await canvas.boundingBox();
    if (!bounds) throw new Error('Puzzle board is not laid out');
    await canvas.click({ position: pointPosition(point, bounds) });
  };

  await page.getByRole('button', { name: '查看提示' }).click();
  const message = page.locator('.challenge-message');
  const hint = (await message.textContent()) ?? '';
  const hintMatch = hint.match(/从点位 (\d+) 移动到点位 (\d+)/);
  if (!hintMatch) throw new Error('The first puzzle did not provide a move hint');
  const hintedFrom = Number(hintMatch[1]) - 1;
  const hintedTo = Number(hintMatch[2]) - 1;

  let wrongMove: { from: number; to: number } | null = null;
  for (let point = 0; point < 24 && !wrongMove; point += 1) {
    await clickPoint(point);
    if (Number(await canvas.getAttribute('data-selected-point')) !== point) continue;
    const targets = (await canvas.getAttribute('data-legal-targets') ?? '')
      .split(',').filter(Boolean).map(Number);
    const alternative = targets.find((target) => point !== hintedFrom || target !== hintedTo);
    if (alternative !== undefined) {
      wrongMove = { from: point, to: alternative };
      break;
    }
    await clickPoint(point);
  }
  if (!wrongMove) throw new Error('No alternative legal move was available for the wrong-move test');
  await clickPoint(wrongMove.to);
  if (await canvas.getAttribute('data-removing') === 'true') {
    const removals = (await canvas.getAttribute('data-legal-removals') ?? '').split(',').filter(Boolean);
    if (removals[0]) await clickPoint(Number(removals[0]));
  }
  await expect(message).toContainText('这一步不是本题的解法');
  await expect(page.locator('.puzzle-detail-panel')).toContainText('错误 1 次');
  await expect(page.locator('.puzzle-detail-panel')).toContainText('提示 1 次');
  await page.getByRole('button', { name: '返回题库' }).click();
  await expect(page.getByRole('button', { name: '继续练习' })).toBeEnabled();
  await expect(page.locator('.puzzle-workspace')).toHaveAttribute('data-saving-session', 'false');

  await page.reload();
  await expect(page.getByRole('button', { name: '继续练习' })).toBeVisible();
  await page.getByRole('button', { name: '继续练习' }).click();
  await expect(page.locator('.puzzle-detail-panel')).toContainText('错误 1 次');
  await expect(page.locator('.puzzle-detail-panel')).toContainText('提示 1 次');
  await expect(page.locator('.puzzle-detail-panel').getByRole('button', { name: '重新挑战' })).toBeVisible();
  await page.locator('.puzzle-detail-panel').getByRole('button', { name: '重新挑战' }).click();

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.getByRole('button', { name: '查看提示' }).click();
    const solutionHint = (await message.textContent()) ?? '';
    const match = solutionHint.match(/从点位 (\d+) 移动到点位 (\d+)(?:，并吃掉点位 (\d+))?/);
    if (!match) throw new Error('A forced winning move hint could not be parsed');
    await clickPoint(Number(match[1]) - 1);
    await clickPoint(Number(match[2]) - 1);
    if (match[3]) await clickPoint(Number(match[3]) - 1);
    await expect(message).toContainText('正确');
    if ((await message.textContent())?.includes('已完成本题')) break;
  }

  await expect(message).toContainText('已完成本题');
  await expect(page.locator('.puzzle-workspace')).toHaveAttribute('data-saving-session', 'false');
  await expect(page.locator('.puzzle-header-actions .state-chip')).toContainText('1 / 30');
  await expect(page.locator('.puzzle-detail-panel')).toContainText('错误 1 次');
  await expect(page.locator('.puzzle-detail-panel')).toContainText(/提示 [2-9] 次/);
  await page.reload();
  await expect(page.locator('.puzzle-header-actions .state-chip')).toContainText('1 / 30');
  await expect(page.getByRole('button', { name: '继续练习' })).toHaveCount(0);
});

test('P0 G-15: every UI preference applies immediately and survives reload', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByLabel('对局音效').uncheck();
  await page.getByLabel('背景音乐').uncheck();
  await page.getByLabel('震动反馈（设备支持时）').uncheck();
  await page.getByLabel('面对面模式（竖屏轮流提示）').check();
  await page.getByLabel('棋子图案（红三角、黑方块）').uncheck();
  await page.getByLabel('棋盘坐标').uncheck();
  await page.getByLabel('成三威胁预警').check();
  await page.getByLabel('顶部引擎评估条').uncheck();
  await page.getByLabel('剩余 3 子时允许飞子').uncheck();
  await page.locator('input[type="range"]').nth(0).evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '63';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.locator('input[type="range"]').nth(1).evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '22';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.getByLabel('无吃子和棋限步').selectOption('60');
  await page.getByLabel('限时对局（超时判负）').selectOption('300');

  await expect.poll(() => page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('jiuziqi.v2.ui') ?? '{}');
    return [
      value.sound, value.music, value.vibration, value.faceToFace,
      value.piecePatterns, value.coordinates, value.threatWarning,
      value.evaluationBar, value.flyAllowed, value.soundVolume,
      value.musicVolume, value.quietLimit, value.timeLimit,
    ];
  })).toEqual([false, false, false, true, false, false, true, false, false, 63, 22, 60, 300]);

  await page.reload();
  await expect(page.getByLabel('对局音效')).not.toBeChecked();
  await expect(page.getByLabel('背景音乐')).not.toBeChecked();
  await expect(page.getByLabel('震动反馈（设备支持时）')).not.toBeChecked();
  await expect(page.getByLabel('面对面模式（竖屏轮流提示）')).toBeChecked();
  await expect(page.getByLabel('棋子图案（红三角、黑方块）')).not.toBeChecked();
  await expect(page.getByLabel('棋盘坐标')).not.toBeChecked();
  await expect(page.getByLabel('成三威胁预警')).toBeChecked();
  await expect(page.getByLabel('顶部引擎评估条')).not.toBeChecked();
  await expect(page.getByLabel('剩余 3 子时允许飞子')).not.toBeChecked();
  await expect(page.locator('input[type="range"]').nth(0)).toHaveValue('63');
  await expect(page.locator('input[type="range"]').nth(1)).toHaveValue('22');
  await expect(page.getByLabel('无吃子和棋限步')).toHaveValue('60');
  await expect(page.getByLabel('限时对局（超时判负）')).toHaveValue('300');
});

test('P0 F-06: more-menu hint and share actions invoke analysis handlers', async ({ page }) => {
  await page.addInitScript(() => {
    const testWindow = window as typeof window & { __copiedShareUrl?: string };
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          testWindow.__copiedShareUrl = value;
        },
      },
    });
  });
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '导入' }).click();
  const fenDialog = page.getByRole('dialog', { name: '导入 FEN' });
  await fenDialog.locator('textarea').fill('r.r.r.b.b.b............._0_0_1_0_1_6_6');
  await fenDialog.getByRole('button', { name: '载入 FEN' }).click();
  const canvas = page.locator('canvas[role="grid"]');
  const analysisMode = page.getByRole('button', { name: /分析模式/ });
  await analysisMode.click();
  await expect.poll(async () => Number(await canvas.getAttribute('data-arrow-count')), {
    timeout: 20_000,
  }).toBeGreaterThan(0);
  // The workspace deliberately debounces duplicate clicks for 160 ms.
  // Wait beyond that guard before toggling the mode off.
  await page.waitForTimeout(180);
  await analysisMode.click();
  await expect(canvas).toHaveAttribute('data-arrow-count', '0');

  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '提示' }).click();
  await expect.poll(async () => Number(await canvas.getAttribute('data-arrow-count')), {
    timeout: 20_000,
  }).toBeGreaterThan(0);
  // The same rail toggle is protected by the workspace's 160 ms duplicate-click guard.
  await page.waitForTimeout(180);

  await page.getByRole('button', { name: '待完善' }).click();
  await page.getByRole('menuitem', { name: '分享局面' }).click();
  await expect.poll(() => page.evaluate(() => {
    const testWindow = window as typeof window & { __copiedShareUrl?: string };
    return testWindow.__copiedShareUrl ?? '';
  })).toContain('#/analysis?fen=');
});

test('P0 F-06: more-menu routes open the contracted editor, research, replay and resign flows', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  const routes = [
    { label: '摆棋', url: /#\/editor$/ },
    { label: '研究存档', url: /#\/research\/demo\?panel=archives$/ },
    { label: '研究分支管理', url: /#\/research\/demo\?panel=branches$/ },
    { label: '回放', url: /#\/replay\/demo$/ },
    { label: '收藏夹', url: new RegExp('#/replay/demo\\?filter=favorites$') },
    { label: '认输', url: /#\/play$/ },
    { label: '求和', url: /#\/play$/ },
  ];

  for (const route of routes) {
    await page.goto('/#/analysis');
    await page.waitForTimeout(180); // Respect the app's intentional 160 ms duplicate-click guard.
    await page.getByRole('button', { name: '待完善' }).click();
    const item = page.getByRole('menuitem', { name: route.label, exact: true });
    await item.scrollIntoViewIfNeeded();
    await item.click();
    if (route.label === '认输' || route.label === '求和') {
      // The Play workspace consumes the intent and clears it after showing feedback.
      await expect(page).toHaveURL(/#\/play$/);
      await expect(page.getByText('请先开始对局，再使用该操作。')).toBeVisible();
    } else {
      await expect(page).toHaveURL(route.url);
    }
  }
});

test('P1 D-07: random challenge starts an unsolved puzzle from the available pool', async ({ page }) => {
  await page.goto('/#/puzzles');
  const firstPuzzle = page.locator('.puzzle-card button[data-puzzle-id]').first();
  const firstPuzzleId = await firstPuzzle.getAttribute('data-puzzle-id');
  expect(firstPuzzleId).toBeTruthy();
  await page.evaluate(() => { Math.random = () => 0; });
  await page.locator('.puzzle-header-actions').getByRole('button', { name: '随机挑战' }).click();
  await expect(page.locator('.puzzle-card button[aria-pressed="true"]')).toHaveAttribute('data-puzzle-id', firstPuzzleId!);
  await expect(page.locator('.puzzle-detail-panel')).toBeVisible();
  await expect(page.locator('.puzzle-board-panel canvas[role="grid"]')).toBeVisible();
});

test('P1 G-06: threat-warning preference marks an opponent mill completion point', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('jiuziqi.v2.ui', JSON.stringify({ threatWarning: true }));
  });
  await page.goto('/#/analysis');
  await page.getByRole('button', { name: '导入' }).click();
  const dialog = page.getByRole('dialog', { name: '导入 FEN' });
  await dialog.locator('textarea').fill('bb..r.r................._7_7_1_0_1_0_0');
  await dialog.getByRole('button', { name: '载入 FEN' }).click();
  await expect(page.locator('canvas[role="grid"]')).toHaveAttribute('data-threat-points', '5');
});

test('P0 E-08: complete JSON backup exports all required stores without mutating saved game data', async ({ page }) => {
  const gameName = 'E-08 完整备份棋局';
  await saveLocalMatchForBackup(page, gameName, 'e08-backup-research');
  const before = await readStableIndexedDbSnapshot(page);
  const backup = await exportBackupFixture(page);

  expect(backup).toMatchObject({
    format: 'jiuziqi-v2-backup',
    schemaVersion: 1,
  });
  expect(backup.createdAt).toBeGreaterThan(0);
  expect(Object.keys(backup.stores).sort()).toEqual([
    'branches', 'games', 'metadata', 'puzzles', 'records', 'settings',
  ]);
  expect(backup.stores.games?.some((game) =>
    game.name === gameName && typeof game.serialized === 'string' && game.serialized.length > 0,
  )).toBe(true);
  expect(backup.stores.branches?.some((branch) =>
    branch.researchId === 'e08-backup-research' && typeof branch.serialized === 'string',
  )).toBe(true);
  expect(backup.stores.settings?.some((setting) =>
    setting.key === 'research-workspace:e08-backup-research',
  )).toBe(true);
  for (const storeName of ['branches', 'metadata', 'puzzles', 'records', 'settings']) {
    expect(Array.isArray(backup.stores[storeName])).toBe(true);
  }
  await expect(page.locator('.backup-panel p[role="status"]'))
    .toContainText('备份文件已导出。');
  expect(await readIndexedDbSnapshot(page)).toEqual(before);
});

test('P0 E-09: rejected corrupted backup import leaves every IndexedDB store unchanged', async ({ page }) => {
  const gameName = 'E-09 损坏导入保护棋局';
  await saveLocalMatchForBackup(page, gameName, 'e09-backup-research');
  const before = await readIndexedDbSnapshot(page);
  const corrupted = await exportBackupFixture(page);
  const savedGame = corrupted.stores.games?.find((game) => game.name === gameName);
  expect(savedGame).toBeDefined();
  expect(corrupted.stores.branches?.some((branch) =>
    branch.researchId === 'e09-backup-research',
  )).toBe(true);
  savedGame!.serialized = 'corrupted-game-save-payload';

  await page.setInputFiles('input[type="file"]', {
    name: 'corrupted-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(corrupted)),
  });
  const importDialog = page.getByRole('dialog', { name: '导入备份' });
  await expect(importDialog).toBeVisible();
  await importDialog.getByRole('button', { name: '导入备份' }).click();

  const status = page.locator('.backup-panel p[role="status"]');
  await expect.poll(async () => (await status.textContent())?.trim() ?? '')
    .not.toBe('备份文件已导出。');
  await expect(status).not.toContainText('备份文件已导入并恢复。');
  await expect(page.getByRole('button', { name: '导入 JSON 备份' })).toBeEnabled();
  expect(await readIndexedDbSnapshot(page)).toEqual(before);
});
