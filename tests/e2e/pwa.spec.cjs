'use strict';
const {test,expect}=require('@playwright/test');

test('root homepage opens 1.17 analysis by default and exposes 2.1 as a backup',async({page})=>{
  await page.goto('/');
  await expect(page).toHaveURL(url=>url.pathname.endsWith('/analysis.html'));
  await expect(page.locator('#leftNav')).toBeVisible();
  await expect(page.locator('#board')).toBeVisible();
  await expect(page.locator('#v2BackupLink')).toHaveAttribute('href','./v2/');
  await expect(page.locator('#v2BackupLink')).toHaveAttribute('aria-label','2.1备用入口');
  await expect(page.locator('#v2BackupLink')).toHaveAttribute('target','_blank');
});

test('PWA caches the 1.17 legacy shell and restores its puzzle workspace while offline',async({page,context})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/analysis.html');
  await page.evaluate(async()=>{
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:20000});
  const cached=await page.evaluate(async()=>{
    const names=await caches.keys();
    const name=names.find(value=>value==='jiuziqi-pwa-1.17.2-legacy-archive');
    if(!name)return{name:null,paths:[]};
    const cache=await caches.open(name);
    return{name,paths:(await cache.keys()).map(request=>new URL(request.url).pathname)};
  });
  expect(cached.name).toBe('jiuziqi-pwa-1.17.2-legacy-archive');
  expect(cached.paths.some(path=>path.endsWith('/puzzles.html'))).toBe(true);
  expect(cached.paths.some(path=>path.endsWith('/js/services/app-state.js'))).toBe(true);
  expect(cached.paths.some(path=>path.endsWith('/archive/1.x/jiuziqi-1.16.4.html'))).toBe(true);

  await context.setOffline(true);
  await page.goto('/puzzles.html');
  await expect(page.locator('#puzzlePage')).toBeVisible();
  await expect(page.locator('#puzzleCards .puzzle-card').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('legacy HTML archive clearly separates full snapshots from redirect-only entries',async({page})=>{
  await page.goto('/archive/1.x/');
  await expect(page.getByRole('heading',{name:'九子棋 AI · 1.x 历史版本归档'})).toBeVisible();
  await expect(page.locator('a[href="./jiuziqi-1.15.html"]')).toBeVisible();
  await expect(page.locator('a[href="./jiuziqi-1.16.4.html"]')).toBeVisible();
  await expect(page.locator('text=完整历史页面快照')).toBeVisible();
});
