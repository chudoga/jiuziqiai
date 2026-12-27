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
    const name=names.find(value=>value==='jiuziqi-pwa-1.17.1-main-analysis');
    if(!name)return{name:null,paths:[]};
    const cache=await caches.open(name);
    return{name,paths:(await cache.keys()).map(request=>new URL(request.url).pathname)};
  });
  expect(cached.name).toBe('jiuziqi-pwa-1.17.1-main-analysis');
  expect(cached.paths.some(path=>path.endsWith('/puzzles.html'))).toBe(true);
  expect(cached.paths.some(path=>path.endsWith('/js/services/app-state.js'))).toBe(true);

  await context.setOffline(true);
  await page.goto('/puzzles.html');
  await expect(page.locator('#puzzlePage')).toBeVisible();
  await expect(page.locator('#puzzleCards .puzzle-card').first()).toBeVisible();
  expect(errors).toEqual([]);
});
