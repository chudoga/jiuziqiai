const {test,expect}=require('@playwright/test');
async function waitWorkspaceReady(page){
  await page.waitForFunction(()=>typeof board!=='undefined'&&!!board&&!!board.game&&typeof board.layout==='function',{},{timeout:20000});
}
async function openWorkspace(page,path){
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(path);
  await expect(page.locator('#leftNav')).toBeVisible();await expect(page.locator('#board')).toBeVisible();
  await waitWorkspaceReady(page);
  await page.waitForFunction(()=>{const c=document.querySelector('#board');return c&&c.width>0&&c.height>0&&c.getBoundingClientRect().width>0&&c.getBoundingClientRect().height>0;});
  return errors;
}
async function clickBoardPoint(page,index){
  const point=await page.evaluate(i=>{board.layout();return{x:board.x(i),y:board.y(i)};},index);
  await page.locator('#board').click({position:point});
}
async function closeAllDialogs(page){
  for(let i=0;i<6;i++){
    const veil=page.locator('.veil').last();
    if(await veil.count()===0)break;
    const close=veil.getByRole('button',{name:'关闭'});
    if(await close.count())await close.click();
    else{
      const cancel=veil.getByRole('button',{name:'取消'});
      if(await cancel.count())await cancel.click();else break;
    }
  }
}
async function openMenu(page){await page.locator('#pendingBtn').click();return page.locator('.veil').last();}

test('analysis defaults off and play navigation retains the navigation rail',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  await expect(page.locator('#analysisModeBtn')).toHaveAttribute('aria-pressed','false');
  await page.locator('#modeBtn').click();await expect(page).toHaveURL(/\/play\.html$/);await waitWorkspaceReady(page);
  await expect(page.locator('#leftNav')).toBeVisible();await expect(page.locator('#playSetup')).toBeVisible();
  await expect(page.locator('[data-level]')).toHaveCount(5);
  await page.locator('#playKindLocal').click();await expect(page.locator('#localSetupOptions')).toBeVisible();
  await expect(page.locator('#aiSetupOptions')).toBeHidden();expect(errors).toEqual([]);
});

test('puzzle page renders distinct previews, starts a selected puzzle and provides engine hints',async({page})=>{
  test.setTimeout(60000);const errors=await openWorkspace(page,'/puzzles.html');
  await page.waitForFunction(()=>document.querySelectorAll('#puzzleCards canvas.puzzle-preview').length>1);
  const previews=page.locator('#puzzleCards canvas.puzzle-preview');
  const images=await previews.evaluateAll(nodes=>nodes.slice(0,6).map(n=>n.toDataURL()));
  expect(new Set(images).size).toBeGreaterThan(1);
  await page.locator('#puzzleCards .puzzle-card button').first().click();
  await expect(page.locator('#puzzlePage')).toBeHidden();
  await expect.poll(()=>page.evaluate(()=>puzzle)).toBeGreaterThanOrEqual(0);
  await expect(page.locator('#leftNav')).toBeVisible();
  const menu=await openMenu(page);
  await menu.getByRole('button',{name:'提示'}).click();
  await expect.poll(()=>page.evaluate(()=>board.hintTo>=0||board.hintRemove>=0),{timeout:30000}).toBe(true);
  expect(await page.evaluate(()=>store.get('puzzleHints'+puzzle,0))).toBe(1);
  expect(errors).toEqual([]);
});

test('editor alternates red and black placements and completes a legal setup',async({page})=>{
  const errors=await openWorkspace(page,'/editor.html');await expect(page.locator('#editorVeil')).toBeVisible();
  await expect(page.locator('#editorPanel')).toBeVisible();
  await clickBoardPoint(page,0);await clickBoardPoint(page,8);
  await expect.poll(()=>page.evaluate(()=>[board.game.count(1),board.game.count(2)])).toEqual([1,1]);
  await page.locator('#edComplete').click();await expect(page).toHaveURL(/\/analysis\.html$/);await waitWorkspaceReady(page);
  await expect.poll(()=>page.evaluate(()=>[board.game.count(1),board.game.count(2)])).toEqual([1,1]);
  expect(errors).toEqual([]);
});

test('difficulty buttons remain selectable on a mobile-sized viewport',async({page})=>{
  await page.setViewportSize({width:390,height:844});const errors=await openWorkspace(page,'/play.html');
  await expect(page.locator('#playSetup')).toBeVisible();await expect(page.locator('[data-level="5"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-level="3"]').click();await expect(page.locator('[data-level="3"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-level="5"]')).toHaveAttribute('aria-pressed','false');expect(errors).toEqual([]);
});

test('local play supports moves, notation, undo, return and resume',async({page})=>{
  const errors=await openWorkspace(page,'/play.html');await page.locator('#playKindLocal').click();await page.locator('#playStartBtn').click();
  await expect(page.locator('#playGame')).toBeVisible();await expect(page.locator('#openingOverlay')).toBeHidden();
  await clickBoardPoint(page,0);await clickBoardPoint(page,8);await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(2);
  await expect(page.locator('#moveTable .move-cell')).toHaveCount(2);
  await page.locator('#playUndoBtn').click();await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(1);
  await expect(page.locator('#playBackBtn svg path')).toHaveAttribute('d','M14.5 5.5 8 12l6.5 6.5');
  await expect.poll(()=>page.evaluate(()=>board.game.count(2))).toBe(0);
  await page.locator('#playBackBtn').click();await expect(page).toHaveURL(/\/analysis\.html$/);await waitWorkspaceReady(page);
  await page.locator('#modeBtn').click();await expect(page).toHaveURL(/\/play\.html$/);await waitWorkspaceReady(page);
  await expect(page.locator('#playResumeBtn')).toBeVisible();await page.locator('#playResumeBtn').click();
  await expect(page.locator('#playGame')).toBeVisible();await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(1);
  expect(errors).toEqual([]);
});


test('starting a new game asks before overwriting the unfinished previous game',async({page})=>{
  const errors=await openWorkspace(page,'/play.html');
  await page.locator('#playKindLocal').click();await page.locator('#playStartBtn').click();
  await expect(page.locator('#openingOverlay')).toBeHidden();
  await clickBoardPoint(page,0);await clickBoardPoint(page,8);
  await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(2);
  await page.locator('#playBackBtn').click();await expect(page).toHaveURL(/analysis\.html$/);await waitWorkspaceReady(page);
  await page.locator('#modeBtn').click();await expect(page).toHaveURL(/play\.html$/);await waitWorkspaceReady(page);
  await expect(page.locator('#playResumeBtn')).toBeVisible();
  await page.locator('#playStartBtn').click();
  await expect(page.locator('.veil').last()).toContainText('覆盖未完成的对局');
  await page.locator('.veil').last().getByRole('button',{name:'取消'}).click();
  await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(2);
  // The app intentionally ignores duplicate clicks on the same button for 160ms.
  await page.waitForTimeout(220);
  await page.locator('#playStartBtn').click();
  await expect(page.locator('.veil').last()).toContainText('覆盖未完成的对局');
  await page.locator('.veil').last().getByRole('button',{name:'确定'}).click();
  await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(0);
  await expect(page.locator('#playGame')).toBeVisible();
  expect(errors).toEqual([]);
});

test('AI returns a legal response to a human opening move',async({page})=>{
  test.setTimeout(60000);const errors=await openWorkspace(page,'/play.html');
  await page.locator('[data-level="1"]').click();await page.locator('[data-color="red"]').click();
  await page.locator('#playStartBtn').click();await expect(page.locator('#playGame')).toBeVisible();
  await expect(page.locator('#openingOverlay')).toBeHidden();await clickBoardPoint(page,0);
  await expect.poll(()=>page.evaluate(()=>({black:board.game.count(2),turn:board.game.turn,removing:board.game.removing})),{timeout:35000})
    .toMatchObject({black:1,turn:1,removing:false});
  expect(await page.evaluate(()=>board.game.board[0])).toBe(1);expect(errors).toEqual([]);
});

test('live analysis renders candidate lines and optional board arrows',async({page})=>{
  test.setTimeout(60000);const errors=await openWorkspace(page,'/analysis.html');
  await expect.poll(()=>page.locator('#pvList .pv-item').count(),{timeout:30000}).toBeGreaterThan(0);
  await page.locator('#analysisModeBtn').click();
  await expect.poll(()=>page.evaluate(()=>board.multiArrows.length),{timeout:30000}).toBeGreaterThan(0);
  await expect(page.locator('#pvList .pv-item')).toHaveCount(3,{timeout:30000});expect(errors).toEqual([]);
});

test('research archive and branches are reachable and restore a complete board state',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');await page.evaluate(()=>toggleLiveAnalyze(false));
  await page.evaluate(()=>{board.play(0,false);board.play(8,false);});const before=await page.evaluate(()=>board.game.serialize());
  let menu=await openMenu(page);await menu.getByRole('button',{name:'研究存档'}).click();
  await page.locator('.veil').last().getByRole('button',{name:'保存当前局'}).click();
  await page.locator('.veil').last().locator('input').fill('E2E研究存档');
  await page.locator('.veil').last().getByRole('button',{name:'保存'}).click();
  await closeAllDialogs(page);
  await expect.poll(()=>page.evaluate(()=>store.get('researchArchives',[]).length)).toBe(1);
  menu=await openMenu(page);await menu.getByRole('button',{name:'保存研究分支'}).click();
  await page.locator('.veil').last().locator('input').fill('E2E研究分支');
  await page.locator('.veil').last().getByRole('button',{name:'保存分支'}).click();await closeAllDialogs(page);
  await expect.poll(()=>page.evaluate(()=>store.get('researchBranches',[]).length)).toBe(1);
  await page.evaluate(()=>board.play(16,false));await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(3);
  menu=await openMenu(page);await menu.getByRole('button',{name:'研究分支管理'}).click();
  await page.locator('.veil').last().getByRole('button',{name:/E2E研究分支/}).click();
  await page.locator('.veil').last().getByRole('button',{name:'加载'}).click();
  await expect.poll(()=>page.evaluate(()=>board.game.serialize())).toBe(before);expect(errors).toEqual([]);
});

test('complete-save import restores AI settings, current game and last move',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  const result=await page.evaluate(()=>{
    toggleLiveAnalyze(false);board.play(0,false);board.play(8,false);
    aiMask=1;aiSide=1;mode=LEVELS.length;SessionState.commit({mode,aiMask,aiSide});
    const payload=currentCompleteSave(),expected={game:payload.game,mode:payload.mode,aiMask:payload.aiMask,aiSide:payload.aiSide,lastMove:payload.lastMove};
    board.play(16,false);applyCompleteSave(payload);
    return{expected,actual:{game:board.game.serialize(),mode,aiMask,aiSide,lastMove:board.lastMove}};
  });
  expect(result.actual).toEqual(result.expected);expect(errors).toEqual([]);
});

test('complete-save import rejects invalid board metadata without changing the current game',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  const result=await page.evaluate(()=>{
    toggleLiveAnalyze(false);
    board.play(0,false);board.play(8,false);
    const before=board.game.serialize(),payload=currentCompleteSave();
    payload.lastMove=24;
    let rejected=false;
    try{applyCompleteSave(payload);}catch(error){rejected=/最后一步位置/.test(error.message);}
    return{before,after:board.game.serialize(),rejected};
  });
  expect(result.rejected).toBe(true);expect(result.after).toBe(result.before);expect(errors).toEqual([]);
});

test('analysis curve review and branch navigation return to the exact live position',async({page})=>{
  test.setTimeout(30000);
  const errors=await openWorkspace(page,'/analysis.html');
  // This test verifies review UI + branch restoration, not search latency.
  // Return a deterministic review payload so slow WebKit/iPad emulation cannot
  // make a UI-state regression test flaky; Worker scheduling has separate tests.
  await page.evaluate(()=>{
    const originalCompute=window.compute;
    window.compute=(job,done,progress,context)=>{
      if(job&&job.type==='review'){
        setTimeout(()=>done({turns:1,items:[],curve:[
          {step:0,redScore:0},{step:2,redScore:40}
        ]}),0);
        return {cancel(){}};
      }
      return originalCompute(job,done,progress,context);
    };
  });
  await page.evaluate(()=>{toggleLiveAnalyze(false);board.play(0,false);board.play(8,false);});
  const live=await page.evaluate(()=>board.game.serialize());
  await expect.poll(()=>page.locator('#reviewSummary').textContent(),{timeout:10000}).toContain('共');
  await page.locator('#moveTable .move-cell').first().click();
  await expect(page.locator('#notationReturnBtn')).toBeVisible();
  await page.locator('#notationReturnBtn').click();
  await expect.poll(()=>page.evaluate(()=>board.game.serialize())).toBe(live);
  expect(errors).toEqual([]);
});

test('puzzle hints lead through the defender response and record a solved puzzle',async({page})=>{
  test.setTimeout(90000);
  const errors=await openWorkspace(page,'/puzzles.html');
  await page.locator('#puzzleCards .puzzle-card button').first().click();
  for(let turn=0;turn<8;turn++){
    const ready=await page.evaluate(()=>board.game.over()||puzzleFailed());
    if(ready)break;
    await page.waitForFunction(()=>board.game.over()||puzzleFailed()||(!board.locked&&board.game.turn===1),{},{timeout:35000});
    if(await page.evaluate(()=>board.game.over()||puzzleFailed()))break;
    await page.evaluate(()=>{board.clearHint();hint();});
    await page.waitForFunction(()=>board.game.over()||puzzleFailed()||board.hintTo>=0||board.hintRemove>=0,{},{timeout:35000});
    const move=await page.evaluate(()=>{
      if(board.game.over()||puzzleFailed())return null;
      const m={from:board.hintFrom,to:board.hintTo,remove:board.hintRemove,removing:board.game.removing};
      board.clearHint();
      if(m.removing){if(m.remove>=0)board.play(m.remove,false);}
      else{
        if(m.from>=0)board.game.selected=m.from;
        if(m.to>=0)board.play(m.to,false);
        if(m.remove>=0&&board.game.removing)board.play(m.remove,false);
      }
      return m;
    });
    if(!move)break;
    await page.waitForFunction(()=>board.game.over()||puzzleFailed()||board.game.turn===1,{},{timeout:35000});
  }
  await expect.poll(()=>page.evaluate(()=>board.game.winner===1&&store.get('puzzle0',false)),{timeout:15000}).toBe(true);
  expect(errors).toEqual([]);
});


test('analysis home does not resume a saved puzzle defender or auto-move',async({page})=>{
  const errors=await openWorkspace(page,'/puzzles.html');
  await page.locator('#puzzleCards .puzzle-card button').first().click();
  await expect.poll(()=>page.evaluate(()=>puzzle)).toBeGreaterThanOrEqual(0);
  await page.goto('/analysis.html');await waitWorkspaceReady(page);
  await expect.poll(()=>page.evaluate(()=>({puzzle,aiMask,locked:board.locked,steps:board.game.steps()}))).toEqual({puzzle:-1,aiMask:0,locked:false,steps:0});
  await page.waitForTimeout(1400);
  await expect.poll(()=>page.evaluate(()=>({puzzle,aiMask,locked:board.locked,steps:board.game.steps()}))).toEqual({puzzle:-1,aiMask:0,locked:false,steps:0});
  expect(errors).toEqual([]);
});

test('home new game preserves engine-red selection state',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  await expect(page.locator('#aiRedBtn')).not.toHaveClass(/selected/);
  await page.locator('#restart').click();
  await page.locator('.veil').last().getByRole('button',{name:'确定'}).click();
  await expect.poll(()=>page.evaluate(()=>({aiMask,selected:document.querySelector('#aiRedBtn').classList.contains('selected'),steps:board.game.steps()}))).toEqual({aiMask:0,selected:false,steps:0});
  await page.locator('#aiRedBtn').click();
  await expect(page.locator('#aiRedBtn')).toHaveClass(/selected/);
  await page.locator('#restart').click();
  await page.locator('.veil').last().getByRole('button',{name:'确定'}).click();
  await expect.poll(()=>page.evaluate(()=>({aiMask,selected:document.querySelector('#aiRedBtn').classList.contains('selected')}))).toEqual({aiMask:1,selected:true});
  expect(errors).toEqual([]);
});

test('pointer cancellation is isolated and touch-like taps remain responsive',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  await page.evaluate(()=>{
    toggleLiveAnalyze(false);
    const canvas=document.querySelector('#board');
    board.layout();
    const rect=canvas.getBoundingClientRect();
    const point={x:rect.left+board.x(0),y:rect.top+board.y(0)};
    const event=(type,id,x,y)=>new PointerEvent(type,{pointerId:id,pointerType:'touch',isPrimary:id===21,button:0,clientX:x,clientY:y,bubbles:true,cancelable:true});
    canvas.dispatchEvent(event('pointerdown',21,rect.left+4,rect.top+4));
    canvas.dispatchEvent(event('pointercancel',22,rect.left+4,rect.top+4));
    const kept=board.pressed&&board.pointer===21;
    canvas.dispatchEvent(event('pointercancel',21,rect.left+4,rect.top+4));
    const cleared=!board.pressed&&!board.dragging;
    canvas.dispatchEvent(event('pointerdown',23,point.x,point.y));
    canvas.dispatchEvent(event('pointerup',23,point.x,point.y));
    return{kept,cleared,steps:board.game.steps(),piece:board.game.board[0]};
  }).then(result=>{
    expect(result.kept).toBe(true);
    expect(result.cleared).toBe(true);
    expect(result.steps).toBe(1);
    expect(result.piece).toBe(1);
  });
  expect(errors).toEqual([]);
});

test('desktop analysis and engine panels resize independently and retain their widths',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  if(await page.evaluate(()=>innerWidth<=900))test.skip();
  const initial=await page.evaluate(()=>({
    analysis:document.querySelector('#analysisSide').getBoundingClientRect().width,
    engine:document.querySelector('#side').getBoundingClientRect().width
  }));
  await expect(page.locator('#analysisResizeHandle')).toBeVisible();
  await expect(page.locator('#engineResizeHandle')).toBeVisible();
  const left=await page.locator('#analysisResizeHandle').boundingBox();
  await page.mouse.move(left.x+left.width/2,left.y+left.height/2);await page.mouse.down();
  await page.mouse.move(left.x+left.width/2+44,left.y+left.height/2,{steps:5});await page.mouse.up();
  const middle=await page.evaluate(()=>document.querySelector('#analysisSide').getBoundingClientRect().width);
  expect(middle).toBeGreaterThan(initial.analysis+20);
  const right=await page.locator('#engineResizeHandle').boundingBox();
  await page.mouse.move(right.x+right.width/2,right.y+right.height/2);await page.mouse.down();
  await page.mouse.move(right.x+right.width/2-38,right.y+right.height/2,{steps:5});await page.mouse.up();
  const resized=await page.evaluate(()=>({
    analysis:document.querySelector('#analysisSide').getBoundingClientRect().width,
    engine:document.querySelector('#side').getBoundingClientRect().width
  }));
  expect(resized.engine).toBeGreaterThan(initial.engine+20);
  await page.reload();await waitWorkspaceReady(page);
  const restored=await page.evaluate(()=>({
    analysis:document.querySelector('#analysisSide').getBoundingClientRect().width,
    engine:document.querySelector('#side').getBoundingClientRect().width
  }));
  expect(Math.abs(restored.analysis-resized.analysis)).toBeLessThan(3);
  expect(Math.abs(restored.engine-resized.engine)).toBeLessThan(3);
  expect(errors).toEqual([]);
});

test('mobile analysis tabs switch notation, chart and engine panels and persist selection',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const errors=await openWorkspace(page,'/analysis.html');
  const tabs=page.locator('#analysisMobileTabs');
  await expect(tabs).toBeVisible();
  await expect(page.locator('#notationSection')).toBeVisible();
  await expect(page.locator('#chartSection')).toBeHidden();
  await expect(page.locator('#pane-engine')).toBeHidden();
  await tabs.locator('[data-analysis-tab="chart"]').click();
  await expect(page.locator('#chartSection')).toBeVisible();
  await expect(page.locator('#notationSection')).toBeHidden();
  await tabs.locator('[data-analysis-tab="engine"]').click();
  await expect(page.locator('#pane-engine')).toBeVisible();
  await expect(page.locator('#chartSection')).toBeHidden();
  await page.reload();await waitWorkspaceReady(page);
  await expect(page.locator('#analysisMobileTabs [data-analysis-tab="engine"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#pane-engine')).toBeVisible();
  expect(errors).toEqual([]);
});

test('AI play never becomes the homepage engine and a new home game stays manual',async({page})=>{
  test.setTimeout(60000);
  const errors=await openWorkspace(page,'/play.html');
  expect(await page.evaluate(()=>store.has('homeAiMask'))).toBe(false);
  await page.locator('#playKindAI').click();
  await page.locator('[data-level="1"]').click();
  await page.locator('[data-color="black"]').click();
  await page.locator('#playStartBtn').click();
  await expect(page.locator('#playGame')).toBeVisible();
  await expect(page.locator('#openingOverlay')).toBeHidden({timeout:6000});
  await expect.poll(()=>page.evaluate(()=>board.game.steps()),{timeout:30000}).toBeGreaterThan(0);
  await expect.poll(()=>page.evaluate(()=>({aiMask,aiSide,homeAiMask}))).toEqual({aiMask:1,aiSide:1,homeAiMask:0});

  await page.locator('#playBackBtn').click();
  await expect(page).toHaveURL(url=>url.pathname.endsWith('/analysis.html'));
  await waitWorkspaceReady(page);
  await expect.poll(()=>page.evaluate(()=>({aiMask,aiSide,homeAiMask}))).toEqual({aiMask:0,aiSide:0,homeAiMask:0});

  await page.locator('#restart').click();
  await expect(page.locator('.veil').last()).toContainText('确定开始新局吗');
  await page.locator('.veil').last().getByRole('button',{name:'确定'}).click();
  await expect.poll(()=>page.evaluate(()=>board.game.steps())).toBe(0);
  await page.waitForTimeout(1800);
  await expect.poll(()=>page.evaluate(()=>({aiMask,homeAiMask,steps:board.game.steps()})))
    .toEqual({aiMask:0,homeAiMask:0,steps:0});
  expect(errors).toEqual([]);
});

test('home engine color selections stay isolated from play mode and survive returning home',async({page})=>{
  const errors=await openWorkspace(page,'/analysis.html');
  await page.locator('#aiRedBtn').click();
  await expect(page.locator('#aiRedBtn')).toHaveAttribute('aria-pressed','true');
  await page.locator('#modeBtn').click();await expect(page).toHaveURL(/play\.html$/);await waitWorkspaceReady(page);
  await page.locator('#playKindAI').click();await page.locator('[data-color="red"]').click();await page.locator('#playStartBtn').click();
  await expect(page.locator('#playGame')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>aiMask)).toBe(2);
  await expect.poll(()=>page.evaluate(()=>homeAiMask)).toBe(1);
  await page.goto('/analysis.html');await waitWorkspaceReady(page);
  await expect(page.locator('#aiRedBtn')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#aiBlackBtn')).toHaveAttribute('aria-pressed','false');
  await expect.poll(()=>page.evaluate(()=>aiMask)).toBe(1);

  await page.locator('#aiBlackBtn').click();
  await page.locator('#modeBtn').click();await expect(page).toHaveURL(/play\.html$/);await waitWorkspaceReady(page);
  await page.locator('#playKindLocal').click();await page.locator('#playStartBtn').click();
  await expect(page.locator('#playGame')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>aiMask)).toBe(0);
  await expect.poll(()=>page.evaluate(()=>homeAiMask)).toBe(3);
  await page.goto('/analysis.html');await waitWorkspaceReady(page);
  await expect(page.locator('#aiRedBtn')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#aiBlackBtn')).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>page.evaluate(()=>aiMask)).toBe(3);
  expect(errors).toEqual([]);
});

test('play mode, difficulty and color preferences persist across page navigation',async({page})=>{
  const errors=await openWorkspace(page,'/play.html');
  await page.locator('#playKindLocal').click();
  await expect(page.locator('#playKindLocal')).toHaveAttribute('aria-pressed','true');
  await page.locator('#playKindAI').click();
  await page.locator('[data-level="3"]').click();
  await page.locator('[data-color="black"]').click();
  await page.locator('#playSetupBack').click();await expect(page).toHaveURL(/analysis\.html$/);await waitWorkspaceReady(page);
  await page.locator('#modeBtn').click();await expect(page).toHaveURL(/play\.html$/);await waitWorkspaceReady(page);
  await expect(page.locator('#playKindAI')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-level="3"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-color="black"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#aiSetupOptions')).toBeVisible();
  expect(errors).toEqual([]);
});

test('play options allow a draw agreement and show the draw result screen',async({page})=>{
  const errors=await openWorkspace(page,'/play.html');
  await page.locator('#playKindLocal').click();await page.locator('#playStartBtn').click();
  await expect(page.locator('#openingOverlay')).toBeHidden();
  await expect(page.locator('.play-actions button')).toHaveCount(4);
  await page.locator('#playOptionsBtn').click();
  await page.locator('.veil').last().getByRole('button',{name:'求和'}).click();
  await expect(page.locator('.veil').last()).toContainText('双方都同意和棋吗');
  await page.locator('.veil').last().getByRole('button',{name:'确定'}).click();
  await expect.poll(()=>page.evaluate(()=>board.game.draw)).toBe(true);
  await expect(page.locator('.play-result-overlay')).toBeVisible();
  await expect(page.locator('.result-headline')).toContainText('和棋');
  expect(errors).toEqual([]);
});

test('resigning a local play game confirms and displays the defeat result',async({page})=>{
  const errors=await openWorkspace(page,'/play.html');
  await page.locator('#playKindLocal').click();await page.locator('#playStartBtn').click();
  await expect(page.locator('#openingOverlay')).toBeHidden();
  await page.locator('#playResignBtn').click();
  await expect(page.locator('.veil').last()).toContainText('确定认输吗');
  await page.locator('.veil').last().getByRole('button',{name:'确定'}).click();
  await expect.poll(()=>page.evaluate(()=>board.game.over())).toBe(true);
  await expect(page.locator('.play-result-overlay')).toBeVisible();
  await expect(page.locator('.result-headline')).toContainText('黑方获胜');
  expect(errors).toEqual([]);
});

test('puzzle filters, favorites and wrong-answer views reflect practice progress',async({page})=>{
  const errors=await openWorkspace(page,'/puzzles.html');
  const cards=page.locator('#puzzleCards .puzzle-card');
  await expect(cards).toHaveCount(await page.evaluate(()=>PUZZLES.length));
  await cards.first().locator('.puzzle-favorite').click();
  await page.locator('[data-puzzle-filter="favorites"]').click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first().locator('.puzzle-favorite')).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-puzzle-filter="wrong"]').click();
  await expect(cards).toHaveCount(0);
  await page.locator('[data-puzzle-filter="all"]').click();
  await expect(cards).toHaveCount(await page.evaluate(()=>PUZZLES.length));
  expect(errors).toEqual([]);
});

test('an unfinished puzzle session resumes without overwriting the analysis workspace',async({page})=>{
  const errors=await openWorkspace(page,'/puzzles.html');
  const saved=await page.evaluate(()=>{
    saveWorkspaceState();
    const home=store.get('workspaceState',null);
    startPuzzle(0);savePuzzleSession();
    return{game:board.game.serialize(),homeGame:home&&home.game};
  });
  await page.locator('#analysisPanelBtn').click();
  await expect(page).toHaveURL(/analysis\.html$/);await waitWorkspaceReady(page);
  const preserved=await page.evaluate(()=>store.get('workspaceState',null).game);
  expect(preserved).toBe(saved.homeGame);
  await page.locator('#puzzleBtn').click();await expect(page).toHaveURL(/puzzles\.html$/);await waitWorkspaceReady(page);
  await expect(page.locator('#puzzleResumeBtn')).toBeVisible();
  await page.locator('#puzzleResumeBtn').click();
  await expect(page.locator('#puzzlePage')).toBeHidden();
  await expect(page.locator('#app')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>puzzle)).toBe(0);
  const resumedPositions=await page.evaluate(()=>board.game.serialize().split('|')[1].split(';'));
  expect(resumedPositions).toContain(saved.game.split('|')[1]);
  expect(errors).toEqual([]);
});
