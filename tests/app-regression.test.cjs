'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const app=read('js/app.js'),editor=read('js/features/editor.js'),settings=read('js/features/settings.js');
const research=read('js/features/research.js'),analysis=read('js/features/analysis.js');

test('puzzle AI callback does not combine a stale generation check with an undefined result name',()=>{
  assert.equal(app.includes('gen !== generation || found == null'),false);
  assert.ok(app.includes('if (found == null)'));
});
test('editor validation restores the incoming removal phase',()=>{
  assert.ok(editor.includes('wasRemoving=g.removing'));
  assert.ok(editor.includes('g.removing=wasRemoving'));
  assert.ok(editor.includes('wasRemoving&&'));
});
test('startup preserves the user board alignment setting while the explicit reset remains available',()=>{
  const reset=app.indexOf("$('layoutResetBtn').onclick");
  const write=app.indexOf("store.set('boardAlign','center')");
  assert.ok(reset>=0&&write>reset);
});
test('research archive and branch actions are reachable in the main menu',()=>{
  assert.ok(settings.includes("item('研究存档', openArchiveManager)"));
  assert.ok(settings.includes("item('保存研究分支', saveResearchBranch)"));
  assert.ok(settings.includes("item('研究分支管理', manageResearchBranches)"));
});
test('complete saves persist last-move and branch-return context',()=>{
  assert.ok(research.includes('formatVersion:4'));
  assert.ok(research.includes('branchReturnSnapshot'));
  assert.ok(research.includes('lastMove:board.lastMove'));
  assert.ok(research.includes('SessionState.commit('));
});
test('AI moves and captures require game-rule acceptance',()=>{
  assert.ok(app.includes('if(!g.tap(m.to))'));
  assert.ok(app.includes('if(!g.tap(target))'));
});
test('engine and puzzle hint failures release locks and permit another attempt',()=>{
  assert.ok(app.includes("board.locked = false;"));
  assert.ok(app.includes("hintFor = -1;"));
  assert.ok(app.includes("g.winner = 3 - g.turn;"));
  assert.ok(app.includes("引擎提示计算失败，请重试"));
});
test('Multi-PV failures clear stale cards, arrows and reset the retry key',()=>{
  assert.ok(analysis.includes("multiKey=''"));
  assert.ok(analysis.includes("$('pvList').innerHTML=''"));
  assert.ok(analysis.includes('分析失败'));
});

test('complete-save import validates branch references and board metadata before applying state',()=>{
  assert.ok(research.includes("nextLastMove=integerField(data.lastMove,-1,-1,23"));
  assert.ok(research.includes("当前棋谱定位与主线记录不匹配"));
  assert.ok(research.includes("研究主线锚点与主线记录不匹配"));
  assert.ok(research.indexOf('const restored=Game.deserialize(data.game)')<research.indexOf('stopAi();if(editorWindowOpen)toggleEditor(false)'));
});


test('home new-game action clears both engine sides and returns to local two-player mode',()=>{
  const puzzles=read('js/features/puzzles.js');
  const start=puzzles.indexOf('function askRestart');
  const body=puzzles.slice(start);
  assert.ok(body.includes("SessionState.commit({mode:0,campaign:false,puzzle:-1,aiSide:0,aiMask:0"));
  assert.ok(body.includes('syncMasterAiButtons();'));
  assert.ok(body.includes('restart();'));
});
test('play back button is exempt from automatic icon decoration and renders only one chevron',()=>{
  assert.ok(settings.includes("if(button.id==='playBackBtn')"));
  assert.ok(settings.includes("button.textContent='‹'"));
  assert.ok(settings.includes("button.removeAttribute('data-icon')"));
  const css=read('css/app.css');
  assert.ok(css.includes('#playGame>.play-game-header>#playBackBtn::before'));
  assert.ok(css.includes('content:none!important;display:none!important'));
});
