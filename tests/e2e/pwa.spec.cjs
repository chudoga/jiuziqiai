'use strict';
const {test,expect}=require('@playwright/test');

test('PWA caches the 1.17 shell and restores the puzzle workspace while offline',async({page,context})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.evaluate(async()=>{
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:20000});
  const cached=await page.evaluate(async()=>{
    const names=await caches.keys();
    const name=names.find(value=>value==='jiuziqi-pwa-1.17.0-home-mask-isolation');
    if(!name)return{name:null,paths:[]};
    const cache=await caches.open(name);
    return{name,paths:(await cache.keys()).map(request=>new URL(request.url).pathname)};
  });
  expect(cached.name).toBe('jiuziqi-pwa-1.17.0-home-mask-isolation');
  expect(cached.paths.some(path=>path.endsWith('/puzzles.html'))).toBe(true);
  expect(cached.paths.some(path=>path.endsWith('/js/services/app-state.js'))).toBe(true);

  await context.setOffline(true);
  await page.goto('/puzzles.html');
  await expect(page.locator('#puzzlePage')).toBeVisible();
  await expect(page.locator('#puzzleCards .puzzle-card').first()).toBeVisible();
  expect(errors).toEqual([]);
});
